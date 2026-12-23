import criteres from './rgaa-5/criteres.json' with { type: 'json' };

export interface ReferentialTest {
	code: string;
	title: string;
	conditions: string[];
}

export interface ReferentialCriterion {
	code: string;
	themeId: number;
	title: string;
	tests: ReferentialTest[];
	/** WCAG success criteria the source cites, by number; incomplete in the beta. */
	wcag: string[];
}

interface SourceFile {
	topics: Array<{
		number: string;
		title: string;
		criteria: Array<{
			number: string;
			title: string;
			referentiels: {
				web?: {
					tests: Array<{ number: string; title: string; conditions?: string[] }>;
					appendix?: { references?: Array<{ reference: string }> };
				};
			};
		}>;
	}>;
}

// The source writes Markdown: links lose their target, backticks stay for InlineMarkup.
const plainText = (text: string) =>
	text
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/\u00a0/g, ' ')
		.trim();

const { topics } = criteres as SourceFile;

export const REFERENTIAL = {
	id: 'rgaa-5-web',
	name: 'RGAA 5 (bêta)',
	source: {
		repository: 'https://github.com/DISIC/RGAA5',
		file: 'rgaa/data/5/criteres.json',
		commit: 'eef0edb1f608f78dd30497ec3a95289bcc0ffa08',
		retrievedOn: '2026-12-20',
		license: 'etalab-2.0',
	},
};

export const THEMES = topics.map((topic) => ({ id: Number(topic.number), name: topic.title }));

export const CRITERIA: ReferentialCriterion[] = topics.flatMap((topic) =>
	topic.criteria.flatMap(({ number, title, referentiels: { web } }) =>
		web
			? [
					{
						code: number,
						themeId: Number(topic.number),
						title: plainText(title),
						tests: web.tests.map((test) => ({ code: test.number, title: plainText(test.title), conditions: (test.conditions ?? []).map(plainText) })),
						wcag: (web.appendix?.references ?? []).map(({ reference }) => reference),
					},
				]
			: [],
	),
);

export interface OfficialTest {
	id: string;
	criterion: string;
	enonce: string;
	conditions: string[];
}

const BY_CODE = new Map(CRITERIA.map((criterion) => [criterion.code, criterion]));

const TESTS = new Map<string, OfficialTest>(
	CRITERIA.flatMap((criterion) =>
		criterion.tests.map((test) => [test.code, { id: test.code, criterion: criterion.code, enonce: test.title, conditions: test.conditions }] as const),
	),
);

export function officialTest(id: string): OfficialTest {
	const test = TESTS.get(id);
	if (!test) throw new Error(`Unknown ${REFERENTIAL.name} test ${id}`);
	return test;
}

export function officialCriterion(code: string): ReferentialCriterion {
	const criterion = BY_CODE.get(code);
	if (!criterion) throw new Error(`Unknown ${REFERENTIAL.name} criterion ${code}`);
	return criterion;
}

export const isCriterion = (code: string) => BY_CODE.has(code);

/** A code that leaves bad (answer key, bench) says which referential it belongs to. */
export const qualified = (code: string) => `${REFERENTIAL.id}:${code}`;
