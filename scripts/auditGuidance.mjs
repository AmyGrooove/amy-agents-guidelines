import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { root } from './evaluateRouting.mjs';
import { snapshot } from './verifyInstalledPlugin.mjs';

const normalize = text => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  .replace(/[*\x60]/g, '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!]$/, '');

export function compareRules(documents) {
  const groups = new Map();
  for (const [file, body] of Object.entries(documents)) {
    let fenced = false;
    for (const [index, raw] of body.split(/\r?\n/).entries()) {
      if (/^\s*(?:\x60{3}|~~~)/.test(raw)) fenced = !fenced;
      if (fenced || /^\s*(?:#|\||>|---|name:|description:)/.test(raw)) continue;
      const line = raw.replace(/^\s*(?:[-*+]|\d+\.)\s+/, '');
      for (const sentence of line.split(/(?<=[.!?])\s+(?=[A-Z])/)) {
        const rule = normalize(sentence);
        if (!rule || (rule === 'follow the shared workflow once' && sentence.includes('workflow-and-authority.md'))) continue;
        const negative = /^(?:never|do not|don't|avoid|must not) /.test(rule) || /\bmust not\b/.test(rule);
        const key = rule.replace(/^(?:always|never|do not|don't|avoid|must not|must) /, '').replace(/\bmust not\b/, 'must');
        if (key.split(' ').length < 2) continue;
        const entries = groups.get(key) ?? [];
        entries.push({ file, line: index + 1, negative });
        groups.set(key, entries);
      }
    }
  }
  const findings = [];
  for (const [key, entries] of groups) {
    if (new Set(entries.map(item => item.file)).size < 2) continue;
    const conflict = new Set(entries.map(item => item.negative)).size > 1;
    if (conflict || key.split(' ').length >= 5) findings.push({ kind: conflict ? 'conflict' : 'duplicate', entries });
  }
  return findings;
}

export function repeatedFeedback(files, skills) {
  const groups = new Map();
  const unstructured = [];
  const legacy = new Map();
  for (const [file, body] of Object.entries(files)) {
    for (const [index, line] of body.split(/\r?\n/).entries()) {
      if (!/^\s*[-*] /.test(line)) continue;
      const match = line.match(/^\s*[-*] \[([a-z0-9-]+)\/([a-z0-9-]+)(?: x([1-9]\d*))?\] (.+?) \| (.+?) \| (.+)$/);
      const location = { file, line: index + 1 };
      if (!match || !skills.has(match[1]) || !Number.isSafeInteger(Number(match[3] ?? 1))) {
        unstructured.push(location);
        const key = normalize(line.replace(/^\s*[-*] /, ''));
        if (key) legacy.set(key, [...(legacy.get(key) ?? []), location]);
        continue;
      }
      const [, skill, id, count, trigger, change, check] = match;
      const key = skill + '/' + id;
      const group = groups.get(key) ?? { key, owner: 'skills/' + skill + '/SKILL.md', count: 0, sources: [], proposals: [] };
      group.count += Number(count ?? 1);
      group.sources.push(location);
      if (!group.proposals.some(p => p.when === trigger && p.instruction === change && p.verify === check)) {
        group.proposals.push({ when: trigger, instruction: change, verify: check });
      }
      groups.set(key, group);
    }
  }
  const repeated = [...groups.values()].filter(item => item.count > 1);
  return { repeated, unstructured, duplicateNotes: [...legacy.values()].filter(items => items.length > 1) };
}

export function audit(paths = []) {
  const documents = {};
  const skills = new Set();
  for (const folder of ['skills', 'references']) {
    for (const path of Object.keys(snapshot(join(root, folder)))) {
      if (!path.endsWith('.md') || path === 'shared/routing-evaluation.md') continue;
      if (folder === 'skills' && path.endsWith('/SKILL.md')) skills.add(path.split('/')[0]);
      documents[folder + '/' + path] = readFileSync(join(root, folder, path), 'utf8');
    }
  }
  const files = [...new Set([join(root, 'plugin-feedback.md'), ...paths.map(path => resolve(path))])];
  const notes = Object.fromEntries(files.map(path => [path, readFileSync(path, 'utf8')]));
  const feedback = repeatedFeedback(notes, skills);
  for (const issue of feedback.repeated) {
    const lines = documents[issue.owner].split(/\r?\n/);
    for (const proposal of issue.proposals) {
      const words = new Set(normalize(proposal.when + ' ' + proposal.instruction).match(/[\p{L}\d-]{4,}/gu));
      const candidates = lines.map((line, index) => {
        const terms = new Set(normalize(line).match(/[\p{L}\d-]{4,}/gu));
        return { line: index + 1, overlap: [...terms].filter(term => words.has(term)).length };
      }).filter(item => item.line > 4 && item.overlap >= 2).sort((a, b) => b.overlap - a.overlap);
      if (candidates.length) proposal.reviewLine = candidates[0].line;
      proposal.action = candidates.length ? 'Clarify the matching instruction and its check' : 'Review trigger coverage and add the missing check';
    }
  }
  return { documents: Object.keys(documents).length, findings: compareRules(documents), ...feedback };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(audit(process.argv.slice(2)), null, 2));
}
