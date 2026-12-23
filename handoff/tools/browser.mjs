// the browser for all picture scripts. PLAYWRIGHT: path of playwright's index.js (default: the package playwright-core).
// CHROME_PATH: the browser program (the cloud sets it). On a Mac without it, the installed Chrome is used.
const pw = await import(process.env.PLAYWRIGHT || 'playwright-core');
const { chromium } = pw.chromium ? pw : pw.default;
export const launch = (args = []) => chromium.launch({ headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: [...args, ...(process.getuid?.() === 0 ? ['--no-sandbox'] : [])] });
// the graphics of the scenes: a card on a Mac, the processor alone elsewhere (slow)
export const graphics = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
