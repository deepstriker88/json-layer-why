'use strict';

const assert = require('node:assert/strict');
const { main } = require('../src/cli.cjs');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');

function fixture(t, ...layers) {
  const dir = mkdtempSync(join(tmpdir(), 'layer-why-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return layers.map((contents, index) => {
    const path = join(dir, `layer-${index + 1}.json`);
    writeFileSync(path, contents);
    return path;
  });
}

function run(...args) {
  let stdout = '';
  let stderr = '';
  const status = main(args, {
    log: (line) => { stdout += line + '\n'; },
    error: (line) => { stderr += line + '\n'; },
  });
  return { status, stdout, stderr };
}

test('later layers win even with null, without printing values or paths', (t) => {
  const paths = fixture(t, '{"timeout":"private"}', '{}', '{"timeout":null}');
  const result = run('timeout', ...paths);
  assert.equal(result.status, 0);
  assert.equal(result.stdout, '{"winner":3,"definedIn":[1,3]}\n');
  assert.equal(result.stderr, '');
});

test('matches literal own properties only', (t) => {
  const paths = fixture(t, '{"a":{"b":true}}', '{"a.b":false,"__proto__":0}');
  assert.deepEqual(JSON.parse((run('a.b', ...paths)).stdout), { winner: 2, definedIn: [2] });
  assert.deepEqual(JSON.parse((run('__proto__', ...paths)).stdout), { winner: 2, definedIn: [2] });
  assert.deepEqual(JSON.parse((run('constructor', ...paths)).stdout), { winner: null, definedIn: [] });
});

test('rejects invalid layers without partial output or input excerpts', (t) => {
  const [base, ...invalid] = fixture(t, '{"timeout":3}', '{"private":x}', '[]',
    Buffer.from([0xff]), ' '.repeat(256 * 1024 + 1));
  for (const path of [...invalid, base + '.missing', tmpdir()]) {
    const result = run('timeout', base, path);
    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^Layer 2 must be a readable UTF-8 JSON object/);
    assert.equal(result.stderr.includes('private'), false);
    assert.equal(result.stderr.includes(path), false);
  }
});

test('limits the number of layers and provides help', () => {
  assert.equal((run('timeout', ...Array(17).fill('layer.json'))).status, 2);
  assert.equal((run('timeout')).status, 2);
  assert.match((run('--help')).stdout, /^Usage:/);
});

test('batch lookup reads each layer once and omits key names and values', (t) => {
  const [keys, ...layers] = fixture(t, '["sensitive-key","unset","__proto__"]', '{"sensitive-key":"private","__proto__":false}', '{"sensitive-key":null}');
  const r = run('--keys-file', keys, ...layers);
  assert.equal(r.status, 0);
  assert.deepEqual(JSON.parse(r.stdout), {results:[{keyIndex:1,winner:2,definedIn:[1,2]},{keyIndex:2,winner:null,definedIn:[]},{keyIndex:3,winner:1,definedIn:[1]}]});
  assert.equal(r.stdout.includes('sensitive-key'),false);
  assert.equal(r.stdout.includes('private'),false);
});

test('invalid key files and later layers never produce partial output', (t) => {
  const [valid, badLayer, ...badKeys] = fixture(t, '["a"]', '{"private":x}', '[]', '["a","a"]', '[0]', JSON.stringify(Array.from({length:65},(_,i)=>String(i))), JSON.stringify(['x'.repeat(257)]));
  for (const f of badKeys) {
    const r=run('--keys-file',f,badLayer);
    assert.equal(r.status,2); assert.equal(r.stdout,''); assert.equal(r.stderr.includes(f),false);
  }
  const r=run('--keys-file',valid,badLayer);
  assert.equal(r.status,2); assert.equal(r.stdout,''); assert.equal(r.stderr.includes('private'),false);
});

test('single-key length limit matches batch limit', (t) => {
  const paths = fixture(t, JSON.stringify({['x'.repeat(256)]: true}));
  assert.equal(run('x'.repeat(256), ...paths).status, 0);
  assert.equal(run('x'.repeat(257), ...paths).status, 2);
  assert.equal(run('x'.repeat(257), ...paths).stdout, '');
});
