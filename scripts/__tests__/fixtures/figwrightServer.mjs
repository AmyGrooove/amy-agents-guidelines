import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

const replies = JSON.parse(readFileSync('replies.json', 'utf8'));
for await (const line of createInterface({ input: process.stdin })) {
  const { id, method, params } = JSON.parse(line);
  assert.equal(method, 'tools/call');
  const [name, args, value] = replies.shift();
  assert.equal(params.name, name);
  assert.deepEqual(params.arguments, args);
  const result = { content: [{ type: 'text', text: JSON.stringify(value) }] };
  console.log(JSON.stringify({ jsonrpc: '2.0', id, result }));
}
assert.equal(replies.length, 0);
