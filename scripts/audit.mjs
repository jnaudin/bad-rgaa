#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { DEMO_PAGES } from '../src/lib/defects/pages.ts';
import { FILES, VERSIONS } from '../src/lib/defects/types.ts';
import { serve } from './lib/serve.mjs';
import { tabWalk } from './lib/tab-walk.mjs';

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
// WCAG rules only: axe's best practices are not RGAA requirements.
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const BUILD = join(import.meta.dirname, '..', 'build');
const PRESENTATION = [
	'/',
	...DEMO_PAGES.flatMap(({ slug }) => [`/corrige/${slug}`, ...VERSIONS.map((version) => `/rapports/${version}/${slug}`)]),
];
const CORRECTED = [
	...FILES.filter((file) => file.endsWith('.html')).map((file) => `/apres/${file}`),
	'/apres/reglement.html',
	'/apres/musee-plan.html',
	...DEMO_PAGES.map(({ file }) => `/annotations/apres/${file}`),
];
const CLEAN = [
	...PRESENTATION.flatMap((path) => ['light', 'dark'].map((theme) => ({ path, theme }))),
	...CORRECTED.map((path) => ({ path })),
];

const reference = JSON.parse(await readFile(join(BUILD, 'corrige.json'), 'utf8'));
const { server, origin } = await serve(BUILD);
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

let problems = 0;

function report(path, found) {
	problems += found.length;
	console.log(`${found.length ? '✗' : '✓'} ${path}`);
	for (const line of found) console.log(`    ${line}`);
}

async function open(path, theme) {
	const page = await context.newPage();
	if (theme) await page.addInitScript((choice) => localStorage.setItem('rgaa-theme', choice), theme);
	const errors = [];
	page.on('pageerror', (error) => errors.push(`script error: ${error.message}`));
	await page.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
	return { page, errors };
}

/** What axe-core fails on the page, one line per rule. */
async function axeFaults(page) {
	await page.addScriptTag({ path: AXE });
	const violations = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }).then(({ violations }) => violations.map(({ id, help, nodes }) => ({ id, help, targets: nodes.map(({ target }) => target.join(' ')) }))), AXE_TAGS);
	return violations.map(({ id, help, targets }) => `axe ${id}: ${help} · ${targets.join(' ; ')}`);
}

/** The focusable elements a fixed or sticky element covers once they have the focus (RGAA 5 10.6). */
async function occludedOnFocus(page) {
	const focusable = page.locator('a[href], button, select, input:not([type="hidden"]), textarea, summary, [tabindex="0"]');
	const hidden = [];
	for (let index = 0; index < (await focusable.count()); index++) {
		const element = focusable.nth(index);
		if (!(await element.isVisible())) continue;
		await element.focus();
		const cover = await element.evaluate((target) => {
			const box = target.getBoundingClientRect();
			const hit = document.elementFromPoint(box.left + box.width / 2, Math.min(box.top + box.height / 2, innerHeight - 1));
			if (!hit || target.contains(hit) || hit.contains(target)) return null;
			for (let node = hit; node; node = node.parentElement) {
				if (['fixed', 'sticky'].includes(getComputedStyle(node).position) && !node.contains(target)) return target.textContent.trim().slice(0, 40) || target.outerHTML.slice(0, 40);
			}
			return null;
		});
		if (cover) hidden.push(cover);
	}
	return hidden;
}

/** Runs the checks a few pages at a time; the results come back in the order of the items. */
async function inParallel(items, check, width = 4) {
	const results = new Array(items.length);
	let next = 0;
	const worker = async () => {
		while (next < items.length) {
			const index = next++;
			results[index] = await check(items[index]);
		}
	};
	await Promise.all(Array.from({ length: width }, worker));
	return results;
}

