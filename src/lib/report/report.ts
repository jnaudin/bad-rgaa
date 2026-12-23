import { computeConformity, type Verdict } from '../conformity/conformity';
import type { ReferentialCriterion } from '../referential/referential';
import { CRITERIA, THEMES } from '../referential/referential';
import { failingTests } from '../defects/answer-key';
import type { PageSlug, Version } from '../defects/types';
import { BEFORE_EXCEPTIONS, FINDINGS } from './findings';

export type { Verdict };

export interface ReportLine {
	criterion: ReferentialCriterion;
	verdict: Verdict;
	reason: string;
	/** The defects behind a non-conformity, with their page in the answer key. */
	defects: { id: string; page: PageSlug; title: string; test: string }[];
}

const NOTHING_TO_CHECK = 'Aucun contenu concerné.';

export const asConformityPage = (lines: readonly ReportLine[]) => new Map(lines.map(({ criterion, verdict }) => [criterion.code, verdict]));

export const CRITERION_CODES = CRITERIA.map(({ code }) => code);

function judge(criterion: ReferentialCriterion, page: PageSlug, version: Version): ReportLine {
	const line = (verdict: Verdict, reason: string, defects: ReportLine['defects'] = []) => ({ criterion, verdict, reason, defects });

	if (version === 'avant') {
		const failures = failingTests(page).filter(({ test }) => test.criterion === criterion.code);
		if (failures.length > 0) {
			return line('NC', '', failures.map(({ defect, test }) => ({ id: defect.id, page: defect.page, title: defect.title, test: test.id })));
		}
		const exception = BEFORE_EXCEPTIONS.find((item) => item.criterion === criterion.code && item.page === page);
		if (exception) return line(exception.verdict, exception.reason);
	}

	const finding = FINDINGS.find((item) => item.criterion === criterion.code && (item.pages?.includes(page) ?? true));
	return finding ? line(finding.verdict ?? 'C', finding.reason) : line('NA', NOTHING_TO_CHECK);
}

/** Every criterion of the referential for one page, grouped by theme, with the totals. */
export function buildReport(page: PageSlug, version: Version) {
	const lines = CRITERIA.map((criterion) => judge(criterion, page, version));
	const count = (verdict: Verdict) => lines.filter((line) => line.verdict === verdict).length;
	const totals = { C: count('C'), NC: count('NC'), NA: count('NA') };
	return {
		totals,
		conformity: computeConformity([asConformityPage(lines)], CRITERION_CODES).pages[0],
		themes: THEMES.map((theme) => ({ ...theme, lines: lines.filter(({ criterion }) => criterion.themeId === theme.id) })),
	};
}
