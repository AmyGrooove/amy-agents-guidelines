import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { prepare, report } from '../behavioralReplay.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

for (const [name, files] of Object.entries({
  'figma-handoff': ['handoff.md'],
  'design-layout': ['global.scss'],
  'agent-doc-names': ['agents/index.md', 'agents/accountAlerts.md'],
})) test('blind scoring checks both file scopes for ' + name, t => {
  const { directory } = fixture(t);
  const { run } = prepare(fileURLToPath(new URL('../replay-cases/' + name, import.meta.url)), directory);
  const project = join(run, 'candidate', 'project');
  for (const file of files) writeFileSync(join(project, file), 'changed');
  if (name === 'agent-doc-names') renameSync(join(project, 'agents/dailyReport.md'), join(project, 'agents/weeklyReport.md'));
  for (const side of ['baseline', 'candidate']) {
    writeFileSync(join(run, side, 'events.jsonl'), JSON.stringify({ type: 'turn.completed' }));
  }
  const script = fileURLToPath(new URL('../compareReplays.mjs', import.meta.url));
  const compare = (...args) => JSON.parse(execFileSync(process.execPath, [script, ...args], { windowsHide: true }));
  compare('blind', run);
  const { summary } = compare('score', run, 'PP');
  assert.equal(summary.baseline.passed, 0);
  assert.equal(summary.candidate.passed, 1);
});

test('versioned blind pairs compare matched usage and reject tampering', t => {
  const { directory } = fixture(t);
  const { run } = prepare(fileURLToPath(new URL('../replay-cases/shared-hook', import.meta.url)), directory);
  const script = fileURLToPath(new URL('../compareReplays.mjs', import.meta.url));
  const compare = (...args) => JSON.parse(execFileSync(process.execPath, [script, ...args], { windowsHide: true, stdio: 'pipe' }));
  const stamp = (side, version, model) => writeFileSync(join(run, side, 'version.json'), JSON.stringify({
    model, version, fingerprint: 'a'.repeat(64)
  }));
  for (const [side, input] of [['baseline', 90], ['candidate', 70]]) {
    writeFileSync(join(run, side, 'events.jsonl'), JSON.stringify({
      type: 'turn.completed', usage: { input_tokens: input, cached_input_tokens: 10, output_tokens: 30 }
    }));
  }
  stamp('baseline', '1.0.0', 'same');
  assert.throws(() => compare('blind', run), /distinct releases/);
  stamp('candidate', '2.0.0', 'different');
  assert.throws(() => compare('blind', run), /same model/);
  stamp('candidate', '2.0.0', 'same');
  writeFileSync(join(run, 'candidate/project/useWindowWidth.ts'), 'changed');
  assert.equal(compare('blind', run).versions, undefined);
  const result = compare('score', run, 'PP');
  assert.equal(result.versions.baseline.version, '1.0.0');
  assert.deepEqual(result.delta.improved, ['shared-hook']);
  assert.deepEqual(result.delta.tokens, { input: -20, cached: 0, uncached: -20, output: 0 });
  stamp('candidate', '2.0.1', 'same');
  assert.throws(() => compare('score', run, 'PP'), /changed results/);
});

function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(), 'amy-replay-test-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const source = join(directory, 'fixture');
  mkdirSync(join(source, 'project'), { recursive: true });
  writeFileSync(join(source, 'prompt.txt'), 'Rename the example');
  writeFileSync(join(source, 'project', 'old.md'), 'Original');
  writeFileSync(join(source, 'project', '__proto__'), 'Ordinary file');
  return { directory, source };
}

test('paired replay reports isolated changes and successful observed reads', (t) => {
  const { directory, source } = fixture(t);
  const { run } = prepare(source, directory);
  const candidate = join(run, 'candidate');
  renameSync(join(candidate, 'project', 'old.md'), join(candidate, 'project', 'new.md'));
  rmSync(join(candidate, 'project', '__proto__'));
  const command = 'Get-Content C:\\example\\skills\\a-skill\\SKILL.md';
  const events = [
    { type: 'item.completed', item: { type: 'command_execution', exit_code: 1, command: command.replace('a-skill', 'missed'), aggregated_output: 'error' } },
    { type: 'item.completed', item: { type: 'command_execution', exit_code: 0, command, aggregated_output: '# Skill' } },
    { type: 'item.completed', item: { type: 'mcp_tool_call', status: 'completed', tool: 'read_text', arguments: { path: '/references/shared/workflow.md' } } },
    { type: 'turn.completed' },
  ];
  writeFileSync(join(candidate, 'events.jsonl'), '\uFEFF' + events.map(event => JSON.stringify(event)).join('\r\n'));
  assert.deepEqual(report(run), {
    baseline: { outcome: 'missing', reads: [], invalidLines: [], files: [] },
    candidate: {
      outcome: 'completed',
      reads: [{ path: 'skills/a-skill/SKILL.md', line: 2 }, { path: 'references/shared/workflow.md', line: 3 }],
      invalidLines: [],
      files: [{ path: '__proto__', change: 'removed' }, { path: 'new.md', change: 'added' }, { path: 'old.md', change: 'removed' }],
    },
  });
});

test('a malformed log remains incomplete after a completion event', (t) => {
  const { directory, source } = fixture(t);
  const { run } = prepare(source, directory);
  writeFileSync(join(run, 'candidate', 'events.jsonl'), '{\n{"type":"turn.completed"}\n');
  const { candidate } = report(run);
  assert.equal(candidate.outcome, 'incomplete');
  assert.deepEqual(candidate.invalidLines, [1]);
});

test('paired replay separates cached input and omits inconsistent usage', (t) => {
  const { directory, source } = fixture(t);
  const { run } = prepare(source, directory);
  for (const [mode, cached] of [['baseline', 101], ['candidate', 70]]) {
    writeFileSync(join(run, mode, 'events.jsonl'), JSON.stringify({
      type: 'turn.completed',
      usage: { input_tokens: 100, cached_input_tokens: cached, output_tokens: 12 },
    }));
  }
  const { baseline, candidate } = report(run);
  assert.equal(baseline.tokens, undefined);
  assert.deepEqual(candidate.tokens, { input: 100, cached: 70, uncached: 30, output: 12 });
});

test('fixture cannot contain the destination directory', (t) => {
  const { source } = fixture(t);
  const target = join(source, '..output');
  mkdirSync(target);
  assert.throws(() => prepare(source, target), /outside the fixture/);
});
