// Prove the print layout: render every example in every theme on every paper,
// print each to PDF in Chromium, and require:
//   - a page count in the expected range for that example (minutes run over several pages);
//   - nothing wider than the text column (no clipped table, no overflowing word);
//   - no text smaller than 6 pt.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderMinutes } from '../skills/minutes-md/scripts/lib/render.mjs';
import { validate } from '../skills/minutes-md/scripts/lib/validate.mjs';
import { loadMinutes } from '../skills/minutes-md/scripts/lib/yaml.mjs';
import { PAPERS, PAPER_IDS } from '../skills/minutes-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/minutes-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Pages each example may print to. Short notes: 1 to 2. Full meetings: 2 to 6.
const PAGES = { 'rough-notes': [1, 2] };
const DEFAULT_PAGES = [2, 6];
const MIN_PT = 6;
const MM = 96 / 25.4;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => /\.(md|ya?ml)$/.test(f)).sort();
if (!examples.length) throw new Error('no examples to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const name0 = file.replace(/\.(md|ya?ml)$/, '');
  const { doc } = loadMinutes(readFileSync(path.join(root, 'examples', file), 'utf8'), file);
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const [minPages, maxPages] = PAGES[name0] || DEFAULT_PAGES;
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const name = `${name0}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderMinutes(doc, { theme, paper }));
      // Lay the page out at the width of the text column, as the printer will.
      const column = Math.round((PAPERS[paper].w - 40) * MM);
      await page.setViewportSize({ width: column, height: 1100 });
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      const probe = await page.evaluate((minPx) => {
        const d = document.querySelector('.doc').getBoundingClientRect();
        let wide = 0;
        let small = 0;
        const walker = document.createTreeWalker(document.querySelector('.doc'), NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent.trim()) continue;
          const el = n.parentElement;
          if (parseFloat(getComputedStyle(el).fontSize) < minPx) small++;
        }
        for (const el of document.querySelectorAll('.doc *')) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.right > d.right + 1.5 || r.left < d.left - 1.5)) wide++;
        }
        return { wide, small, fit: document.documentElement.dataset.fit };
      }, (MIN_PT * 96) / 72);
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const ok = pages >= minPages && pages <= maxPages && probe.wide === 0 && probe.small === 0 && probe.fit === 'ok';
      total++;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} pages (want ${minPages}-${maxPages}), wide=${probe.wide}, small=${probe.small}`);
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print within their page range, inside the text column, at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
