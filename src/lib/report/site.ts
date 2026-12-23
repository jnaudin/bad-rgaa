import { complianceStatus, computeConformity } from '../conformity/conformity';
import { failingTests, isBlockingFailure } from '../defects/answer-key';
import { DEMO_PAGES } from '../defects/pages';
import type { PageSlug, Version } from '../defects/types';
import { CRITERIA } from '../referential/referential';
import { asConformityPage, buildReport, CRITERION_CODES } from './report';

export interface BlockingPoint {
	id: string;
	page: PageSlug;
	title: string;
	criterion: string;
	reason: string;
}

/** The defects of a page that stop someone from reaching or finishing something: RGAA 5's blocking points. */
export function blockingPoints(page: PageSlug, version: Version): BlockingPoint[] {
	if (version === 'apres') return [];
	const seen = new Map<string, BlockingPoint>();
	for (const failure of failingTests(page).filter(isBlockingFailure)) {
		const { defect, test } = failure;
		if (!seen.has(defect.id)) seen.set(defect.id, { id: defect.id, page: defect.page, title: defect.title, criterion: test.criterion, reason: defect.blocking! });
	}
	return [...seen.values()];
}

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`;

/** The whole sample under the RGAA 5 method: a criterion failed on one page fails for the site, and a blocking point rules out partial conformity. */
export function buildSiteReport(version: Version) {
	const pages = DEMO_PAGES.map((page) => ({
		page,
		lines: buildReport(page.slug, version).themes.flatMap(({ lines }) => lines),
		blocking: blockingPoints(page.slug, version),
	}));
	const conformity = computeConformity(pages.map(({ lines }) => asConformityPage(lines)), CRITERION_CODES);
	const blocking = [...new Map(pages.flatMap((entry) => entry.blocking).map((point) => [point.id, point])).values()];
	const status = complianceStatus(conformity.siteRate.rate, blocking.length);
	return {
		siteRate: conformity.siteRate,
		averageRate: conformity.averageRate,
		counts: conformity.consolidatedCounts,
		statusLabel: status ? `${status}${blocking.length > 0 ? `, à cause de ${plural(blocking.length, 'point')} bloquant${blocking.length > 1 ? 's' : ''}` : ''}` : 'indisponible',
		status,
		blocking,
		failedCriteria: CRITERIA.filter(({ code }) => conformity.criteriaStatuses.get(code) === 'NC').map((criterion) => {
			const failing = pages.filter(({ lines }) => lines.some((line) => line.criterion.code === criterion.code && line.verdict === 'NC'));
			return { ...criterion, failingPages: failing.length === pages.length ? 'Toutes' : failing.map(({ page }) => page.name).join(', ') };
		}),
		pages: pages.map(({ page, blocking: pageBlocking }, index) => ({ ...page, conformity: conformity.pages[index], blocking: pageBlocking.length })),
	};
}
