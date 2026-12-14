import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { prepare, report } from '../behavioralReplay.mjs';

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
