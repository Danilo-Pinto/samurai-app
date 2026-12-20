const { withAndroidManifest } = require('@expo/config-plugins');

// The samurai-source API is usually self-hosted on the local network over
// plain HTTP (http://192.168.x.x:3333). Android blocks cleartext traffic in
// release builds by default, so allow it explicitly; without this the APK
// installs but every API call fails on a physical phone.
function withCleartextTraffic(config) {
  return withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];
    if (application) {
      application.$['android:usesCleartextTraffic'] = 'true';
    }
    return config;
  });
}

module.exports = withCleartextTraffic;
