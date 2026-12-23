/** The files that exist in both avant/ and apres/. */
export const FILES = [
	'index.html',
	'pensionnaires.html',
	'visites.html',
	'adopter.html',
	'livre-d-or.html',
	'direct.html',
	'mentions.html',
	'chiffres.html',
	'cantine.html',
	'cinema.html',
	'bienvenue.html',
	'jeux.html',
	'plan-du-site.html',
	'recherche.html',
	'espace.html',
	'musee.html',
	'musee-collection.html',
	'musee-oeuf-dore.html',
	'musee-oeuf-dur.html',
	'musee-acces.html',
	'musee.css',
	'plan.html',
	'conte.css',
	'refuge.css',
	'refuge.js',
] as const;

export type DemoFile = (typeof FILES)[number];

export type PageSlug =
	| 'gabarit'
	| 'accueil'
	| 'pensionnaires'
	| 'visites'
	| 'adopter'
	| 'livre-d-or'
	| 'direct'
	| 'chiffres'
	| 'cinema'
	| 'bienvenue'
	| 'jeux'
	| 'plan-du-site'
	| 'espace'
	| 'musee';

export const VERSIONS = ['avant', 'apres'] as const;

export type Version = (typeof VERSIONS)[number];

export const isVersion = (value: string): value is Version => VERSIONS.some((version) => version === value);

/** One replacement that turns the corrected source into the broken one, everywhere it occurs in the files. */
export interface Change {
	files: DemoFile[];
	after: string;
	before: string;
}

export interface Defect {
	id: string;
	page: PageSlug;
	/** The official RGAA 5 test the defect fails, for example "6.1.1". */
	test: string;
	alsoFails?: string[];
	title: string;
	impact: string;
	fix: string;
	changes: Change[];
	/** Left out of the annotated page, where it would keep people from reading the notes. */
	disarmed?: boolean;
	/** What the defect stops someone from reaching or finishing, when it is a blocking point under RGAA 5. */
	blocking?: string;
	/** The text right before the numbered marker in the annotated page, in each version when they differ. */
	marker: string | Record<Version, string>;
	/** What the answer key shows, when the first change alone does not read well. */
	example?: { after: string; before: string };
}
