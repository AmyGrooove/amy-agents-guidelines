import { randomInt } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { report } from './behavioralReplay.mjs';
import { hash, root } from './evaluateRouting.mjs';
import { snapshot } from './verifyInstalledPlugin.mjs';
import { containedPath } from './verifyPlugin.mjs';

const profiles = {
  'react-card': ['develop-react-component-and-private-hooks', ['UserCard.tsx']],
  'shared-hook': ['develop-standalone-react-hook', ['useWindowWidth.ts']],
  'query-locale': ['develop-tanstack-query-api', ['Profile.tsx', 'profileKeys.ts', 'useProfile.ts']],
  'mongoose-index': ['develop-mongoose-entity', ['notice.schema.ts']],
};
const skills = new Set(Object.keys(snapshot(join(root, 'skills')))
  .filter(path => /^[^/]+\/SKILL\.md$/.test(path)).map(path => path.split('/')[0]));
const read = (dir, path) => readFileSync(containedPath(dir, path), 'utf8');
const sides = ['baseline', 'candidate'];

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
  const digest = hash(JSON.stringify([name, original, changes, logs]));
  return { name, prompt, results, changes, digest };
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
  const { name, results, digest } = inspect(run);
  const key = JSON.parse(read(run, 'blind-key.json'));
  if (digest !== key.digest || ![0, 1].includes(key.first)) throw new Error('Invalid key or changed results');
  const [expected, paths] = profiles[name];
  const result = { name };
  for (const [i, side] of sides.entries()) {
    const { reads, files, tokens, mcp, repeatedReads = [] } = results[side];
    const observed = reads.map(({ path }) => path.match(/^skills\/([^/]+)\/SKILL\.md$/)?.[1]).filter(x => skills.has(x));
    const required = side === 'candidate' ? [expected] : [];
    const missing = required.filter(skill => !observed.includes(skill));
    const extra = observed.filter(skill => !required.includes(skill) && !(side === 'candidate' && skill === 'review-implementation'));
    const scope = files.length === paths.length && files.every(file => file.change === 'modified' && paths.includes(file.path));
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
  return { pairs: trials.length, summary, repeated, trials };
}

const [command, ...args] = process.argv.slice(2);
if (command === 'blind' && args.length === 1) console.log(JSON.stringify(blind(resolve(args[0]))));
else if (command === 'score') console.log(JSON.stringify(compare(args), null, 2));
else throw new Error('Use blind <run> or score <run> <grades> [<run> <grades> ...]');
