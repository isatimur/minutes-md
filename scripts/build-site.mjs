// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<theme>.jpg                 page 1 of the first example in each theme
//   site/shots/rtl.jpg                     page 1 of the Arabic example
//   site/shots/crop-*.jpg                  close-ups of a motion, the registers and the signature block
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderMinutes } from '../skills/minutes-md/scripts/lib/render.mjs';
import { validate } from '../skills/minutes-md/scripts/lib/validate.mjs';
import { loadMinutes } from '../skills/minutes-md/scripts/lib/yaml.mjs';
import { THEME_IDS } from '../skills/minutes-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/minutes-md/';
const HERO = 'fernhill-residents'; // the example shown in every theme
const RTL = 'najma-trustees';
const CROPS = [
  ['motion', 'fernhill-residents', 'residents', '.m-item:nth-of-type(4) .m-motion'],
  ['decisions', 'northwind-board', 'parish', '.m-reg-dec'],
  ['actions', 'northwind-board', 'startup', '.m-reg-act'],
  ['sign', 'fernhill-residents', 'residents', '.m-close'],
];
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
if (!process.argv.includes('--no-shots')) rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const files = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.md')).sort();
const docs = new Map();
const pages = [];
for (const file of files) {
  const name = path.basename(file, '.md');
  const { doc } = loadMinutes(readFileSync(path.join(root, 'examples', file), 'utf8'), file);
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs.set(name, doc);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderMinutes(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });

  // Page 1 as it prints: hide every block that would fall past the bottom margin.
  const firstPage = async (file, target) => {
    await openCard(page, file);
    const clip = await page.evaluate(() => {
      const doc = document.querySelector('.doc');
      const r = doc.getBoundingClientRect();
      const mm = 96 / 25.4;
      const pageH = 297 * mm;
      const limit = r.top + pageH - 20 * mm;
      const blocks = '.m-item-h,.m-disc>p,.m-disc li,.m-motion,.m-decs li,.m-acts li,.m-reg,.m-close,.m-people,.m-list';
      for (const el of doc.querySelectorAll(blocks)) if (el.getBoundingClientRect().bottom > limit) el.style.visibility = 'hidden';
      for (const el of doc.querySelectorAll('.m-item')) if (el.getBoundingClientRect().top > limit - 12 * mm) el.style.visibility = 'hidden';
      return { x: r.left, y: r.top, width: r.width, height: pageH };
    });
    await page.screenshot({ path: target, type: 'jpeg', quality: 86, clip });
  };

  for (const theme of THEME_IDS) {
    await firstPage(path.join(exDir, `${HERO}-${theme}.html`), path.join(shotDir, `${theme}.jpg`));
    console.log(`shot site/shots/${theme}.jpg`);
  }
  await firstPage(path.join(exDir, `${RTL}-parish.html`), path.join(shotDir, 'rtl.jpg'));
  console.log('shot site/shots/rtl.jpg');

  for (const [name, example, theme, selector] of CROPS) {
    await openCard(page, path.join(exDir, `${example}-${theme}.html`));
    const el = await page.$(selector);
    if (!el) throw new Error(`crop ${name}: no element matches ${selector} in ${example}-${theme}`);
    await el.screenshot({ path: path.join(shotDir, `crop-${name}.jpg`), type: 'jpeg', quality: 88 });
    console.log(`shot site/shots/crop-${name}.jpg`);
  }
  await browser.close();
}
