import { describe, expect, it } from 'vitest';
import { DEFECTS } from '../defects/defects';
import { DEMO_PAGES } from '../defects/pages';
import { buildReport } from './report';
import { blockingPoints, buildSiteReport } from './site';

const failedOn = (slug: (typeof DEMO_PAGES)[number]['slug']) =>
	buildReport(slug, 'avant').themes.flatMap(({ lines }) => lines).filter(({ verdict }) => verdict === 'NC').map(({ criterion }) => criterion.code);

describe('buildSiteReport', () => {
	describe('when the site is the broken version', () => {
		const site = buildSiteReport('avant');

		it('fails a criterion for the whole site as soon as one page fails it', () => {
			const failedSomewhere = new Set(DEMO_PAGES.flatMap(({ slug }) => failedOn(slug)));
			expect(site.failedCriteria.map(({ code }) => code).sort()).toEqual([...failedSomewhere].sort());
			expect(site.counts.NC).toBe(failedSomewhere.size);
		});

		it('lists each blocking defect once and declares the site non conforme', () => {
			expect(site.blocking.map(({ id }) => id).sort()).toEqual(DEFECTS.filter(({ blocking }) => blocking).map(({ id }) => id).sort());
			expect(site.status).toBe('non conforme');
		});
	});

	describe('when the site is the corrected version', () => {
		const site = buildSiteReport('apres');

		it('has no blocking point and reaches full conformity', () => {
			expect(site.blocking).toEqual([]);
			expect(site.siteRate.rate).toBe(100);
			expect(site.status).toBe('totalement conforme');
		});
	});
});

describe('blockingPoints', () => {
	describe('when a page has blocking defects', () => {
		it('lists each one with its criterion and what it prevents', () => {
			expect(blockingPoints('adopter', 'avant').map(({ id, criterion }) => [id, criterion])).toEqual([
				['captcha-sans-issue', '16.2'],
				['champs-sans-etiquette', '11.1'],
			]);
			expect(blockingPoints('adopter', 'avant').every(({ reason }) => reason.length > 0)).toBe(true);
		});
	});
});
