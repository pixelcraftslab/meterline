import { chromium } from 'playwright-core';
const base = 'https://meterline-fiber.netlify.app';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: 'media/raw', size: { width: 1280, height: 800 } } });
const page = await ctx.newPage();
const wait = (ms) => page.waitForTimeout(ms);
page.on('console', (m) => { if (process.env.DEBUG) console.log('console:', m.text().slice(0, 200)); });
// 1. Landing
await page.goto(base + '/'); await wait(3500);
await page.mouse.wheel(0, 700); await wait(3000); await page.mouse.wheel(0, 700); await wait(2500);
// 2. Live mode: real Fiber WASM node in the browser on testnet
await page.goto(base + '/session/'); await wait(2000);
await page.getByRole('button', { name: 'Start wallet node' }).click();
let live = 'unknown';
try { await page.getByRole('button', { name: 'Node ready' }).waitFor({ timeout: 60000 }); live = 'connected'; } catch { live = 'timeout'; }
await wait(4000);
console.log('LIVE', live, await page.locator('dl').first().innerText());
await page.screenshot({ path: 'media/live-node.png' });
// 3. Demo mode: full metered session
await page.goto(base + '/session/?demo=1'); await wait(2000);
await page.getByRole('button', { name: 'Start wallet node' }).click(); await wait(2500);
await page.getByRole('button', { name: 'Open tab' }).click(); await wait(3500);
await page.getByRole('button', { name: 'Start session' }).click();
await wait(47000);
await page.screenshot({ path: 'media/session.png' });
await page.getByRole('button', { name: 'End session' }).click(); await wait(3000);
await page.mouse.wheel(0, 500); await wait(3000);
await ctx.close(); await browser.close();
