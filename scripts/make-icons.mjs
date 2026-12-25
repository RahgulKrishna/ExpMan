// Renders icons/icon.svg to the PNG sizes the manifest and iPhone need.
// Run: node scripts/make-icons.mjs
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const svg = readFileSync(new URL('../icons/icon.svg', import.meta.url), 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
// [file, size, pad]: maskable and Apple icons are full-bleed squares with the mark inside the safe zone
for (const [file, size, pad] of [['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['maskable-512.png', 512, 0.1], ['apple-touch-icon.png', 180, 0.06]]) {
  const inner = pad ? svg.replace('rx="112"', 'rx="0"') : svg;
  const s = Math.round(size * (1 - pad * 2));
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0;background:${pad ? '#111' : 'transparent'};display:grid;place-items:center;height:${size}px">
    <div style="width:${s}px;height:${s}px">${inner.replace('<svg ', `<svg width="${s}" height="${s}" `)}</div></body>`);
  await page.screenshot({ path: fileURLToPath(new URL(`../icons/${file}`, import.meta.url)), omitBackground: !pad });
}
// the Android icon's front layer: only the mark, sized so the visible middle (72 of 108) matches icon.svg
await page.setViewportSize({ width: 432, height: 432 });
await page.setContent(`<body style="margin:0;background:transparent">${svg.replace(/<rect[^>]*>/, '').replace('viewBox="0 0 512 512"', 'viewBox="-128 -128 768 768" width="432" height="432" style="display:block"')}</body>`);
await page.screenshot({ path: fileURLToPath(new URL('../android/app/src/main/res/drawable-nodpi/ic_foreground.png', import.meta.url)), omitBackground: true });
await browser.close();
