'use strict';
function accumulateLayer(keys, defined, layer, index) {
  if (layer === null || typeof layer !== 'object' || Array.isArray(layer)) throw new Error('Each layer must be a JSON object.');
  for (const [k, name] of keys.entries()) {
    if (Object.hasOwn(layer, name)) defined[k].push(index + 1);
  }
}
function finishLayers(defined) {
  return defined.map((definedIn, i) => ({keyIndex:i+1,winner:definedIn.at(-1) ?? null,definedIn}));
}
module.exports = { accumulateLayer, finishLayers };
