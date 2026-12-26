import { constants, closeSync, lstatSync, mkdtempSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { containedPath, verifyPlugin } from './verifyPlugin.mjs';

const sourceRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function writeText(outputRoot, target, value) {
  const path = containedPath(outputRoot, target, { allowMissing: true });
  containedPath(outputRoot, dirname(path));
  try {
    if (!lstatSync(path).isFile()) throw new Error('Output must be a regular file: ' + path);
    containedPath(outputRoot, path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const descriptor = openSync(path, constants.O_WRONLY | constants.O_CREAT | constants.O_TRUNC | (constants.O_NOFOLLOW || 0), 0o600);
  try { writeFileSync(descriptor, value); } finally { closeSync(descriptor); }
}

function visitFiles(directory, visit) {
  directory = resolve(directory);
  containedPath(directory, directory);
  const walk = current => {
    for (const entry of readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
      if (entry.name === '.git') continue;
      const path = containedPath(directory, join(current, entry.name));
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) visit(path, relative(directory, path));
      else throw new Error('Non-regular entry: ' + path);
    }
  };
  walk(directory);
}

export function snapshot(directory) {
  const files = [];
  visitFiles(directory, (path, name) => {
    files.push([name.replaceAll('\\', '/'), createHash('sha256').update(readFileSync(path)).digest('hex')]);
  });
  return Object.fromEntries(files);
}

export function verifyInstallation(source, installed) {
  for (const root of [source, installed]) {
    const result = verifyPlugin([root]);
    if (result.errors.length) throw new Error(result.errors.join('\n'));
    if (result.skillCount !== 25) throw new Error(root + ': expected all 25 skills');
    const readJSON = file => JSON.parse(readFileSync(containedPath(root, file), 'utf8'));
    const config = readJSON('mcp.json');
    const server = config.mcpServers?.figwright;
    if (config.$schema !== 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json' ||
        server?.type !== 'stdio' || server.command !== 'node' ||
        server.args?.length !== 1 || server.args[0] !== '${PLUGIN_ROOT}/figwright/context.mjs') {
      throw new Error(root + ': invalid Figwright MCP configuration');
    }
    const version = readJSON('figwright/package.json').dependencies['@figwright/mcp'];
    const locked = readJSON('figwright/package-lock.json').packages['node_modules/@figwright/mcp'];
    if (!version || version !== locked.version || !locked.integrity) throw new Error(root + ': invalid Figwright lock');
    for (const file of ['figwright/context.mjs', 'figwright/runtime.mjs', 'figwright/check.mjs', 'figwright/indexPage.mjs']) {
      if (!lstatSync(containedPath(root, file)).isFile()) throw new Error(root + ': missing ' + file);
    }
  }
  const expected = snapshot(source);
  const actual = snapshot(installed);
  if (JSON.stringify(expected) !== JSON.stringify(actual)) throw new Error('Installed files differ from source');
  const manifest = JSON.parse(readFileSync(containedPath(installed, 'plugin.json'), 'utf8'));
  return { status: 'pass', version: manifest.version, skills: 25, files: Object.keys(actual).length, modelBehaviorEvaluated: false };
}

export function verifyTemporaryInstallation(source = sourceRoot) {
  const temporary = mkdtempSync(join(tmpdir(), 'amy-install-'));
  try {
    const installed = join(temporary, 'plugin');
    mkdirSync(installed);
    visitFiles(source, (path, file) => {
      const destination = resolve(installed, file);
      mkdirSync(dirname(destination), { recursive: true });
      writeText(installed, destination, readFileSync(path));
    });
    return verifyInstallation(source, installed);
  } finally {
    containedPath(tmpdir(), temporary);
    rmSync(temporary, { recursive: true, force: true });
  }
}

export function main(args) {
  if (args.length > 2 || args.some(x => !x || x.startsWith('--'))) throw new Error('Usage: [installed-root [source-root]]');
  return args.length ? verifyInstallation(resolve(args[1] || sourceRoot), resolve(args[0])) : verifyTemporaryInstallation();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(JSON.stringify(main(process.argv.slice(2)))); }
  catch (error) { console.error('Installation validation failed: ' + error.message); process.exitCode = 1; }
}
