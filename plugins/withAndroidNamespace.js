/**
 * Expo config plugin: keeps the Play Store package name (`applicationId`) as
 * `android.package` from app.json, but moves the internal Java/Kotlin
 * `namespace` to a valid package.
 *
 * Why: our store id is `new.hindu.calendar`, and `new` is a Java keyword, so
 * the Android Gradle Plugin refuses it as a namespace ("'new' is a Java keyword").
 * applicationId and namespace are independent, so users and Google Play still
 * see `new.hindu.calendar`; only the generated R/BuildConfig classes and the
 * MainActivity/MainApplication sources live under NAMESPACE.
 */
const fs = require('fs');
const path = require('path');
const { withAppBuildGradle, withDangerousMod } = require('expo/config-plugins');

module.exports = function withAndroidNamespace(config, { namespace }) {
  if (!namespace) throw new Error('withAndroidNamespace: pass { namespace }');
  const pkg = config.android?.package;
  if (!pkg || pkg === namespace) return config;

  // 1. build.gradle: namespace changes, applicationId stays the store id.
  config = withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = cfg.modResults.contents.replace(
      /namespace\s+['"][^'"]+['"]/,
      `namespace '${namespace}'`,
    );
    return cfg;
  });

  // 2. Move the generated Kotlin sources into the namespace package.
  config = withDangerousMod(config, [
    'android',
    (cfg) => {
      const javaRoot = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main/java');
      const fromDir = path.join(javaRoot, ...pkg.split('.'));
      const toDir = path.join(javaRoot, ...namespace.split('.'));
      if (!fs.existsSync(fromDir)) return cfg;

      fs.mkdirSync(toDir, { recursive: true });
      for (const file of fs.readdirSync(fromDir)) {
        const src = path.join(fromDir, file);
        if (!fs.statSync(src).isFile()) continue;
        const code = fs
          .readFileSync(src, 'utf8')
          .replace(new RegExp(`^package\\s+\`?${pkg.replace(/\./g, '\\.')}\`?`, 'm'), `package ${namespace}`);
        fs.writeFileSync(path.join(toDir, file), code);
        fs.unlinkSync(src);
      }
      // Remove now-empty directories left behind (new/hindu/calendar).
      let dir = fromDir;
      while (dir.startsWith(javaRoot) && dir !== javaRoot && fs.readdirSync(dir).length === 0) {
        fs.rmdirSync(dir);
        dir = path.dirname(dir);
      }
      return cfg;
    },
  ]);

  return config;
};
