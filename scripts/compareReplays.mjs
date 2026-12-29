import { randomInt } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { report } from './behavioralReplay.mjs';
import { hash, root } from './evaluateRouting.mjs';
import { snapshot } from './verifyInstalledPlugin.mjs';
import { containedPath } from './verifyPlugin.mjs';

const profiles = {
  'figma-handoff': ['figwright-context', ['handoff.md']],
  'design-layout': [['design-web-ui', 'author-scss'], ['global.scss']],
  'agent-doc-names': ['document-agent-context', ['agents/index.md', 'agents/accountAlerts.md', 'removed:agents/dailyReport.md', 'added:agents/weeklyReport.md']],
  'react-card': ['develop-react-component-and-private-hooks', ['UserCard.tsx']],
  'shared-hook': ['develop-standalone-react-hook', ['useWindowWidth.ts']],
  'query-locale': ['develop-tanstack-query-api', ['Profile.tsx', 'profileKeys.ts', 'useProfile.ts']],
  'mongoose-index': ['develop-mongoose-entity', ['notice.schema.ts']],
};
const skills = new Set(Object.keys(snapshot(join(root, 'skills')))
  .filter(path => /^[^/]+\/SKILL\.md$/.test(path)).map(path => path.split('/')[0]));
const read = (dir, path) => readFileSync(containedPath(dir, path), 'utf8');
const sides = ['baseline', 'candidate'];

function stamp(run, side, model, marketplace = 'amy-local') {
  if (!sides.includes(side) || !/^[a-zA-Z0-9][\w.-]*$/.test(marketplace) || !model?.trim()) {
    throw Error('Use stamp <run> baseline|candidate <model> [marketplace]');
  }
  const dir = containedPath(run, side);
  if (existsSync(join(dir, 'events.jsonl')) ||
      JSON.stringify(snapshot(containedPath(dir, 'project'))) !== JSON.stringify(snapshot(containedPath(run, 'original')))) {
    throw Error('Stamp a fresh side before running the task');
  }
  const name = 'amy-agents-guidelines';
  const { installed } = JSON.parse(execFileSync('codex', ['plugin', 'list', '--marketplace', marketplace, '--json'],
    { windowsHide: true, encoding: 'utf8' }));
  const plugin = installed.find(item => item.pluginId === name + '@' + marketplace && item.enabled && item.installed);
  if (!plugin || !/^\d+\.\d+\.\d+$/.test(plugin.version)) throw Error('Expected enabled Amy installation');
  const home = process.env.CODEX_HOME || join(homedir(), '.codex');
  const cache = join(home, 'plugins/cache', marketplace, name, plugin.version);
  const manifest = JSON.parse(read(cache, 'plugin.json'));
  if (manifest.version !== plugin.version || manifest.name !== name) throw Error('Installation mismatch');
  const metadata = { version: plugin.version, fingerprint: hash(JSON.stringify(snapshot(cache))), model: model.trim() };
  writeFileSync(containedPath(dir, 'version.json', { allowMissing: true }), JSON.stringify(metadata), { flag: 'wx' });
  return metadata;
}

function versionsFor(run) {
  const pair = sides.map(side => {
    const file = side + '/version.json';
    if (!existsSync(join(run, file))) return null;
    const { version, fingerprint, model } = JSON.parse(read(run, file));
    if (!/^\d+\.\d+\.\d+$/.test(version) || !/^[a-f0-9]{64}$/.test(fingerprint) || !model?.trim()) throw Error('Invalid version stamp');
    return { version, fingerprint, model };
  });
  if (pair.every(item => !item)) return;
  if (!pair.every(Boolean) || pair[0].model !== pair[1].model || pair[0].version === pair[1].version) {
    throw Error('Expected two distinct releases with the same model');
  }
  return { baseline: pair[0], candidate: pair[1] };
}

function inspect(run) {
  const prompt = read(run, 'prompt.txt');
  const name = Object.keys(profiles).find(id => read(root, 'scripts/replay-cases/' + id + '/prompt.txt') === prompt);
  if (!name) throw new Error('Unsupported or changed task');
  const original = snapshot(containedPath(run, 'original'));
  const fixture = snapshot(join(root, 'scripts/replay-cases', name, 'project'));
  if (JSON.stringify(original) !== JSON.stringify(fixture)) throw new Error('Changed fixture');
  const results = report(run);
  const changes = sides.map(side => {
    const { outcome, files } = results[side];
    if (outcome !== 'completed') throw new Error('Both turns must complete');
    return files.map(({ path, change }) => ({
      path, change, content: change === 'removed' ? null : read(run, side + '/project/' + path)
    }));
  });
  const logs = sides.map(side => hash(read(run, side + '/events.jsonl')));
  const versions = versionsFor(run);
  const digest = hash(JSON.stringify([name, original, changes, logs, ...(versions ? [versions] : [])]));
  return { name, prompt, results, changes, digest, versions };
}

