import { buildReference, defectsOfPage } from '$lib/defects/answer-key';
import { DEFECTS } from '$lib/defects/defects';
import { DEMO_PAGES } from '$lib/defects/pages';
import { CRITERIA, REFERENTIAL } from '$lib/referential/referential';

export const load = () => ({
	referential: { name: REFERENTIAL.name, criteria: CRITERIA.length },
	total: DEFECTS.length,
	failedCriteria: buildReference('').nonConformities.length,
	pages: DEMO_PAGES.map((page) => ({ ...page, count: defectsOfPage(page.slug).length })),
});
