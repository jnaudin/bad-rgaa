// Converts the menu page to PDF twice: with its structure tags (apres) and without (avant).
import { chromium } from 'playwright';

const root = new URL('../static/', import.meta.url);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(new URL('apres/cantine.html', root).href, { waitUntil: 'networkidle' });
for (const [file, tagged] of [['menu-cantine.pdf', true], ['menu-cantine-sans-balises.pdf', false]]) {
	await page.pdf({ path: new URL(`documents/${file}`, root).pathname, format: 'A4', tagged, outline: tagged });
}
await browser.close();