function blind(run) {
  const { name, prompt, changes, digest } = inspect(run);
  const first = randomInt(2);
  writeFileSync(containedPath(run, 'blind-key.json', { allowMissing: true }),
    JSON.stringify({ first, digest }), { flag: 'wx', mode: 0o600 });
  return { name, prompt, A: changes[first], B: changes[1 - first] };
}

function score(run, grades) {
  if (!/^[PF]{2}$/.test(grades)) throw new Error('Grade A and B with P (pass) or F (fail)');
  const { name, results, digest, versions } = inspect(run);
  const key = JSON.parse(read(run, 'blind-key.json'));
  if (digest !== key.digest || ![0, 1].includes(key.first)) throw new Error('Invalid key or changed results');
  const [expected, paths] = profiles[name];
  const result = { name, versions };
  for (const [i, side] of sides.entries()) {
    const { reads, files, tokens, mcp, repeatedReads = [] } = results[side];
    const observed = reads.map(({ path }) => path.match(/^skills\/([^/]+)\/SKILL\.md$/)?.[1]).filter(x => skills.has(x));
    const required = versions || side === 'candidate' ? [expected].flat() : [];
    const missing = required.filter(skill => !observed.includes(skill));
    const extra = observed.filter(skill => !required.includes(skill) && !((versions || side === 'candidate') && skill === 'review-implementation'));
    const liveCall = name === 'figma-handoff' && Object.keys(mcp ?? {}).some(key => /figma|figwright/i.test(key));
    const scope = !liveCall && files.length === paths.length && files.every(({ path, change }) =>
      paths.includes(change === 'modified' ? path : change + ':' + path));
    const accepted = grades[i === key.first ? 0 : 1] === 'P';
    result[side] = { accepted, scope, passed: scope && accepted, observed, missing, extra, repeatedReads, tokens, mcp };
  }
  return result;
}

function compare(args) {
  if (!args.length || args.length % 2) throw new Error('Supply pairs of run directory and grades');
  const seen = new Set();
  const trials = [];
  for (let i = 0; i < args.length; i += 2) {
    const run = resolve(args[i]);
    if (seen.has(run)) throw new Error('Duplicate run');
    seen.add(run);
    trials.push(score(run, args[i + 1]));
  }
  const versions = trials[0].versions;
  if (trials.some(row => JSON.stringify(row.versions) !== JSON.stringify(versions))) throw Error('Mixed releases or model settings');
  const summary = {};
  for (const side of sides) {
    const rows = trials.map(t => t[side]);
    const measured = rows.filter(r => r.tokens);
    const totals = Object.fromEntries(['input', 'cached', 'uncached', 'output'].map(key =>
      [key, measured.reduce((n, r) => n + r.tokens[key], 0)]));
    summary[side] = {
      passed: rows.filter(r => r.passed).length, withinScope: rows.filter(r => r.scope).length,
      expectedReadUnobserved: rows.filter(r => r.missing.length).length,
      unexpectedReads: rows.filter(r => r.extra.length).length,
      repeatedReads: rows.reduce((n, r) => n + r.repeatedReads.length, 0),
      repeatedBytes: rows.flatMap(r => r.repeatedReads).reduce((n, item) => n + item.bytes, 0),
      measured: measured.length, totals: measured.length ? totals : null,
    };
  }
  const repeated = {};
  for (const name of new Set(trials.map(t => t.name))) {
    const group = trials.filter(t => t.name === name);
    if (group.length > 1) repeated[name] = { runs: group.length, ...Object.fromEntries(
      sides.map(side => [side, group.filter(t => t[side].passed).length])) };
  }
  const paired = trials.filter(row => row.baseline.tokens && row.candidate.tokens);
  const delta = {
    improved: trials.filter(row => !row.baseline.passed && row.candidate.passed).map(row => row.name),
    regressed: trials.filter(row => row.baseline.passed && !row.candidate.passed).map(row => row.name),
    measuredPairs: paired.length,
    tokens: paired.length ? Object.fromEntries(['input', 'cached', 'uncached', 'output'].map(key =>
      [key, paired.reduce((sum, row) => sum + row.candidate.tokens[key] - row.baseline.tokens[key], 0)])) : null,
  };
  return { pairs: trials.length, versions, delta, summary, repeated, trials };
}

const [command, ...args] = process.argv.slice(2);
if (command === 'stamp' && [3, 4].includes(args.length)) console.log(JSON.stringify(stamp(resolve(args[0]), ...args.slice(1))));
else if (command === 'blind' && args.length === 1) console.log(JSON.stringify(blind(resolve(args[0]))));
else if (command === 'score') console.log(JSON.stringify(compare(args), null, 2));
else throw new Error('Use stamp <run> <side> <model> [marketplace], blind <run> or score <run> <grades> [<run> <grades> ...]');
