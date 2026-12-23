import { error } from '@sveltejs/kit';
import { isVersion, VERSIONS } from '$lib/defects/types';
import { CRITERIA, REFERENTIAL } from '$lib/referential/referential';
import { buildSiteReport } from '$lib/report/site';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => VERSIONS.map((version) => ({ version }));

export const load: PageServerLoad = ({ params: { version } }) => {
	if (!isVersion(version)) error(404, 'Version inconnue');
	return {
		version,
		site: buildSiteReport(version),
		referential: { name: REFERENTIAL.name, criteria: CRITERIA.length, commit: REFERENTIAL.source.commit.slice(0, 7) },
	};
};