/** A PDF a link calls tagged has a structure tree; the converted menu of avant/ has none (RGAA 5 13.5). */
async function taggedDocuments() {
	const found = [];
	const hasStructure = async (href) => (await readFile(join(BUILD, new URL(href, origin).pathname), 'latin1')).includes('/StructTreeRoot');
	for (const file of FILES.filter((name) => name.endsWith('.html'))) {
		const html = await readFile(join(BUILD, 'apres', file), 'utf8');
		for (const [, href] of html.matchAll(/<a href="([^"]+\.pdf)">[^<]*PDF balisé/g)) {
			if (!(await hasStructure(new URL(href, `${origin}/apres/`).href))) found.push(`${file}: ${href} has no structure tags`);
		}
	}
	if (await hasStructure('/documents/menu-cantine-sans-balises.pdf')) found.push('the untagged menu of avant/ has structure tags');
	return found;
}

/** Held for 1.5 s with a 2 s delay, the breath button blows once, with Space as with Enter, which repeats its click (RGAA 5 13.16). */
async function breathRepeat() {
	const found = [];
	for (const key of [' ', 'Enter']) {
		const { page, errors } = await open('/apres/jeux.html');
		await page.selectOption('#delai-souffle', '2000');
		await page.focus('#souffler');
		await page.keyboard.down(key);
		for (let repeat = 0; repeat < 10; repeat++) {
			await page.waitForTimeout(150);
			await page.keyboard.down(key);
		}
		await page.keyboard.up(key);
		const status = await page.textContent('#souffles');
		await page.close();
		found.push(...errors, ...(status?.endsWith('Souffles : 1.') ? [] : [`${key === ' ' ? 'Space' : key}: expected one breath, got "${status}"`]));
	}
	return found;
}

async function checkClean({ path, theme }) {
	const { page, errors } = await open(path, theme);
	const found = [...errors, ...(await axeFaults(page))];
	if (path.endsWith('adopter.html')) {
		// A fresh page: a second analysis of the same one reports a focus it did not see.
		const submitted = await open(path, theme);
		await submitted.page.press('#envoyer', 'Enter');
		found.push(...(await axeFaults(submitted.page)).map((fault) => `with errors shown, ${fault}`));
		await submitted.page.close();
	}

	// A fresh page: the walk must start from the top, not from where the form left the focus.
	const fresh = await open(path, theme);
	const walk = await tabWalk(fresh.page, { max: 200 });
	await fresh.page.close();
	if (walk.stops.length === 0) found.push('keyboard: nothing was reached');
	for (const stop of walk.stops) {
		if (!stop.name || !stop.hasSize || !stop.focusVisible) {
			found.push(`keyboard: ${stop.role || stop.tag} "${stop.name || stop.text}" (name ${!!stop.name}, size ${!!stop.hasSize}, focus ${!!stop.focusVisible})`);
		}
	}
	if (walk.trapped || walk.exhausted) found.push('keyboard: the walk does not come back');

	for (const width of path.includes('/apres/') ? [1280, 320] : []) {
		await page.setViewportSize({ width, height: 700 });
		for (const name of await occludedOnFocus(page)) found.push(`${width} px: "${name}" is hidden under a fixed element when focused`);
	}

	await page.setViewportSize({ width: 320, height: 700 });
	const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
	if (overflow > 0) found.push(`320 px: ${overflow} px of horizontal scroll`);
	await page.close();
	return { label: `${path}${theme ? ` (${theme})` : ''}, ${walk.stops.length} keyboard stops`, found };
}

for (const { label, found } of await inParallel(CLEAN, checkClean)) report(label, found);

// The broken pages must still run: a script error would hide defects behind a crash.
async function checkBroken({ url }) {
	const path = new URL(url).pathname;
	const { page, errors } = await open(path);
	await page.close();
	return { path, found: errors };
}

for (const { path, found } of await inParallel(reference.pages, checkBroken)) report(path, found);

// Functions no engine can judge, checked by using them.
report('documents announced as tagged PDF', await taggedDocuments());
report('/apres/jeux.html, breath repeat set to 2 s', await breathRepeat());

await browser.close();
server.close();
console.log(problems ? `\n${problems} problem(s)` : '\nNo problem');
process.exitCode = problems ? 1 : 0;
