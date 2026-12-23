import { describe, expect, it } from 'vitest';
import { DEMO_PAGES, neighboursOf } from './pages';

describe('neighboursOf', () => {
	describe('when the page is in the middle', () => {
		it('gives the pages before and after it', () => {
			const { previous, next } = neighboursOf(DEMO_PAGES[1].slug);
			expect([previous?.slug, next?.slug]).toEqual([DEMO_PAGES[0].slug, DEMO_PAGES[2].slug]);
		});
	});

	describe('when the page is the first or the last', () => {
		it('gives no page beyond the ends', () => {
			expect(neighboursOf(DEMO_PAGES[0].slug).previous).toBeUndefined();
			expect(neighboursOf(DEMO_PAGES.at(-1)!.slug).next).toBeUndefined();
		});
	});
});
