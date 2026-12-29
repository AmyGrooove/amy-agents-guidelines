import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { root } from './evaluateRouting.mjs';
import { containedPath } from './verifyPlugin.mjs';
import { snapshot, verifyInstallation } from './verifyInstalledPlugin.mjs';

const [dictionary, marketplace = 'amy-local', ...extra] = process.argv.slice(2);
if (!dictionary || extra.length || !/^[\w.-]+$/.test(marketplace) || /^\.+$/.test(marketplace)) {
  throw Error('Usage: node scripts/release.mjs <o200k_base.tiktoken> [marketplace]');
}
const json = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const { name, version } = json(join(root, 'plugin.json'));
const options = { cwd: root, windowsHide: true, stdio: 'inherit' };
const node = (...args) => execFileSync(process.execPath, args, options);
node('scripts/verifyPlugin.mjs', '.');
node('scripts/auditGuidance.mjs');
node('scripts/evaluateRouting.mjs', 'check');
node('scripts/measureGuidance.mjs', '--check', resolve(dictionary));
node('--test', '--test-reporter=dot', ...readdirSync(join(root, 'scripts/__tests__'))
  .filter(file => file.endsWith('.test.mjs')).map(file => 'scripts/__tests__/' + file));
node('scripts/verifyInstalledPlugin.mjs');

const { marketplaces } = JSON.parse(execFileSync('codex', ['plugin', 'marketplace', 'list', '--json'],
  { encoding: 'utf8', windowsHide: true }));
const market = marketplaces.find(item => item.name === marketplace);
if (!market) throw Error('Configure local marketplace ' + marketplace);
const catalog = json(containedPath(market.root, '.agents/plugins/marketplace.json'));
const source = catalog.plugins.find(item => item.name === name)?.source;
if (catalog.name !== marketplace || source?.source !== 'local') throw Error('Expected a local plugin source');
const target = containedPath(market.root, source.path);
const home = process.env.CODEX_HOME || join(homedir(), '.codex');
const cache = join(home, 'plugins/cache');
const within = (parent, child) => {
  const path = relative(parent, child);
  return !isAbsolute(path) && !path.startsWith('..' + sep) && path !== '..';
};
if (within(cache, target) || within(target, cache) || within(cache, root)) throw Error('Refusing cache as source or destination');
if (relative(root, target)) {
  if (!relative(market.root, target) || within(root, target) || within(target, root) ||
      existsSync(join(target, '.git')) || json(containedPath(target, 'plugin.json')).name !== name) {
    throw Error('Expected a separate marketplace copy of ' + name);
  }
  const stage = mkdtempSync(join(dirname(target), '.amy-release-'));
  const next = join(stage, 'next');
  const previous = join(stage, 'previous');
  for (const file of Object.keys(snapshot(root))) {
    const destination = join(next, file);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(containedPath(root, file), destination);
  }
  verifyInstallation(root, next);
  renameSync(target, previous);
  try { renameSync(next, target); }
  catch (error) { renameSync(previous, target); throw error; }
  console.log('Previous marketplace copy saved at', previous);
} else console.log('Marketplace already points to the source checkout.');
verifyInstallation(root, target);
execFileSync('codex', ['plugin', 'add', name, '--marketplace', marketplace], options);
console.log(verifyInstallation(root, join(cache, marketplace, name, version)));
