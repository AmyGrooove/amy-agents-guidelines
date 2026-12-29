import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { containedPath } from './verifyPlugin.mjs';

export function addedRanges(diff) {
  return [...diff.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)]
    .map(([, start, count]) => [Number(start), Number(start) + Number(count ?? 1)]);
}

export function inspectFile(path, text, ranges, ts) {
  const findings = [];
  function flag(line, rule) {
    if (ranges.some(([from, to]) => line >= from && line < to)) findings.push({ path, line, rule });
  }
  if (path.endsWith('.scss')) {
    const stripped = text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, part => part.replace(/[^\n]/g, ' '));
    for (const [i, line] of stripped.split('\n').entries()) {
      if (/!\s*important\b/i.test(line)) flag(i + 1, 'scss.justify-important');
      if (!/(^|\/)_?(?:tokens|variables)(?:\/|\.|$)/i.test(path) && /:\s*[^;{}]*#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b/i.test(line)) {
        flag(i + 1, 'scss.literal-color');
      }
    }
    return findings;
  }
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const position = offset => source.getLineAndCharacterOfPosition(offset).line + 1;
  for (const error of source.parseDiagnostics) flag(position(error.start), 'ts.parse-error');
  function visit(node) {
    const check = (rule, at = node.getStart(source)) => flag(position(at), rule);
    if (node.kind === ts.SyntaxKind.AnyKeyword) check('ts.explicit-any');
    if (ts.isNonNullExpression(node)) check('ts.non-null', node.end - 1);
    if (ts.isExportDeclaration(node) && !node.exportClause) check('ts.star-export');
    if (ts.isFunctionDeclaration(node) && node.body && !node.asteriskToken) check('ts.prefer-arrow');
    if (ts.isInterfaceDeclaration(node) && !/^I[A-Z]/.test(node.name.text)) check('ts.interface-name', node.name.getStart(source));
    if (ts.isTypeAliasDeclaration(node) && !/^T[A-Z]/.test(node.name.text)) check('ts.type-name', node.name.getStart(source));
    if (ts.isIfStatement(node)) {
      if (!ts.isBlock(node.thenStatement)) check('ts.braces', node.thenStatement.getStart(source));
      if (node.elseStatement && !ts.isBlock(node.elseStatement) && !ts.isIfStatement(node.elseStatement)) {
        check('ts.braces', node.elseStatement.getStart(source));
      }
    }
    if (ts.isIterationStatement(node, false) && !ts.isBlock(node.statement)) check('ts.braces', node.statement.getStart(source));
    ts.forEachChild(node, visit);
  }
  visit(source);
  return findings;
}

export function checkChanges(directory, files) {
  const cwd = resolve(directory);
  const git = (...args) => execFileSync('git', ['--literal-pathspecs', ...args], {
    cwd, encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024
  });
  const list = (...args) => git(...args, '-z', '--', ...files).split('\0').filter(Boolean);
  const untracked = new Set(list('ls-files', '--others', '--exclude-standard'));
  const diff = ['diff', '--no-ext-diff', '--no-textconv', '--no-renames', '--relative', '--diff-filter=AM', 'HEAD'];
  const head = spawnSync('git', ['rev-parse', '--verify', '--quiet', 'HEAD'], { cwd, windowsHide: true });
  if (head.status === 1) {
    const deleted = new Set(list('ls-files', '--deleted'));
    for (const path of list('ls-files', '--cached')) if (!deleted.has(path)) untracked.add(path);
  }
  const tracked = head.status === 1 ? [] : list(...diff, '--name-only');
  const result = { checked: 0, findings: [], skipped: [] };
  for (const path of new Set([...tracked, ...untracked])) {
    if (!/\.(?:[cm]?tsx?|scss)$/.test(path) || /(^|\/)(?:node_modules|dist|build|coverage)\//.test(path)) continue;
    const file = containedPath(cwd, path);
    let ts;
    if (!path.endsWith('.scss')) {
      try { ts = createRequire(file)('typescript'); }
      catch (error) {
        if (error.code !== 'MODULE_NOT_FOUND') throw error;
        result.skipped.push({ path, reason: 'typescript unavailable' });
        continue;
      }
    }
    const ranges = untracked.has(path) ? [[1, Infinity]] : addedRanges(git(...diff, '-U0', '--', path));
    result.findings.push(...inspectFile(path, readFileSync(file, 'utf8'), ranges, ts));
    result.checked++;
  }
  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [directory, ...files] = process.argv.slice(2);
  if (!directory) throw Error('Usage: node scripts/checkChanges.mjs <trusted-git-project> [relative-path ...]');
  const result = checkChanges(directory, files);
  console.log(JSON.stringify(result, null, 2));
  if (result.skipped.length) process.exitCode = 2;
}
