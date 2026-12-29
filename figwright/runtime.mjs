import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { createConnection } from 'node:net';
import { copyFile, mkdir, mkdtemp, readFile, rename, rm } from 'node:fs/promises';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
export { createGuard } from './guard.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const standalone = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
export const data = isAbsolute(process.env.PLUGIN_DATA || '') ? join(process.env.PLUGIN_DATA, 'figwright') : null;
if (!standalone && !data) throw Error('Figwright needs an absolute PLUGIN_DATA directory from the plugin host');

const npm = join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
function runNpm(args, options) {
  const [command, parameters] = existsSync(npm) ? [process.execPath, [npm, ...args]] : ['npm', args];
  return spawnSync(command, parameters, { windowsHide: true, ...options });
}

async function installation() {
  const lock = await readFile(join(root, 'package-lock.json'));
  const key = createHash('sha256').update(lock).digest('hex').slice(0, 16);
  const runtime = data && join(data, `server-${process.platform}-${process.arch}-${key}`);
  const entry = runtime && join(runtime, 'node_modules/@figwright/mcp/dist/index.mjs');
  return { runtime, entry, packages: JSON.parse(lock).packages };
}

function probe(port) {
  return new Promise(resolve => {
    const socket = createConnection({ host: '127.0.0.1', port });
    const finish = status => { socket.destroy(); resolve(status); };
    socket.once('connect', () => finish('listening'));
    socket.once('error', error => finish(error.code || 'unknown'));
    socket.setTimeout(1000, () => finish('timeout'));
  });
}

export async function diagnostics() {
  const [major, minor] = process.versions.node.split('.').map(Number);
  const supported = major === 20 && minor >= 19 || major === 22 && minor >= 12 || major > 22;
  const port = Number(process.env.FIGWRIGHT_PORT || 3055);
  const listener = Number.isInteger(port) && port > 0 && port <= 65535 ? await probe(port) : 'invalid';
  const { runtime, entry, packages } = await installation();
  const missing = runtime ? Object.entries(packages).filter(([path, pkg]) =>
    path && !pkg.optional && !existsSync(join(runtime, path, 'package.json'))).map(([path]) => path) : null;
  const npmResult = runNpm(['--version'], { encoding: 'utf8', timeout: 4000 });
  const npmVersion = npmResult.status === 0 ? npmResult.stdout.trim() : null;
  const actions = [];
  if (!supported) actions.push('Select Node 20.19.x or 22.12+ in the MCP host PATH.');
  if (!npmVersion) actions.push('Verify npm --version in the MCP host environment.');
  if (!data) actions.push('Check dependencies inside Codex with diagnostics enabled.');
  else if (!existsSync(entry) || missing.length) actions.push('Check npm access and the runtime installation before restarting MCP.');
  if (listener !== 'listening') actions.push('Check FIGWRIGHT_PORT and the local relay. A failed probe does not establish inactivity.');
  return { node: process.version, supported, npm: npmVersion, port, listener,
    entryPresent: entry ? existsSync(entry) : null, missing, actions };
}

if (standalone) console.log(JSON.stringify(await diagnostics(), null, 2));

export async function serverPath() {
  const { runtime, entry } = await installation();
  if (existsSync(entry)) return entry;

  await mkdir(data, { recursive: true });
  const stage = await mkdtemp(join(data, 'install-'));
  try {
    for (const file of ['package.json', 'package-lock.json']) {
      await copyFile(join(root, file), join(stage, file));
    }
    const args = ['ci', '--ignore-scripts', '--no-fund', '--no-audit', '--prefer-offline', '--include=optional'];
    const result = runNpm(args, {
      cwd: stage, stdio: ['ignore', 2, 2]
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error('Figwright setup failed. Check npm access and restart the MCP server.');
    try {
      await rename(stage, runtime);
    } catch (error) {
      // Another Codex session may have completed the same installation.
      if (!existsSync(entry)) throw error;
    }
    return entry;
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}
