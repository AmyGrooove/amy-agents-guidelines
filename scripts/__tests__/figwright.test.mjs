import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { test } from 'node:test';
import { check, inspectLayout } from '../../figwright/check.mjs';

const file = { sessionId: 'session', fileName: 'Demo', currentPage: { id: '1', name: 'Home' } };
const frame = { id: '1:2', type: 'FRAME', width: 100, height: 40, layout: { mode: 'HORIZONTAL' } };
const child = { id: '1:3', type: 'INSTANCE', x: 0, y: 0, width: 20, height: 20 };

test('standalone diagnostics report invalid port and absent packages without installing', t => {
  const directory = mkdtempSync(join(tmpdir(), 'amy-doctor-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const script = fileURLToPath(new URL('../../figwright/runtime.mjs', import.meta.url));
  const result = JSON.parse(execFileSync(process.execPath, [script], {
    env: { ...process.env, PLUGIN_DATA: directory, FIGWRIGHT_PORT: '70000' }, windowsHide: true
  }));
  assert.equal(result.listener, 'invalid');
  assert.equal(result.entryPresent, false);
  assert.ok(result.missing.includes('node_modules/@figwright/mcp'));
  assert.equal(result.node, process.version);
});

test('amy_figma_check reports the connection without requiring a selected file', async () => {
  const replies = { ping: { ok: true }, list_files: { files: [] } };
  const [block] = await check({}, name => replies[name]);
  assert.deepEqual(JSON.parse(block.text), { connection: { ok: true }, files: [] });
});

test('amy_figma_check rejects invalid arguments before calling Figwright', async () => {
  for (const args of [{ diagnostics: 1 }, { diagnostics: true, nodeId: '1' }, { nodeId: ' ' }, { screenshot: true }, { screenshot: 1 }, { extra: true }]) {
    await assert.rejects(check(args, assert.fail, assert.fail), /Expected optional nodeId/);
  }
});

test('diagnostics distinguish bound, ambiguous and disconnected sessions', async () => {
  const other = { ...file, sessionId: 'other' };
  for (const files of [[], [file], [file, other], [file, { ...other, bound: true }]]) {
    const [block] = await check({ diagnostics: true }, name => name === 'ping' ? { hop: 'e2e' } : { files },
      assert.fail, assert.fail, () => ({ actions: [], port: 3055 }));
    const { diagnostics } = JSON.parse(block.text);
    assert.equal(diagnostics.port, 3055);
    assert.equal(diagnostics.activeFile?.sessionId, files.length === 1 ? 'session' : files[1]?.bound ? 'other' : undefined);
    assert.equal(diagnostics.actions.length, diagnostics.activeFile ? 0 : 1);
  }
});

test('diagnostics retain local results when both live reads fail', async () => {
  const [block] = await check({ diagnostics: true }, async name => { throw Error(name); },
    assert.fail, assert.fail, () => ({ actions: ['npm'] }));
  const result = JSON.parse(block.text);
  assert.equal(result.connection.pingError, 'ping');
  assert.equal(result.listFilesError, 'list_files');
  assert.equal(result.diagnostics.activeFile, null);
  assert.equal(result.diagnostics.actions.length, 3);
});

test('amy_figma_check distinguishes overflow, clipped bounds and rounded corners', () => {
  for (const [x, clipsContent, reason] of [
    [-1, false, 'overflow'], [-1, true, 'clipped bounds'], [0, true, 'rounded clip risk']
  ]) {
    const result = inspectLayout({ ...frame, clipsContent, cornerRadius: 8, children: [{ ...child, x }] });
    assert.equal(result.findings, 1);
    assert.equal(result.risks[0].reason, reason);
    assert.equal(result.risks[0].id, child.id);
  }
});

test('amy_figma_check skips hidden subtrees and excludes rotated and absolute bounds', () => {
  const text = { id: '1:4', type: 'TEXT', maxLines: 2 };
  const result = inspectLayout({ ...frame, children: [
    { ...child, x: -0.5, children: [text] },
    { ...child, x: -10, visible: false, children: [text] },
    { ...child, x: -10, opacity: 0 },
    { ...child, x: -10, rotation: 90 },
    { ...child, x: -10, layoutPositioning: 'ABSOLUTE' }
  ] });
  assert.equal(result.instances, 3);
  assert.equal(result.checkedBounds, 1);
  assert.equal(result.findings, 0);
  assert.deepEqual(result.textLimits.map(item => [item.id, item.maxLines]), [[text.id, 2]]);
});

test('amy_figma_check returns the requested screenshot and discards results after a page switch', async () => {
  const image = { type: 'image', mimeType: 'image/png', data: 'fixture' };
  const args = { nodeId: frame.id, screenshot: true };
  const read = (name, params) => {
    assert.equal(name, 'get_node');
    assert.deepEqual(params, { nodeId: frame.id });
    return { node: frame };
  };
  const render = id => {
    assert.equal(id, frame.id);
    return image;
  };
  const [summary, screenshot] = await check(args, read, () => file, render);
  assert.equal(JSON.parse(summary.text).file, file.fileName);
  assert.deepEqual(screenshot, image);
  const files = [file, { ...file, currentPage: { id: '2' } }];
  await assert.rejects(check(args, read, () => files.shift(), render), /page changed/);
});

// Keep the adapter's stdio protocol and disk cache, replacing only the npm-backed runtime.
function startAdapter(t, replies) {
  const root = mkdtempSync(join(tmpdir(), 'amy-figwright-'));
  let stop;
  t.after(async () => {
    try {
      await stop?.();
    } finally {
      rmSync(root, { recursive: true, force: true, maxRetries: 3 });
    }
  });
  for (const name of ['context.mjs', 'check.mjs', 'indexPage.mjs']) {
    copyFileSync(new URL('../../figwright/' + name, import.meta.url), join(root, name));
  }
  writeFileSync(join(root, 'runtime.mjs'), `
    export const data = process.cwd();
    export const serverPath = () => 'server.mjs';
  `);
  writeFileSync(join(root, 'replies.json'), JSON.stringify(replies));
  copyFileSync(new URL('./fixtures/figwrightServer.mjs', import.meta.url), join(root, 'server.mjs'));
  const adapter = spawn(process.execPath, ['context.mjs'], { cwd: root, windowsHide: true, timeout: 10000 });
  const closed = once(adapter, 'close');
  const lines = createInterface({ input: adapter.stdout })[Symbol.asyncIterator]();
  let diagnostics = '';
  adapter.stderr.on('data', chunk => { diagnostics += chunk; });
  stop = async () => {
    adapter.stdin.end();
    const [code] = await closed;
    assert.equal(code, 0, diagnostics);
  };
  let id = 0;
  return async args => {
    const params = { name: 'design_index', arguments: args };
    adapter.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: ++id, method: 'tools/call', params }) + '\n');
    const line = await lines.next();
    assert.ok(!line.done, diagnostics);
    const response = JSON.parse(line.value);
    assert.equal(response.id, id);
    const value = JSON.parse(response.result.content[0].text);
    assert.equal(Boolean(response.result.isError), Boolean(value.error));
    return value;
  };
}

