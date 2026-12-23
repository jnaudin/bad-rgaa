import { describe, expect, it } from 'vitest';
import { defectsOfPage, explain } from '../defects/answer-key';
import { DEMO_PAGES } from '../defects/pages';
import { VERSIONS } from '../defects/types';
import { readDemoSource } from '../server/demo-source';
import { annotate } from './annotate';

const CASES = VERSIONS.flatMap((version) => DEMO_PAGES.map((page) => ({ version, page, file: page.file })));

describe('annotate', () => {
	describe('when a page has defects', () => {
		it.each(CASES)('links each marker of $version/$file to its note', ({ version, page }) => {
			const defects = defectsOfPage(page.slug).map(explain);
			const html = annotate(readDemoSource(version, page.file), page, version, defects);
			defects.forEach((_, index) => {
				expect(html.split(`id="repere-${index + 1}"`)).toHaveLength(2);
				expect(html.split(`id="note-${index + 1}"`)).toHaveLength(2);
			});
		});
	});

	describe('when a defect would keep people from the notes', () => {
		it.each([
			{ slug: 'livre-d-or', armed: 'preventDefault' },
			{ slug: 'direct', armed: 'http-equiv="refresh"' },
		])('leaves it out of the annotated $slug', ({ slug, armed }) => {
			const page = DEMO_PAGES.find((candidate) => candidate.slug === slug)!;
			const source = readDemoSource('avant', page.file);
			const html = annotate(source, page, 'avant', defectsOfPage(page.slug).map(explain));
			expect(source).toContain(armed);
			expect(html.split('id="notes"')[0]).not.toContain(armed);
		});
	});

	describe('when the place of a marker is gone', () => {
		it('names the defect', () => {
			const page = DEMO_PAGES[0]!;
			expect(() => annotate('<body></body>', page, 'avant', defectsOfPage(page.slug).map(explain))).toThrow(/lien-evitement/);
		});
	});
});
