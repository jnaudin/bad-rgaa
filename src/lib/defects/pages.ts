import type { DemoFile, PageSlug } from './types';

export interface DemoPage {
	slug: PageSlug;
	name: string;
	/** Where the page's defects are, when the name does not say it. */
	scope?: string;
	/** The file in avant/ and apres/. */
	file: DemoFile;
	/** The page has its own header, menu and footer: the template's defects are not in it. */
	ownTemplate?: boolean;
}

export const DEMO_PAGES: DemoPage[] = [
	{ slug: 'gabarit', name: 'Gabarit', scope: 'commun à toutes les pages, montré sur les mentions légales', file: 'mentions.html' },
	{ slug: 'accueil', name: 'Accueil', file: 'index.html' },
	{ slug: 'pensionnaires', name: 'Nos pensionnaires', file: 'pensionnaires.html' },
	{ slug: 'visites', name: 'Visites et tarifs', file: 'visites.html' },
	{ slug: 'adopter', name: 'Adopter un dragon', file: 'adopter.html' },
	{ slug: 'livre-d-or', name: "Livre d'or", scope: 'retient le clavier', file: 'livre-d-or.html' },
	{ slug: 'direct', name: 'Gérard en direct', scope: 'se recharge toutes les 60 secondes', file: 'direct.html' },
	{ slug: 'chiffres', name: 'Le refuge en chiffres', file: 'chiffres.html' },
	{ slug: 'cinema', name: 'Le ciné du volcan', scope: 'un son peut partir tout seul', file: 'cinema.html' },
	{ slug: 'bienvenue', name: 'Bienvenue à tous', file: 'bienvenue.html' },
	{ slug: 'jeux', name: 'La salle de jeux', scope: "tente d'ouvrir une fenêtre", file: 'jeux.html' },
	{ slug: 'plan-du-site', name: 'Plan du site', file: 'plan-du-site.html' },
	{ slug: 'espace', name: 'Espace adoptant', scope: 'connexion, validation et appel au soigneur', file: 'espace.html' },
	{ slug: 'musee', name: "Le musée de l'Œuf", scope: 'une rubrique à part, avec son propre gabarit', file: 'musee.html', ownTemplate: true },
];

/** The pages just before and after a page, in the order of the demonstration. */
export function neighboursOf(slug: PageSlug): { previous?: DemoPage; next?: DemoPage } {
	const index = DEMO_PAGES.findIndex((page) => page.slug === slug);
	return { previous: DEMO_PAGES[index - 1], next: DEMO_PAGES[index + 1] };
}