const target = ['list_files', {}, { files: [file] }];
const components = Array.from({ length: 13 }, (_, i) => ({
  id: 'c' + i, parentId: 'set', name: 'Size=' + i, variantProperties: { Size: String(i) }
}));
const scan = [
  target,
  ['get_pages', {}, { pages: [file.currentPage, { id: '2', name: 'Archive' }] }],
  ['get_variable_defs', {}, { collections: [], variables: [] }],
  ['get_styles', {}, { paints: [{ id: 'paint', name: 'Blue' }] }],
  ['get_local_components', { nodeId: '1' }, { components, componentSets: [{ id: 'set', name: 'Button' }] }],
  target
];

test('design_index handles cold cache, filtered pagination, compact output and forced refresh', async t => {
  const lookup = startAdapter(t, [target, ...scan, target, target, target, ...scan]);
  assert.equal((await lookup({ cacheOnly: true })).cacheMiss, true);
  const summary = await lookup({});
  assert.deepEqual(summary.indexedPages, ['1']);
  assert.deepEqual(summary.counts, { page: 2, style: 1, component: 14 });
  const filter = { kind: 'component', query: 'BUTTON', cacheOnly: true };
  const first = await lookup(filter);
  assert.equal(first.total, 14);
  assert.equal(first.items.length, 12);
  assert.deepEqual(first.items[1].variantProperties, { Size: '0' });
  const last = await lookup({ ...filter, offset: 12, compact: true });
  assert.deepEqual(last.items.map(item => item.id), ['c11', 'c12']);
  assert.equal(last.items[0].set, 'Button');
  assert.ok(!('variantProperties' in last.items[0]));
  assert.equal((await lookup({ cacheOnly: true, pageId: '2' })).cacheMiss, true);
  assert.deepEqual((await lookup({ fresh: true })).counts, summary.counts);
});

test('design_index refuses conflicting flags and ambiguous files without scanning', async t => {
  const lookup = startAdapter(t, [['list_files', {}, { files: [file, { ...file, sessionId: 'other' }] }]]);
  assert.match((await lookup({ fresh: true, cacheOnly: true })).error, /cacheOnly or fresh/);
  assert.match((await lookup({})).error, /use_file/);
});

test('design_index never caches a scan spanning different sessions', async t => {
  const switched = ['list_files', {}, { files: [{ ...file, sessionId: 'other' }] }];
  const lookup = startAdapter(t, [...scan.slice(0, -1), switched, target]);
  assert.match((await lookup({})).error, /changed during indexing/);
  assert.equal((await lookup({ cacheOnly: true })).cacheMiss, true);
});
