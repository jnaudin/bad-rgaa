import { error } from '@sveltejs/kit';
import { DEMO_PAGES } from '$lib/defects/pages';
import { isVersion, VERSIONS } from '$lib/defects/types';
import { CRITERIA, REFERENTIAL } from '$lib/referential/referential';
import { buildReport } from '$lib/report/report';
import { blockingPoints } from '$lib/report/site';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => VERSIONS.flatMap((version) => DEMO_PAGES.map(({ slug }) => ({ version, page: slug })));

export const load: PageServerLoad = ({ params: { version, page: slug } }) => {
	const page = DEMO_PAGES.find((candidate) => candidate.slug === slug);
	if (!page || !isVersion(version)) error(404, 'Page inconnue');
	return { page, version, report: buildReport(page.slug, version), blocking: blockingPoints(page.slug, version), referential: { name: REFERENTIAL.name, criteria: CRITERIA.length } };
};
