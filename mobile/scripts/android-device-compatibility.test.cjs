const { test } = require('node:test');
const assert = require('node:assert/strict');
const { optionalPortrait } = require('../plugins/android-device-compatibility.cjs');

test('portrait UI does not imply a mandatory portrait hardware capability', () => {
  const manifest = {};
  optionalPortrait(manifest);
  optionalPortrait(manifest);
  assert.deepEqual(manifest['uses-feature'], [{ $: { 'android:name': 'android.hardware.screen.portrait', 'android:required': 'false' } }]);
});

test('existing portrait requirement becomes optional without changing unrelated feature requirements', () => {
  const other = { $: { 'android:name': 'android.hardware.camera', 'android:required': 'true' } };
  const portrait = { $: { 'android:name': 'android.hardware.screen.portrait', 'android:required': 'true' } };
  const manifest = { 'uses-feature': [other, portrait] };
  optionalPortrait(manifest);
  assert.equal(portrait.$['android:required'], 'false');
  assert.equal(other.$['android:required'], 'true');
  assert.equal(manifest['uses-feature'].length, 2);
});
