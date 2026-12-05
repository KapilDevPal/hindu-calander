/**
 * Expo config plugin: signs Android release builds with our shared upload key
 * (the same "veerexa-school" key used by India Space Hub and Hanuman Chalisa).
 *
 * Paths and passwords are read at build time from `keystore.properties` in the
 * project root (git-ignored), so nothing secret is committed and the setup
 * survives `npx expo prebuild --clean`:
 *
 *   storeFile=/absolute/path/to/veerexa-school-release.keystore
 *   storePassword=...
 *   keyAlias=veerexa-school
 *   keyPassword=...
 *
 * If the file is missing, release builds fall back to the debug key so
 * `expo run:android --variant release` still works locally (Play will reject that AAB).
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// @generated withReleaseSigning';

const RELEASE_SIGNING = `
        ${MARKER}
        def releaseKeystorePropsFile = new File(rootDir, '../keystore.properties')
        if (releaseKeystorePropsFile.exists()) {
            def releaseKeystoreProps = new Properties()
            releaseKeystorePropsFile.withInputStream { releaseKeystoreProps.load(it) }
            release {
                storeFile file(releaseKeystoreProps['storeFile'])
                storePassword releaseKeystoreProps['storePassword']
                keyAlias releaseKeystoreProps['keyAlias']
                keyPassword releaseKeystoreProps['keyPassword']
            }
        }`;

function applySigning(gradle) {
  if (gradle.includes(MARKER)) return gradle;

  // 1. Add the release signing config inside `signingConfigs { ... }`.
  if (!/signingConfigs\s*\{/.test(gradle)) {
    throw new Error('withReleaseSigning: could not find signingConfigs block in app/build.gradle');
  }
  gradle = gradle.replace(/signingConfigs\s*\{/, (m) => `${m}${RELEASE_SIGNING}`);

  // 2. Point the release build type at it (debug key only if no keystore.properties).
  const releaseBuildType = /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/;
  if (!releaseBuildType.test(gradle)) {
    throw new Error('withReleaseSigning: could not find release buildType signingConfig');
  }
  gradle = gradle.replace(
    releaseBuildType,
    '$1signingConfig signingConfigs.findByName("release") ?: signingConfigs.debug',
  );
  return gradle;
}

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = applySigning(cfg.modResults.contents);
    return cfg;
  });
};
