import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { hash, loadSuite, root } from './evaluateRouting.mjs';
import { containedPath } from './verifyPlugin.mjs';

// Ordinary text only. Pattern and dictionary digest from openai/tiktoken, o200k_base.
function tokenCounter(path) {
  const data = readFileSync(path);
  if (hash(data) !== '446a9538cb6c348e3516120d7c08b09f57c36495e2acfffe59a5bf8b0cfb1a2d') {
    throw new Error('Expected the original o200k_base.tiktoken dictionary');
  }
  const ranks = new Map();
  for (const line of data.toString('ascii').trim().split('\n')) {
    const [bytes, rank] = line.split(' ');
    ranks.set(Buffer.from(bytes, 'base64').toString('latin1'), Number(rank));
  }
  const pieces = /[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?:'[sStTmMdD]|'[rR][eE]|'[vV][eE]|'[lL][lL])?|[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]+[\p{Ll}\p{Lm}\p{Lo}\p{M}]*(?:'[sStTmMdD]|'[rR][eE]|'[vV][eE]|'[lL][lL])?|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n/]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu;
  const counts = new Map();
  function countPiece(piece) {
    if (counts.has(piece)) return counts.get(piece);
    const parts = Buffer.from(piece).toString('latin1').split('');
    while (parts.length > 1) {
      let best = Infinity;
      let at = -1;
      for (let i = 0; i + 1 < parts.length; i++) {
        const rank = ranks.get(parts[i] + parts[i + 1]);
        if (rank < best) {
          best = rank;
          at = i;
        }
      }
      if (at < 0) break;
      parts.splice(at, 2, parts[at] + parts[at + 1]);
    }
    counts.set(piece, parts.length);
    return parts.length;
  }
  return text => (text.match(pieces) ?? []).reduce((n, piece) => n + countPiece(piece), 0);
}

const skill = name => 'skills/' + name + '/SKILL.md';
const workflow = 'references/shared/workflow-and-authority.md';
const react = 'references/frontend/react.md';
const profiles = {
  'mongoose-index': [skill('develop-mongoose-entity'), 'references/backend/mongoose.md'],
  'react-card/test': [skill('author-explicitly-requested-test-files'), 'references/shared/testing.md'],
  'shared-hook': [skill('develop-standalone-react-hook'), react],
  'react-card': [skill('develop-react-component-and-private-hooks'), react],
  'agent-doc-names': [skill('document-agent-context')],
  'nest-limit': [skill('develop-nest-endpoint'), 'references/backend/nest.md', 'references/backend/backend-contracts.md',
    'references/shared/typescript-and-objects.md', 'references/shared/project-architecture.md'],
};

function measure(directory, count) {
  const { skills, cases } = loadSuite(directory);
  const read = file => readFileSync(containedPath(directory, file), 'utf8').replaceAll('\r\n', '\n');
  const figma = cases.find(item => item.id === 'figma-build-01').contract;
  const bundles = { ...profiles, 'figma-build-01': [...figma.decisions[0].selectedSkills.map(skill), ...figma.requiredReads] };
  const tokens = file => count(read(file));
  const totals = {};
  for (const [name, files] of Object.entries(bundles)) {
    totals[name] = [...new Set([workflow, ...files])].reduce((n, file) => n + tokens(file), 0);
  }
  return {
    version: JSON.parse(read('plugin.json')).version,
    encoding: 'o200k_base', modelBehaviorEvaluated: false,
    descriptions: skills.reduce((n, item) => n + count(item.description), 0),
    workflow: tokens(workflow), review: tokens(skill('review-implementation')), fullFileProfiles: totals,
  };
}

const args = process.argv.slice(2);
const check = args[0] === '--check';
if (check) args.shift();
const [dictionary, directory = root] = args;
if (!dictionary || args.length > 2) throw new Error('Usage: node scripts/measureGuidance.mjs [--check] o200k_base.tiktoken [plugin-root]');
const result = measure(resolve(directory), tokenCounter(dictionary));
if (check) {
  const { baseline, limits } = JSON.parse(readFileSync(new URL('./guidance-budgets.json', import.meta.url), 'utf8'));
  const { descriptions, workflow, review, fullFileProfiles } = result;
  const actual = { descriptions, workflow, review, ...fullFileProfiles };
  const exceeded = [];
  for (const key of new Set([...Object.keys(actual), ...Object.keys(limits)])) {
    if (!Number.isSafeInteger(limits[key]) || limits[key] <= 0 || !Object.hasOwn(actual, key)) {
      throw new Error('Invalid or missing budget profile: ' + key);
    }
    if (actual[key] > limits[key]) exceeded.push({ key, limit: limits[key], growth: actual[key] - limits[key] });
  }
  result.budget = { baseline, exceeded };
  if (exceeded.length) process.exitCode = 1;
}
console.log(JSON.stringify(result, null, 2));
