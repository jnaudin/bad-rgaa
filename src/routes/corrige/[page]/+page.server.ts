import { error } from '@sveltejs/kit';
import { defectsOfPage, explain } from '$lib/defects/answer-key';
import { DEMO_PAGES, neighboursOf } from '$lib/defects/pages';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => DEMO_PAGES.map(({ slug }) => ({ page: slug }));

export const load: PageServerLoad = ({ params }) => {
	const page = DEMO_PAGES.find(({ slug }) => slug === params.page);
	if (!page) error(404, 'Page inconnue');
	return { page, defects: defectsOfPage(page.slug).map(explain), ...neighboursOf(page.slug) };
};
