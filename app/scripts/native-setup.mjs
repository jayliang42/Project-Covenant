// Creates or refreshes the iOS and Android projects on the build machine (a Mac with Xcode and Android Studio).
//   npm run native:setup
// The native projects and their PNG icons are not kept in the repository, because the publication audit
// keeps binary files out of it. This script makes them from text sources, so every build machine gets the same result:
//   1. `cap add` for a platform whose folder is missing;
//   2. the app's own changes: the notification icon, no exact-alarm permission on Android,
//      and the export-compliance key on iOS;
//   3. app icons and splash screens rendered from public/icons/*.svg (the generator, @capacitor/assets, is fetched
//      with npx and kept out of package-lock.json, because its old dependencies carry notices the audit stops);
//   4. `cap sync`, which copies dist-native/ into both projects (run `npm run build:native` first).
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
const BLUE = '#1f3a5f';
const PAPER = '#f7f4ee';
const NIGHT = '#16202c';

if (!existsSync('dist-native')) throw new Error('Run `npm run build:native` first, so the projects have something to copy.');
for (const p of ['android', 'ios']) if (!existsSync(p)) run(`npx cap add ${p}`);

// Android: status-bar icon for the reminder, and no exact-alarm permission (Google Play limits it to alarm and calendar apps).
mkdirSync('android/app/src/main/res/drawable', { recursive: true });
copyFileSync('native/ic_stat_notify.xml', 'android/app/src/main/res/drawable/ic_stat_notify.xml');
const manifestPath = 'android/app/src/main/AndroidManifest.xml';
let manifest = readFileSync(manifestPath, 'utf8');
if (!manifest.includes('xmlns:tools=')) {
  manifest = manifest.replace('xmlns:android="http://schemas.android.com/apk/res/android"', '$&\n    xmlns:tools="http://schemas.android.com/tools"');
}
if (!manifest.includes('SCHEDULE_EXACT_ALARM')) {
  manifest = manifest.replace('</manifest>', '    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" />\n</manifest>');
}
writeFileSync(manifestPath, manifest);

// iOS: the app uses no encryption beyond the system's, so App Store Connect need not ask on each upload.
const plistPath = 'ios/App/App/Info.plist';
let plist = readFileSync(plistPath, 'utf8');
if (!plist.includes('ITSAppUsesNonExemptEncryption')) {
  plist = plist.replace('<dict>\n', '<dict>\n\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n');
  writeFileSync(plistPath, plist);
}

// Icons and splash screens from the site's own SVG icons.
mkdirSync('assets', { recursive: true });
const maskable = readFileSync('public/icons/maskable.svg', 'utf8');
const foreground = maskable.replace(/<rect[^>]*fill="#1f3a5f"\/>/, '');
const logo = await sharp(Buffer.from(readFileSync('public/icons/icon.svg', 'utf8')), { density: 300 }).resize(600, 600).png().toBuffer();
await sharp(Buffer.from(maskable), { density: 400 }).resize(1024, 1024).flatten({ background: BLUE }).png().toFile('assets/icon-only.png');
await sharp(Buffer.from(foreground), { density: 400 }).resize(1024, 1024).png().toFile('assets/icon-foreground.png');
await sharp({ create: { width: 1024, height: 1024, channels: 3, background: BLUE } }).png().toFile('assets/icon-background.png');
for (const [name, bg] of [['splash', PAPER], ['splash-dark', NIGHT]]) {
  await sharp({ create: { width: 2732, height: 2732, channels: 3, background: bg } }).composite([{ input: logo, gravity: 'center' }]).png().toFile(`assets/${name}.png`);
}
run(`npx -y @capacitor/assets@3.0.5 generate --ios --android --iconBackgroundColor '${BLUE}' --iconBackgroundColorDark '${BLUE}' --splashBackgroundColor '${PAPER}' --splashBackgroundColorDark '${NIGHT}'`);

run('npx cap sync');
console.log('native projects ready: `npx cap open ios` or `npx cap open android`');
