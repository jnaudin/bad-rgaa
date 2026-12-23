import { error } from '@sveltejs/kit';
import { annotate } from '$lib/annotations/annotate';
import { defectsOfPage, explain } from '$lib/defects/answer-key';
import { DEMO_PAGES } from '$lib/defects/pages';
import { isVersion, VERSIONS } from '$lib/defects/types';
import { readDemoSource } from '$lib/server/demo-source';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => VERSIONS.flatMap((version) => DEMO_PAGES.map(({ file }) => ({ version, file })));

export const GET: RequestHandler = ({ params: { version, file } }) => {
	const page = DEMO_PAGES.find((candidate) => candidate.file === file);
	if (!page || !isVersion(version)) error(404, 'Page inconnue');
	const html = annotate(readDemoSource(version, page.file), page, version, defectsOfPage(page.slug).map(explain));
	return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } });
};
