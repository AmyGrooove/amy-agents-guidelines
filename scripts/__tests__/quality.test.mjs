import assert from 'node:assert/strict';
import { test } from 'node:test';
import { audit, compareRules, repeatedFeedback } from '../auditGuidance.mjs';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addedRanges, inspectFile } from '../checkChanges.mjs';

test('guidance audit pairs prohibitions and direct duplicates across files', () => {
  const findings = compareRules({
    skill: '- Always reuse existing components.\nKeep the state in its owner.\n~~~\nNever call this function.\n~~~',
    reference: 'Do not reuse existing components. Keep the state in its owner.\nCall this function.',
  });
  assert.deepEqual(findings.map(item => item.kind), ['conflict', 'duplicate']);
  assert.deepEqual(findings[0].entries.map(item => item.line), [1, 1]);
  assert.deepEqual(compareRules({ a: 'Use only local styles.', b: 'Never use only local styles in tests.' }), []);
});

test('feedback aggregates by owner and issue without publishing unstructured content', () => {
  const result = repeatedFeedback({
    a: '- [author-scss/color x2] New color | Use tokens | No literal\n- Legacy note',
    b: '- [author-scss/color] New color | Use tokens | No literal\n- [author-scss/font] Font | Use scale | Match size\n- Legacy note'
  }, new Set(['author-scss']));
  assert.equal(result.repeated.length, 1);
  assert.equal(result.repeated[0].count, 3);
  assert.deepEqual(result.repeated[0].proposals, [{ when: 'New color', instruction: 'Use tokens', verify: 'No literal' }]);
  assert.equal(result.duplicateNotes.length, 1);
  assert.ok(!JSON.stringify(result).includes('Legacy note'));
});

test('repeated feedback suggests a matching skill location', t => {
  const dir = mkdtempSync(join(tmpdir(), 'amy-notes-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'feedback.md');
  writeFileSync(file, '- [author-scss/sample x2] Shared tokens | Inspect existing tokens and mixins | Check consumers');
  const result = audit([file, file]).repeated.find(issue => issue.key === 'author-scss/sample');
  assert.equal(result.count, 2);
  assert.equal(result.owner, 'skills/author-scss/SKILL.md');
  assert.ok(result.proposals[0].reviewLine > 4);
});

test('check only added SCSS lines, ignore comments, strings and token definitions', () => {
  const ranges = addedRanges('@@ -1,2 +1,0 @@\n@@ -3 +2,3 @@\n@@ -7 +6 @@');
  const text = 'color: #aaa;\n/* color: #fee; */\ncontent: "!important";\ncolor: #fac;\ncolor: #123;\ncolor: red !important;';
  assert.deepEqual(inspectFile('a.scss', text, ranges).map(item => item.line), [4, 6]);
  assert.deepEqual(inspectFile('styles/_variables.scss', text, ranges).map(item => item.line), [6]);
});
