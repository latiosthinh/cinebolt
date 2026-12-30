const fs = require('node:fs');
const path = require('node:path');

const sharedUiDir = path.resolve(__dirname, '../../bolt-core/shared-ui');
if (fs.existsSync(sharedUiDir)) {
  for (const name of ['responsive.css', 'adaptive.js']) {
    fs.copyFileSync(path.join(sharedUiDir, name), `UI/${name}`);
  }
}

const files = ['index.html', 'app.js', 'player.js', 'tv.css', 'responsive.css', 'adaptive.js', 'hls.min.js', 'logo.svg', 'donate-qr.jpg'];
fs.mkdirSync('android-tv/app/src/main/assets', { recursive: true });
fs.mkdirSync('ios/CineBolt/WebAssets', { recursive: true });

for (const name of files) {
  fs.copyFileSync(`UI/${name}`, `android-tv/app/src/main/assets/${name}`);
  fs.copyFileSync(`UI/${name}`, `ios/CineBolt/WebAssets/${name}`);
}
console.log('Android & iOS assets synchronized from UI/ and bolt-core/shared-ui/.');
