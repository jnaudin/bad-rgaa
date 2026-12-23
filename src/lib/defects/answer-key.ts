import type { ReferentialCriterion } from '../referential/referential';
import { officialCriterion, officialTest, qualified, REFERENTIAL, type OfficialTest } from '../referential/referential';
import { DEFECTS } from './defects';
import { DEMO_PAGES } from './pages';
import type { Defect, PageSlug } from './types';

export interface ExplainedDefect {
	defect: Defect;
	test: OfficialTest;
	criterion: ReferentialCriterion;
	before: string;
	after: string;
}

/** An extract keeps the indentation of its page: drop what all its lines share. */
function dedent(code: string): string {
	const lines = code.replace(/^\n+|\s+$/g, '').split('\n');
	const indents = lines.filter((line) => line.trim()).map((line) => line.search(/\S/));
	const shared = indents.length > 0 ? Math.min(...indents) : 0;
	return lines.map((line) => line.slice(shared)).join('\n');
}

export const defectsOfPage = (page: PageSlug) => DEFECTS.filter((defect) => defect.page === page);

export function explain(defect: Defect): ExplainedDefect {
	const test = officialTest(defect.test);
	const criterion = officialCriterion(test.criterion);
	const shown = defect.example ?? defect.changes[0];
	if (!shown) throw new Error(`${defect.id}: no change`);
	return { defect, test, criterion, before: dedent(shown.before), after: dedent(shown.after) };
}

const byNumber = (a: string, b: string) => a.localeCompare(b, 'fr', { numeric: true });

const unique = (codes: string[]) => [...new Set(codes)].sort(byNumber);

const byQualifiedNumber = (a: string, b: string) => byNumber(a.split(':')[1] ?? a, b.split(':')[1] ?? b);

/** Every test a page fails in avant/, with the defect behind it, template included. */
export function failingTests(page: PageSlug) {
	const alone = page === 'gabarit' || DEMO_PAGES.some(({ slug, ownTemplate }) => slug === page && ownTemplate);
	const defects = alone ? defectsOfPage(page) : [...defectsOfPage('gabarit'), ...defectsOfPage(page)];
	return defects.flatMap((defect) => [defect.test, ...(defect.alsoFails ?? [])].map((id) => ({ defect, test: officialTest(id) })));
}

/** A failure is a blocking point when its defect blocks and the test is the defect's own, not one it also fails. */
export const isBlockingFailure = ({ defect, test }: ReturnType<typeof failingTests>[number]) => !!defect.blocking && test.id === defect.test;

/** The non-conformities of avant/, page by page, for a tool or an agent measured against them. */
export function buildReference(origin: string) {
	const pages = DEMO_PAGES.map(({ slug, file }) => {
		const failures = failingTests(slug);
		const tests = failures.map(({ test }) => test);
		const blocking = failures.filter(isBlockingFailure).map(({ test }) => test.criterion);
		return {
			url: `${origin}/avant/${file}`,
			nonConformities: unique(tests.map(({ criterion }) => criterion)).map(qualified),
			tests: unique(tests.map(({ id }) => id)).map(qualified),
			blockingPoints: unique(blocking).map(qualified),
		};
	});
	return {
		site: `${origin}/avant/index.html`,
		referential: { id: REFERENTIAL.id, name: REFERENTIAL.name, commit: REFERENTIAL.source.commit },
		nonConformities: [...new Set(pages.flatMap(({ nonConformities }) => nonConformities))].sort(byQualifiedNumber),
		blockingPoints: [...new Set(pages.flatMap(({ blockingPoints }) => blockingPoints))].sort(byQualifiedNumber),
		pages,
	};
}
