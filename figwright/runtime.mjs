import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, rename, rm } from 'node:fs/promises';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
if (!process.env.PLUGIN_DATA || !isAbsolute(process.env.PLUGIN_DATA)) {
  throw new Error('Figwright needs an absolute PLUGIN_DATA directory from the plugin host');
}
export const data = join(process.env.PLUGIN_DATA, 'figwright');

export async function serverPath() {
  const lock = await readFile(join(root, 'package-lock.json'));
  const key = createHash('sha256').update(lock).digest('hex').slice(0, 16);
  const runtime = join(data, `server-${process.platform}-${process.arch}-${key}`);
  const entry = join(runtime, 'node_modules/@figwright/mcp/dist/index.mjs');
  if (existsSync(entry)) return entry;

  await mkdir(data, { recursive: true });
  const stage = await mkdtemp(join(data, 'install-'));
  try {
    for (const file of ['package.json', 'package-lock.json']) {
      await copyFile(join(root, file), join(stage, file));
    }
    const args = ['ci', '--ignore-scripts', '--no-fund', '--no-audit', '--prefer-offline', '--include=optional'];
    const npm = join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
    const [command, options] = existsSync(npm) ? [process.execPath, [npm, ...args]] : ['npm', args];
    const result = spawnSync(command, options, {
      cwd: stage, windowsHide: true, stdio: ['ignore', 2, 2]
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
