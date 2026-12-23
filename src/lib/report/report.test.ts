import { describe, expect, it } from 'vitest';
import { buildReference } from '../defects/answer-key';
import { DEMO_PAGES } from '../defects/pages';
import type { PageSlug } from '../defects/types';
import { BEFORE_EXCEPTIONS, FINDINGS } from './findings';
import { buildReport } from './report';
import { CRITERIA, isCriterion, qualified } from '../referential/referential';

// The fix removes what the criterion applies to: layout table, shortcut, image of text, CAPTCHA image, refresh, size-only cue, autoplay sound, pop-up.
const NOTHING_LEFT_TO_CHECK: Partial<Record<PageSlug, string[]>> = {
	accueil: ['5.7', '5.8', '12.9'],
	visites: ['1.6'],
	adopter: ['1.3', '16.2'],
	direct: ['13.1'],
	chiffres: ['10.10'],
	cinema: ['4.2'],
	jeux: ['13.2'],
};

const linesOf = (report: ReturnType<typeof buildReport>) => report.themes.flatMap(({ lines }) => lines);

describe('buildReport', () => {
	describe('when the page is the broken version', () => {
		it.each(DEMO_PAGES)('fails the criteria of the answer key on $file', ({ slug, file }) => {
			const report = buildReport(slug, 'avant');
			const failed = linesOf(report).filter(({ verdict }) => verdict === 'NC').map(({ criterion }) => qualified(criterion.code));
			const expected = buildReference('').pages.find(({ url }) => url === `/avant/${file}`)?.nonConformities;
			expect(linesOf(report)).toHaveLength(CRITERIA.length);
			expect(failed).toEqual(expected);
		});
	});

	describe('when the page is the corrected version', () => {
		it.each(DEMO_PAGES)('says why each criterion failed before now holds on $file', ({ slug }) => {
			const failedBefore = new Set(linesOf(buildReport(slug, 'avant')).filter(({ verdict }) => verdict === 'NC').map(({ criterion }) => criterion.code));
			const unexplained = linesOf(buildReport(slug, 'apres')).filter(({ criterion, verdict }) => failedBefore.has(criterion.code) && verdict !== 'C');
			expect(unexplained.map(({ criterion }) => criterion.code)).toEqual(NOTHING_LEFT_TO_CHECK[slug] ?? []);
		});
	});

	describe('when a finding names a criterion', () => {
		it('exists in the referential', () => {
			expect([...FINDINGS, ...BEFORE_EXCEPTIONS].filter(({ criterion }) => !isCriterion(criterion))).toEqual([]);
		});
	});
});
