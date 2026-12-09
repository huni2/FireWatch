const { withAndroidManifest } = require('expo/config-plugins');

function optionalPortrait(manifest) {
  const features = manifest['uses-feature'] ??= [];
  const existing = features.find(feature => feature.$?.['android:name'] === 'android.hardware.screen.portrait');
  if (existing) existing.$['android:required'] = 'false';
  else features.push({ $: { 'android:name': 'android.hardware.screen.portrait', 'android:required': 'false' } });
  return manifest;
}

module.exports = config => withAndroidManifest(config, next => {
  optionalPortrait(next.modResults.manifest);
  return next;
});
module.exports.optionalPortrait = optionalPortrait;
