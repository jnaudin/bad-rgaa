import { describe, expect, it } from 'vitest';
import { complianceStatus, computeConformity, NOTHING_APPLICABLE, type Verdict } from './conformity';

const page = (verdicts: Record<string, Verdict>) => new Map(Object.entries(verdicts));

describe('computeConformity', () => {
	describe('when a criterion fails on one page only', () => {
		it('fails it for the site', () => {
			const result = computeConformity([page({ a: 'C', b: 'C' }), page({ a: 'NC', b: 'NA' })], ['a', 'b']);
			expect(result.criteriaStatuses).toEqual(new Map([['a', 'NC'], ['b', 'C']]));
			expect(result.siteRate.rate).toBe(50);
		});
	});

	describe('when pages have different shares', () => {
		it('averages the exact shares to one decimal, leaving out a page with nothing applicable', () => {
			const result = computeConformity([page({ a: 'C', b: 'C', c: 'NC' }), page({ a: 'C', b: 'NA', c: 'NA' }), page({ a: 'NA', b: 'NA', c: 'NA' })], ['a', 'b', 'c']);
			expect(result.averageRate.rate).toBe(83.3);
			expect(result.pages.map(({ rate }) => rate)).toEqual([67, 100, null]);
		});
	});

	describe('when nothing applies', () => {
		it('publishes no rate and says why', () => {
			expect(computeConformity([page({ a: 'NA' })], ['a']).siteRate).toEqual({ rate: null, unavailableReason: NOTHING_APPLICABLE });
		});
	});
});

describe('complianceStatus', () => {
	describe('when the rate is at least 50 %', () => {
		it('is partiellement conforme without a blocking point', () => {
			expect(complianceStatus(50, 0)).toBe('partiellement conforme');
		});

		it('is non conforme as soon as one point is blocking', () => {
			expect(complianceStatus(80, 1)).toBe('non conforme');
		});
	});

	describe('when the rate is below 50 %', () => {
		it('is non conforme', () => {
			expect(complianceStatus(49, 0)).toBe('non conforme');
		});
	});

	describe('when the rate is unavailable', () => {
		it('gives no status', () => {
			expect(complianceStatus(null, 0)).toBeNull();
		});
	});

	describe('when every applicable criterion is met', () => {
		it('is fully conformant', () => {
			expect(complianceStatus(100, 0)).toBe('totalement conforme');
		});
	});
});
