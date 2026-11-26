#!/usr/bin/env node
'use strict';

const { closeSync, constants, fstatSync, openSync, readSync } = require('node:fs');

const { accumulateLayer, finishLayers } = require('./core.cjs');

const maxBytes = 256 * 1024;
const maxLayers = 16;
const maxKeys = 64;
const usage = 'Usage: json-layer-why <key> <base.json> [override.json ...]\n       json-layer-why --keys-file <keys.json> <base.json> [override.json ...]';

function readJSON(path) {
  const fd = openSync(path, constants.O_RDONLY | (constants.O_NONBLOCK ?? 0));
  try {
    const info = fstatSync(fd);
    if (!info.isFile() || info.size > maxBytes) throw new Error();
    const buffer = Buffer.alloc(maxBytes + 1);
    let count = 0;
    while (count < buffer.length) {
      const bytes = readSync(fd, buffer, count, buffer.length - count, null);
      if (bytes === 0) break;
      count += bytes;
    }
    if (count > maxBytes) throw new Error();
    const layer = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, count)));
    return layer;
  } finally {
    closeSync(fd);
  }
}

function main([key, ...paths], output) {
  if (key === '--help' && paths.length === 0) {
    output.log(usage);
    return 0;
  }
  let keys = [key];
  const batch = key === '--keys-file';
  if (batch) {
    const keyFile = paths.shift();
    try {
      keys = readJSON(keyFile);
      if (!Array.isArray(keys) || !keys.length || keys.length > maxKeys ||
          keys.some(k => typeof k !== 'string' || k.length > 256) || new Set(keys).size !== keys.length) throw new Error();
    } catch {
      output.error('Key file must be a readable UTF-8 JSON array of 1–64 distinct strings, at most 256 characters each.');
      return 2;
    }
  }
  if (key === undefined || (!batch && key.length > 256) || paths.length === 0 || paths.length > maxLayers) {
    output.error(usage);
    return 2;
  }
  const defined = keys.map(() => []);
  for (const [index, path] of paths.entries()) {
    try {
      const layer = readJSON(path);
      if (layer === null || typeof layer !== 'object' || Array.isArray(layer)) throw new Error();
      accumulateLayer(keys, defined, layer, index);
    } catch {
      output.error(`Layer ${index + 1} must be a readable UTF-8 JSON object in a regular file of at most 256 KiB.`);
      return 2;
    }
  }
  const results = finishLayers(defined);
  if (batch) output.log(JSON.stringify({results}));
  else {
    const {winner, definedIn}=results[0];
    output.log(JSON.stringify({winner, definedIn}));
  }
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2), console);

module.exports = { main };
