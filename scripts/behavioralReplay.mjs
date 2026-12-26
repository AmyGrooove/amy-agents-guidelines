import { copyFileSync, lstatSync, mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { snapshot } from './verifyInstalledPlugin.mjs';
import { containedPath } from './verifyPlugin.mjs';

const conditions = ['baseline', 'candidate'];

function regularFile(root, name) {
  const file = containedPath(root, name);
  if (!lstatSync(file).isFile()) throw new Error('Expected a regular file: ' + name);
  return file;
}

function copyProject(source, target, files) {
  mkdirSync(target);
  for (const file of files) {
    const destination = join(target, file);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(regularFile(source, file), destination);
  }
}

export function prepare(fixture, parent) {
  fixture = resolve(fixture);
  parent = resolve(parent);
  const location = relative(fixture, parent);
  if (!isAbsolute(location) && location.split(/[\\/]/)[0] !== '..') {
    throw new Error('Use an output directory outside the fixture');
  }
  containedPath(parent, parent);
  const source = containedPath(fixture, 'project');
  const prompt = regularFile(fixture, 'prompt.txt');
  const files = Object.keys(snapshot(source));
  if (!files.length || !readFileSync(prompt, 'utf8').trim()) throw new Error('Fixture project and prompt must be nonempty');

  const run = mkdtempSync(join(parent, 'amy-replay-'));
  try {
    copyFileSync(prompt, join(run, 'prompt.txt'));
    const original = join(run, 'original');
    copyProject(source, original, files);
    for (const condition of conditions) {
      const directory = join(run, condition);
      mkdirSync(directory);
      copyProject(original, join(directory, 'project'), files);
    }
    return { run };
  } catch (error) {
    rmSync(containedPath(parent, run), { recursive: true, force: true });
    throw error;
  }
}

function readEvidence(item) {
  if (item?.type === 'mcp_tool_call' && item.status === 'completed' && !item.error && !item.result?.is_error && !item.result?.isError && ['read_file', 'read_text'].includes(item.tool)) {
    return item.arguments?.path ?? item.arguments?.file_path ?? '';
  }
  if (item?.type === 'command_execution' && item.exit_code === 0 && item.aggregated_output?.trim()) {
    const command = item.command ?? '';
    if (/\b(?:Get-Content|cat|sed\s+-n)\s/i.test(command)) return command;
  }
  return '';
}

function sessionEvidence(directory) {
  let log;
  try {
    log = readFileSync(regularFile(directory, 'events.jsonl'), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return { outcome: 'missing', reads: [], invalidLines: [] };
    throw error;
  }

  const reads = new Map();
  const lastText = new Map();
  const repeatedReads = [];
  const mcp = new Map();
  let turns = 0;
  const invalidLines = [];
  let outcome = 'incomplete';
  let usage;
  for (const [index, raw] of log.replace(/^\uFEFF/, '').split(/\r?\n/).entries()) {
    if (!raw.trim()) continue;
    let event;
    try { event = JSON.parse(raw); } catch { invalidLines.push(index + 1); continue; }
    if (event?.type === 'turn.failed' || event?.type === 'turn.completed') turns++;
    if (event?.type === 'turn.failed') outcome = 'failed';
    if (event?.type === 'turn.completed') {
      outcome = 'completed';
      usage = event.usage;
    }
    if (event?.type !== 'item.completed') continue;
    const item = event.item;
    if (item?.type === 'mcp_tool_call' && item.status === 'completed' && !item.error &&
        !item.result?.is_error && !item.result?.isError && Array.isArray(item.result?.content)) {
      const key = item.server + '/' + item.tool;
      const stats = mcp.get(key) ?? { calls: 0, textBytes: 0, images: 0 };
      stats.calls++;
      for (const block of item.result.content) {
        if (block?.type === 'text' && typeof block.text === 'string') stats.textBytes += Buffer.byteLength(block.text);
        if (block?.type === 'image') stats.images++;
      }
      mcp.set(key, stats);
    }
    const evidence = readEvidence(item);
    if (!evidence || typeof evidence !== 'string') continue;
    const paths = evidence.replaceAll('\\', '/').replace(/\/{2,}/g, '/').match(/(?:skills\/[a-z0-9-]+\/SKILL\.md|(?:skills\/[a-z0-9-]+\/)?references\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.md)\b/g) ?? [];
    for (const path of paths) {
      if (!reads.has(path)) reads.set(path, index + 1);
    }
    if (paths.length !== 1) continue;
    const [path] = paths;
    const content = item.result?.content;
    const text = item.type === 'command_execution' ? item.aggregated_output
      : Array.isArray(content) ? content.filter(block => block?.type === 'text').map(block => block.text).join('\n') : '';
    if (!text.trim()) continue;
    const previous = lastText.get(path);
    if (previous?.text === text) {
      repeatedReads.push({ path, previousLine: previous.line, line: index + 1, bytes: Buffer.byteLength(text) });
    }
    lastText.set(path, { text, line: index + 1 });
  }
  if ((turns !== 1 || invalidLines.length) && outcome === 'completed') outcome = 'incomplete';
  const result = { outcome, reads: [...reads].map(([path, line]) => ({ path, line })), invalidLines };
  if (repeatedReads.length) result.repeatedReads = repeatedReads;
  if (mcp.size) result.mcp = Object.fromEntries(mcp);
  if (outcome === 'completed' && usage) {
    const { input_tokens: input, cached_input_tokens: cached, output_tokens: output } = usage;
    if ([input, cached, output].every(value => Number.isSafeInteger(value) && value >= 0) && cached <= input) {
      result.tokens = { input, cached, uncached: input - cached, output };
    }
  }
  return result;
}

export function report(run) {
  run = resolve(run);
  const original = snapshot(containedPath(run, 'original'));
  return Object.fromEntries(conditions.map(condition => {
    const directory = containedPath(run, condition);
    const current = snapshot(containedPath(directory, 'project'));
    const paths = [...new Set([...Object.keys(original), ...Object.keys(current)])].sort();
    const files = paths.filter(path => original[path] !== current[path]).map(path => ({
      path,
      change: !Object.hasOwn(original, path) ? 'added' : !Object.hasOwn(current, path) ? 'removed' : 'modified',
    }));
    return [condition, { ...sessionEvidence(directory), files }];
  }));
}

function main([command, input, parent, ...extra]) {
  if (command === 'prepare' && input && parent && !extra.length) return prepare(input, parent);
  if (command === 'report' && input && !parent) return report(input);
  throw new Error('Usage: prepare <fixture-directory> <output-parent> | report <run-directory>');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(JSON.stringify(main(process.argv.slice(2)), null, 2)); }
  catch (error) { console.error('Behavioral replay failed: ' + error.message); process.exitCode = 1; }
}
