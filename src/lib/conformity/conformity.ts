/** The RGAA 5 method, reduced to what bad needs: its answer key decides every criterion, so nothing is ever left untested. */
export type Verdict = 'C' | 'NC' | 'NA';
export type VerdictCounts = Record<Verdict, number>;

export interface Rate {
	rate: number | null;
	unavailableReason: string | null;
}

export type ComplianceStatus = 'totalement conforme' | 'partiellement conforme' | 'non conforme';

export const NOTHING_APPLICABLE = 'Pourcentage indisponible : aucun critère applicable (tous NA).';

const countsOf = (verdicts: Iterable<Verdict>): VerdictCounts => {
	const counts = { C: 0, NC: 0, NA: 0 };
	for (const verdict of verdicts) counts[verdict]++;
	return counts;
};

const share = ({ C, NC }: VerdictCounts) => (C + NC > 0 ? (C / (C + NC)) * 100 : null);

const asRate = (value: number | null, round: (value: number) => number): Rate =>
	value === null ? { rate: null, unavailableReason: NOTHING_APPLICABLE } : { rate: round(value), unavailableReason: null };

/** NC if one page fails, else C if one page meets it, else NA. */
export const consolidate = (verdicts: readonly Verdict[]): Verdict => (verdicts.includes('NC') ? 'NC' : verdicts.includes('C') ? 'C' : 'NA');

/** Each page is its verdict per criterion code. */
export function computeConformity(pages: ReadonlyArray<ReadonlyMap<string, Verdict>>, criterionCodes: readonly string[]) {
	const criteriaStatuses = new Map(criterionCodes.map((code) => [code, consolidate(pages.map((page) => page.get(code) ?? 'NA'))] as const));
	const pageCounts = pages.map((page) => countsOf(criterionCodes.map((code) => page.get(code) ?? 'NA')));
	const pageShares = pageCounts.map(share).filter((value) => value !== null);
	const consolidatedCounts = countsOf(criteriaStatuses.values());
	return {
		criteriaStatuses,
		consolidatedCounts,
		siteRate: asRate(share(consolidatedCounts), Math.round),
		// The official grid averages the exact page shares and leaves out pages with nothing applicable.
		averageRate: asRate(pageShares.length > 0 ? pageShares.reduce((sum, value) => sum + value, 0) / pageShares.length : null, (value) => Math.round(value * 10) / 10),
		pages: pageCounts.map((counts) => ({ counts, ...asRate(share(counts), Math.round) })),
	};
}

/** A blocking point rules out « partiellement conforme », which RGAA 4 allowed. */
export function complianceStatus(rate: number | null, blockingPoints: number): ComplianceStatus | null {
	if (rate === null) return null;
	if (rate === 100) return 'totalement conforme';
	return rate >= 50 && blockingPoints === 0 ? 'partiellement conforme' : 'non conforme';
}
