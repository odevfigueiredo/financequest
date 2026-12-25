const fs = require('node:fs/promises');
const path = require('node:path');
const {
  withFinalizedMod,
  withAppBuildGradle,
  withAndroidStyles,
  withAndroidManifest,
} = require('expo/config-plugins');
module.exports = (config) => {
  // The splash icon is already defined by windowSplashScreenAnimatedIcon on API 24+.
  withAndroidStyles(config, (mod) => {
    const theme = mod.modResults.resources.style?.find((t) => t.$.name === 'Theme.App.SplashScreen');
    if (theme?.item)
      theme.item = theme.item.filter((item) => item.$.name !== 'android:windowSplashScreenBehavior');
    return mod;
  });
  // Remove the stale merge directive from earlier generated trees. There is no camera module.
  withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    manifest['uses-permission'] = (manifest['uses-permission'] || []).filter(
      (p) => !(p.$['android:name'] === 'android.permission.CAMERA' && p.$['tools:node'] === 'remove'),
    );
    return mod;
  });
  // Expo can write PNG bytes under .webp in generated Android launcher directories.
  withFinalizedMod(config, [
    'android',
    async (mod) => {
      const res = path.join(mod.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res');
      for (const folder of await fs.readdir(res)) {
        if (!/^mipmap-(?:m|h|x{1,3}h)dpi$/.test(folder)) continue;
        for (const name of [
          'ic_launcher',
          'ic_launcher_round',
          'ic_launcher_foreground',
          'ic_launcher_monochrome',
        ]) {
          const file = path.join(res, folder, name + '.webp');
          const data = await fs.readFile(file).catch((e) => {
            if (e.code !== 'ENOENT') throw e;
          });
          if (data?.subarray(0, 8).toString('hex') === '89504e470d0a1a0a')
            await fs.rename(file, path.join(res, folder, name + '.png'));
        }
      }
      return mod;
    },
  ]);
  // Sign the unsigned bundle outside the generated project. Never fall back to the debug key.
  return withAppBuildGradle(config, (mod) => {
    const gradle = mod.modResults.contents;
    const unsafeRelease = /(release\s*\{[^{}]*?)signingConfig\s*=?\s*signingConfigs\.debug/;
    const safe = gradle.replace(unsafeRelease, '$1// Signed after bundleRelease.');
    if (/release\s*\{[^{}]*signingConfig/.test(safe)) throw Error('Confira a assinatura da variante release.');
    mod.modResults.contents = safe;
    return mod;
  });
};
