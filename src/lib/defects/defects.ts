import type { Defect, DemoFile } from './types';

const PAGES: DemoFile[] = [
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
];
const HOME: DemoFile[] = ['index.html'];
const RESIDENTS: DemoFile[] = ['pensionnaires.html'];
const VISITS: DemoFile[] = ['visites.html'];
const FORM: DemoFile[] = ['adopter.html'];
const GUESTBOOK: DemoFile[] = ['livre-d-or.html'];
const LIVE: DemoFile[] = ['direct.html'];
const FIGURES: DemoFile[] = ['chiffres.html'];
const CINEMA: DemoFile[] = ['cinema.html'];
const WELCOME: DemoFile[] = ['bienvenue.html'];
const GAMES: DemoFile[] = ['jeux.html'];
const SITE_MAP: DemoFile[] = ['plan-du-site.html'];
const MUSEUM_HOME: DemoFile[] = ['musee.html'];
const MUSEUM: DemoFile[] = ['musee.html', 'musee-collection.html', 'musee-oeuf-dore.html', 'musee-oeuf-dur.html', 'musee-acces.html'];
const STYLES: DemoFile[] = ['refuge.css'];
const SCRIPT: DemoFile[] = ['refuge.js'];

const PRICE_HEADERS = [
	'visiteur',
	'basse',
	'haute',
	...['adulte', 'enfant', 'chevalier'].flatMap((visitor) =>
		['basse semaine-basse', 'basse weekend-basse', 'haute semaine-haute', 'haute weekend-haute'].map((column) => `${visitor} ${column}`)
	),
];

// Order matters: each change applies to the result of the previous ones.
export const DEFECTS: Defect[] = [
	{
		id: 'lien-evitement',
		page: 'gabarit',
		test: '12.5.1',
		title: "Pas de lien d'accès au contenu",
		impact: "Au lecteur d'écran, il faut réécouter tout l'en-tête à chaque nouvelle page avant d'atteindre les dragons.",
		fix: 'Le premier lien de la page mène au contenu principal. Il devient visible à la prise de focus.',
		marker: '<p class="marque">',
		changes: [
			{ files: PAGES, after: '\t<a class="evitement" href="#contenu">Aller au contenu</a>\n\n', before: '' },
		],
	},
	{
		id: 'structure',
		page: 'gabarit',
		test: '9.2.1',
		alsoFails: ['9.2.2'],
		title: 'Une page construite uniquement en div',
		impact: "Un lecteur d'écran ne trouve ni en-tête, ni navigation, ni contenu principal : la page est un seul bloc.",
		fix: 'Chaque zone a sa balise : header, nav, main et footer.',
		marker: '<h1>Mentions légales</h1>',
		changes: [
			{ files: PAGES, after: '<header class="entete">', before: '<div class="entete">' },
			{ files: PAGES, after: '</header>', before: '</div>' },
			{ files: PAGES, after: '<nav id="menu" class="menu" aria-label="Menu principal">', before: '<div id="menu" class="menu">' },
			{ files: PAGES, after: '</nav>', before: '</div>' },
			{ files: PAGES, after: '<main id="contenu" class="contenu" tabindex="-1">', before: '<div id="contenu" class="contenu">' },
			{ files: PAGES, after: '</main>', before: '</div>' },
			{ files: PAGES, after: '<footer class="pied">', before: '<div class="pied">' },
			{ files: PAGES, after: '</footer>', before: '</div>' },
		],
		example: {
			after: '<header class="entete">…</header>\n<main id="contenu" class="contenu" tabindex="-1">…</main>\n<footer class="pied">…</footer>',
			before: '<div class="entete">…</div>\n<div id="contenu" class="contenu">…</div>\n<div class="pied">…</div>',
		},
	},
	{
		id: 'focus',
		page: 'gabarit',
		test: '10.5.1',
		title: 'Le focus est invisible',
		impact: 'Au clavier, impossible de savoir où on se trouve. On valide un lien au hasard, ce qui est déconseillé près des enclos.',
		fix: 'Un contour épais et contrasté entoure l\'élément qui reçoit le focus.',
		marker: 'Présentation de la démonstration</a>',
		changes: [
			{
				files: STYLES,
				after: `a:focus-visible,
button:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible,
summary:focus-visible,
audio:focus-visible,
video:focus-visible,
[tabindex]:focus-visible {
	outline: 3px solid #1d4e89;
	outline-offset: 3px;
}`,
				before: `a:focus,
button:focus,
input:focus,
select:focus,
textarea:focus,
summary:focus,
audio:focus,
video:focus,
[tabindex]:focus {
	outline: none;
}`,
			},
		],
	},
	{
		id: 'bouton-menu',
		page: 'gabarit',
		test: '7.3.1',
		alsoFails: ['7.1.1', '7.1.3', '7.3.5'],
		title: "Un bouton de menu qui n'en est pas un",
		impact: "Le menu ne s'ouvre qu'à la souris : au clavier, ses liens sont hors d'atteinte. Un lecteur d'écran lit « Menu » sans dire que c'est un bouton, ni s'il est ouvert.",
		fix: "Un vrai bouton, utilisable au clavier. L'attribut aria-expanded dit si le menu est ouvert, et le script le met à jour.",
		marker: { avant: 'Menu</div>', apres: 'Menu</button>' },
		changes: [
			{
				files: PAGES,
				after: '<button type="button" class="menu-bouton" aria-expanded="true" aria-controls="menu">Menu</button>',
				before: '<div class="menu-bouton">Menu</div>',
			},
			{ files: SCRIPT, after: "\n\tmenuButton.setAttribute('aria-expanded', String(!menu.hidden));", before: '' },
		],
	},
	{
		id: 'contraste',
		page: 'gabarit',
		test: '3.2.1',
		title: 'Du texte trop pâle',
		impact: "Avec une vue basse ou en plein soleil, ces lignes disparaissent. Sur l'accueil, l'une d'elles annonce pourtant la fermeture pendant la mue.",
		fix: 'La couleur du texte atteint un rapport de contraste d\'au moins 4,5:1 avec le fond.',
		marker: "Aucun dragon n'a été réveillé.",
		changes: [
			{ files: STYLES, after: '.discret {\n\tcolor: #6b5546;\n}', before: '.discret {\n\tcolor: #c9b8aa;\n}' },
			{ files: ['conte.css'], after: '.heros .discret {\n\tcolor: #cabfdd;\n}', before: '.heros .discret {\n\tcolor: #5f5383;\n}' },
		],
		example: {
			after: '.pied .discret,\n.heros .discret {\n\tcolor: #cabfdd;\n}',
			before: '.pied .discret,\n.heros .discret {\n\tcolor: #5f5383;\n}',
		},
	},
	{
		id: 'image-informative',
		page: 'accueil',
		test: '1.2.1',
		title: "L'équipement obligatoire n'existe qu'en image",
		impact: "Sans voir les images, on ne sait pas qu'il faut venir avec un extincteur. L'information a son importance.",
		fix: "Chaque image a une alternative qui donne la même information : le nom de l'objet à apporter.",
		marker: 'Votre équipement obligatoire :',
		changes: [
			{ files: HOME, after: 'extincteur.svg" alt="Un extincteur"', before: 'extincteur.svg"' },
			{ files: HOME, after: 'gants.svg" alt="Des gants ignifugés"', before: 'gants.svg"' },
			{ files: HOME, after: 'guimauves.svg" alt="Une brochette de guimauves"', before: 'guimauves.svg"' },
		],
		example: {
			after: '<img src="../images/extincteur.svg" alt="Un extincteur" width="120" height="120">',
			before: '<img src="../images/extincteur.svg" width="120" height="120">',
		},
	},
	{
		id: 'image-decorative',
		page: 'accueil',
		test: '1.1.1',
		title: 'Une frise décorative qui fait du bruit',
		impact: "Le lecteur d'écran annonce « flammeches.svg » en pleine lecture. Cette image n'apporte aucune information.",
		fix: "L'attribut alt est présent et vide : l'image est ignorée.",
		marker: 'class="frise">',
		changes: [
			{
				files: HOME,
				after: '<img src="../images/flammeches.svg" alt="" class="frise">',
				before: '<img src="../images/flammeches.svg" alt="flammeches.svg" class="frise">',
			},
		],
	},
	{
		id: 'cadre-sans-titre',
		page: 'accueil',
		test: '2.1.1',
		title: 'Un plan dans un cadre sans titre',
		impact: "Le lecteur d'écran annonce un cadre sans dire ce qu'il contient : impossible de décider s'il faut y entrer.",
		fix: "L'attribut title de l'iframe décrit son contenu.",
		marker: { avant: "s'ouvre vers vous.</li>\n\t\t\t<li>Sonnez la cloche.</li>\n\t\t\t<li>Attendez le grognement.</li>\n\t\t</ol>", apres: "s'ouvre vers vous.</li>\n\t\t</ol>" },
		changes: [
			{
				files: HOME,
				after: '<iframe src="plan.html" title="Plan du refuge" class="plan"></iframe>',
				before: '<iframe src="plan.html" class="plan"></iframe>',
			},
		],
	},
	{
		id: 'lien-non-explicite',
		page: 'accueil',
		test: '6.2.1',
		title: '« Cliquez ici », oui, mais pour quoi ?',
		impact: "À l'œil, la phrase juste au-dessus donne la réponse. Mais elle est dans un autre paragraphe : un lecteur d'écran ne la relie pas au lien, et « Cliquez ici » reste une porte sans étiquette.",
		fix: "L'intitulé du lien donne sa destination.",
		marker: 'Leurs fiches vous attendent.',
		changes: [
			{
				files: HOME,
				after: '<a href="pensionnaires.html">Rencontrer nos pensionnaires</a>',
				before: '<a href="pensionnaires.html">Cliquez ici</a>',
			},
		],
	},
	{
		id: 'fenetre-modale',
		page: 'accueil',
		test: '7.1.1',
		alsoFails: ['7.1.3', '12.7.2'],
		title: 'Une fenêtre qui s\'ouvre en cachette',
		impact: "L'avertissement s'affiche par-dessus la page, mais le focus reste derrière. Au lecteur d'écran, rien ne s'est passé. Au clavier, il faut traverser toute la page pour atteindre le bouton qui le ferme.",
		fix: 'La balise dialog, ouverte avec showModal() : le focus entre dans la fenêtre, y reste, puis revient au bouton de départ.',
		marker: "Lire l'avertissement</button>",
		changes: [
			{
				files: HOME,
				after: `<dialog id="avertissement" class="avertissement" aria-labelledby="avertissement-titre">
			<h2 id="avertissement-titre">Attention, dragons</h2>`,
				before: `<div id="avertissement" class="avertissement" hidden>
			<p class="titre">Attention, dragons</p>`,
			},
			{ files: HOME, after: '</dialog>', before: '</div>' },
			{ files: SCRIPT, after: 'warning.showModal()', before: '(warning.hidden = false)' },
			{ files: SCRIPT, after: 'warning.close()', before: '(warning.hidden = true)' },
			{
				files: STYLES,
				after: '.avertissement h2 {\n\tmargin-top: 0;\n}',
				before: '.avertissement:not([hidden]) {\n\tposition: fixed;\n\tinset: 20vh 1rem auto;\n\tmargin: 0 auto;\n\tbox-shadow: 0 0 0 100vmax rgb(0 0 0 / 60%);\n}\n\n.avertissement .titre {\n\tmargin-top: 0;\n}',
			},
		],
		example: {
			after: `<dialog id="avertissement" aria-labelledby="avertissement-titre">
	<h2 id="avertissement-titre">Attention, dragons</h2>
	…
</dialog>

warning.showModal();`,
			before: `<div id="avertissement" hidden>
	<p class="titre">Attention, dragons</p>
	…
</div>

warning.hidden = false;`,
		},
	},
	{
		id: 'faux-titres',
		page: 'accueil',
		test: '9.1.1',
		title: 'Des titres qui ne le sont que de vue',
		impact: "Naviguer de titre en titre est impossible au lecteur d'écran : la page n'en a plus qu'un seul.",
		fix: 'Chaque titre de section est dans une balise de titre, ici h2.',
		marker: { avant: 'Journée portes ouvertes</p>', apres: 'Journée portes ouvertes</h2>' },
		changes: [
			{ files: HOME, after: '<h2>', before: '<p class="titre">' },
			{ files: HOME, after: '</h2>', before: '</p>' },
		],
		example: {
			after: '<h2>Journée portes ouvertes</h2>',
			before: '<p class="titre">Journée portes ouvertes</p>',
		},
	},
	{
		id: 'carrousel',
		page: 'accueil',
		test: '13.9.1',
		title: "Un carrousel qu'on ne peut pas arrêter",
		impact: "Le mouvement perturbe la lecture du reste de la page, et chaque fiche part avant qu'on ait fini de la lire.",
		fix: 'Un bouton arrête le défilement et permet de le relancer.',
		marker: '<div class="carrousel">',
		changes: [
			{
				files: HOME,
				after: '\t\t\t\t<button type="button" class="carrousel-pause">Arrêter le défilement</button>\n',
				before: '',
			},
			{
				files: SCRIPT,
				after: `	const pauseButton = document.querySelector('.carrousel-pause');
	pauseButton.addEventListener('click', () => {
		if (timer) {
			clearInterval(timer);
			timer = null;
		} else {
			start();
		}
		pauseButton.textContent = timer ? 'Arrêter le défilement' : 'Relancer le défilement';
	});

`,
				before: '',
			},
			{ files: SCRIPT, after: '\tlet timer = null;\n', before: '' },
			{ files: SCRIPT, after: '(timer = setInterval(() => show(current + 1), 4000))', before: 'setInterval(() => show(current + 1), 4000)' },
		],
	},
	{
		id: 'braises',
		page: 'accueil',
		test: '13.9.1',
		title: 'Des braises qui ne s\'éteignent jamais',
		impact: "C'est joli, et ça bouge sans fin à côté du texte. Avec un trouble de l'attention ou des vertiges, on ne lit plus rien, et rien ne permet de les arrêter.",
		fix: "Un bouton arrête les braises. Elles ne démarrent pas si le système demande moins d'animations.",
		marker: 'sauf pendant la mue.',
		changes: [
			{ files: HOME, after: '\t\t\t\t<button type="button" class="braises-bouton">Arrêter les braises</button>\n', before: '' },
			{
				files: SCRIPT,
				after: `const embers = document.querySelector('.braises');
const embersButton = document.querySelector('.braises-bouton');

function toggleEmbers() {
	const stopped = embers.classList.toggle('arret');
	embersButton.textContent = stopped ? 'Relancer les braises' : 'Arrêter les braises';
}

embersButton?.addEventListener('click', toggleEmbers);
if (embers && matchMedia('(prefers-reduced-motion: reduce)').matches) toggleEmbers();

`,
				before: '',
			},
			{ files: SCRIPT, after: '// Braises\n', before: '' },
			{ files: ['conte.css'], after: '.braises.arret span {\n\tanimation-play-state: paused;\n}\n\n', before: '' },
		],
		example: {
			after: '<button type="button" class="braises-bouton">Arrêter les braises</button>\n\n.braises.arret span {\n\tanimation-play-state: paused;\n}',
			before: '.braises span {\n\tanimation: braise 14s linear infinite;\n}',
		},
	},
	{
		id: 'lien-vide',
		page: 'accueil',
		test: '6.1.1',
		title: 'Une flèche qui mène on ne sait où',
		impact: "Le lien ne contient qu'une image sans alternative. Un lecteur d'écran annonce « lien », ou épelle l'adresse du fichier.",
		fix: 'Le lien a un intitulé écrit, lisible par tout le monde.',
		marker: { avant: 'height="48"></a>', apres: 'Voir les visites et les tarifs</a>' },
		changes: [
			{
				files: HOME,
				after: '<a href="visites.html">Voir les visites et les tarifs</a>',
				before: '<a href="visites.html"><img src="../images/fleche.svg" alt="" width="48" height="48"></a>',
			},
		],
	},
	{
		id: 'ordre-du-code',
		page: 'accueil',
		test: '10.3.1',
		title: 'Des consignes dans le désordre',
		impact: "À l'œil, tout va bien : le CSS remet les étapes en ordre. Un lecteur d'écran suit le code, et fait reculer la personne avant qu'elle ait sonné.",
		fix: "L'ordre du code est celui de la lecture. Le CSS ne déplace rien.",
		marker: "Devant la grille, dans l'ordre :",
		changes: [
			{
				files: HOME,
				after: `			<li>Sonnez la cloche.</li>
			<li>Attendez le grognement.</li>
			<li>Reculez de trois pas, la grille s'ouvre vers vous.</li>`,
				before: `			<li>Reculez de trois pas, la grille s'ouvre vers vous.</li>
			<li>Sonnez la cloche.</li>
			<li>Attendez le grognement.</li>`,
			},
			{ files: STYLES, after: '.plan {\n', before: '.etapes li:first-child {\n\torder: 3;\n}\n\n.plan {\n' },
		],
	},
	{
		id: 'bouton-vide',
		page: 'accueil',
		test: '11.8.2',
		alsoFails: ['7.1.3'],
		title: 'Un bouton sans nom',
		impact: "Le bouton ne contient qu'une flèche sans alternative. Le lecteur d'écran dit « bouton », et rien d'autre. Au clavier, on appuie pour voir.",
		fix: 'Le bouton dit ce qu\'il fait, en toutes lettres.',
		marker: '<div class="carrousel-commandes">',
		changes: [
			{
				files: HOME,
				after: '<button type="button" class="carrousel-suivant">Dragon suivant</button>',
				before: '<button type="button" class="carrousel-suivant"><img src="../images/fleche.svg" alt="" width="24" height="24"></button>',
			},
			{ files: STYLES, after: '.etapes {\n', before: '.carrousel-suivant {\n\tbackground: #fff;\n}\n\n.etapes {\n' },
		],
	},
	{
		id: 'raccourci-une-touche',
		page: 'accueil',
		test: '12.9.1',
		title: 'Une touche qui agit toute seule',
		impact: "La lettre D change de dragon, où que l'on soit dans la page. Avec la commande vocale, chaque « d » dicté ou mal reconnu peut la déclencher, sans moyen de la désactiver.",
		fix: "Pas de raccourci à une seule touche : le bouton suffit. Sinon, il faut pouvoir le désactiver, ou lui ajouter Ctrl ou Alt.",
		marker: { avant: 'Le dragon du moment</p>', apres: 'Le dragon du moment</h2>' },
		changes: [
			{ files: HOME, after: '<div class="carrousel">\n', before: '<div class="carrousel">\n\t\t\t<p>Astuce : la touche D passe au dragon suivant.</p>\n' },
			{
				files: SCRIPT,
				after: '\tshow(0);\n',
				before: "\tdocument.addEventListener('keydown', (event) => {\n\t\tif (event.key === 'd') show(current + 1);\n\t});\n\n\tshow(0);\n",
			},
		],
		example: {
			after: "document.querySelector('.carrousel-suivant').addEventListener('click', () => show(current + 1));",
			before: "document.addEventListener('keydown', (event) => {\n\tif (event.key === 'd') show(current + 1);\n});",
		},
	},
	{
		id: 'lettres-espacees',
		page: 'accueil',
		test: '10.1.3',
		alsoFails: ['10.1.2'],
		title: 'F, E, R, M, É',
		impact: "Des espaces séparent les lettres, pour faire joli. Une synthèse vocale épelle le mot, et une recherche de « fermé » dans la page ne trouve rien.",
		fix: "Le mot est écrit normalement. L'espacement, les capitales et le centrage passent par CSS.",
		marker: 'le lundi</p>',
		changes: [
			{
				files: HOME,
				after: '<p class="ferme"><strong>Fermé</strong> le lundi</p>',
				before: '<p align="center"><strong>F E R M É</strong> le lundi</p>',
			},
		],
		example: {
			after: '<p class="ferme"><strong>Fermé</strong> le lundi</p>\n\n.ferme {\n\ttext-align: center;\n}\n\n.ferme strong {\n\tletter-spacing: 0.5em;\n\ttext-transform: uppercase;\n}',
			before: '<p align="center"><strong>F E R M É</strong> le lundi</p>',
		},
	},
	{
		id: 'dessin-en-caracteres',
		page: 'accueil',
		test: '13.6.1',
		title: 'Un dragon en signes de ponctuation',
		impact: "À l'œil, c'est un dragon qui dort. Au lecteur d'écran, c'est une suite de barres obliques et de tirets bas.",
		fix: 'Une phrase, juste après, dit ce que représente le dessin. Le rôle img et son nom évitent la lecture signe par signe.',
		marker: '&gt;</pre>',
		changes: [
			{ files: HOME, after: ' role="img" aria-label="Gérard endormi"', before: '' },
			{ files: HOME, after: '\t\t<p>Ci-dessus, Gérard endormi, dessiné en caractères par Kévin.</p>\n', before: '' },
		],
		example: {
			after: '<pre class="dessin" role="img" aria-label="Gérard endormi">…</pre>\n<p>Ci-dessus, Gérard endormi, dessiné en caractères par Kévin.</p>',
			before: '<pre class="dessin">…</pre>',
		},
	},
	{
		id: 'tableau-de-mise-en-forme',
		page: 'accueil',
		test: '5.7.1',
		alsoFails: ['5.8.1'],
		title: 'Deux colonnes dans un tableau',
		impact: "Le tableau ne sert qu'à poser deux textes côte à côte. Lu dans l'ordre du code, l'adresse se mélange aux horaires : « 1 sentier, tous les jours, du volcan, sauf le lundi ».",
		fix: "Deux paragraphes, placés côte à côte avec CSS. Le tableau est gardé pour les données.",
		marker: 'Si vos semelles fondent, vous êtes arrivé.',
		changes: [
			{
				files: HOME,
				after: `		<div class="colonnes">
			<p>Adresse : 1 sentier du volcan, cratère nord.</p>
			<p>Horaires : tous les jours sauf le lundi, de 14 h à 18 h.</p>
		</div>`,
				before: `		<table class="colonnes">
			<tr><th>Adresse : 1 sentier</th><th>Horaires : tous les jours</th></tr>
			<tr><td>du volcan,</td><td>sauf le lundi,</td></tr>
			<tr><td>cratère nord.</td><td>de 14 h à 18 h.</td></tr>
		</table>`,
			},
			{
				files: STYLES,
				after: '.colonnes {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\tgap: 0 3rem;\n}',
				before: '.colonnes th,\n.colonnes td {\n\tpadding: 0;\n\tborder: 0;\n\tfont-weight: 400;\n}',
			},
		],
	},
	{
		id: 'contenu-masque',
		page: 'accueil',
		test: '10.8.1',
		title: 'Un paragraphe caché à ceux qui écoutent',
		impact: "L'attribut aria-hidden retire la phrase du lecteur d'écran. Son lien reçoit pourtant le focus : on arrive au clavier sur un élément qui n'est pas annoncé.",
		fix: "Pas d'aria-hidden sur un contenu utile. Il est réservé à ce qui n'apporte rien.",
		marker: "demande d'adoption</a>.",
		changes: [{ files: HOME, after: '<p>Coup de foudre', before: '<p aria-hidden="true">Coup de foudre' }],
		example: {
			after: '<p>Coup de foudre, ou coup de flamme ? <a href="adopter.html">Déposer une demande d\'adoption</a>.</p>',
			before: '<p aria-hidden="true">Coup de foudre, ou coup de flamme ? <a href="adopter.html">Déposer une demande d\'adoption</a>.</p>',
		},
	},
	{
		id: 'titre-de-page',
		page: 'pensionnaires',
		test: '8.6.1',
		title: 'Une page qui se prend pour une autre',
		impact: "L'onglet indique « Accueil ». Le titre de la page est la première chose que lit un lecteur d'écran : on croit s'être trompé de page.",
		fix: 'Le titre nomme la page, puis le site.',
		marker: '<h1>Nos pensionnaires</h1>',
		changes: [
			{
				files: RESIDENTS,
				after: '<title>Nos pensionnaires - Le Refuge des Vieilles Flammes</title>',
				before: '<title>Accueil - Le Refuge des Vieilles Flammes</title>',
			},
		],
	},
	{
		id: 'couleur-seule',
		page: 'pensionnaires',
		test: '3.1.1',
		alsoFails: ['3.1.2', '3.1.4', '10.2.1'],
		title: "L'humeur du dragon n'est donnée que par la couleur",
		impact: "Si on distingue mal le rouge du vert, ou si on n'entend que le texte, rien ne sépare le dragon qui dort de celui qui crache du feu.",
		fix: "L'humeur est écrite en toutes lettres. La couleur reste, en complément.",
		marker: "avant d'entrer dans l'enclos.",
		changes: [
			{ files: RESIDENTS, after: '<th scope="row">Gérard</th>', before: '<th scope="row" class="calme">Gérard</th>' },
			{ files: RESIDENTS, after: '<th scope="row">Josiane</th>', before: '<th scope="row" class="feu">Josiane</th>' },
			{ files: RESIDENTS, after: '<th scope="row">Kévin</th>', before: '<th scope="row" class="calme">Kévin</th>' },
			{ files: RESIDENTS, after: '\n\t\t\t\t\t\t<td><span class="calme">Dort</span></td>', before: '' },
			{ files: RESIDENTS, after: '\n\t\t\t\t\t\t<td><span class="feu">Crache du feu</span></td>', before: '' },
			{ files: RESIDENTS, after: '\n\t\t\t\t\t\t<th scope="col">Humeur</th>', before: '' },
			{
				files: RESIDENTS,
				after: 'Les pensionnaires et leur humeur du jour',
				before: 'Les pensionnaires : en vert, ils dorment ; en rouge, ils crachent du feu',
			},
		],
		example: {
			after: '<th scope="row">Josiane</th>\n…\n<td><span class="feu">Crache du feu</span></td>',
			before: '<th scope="row" class="feu">Josiane</th>\n…',
		},
	},
	{
		id: 'entetes-de-tableau',
		page: 'pensionnaires',
		test: '5.5.1',
		title: 'Un tableau sans en-têtes de colonnes',
		impact: "Le lecteur d'écran lit « 655 ans » puis « Piment, chevaliers » sans annoncer la colonne. Est-ce un régime ou un palmarès ?",
		fix: 'Les en-têtes de colonnes sont des balises th avec scope="col".',
		marker: 'Qui dort, qui crache</h2>',
		changes: [
			{ files: RESIDENTS, after: '<th scope="col">Nom</th>', before: '<td>Nom</td>' },
			{ files: RESIDENTS, after: '<th scope="col">Âge</th>', before: '<td>Âge</td>' },
			{ files: RESIDENTS, after: '<th scope="col">Régime</th>', before: '<td>Régime</td>' },
			{ files: STYLES, after: 'thead th {', before: 'thead td {' },
		],
	},
	{
		id: 'fausse-liste',
		page: 'pensionnaires',
		test: '9.3.1',
		alsoFails: ['9.5.1'],
		title: 'Une liste bricolée avec des tirets',
		impact: "Le lecteur d'écran n'annonce ni la liste ni son nombre d'éléments. Tout est lu d'une traite, siestes comprises.",
		fix: 'Une vraie liste, avec ul et li.',
		marker: "La journée d'un retraité</h2>",
		changes: [
			{
				files: RESIDENTS,
				after: `		<ul>
			<li>10 h : réveil, étirement des ailes</li>
			<li>11 h : sieste</li>
			<li>15 h : atelier poterie, cuisson comprise</li>
			<li>16 h : sieste</li>
		</ul>`,
				before: `		<p>
			- 10 h : réveil, étirement des ailes<br>
			- 11 h : sieste<br>
			- 15 h : atelier poterie, cuisson comprise<br>
			- 16 h : sieste
		</p>`,
			},
		],
	},
	{
		id: 'changement-de-langue',
		page: 'pensionnaires',
		test: '8.3.1',
		title: 'De l\'anglais lu avec l\'accent français',
		impact: "La synthèse vocale prononce la consigne de sécurité comme du français. Elle devient incompréhensible.",
		fix: 'L\'attribut lang="en" indique la langue du passage.',
		marker: 'la rédiger lui-même :',
		changes: [{ files: RESIDENTS, after: '<blockquote class="consigne" lang="en">', before: '<blockquote class="consigne">' }],
	},
	{
		id: 'largeur-fixe',
		page: 'pensionnaires',
		test: '10.11.1',
		title: 'Un texte à largeur fixe',
		impact: "Sur un petit écran, ou avec un fort zoom, il faut faire défiler à l'horizontale pour lire chaque ligne.",
		fix: 'Une largeur maximale remplace la largeur fixe : le texte se replie à 320 px.',
		marker: 'Le mot du vétérinaire</h2>',
		changes: [{ files: STYLES, after: '\tmax-width: 56rem;', before: '\twidth: 56rem;' }],
		example: { after: '.veterinaire {\n\tmax-width: 56rem;\n}', before: '.veterinaire {\n\twidth: 56rem;\n}' },
	},
	{
		id: 'description-detaillee',
		page: 'pensionnaires',
		test: '1.4.1',
		title: 'Un graphique qui garde ses chiffres pour lui',
		impact: "L'alternative donne le sujet du graphique, pas ses données. Sans voir l'image, on ignore qu'il faut 40 sacs de charbon pour passer l'hiver.",
		fix: "Une description détaillée suit l'image, et l'alternative la signale.",
		marker: 'Le budget charbon</h2>',
		changes: [
			{ files: RESIDENTS, after: "par saison. Description détaillée juste après l'image.", before: 'par saison' },
			{
				files: RESIDENTS,
				after: `		<details class="description">
			<summary>Description détaillée du graphique</summary>
			<ul>
				<li>Hiver : 40 sacs</li>
				<li>Printemps : 25 sacs</li>
				<li>Été : 10 sacs</li>
				<li>Automne : 30 sacs</li>
			</ul>
		</details>
`,
				before: '',
			},
		],
		example: {
			after: `<img src="../images/charbon.svg" alt="Sacs de charbon consommés par saison. Description détaillée juste après l'image.">
…
<details class="description">
	<summary>Description détaillée du graphique</summary>
	…
</details>`,
			before: '<img src="../images/charbon.svg" alt="Sacs de charbon consommés par saison">',
		},
	},
	{
		id: 'lien-couleur',
		page: 'pensionnaires',
		test: '3.1.7',
		title: 'Un lien caché dans le paragraphe',
		impact: "Un brun un peu plus clair, au milieu d'un texte brun : avec une vue basse, ou un écran moyen, personne ne devine qu'il y a un lien.",
		fix: 'Le lien est souligné : il se repère sans la couleur.',
		marker: 'visites et tarifs</a>',
		changes: [
			{
				files: STYLES,
				after: '/* Visites */\n',
				before: '.veterinaire a {\n\tcolor: #5c2a12;\n\ttext-decoration: none;\n}\n\n/* Visites */\n',
			},
		],
		example: {
			after: 'a {\n\tcolor: #8f3205;\n}',
			before: '.veterinaire a {\n\tcolor: #5c2a12;\n\ttext-decoration: none;\n}',
		},
	},
	{
		id: 'texte-coupe',
		page: 'pensionnaires',
		test: '10.4.1',
		alsoFails: ['10.12.1'],
		title: 'Une consigne coupée au zoom',
		impact: "Le bloc a une hauteur fixe. Dès que le texte grossit, ou que l'on espace les lettres pour mieux lire, la fin disparaît : il ne reste que « Do not pet ».",
		fix: 'Aucune hauteur fixe : le bloc grandit avec son texte.',
		marker: 'la rédiger lui-même :',
		changes: [
			{ files: STYLES, after: '.consigne p {\n\tmargin: 0;\n}', before: '.consigne p {\n\theight: 2rem;\n\tmargin: 0;\n\toverflow: hidden;\n}' },
		],
	},
	{
		id: 'legende-d-image',
		page: 'pensionnaires',
		test: '1.7.1',
		title: 'Une légende qui flotte',
		impact: "À l'œil, la source est sous le graphique. Dans le code, rien ne les relie : au lecteur d'écran, on entend une source sans savoir de quoi.",
		fix: "L'image et sa légende sont dans une balise figure, avec figcaption. L'attribut aria-label reprend la légende.",
		marker: 'Le budget charbon</h2>',
		changes: [
			{
				files: RESIDENTS,
				after: '<figure class="graphique" role="figure" aria-label="Source : le carnet de comptes de Josiane">',
				before: '<div class="graphique">',
			},
			{ files: RESIDENTS, after: '<figcaption>Source : le carnet de comptes de Josiane</figcaption>\n\t\t</figure>', before: '<p>Source : le carnet de comptes de Josiane</p>\n\t\t</div>' },
		],
		example: {
			after: `<figure role="figure" aria-label="Source : le carnet de comptes de Josiane">
	<img src="../images/charbon.svg" alt="…">
	<figcaption>Source : le carnet de comptes de Josiane</figcaption>
</figure>`,
			before: `<div class="graphique">
	<img src="../images/charbon.svg" alt="…">
	<p>Source : le carnet de comptes de Josiane</p>
</div>`,
		},
	},
	{
		id: 'titre-saute',
		page: 'pensionnaires',
		test: '9.1.3',
		title: 'Un titre qui saute deux marches',
		impact: "Après des titres de niveau 2, celui-ci passe au niveau 4, choisi pour sa taille. Au lecteur d'écran, on cherche le niveau 3 manquant, et la consigne semble appartenir à la journée du retraité.",
		fix: 'Le niveau suit le plan de la page : une section de même rang a un titre de même niveau. La taille se règle en CSS.',
		marker: { avant: 'Consigne de sécurité</h4>', apres: 'Consigne de sécurité</h2>' },
		changes: [{ files: RESIDENTS, after: '<h2>Consigne de sécurité</h2>', before: '<h4>Consigne de sécurité</h4>' }],
	},
	{
		id: 'menu-qui-bouge',
		page: 'pensionnaires',
		test: '12.2.1',
		title: 'Un menu dans un autre ordre',
		impact: "Sur cette seule page, deux liens du menu ont échangé leur place. Quand on compte les liens, ou qu'on clique de mémoire, on part adopter un dragon au lieu de lire les tarifs.",
		fix: 'Le menu garde le même ordre sur toutes les pages.',
		marker: { avant: 'Menu</div>', apres: 'Menu</button>' },
		changes: [
			{
				files: RESIDENTS,
				after: '\t\t\t\t<li><a href="visites.html">Visites et tarifs</a></li>\n\t\t\t\t<li><a href="adopter.html">Adopter un dragon</a></li>',
				before: '\t\t\t\t<li><a href="adopter.html">Adopter un dragon</a></li>\n\t\t\t\t<li><a href="visites.html">Visites et tarifs</a></li>',
			},
		],
	},
	{
		id: 'resume-de-tableau',
		page: 'visites',
		test: '5.1.1',
		title: 'Un tableau complexe sans mode d\'emploi',
		impact: "Deux niveaux d'en-têtes, et rien ne prévient. Au lecteur d'écran, on découvre la construction du tableau case après case.",
		fix: 'Le titre du tableau se termine par un résumé, qui explique comment les colonnes sont rangées.',
		marker: 'Les tarifs</h2>',
		changes: [
			{ files: VISITS, after: ' Pour chaque saison, une colonne pour la semaine et une pour le week-end.', before: '' },
		],
		example: {
			after: '<caption>Tarifs par visiteur. Pour chaque saison, une colonne pour la semaine et une pour le week-end.</caption>',
			before: 'Tarifs par visiteur.',
		},
	},
	{
		id: 'titre-de-tableau',
		page: 'visites',
		test: '5.3.1',
		title: 'Un titre posé à côté du tableau',
		impact: "Le titre est juste au-dessus, mais le tableau ne le connaît pas : d'un tableau à l'autre, le lecteur d'écran annonce celui-ci sans nom.",
		fix: 'Le titre est dans la balise caption du tableau.',
		marker: 'Les tarifs</h2>',
		changes: [
			{
				files: VISITS,
				after: '\t\t\t<table>\n\t\t\t\t<caption id="titre-tarifs">Tarifs par visiteur.</caption>',
				before: '\t\t\t<p id="titre-tarifs" class="titre-tableau">Tarifs par visiteur.</p>\n\t\t\t<table>',
			},
			{ files: STYLES, after: 'caption {\n', before: '.titre-tableau {\n\tmargin: 0;\n}\n\n.titre-tableau,\ncaption {\n' },
		],
		example: {
			after: '<table>\n\t<caption>Tarifs par visiteur. …</caption>\n\t…\n</table>',
			before: '<p class="titre-tableau">Tarifs par visiteur.</p>\n<table>\n\t…\n</table>',
		},
	},
	{
		id: 'cellules-sans-en-tetes',
		page: 'visites',
		test: '5.6.4',
		title: 'Des prix sans étiquette',
		impact: "« 40 euros » : pour qui, et quand ? Sans lien entre la cellule et ses en-têtes, il faut compter les colonnes de mémoire.",
		fix: "L'attribut headers de chaque cellule cite les en-têtes dont elle dépend : le visiteur, la saison et le jour.",
		marker: 'Les tarifs</h2>',
		changes: PRICE_HEADERS.map((headers) => ({ files: VISITS, after: ` headers="${headers}"`, before: '' })),
		example: {
			after: '<td headers="chevalier basse weekend-basse">40 €</td>',
			before: '<td>40 €</td>',
		},
	},
	{
		id: 'image-texte',
		page: 'visites',
		test: '1.6.1',
		title: 'Du texte figé dans une image',
		impact: "On ne peut changer ni la police, ni les couleurs, ni l'espacement. Sur un petit écran, l'image rétrécit et le texte avec.",
		fix: "Du vrai texte, mis en forme avec CSS. Le résultat est le même à l'œil.",
		marker: { avant: 'width="640" height="80"></p>', apres: 'Soirs de pleine lune : moitié prix</p>' },
		changes: [
			{
				files: VISITS,
				after: '<p class="promo">Soirs de pleine lune : moitié prix</p>',
				before: '<p><img src="../images/pleine-lune.png" alt="Soirs de pleine lune : moitié prix" width="640" height="80"></p>',
			},
		],
	},
	{
		id: 'contenu-au-survol',
		page: 'visites',
		test: '7.3.3',
		title: 'Une explication réservée à la souris',
		impact: "La réponse apparaît au survol. Au clavier, elle n'existe pas : on paie, sans savoir pourquoi.",
		fix: "Les balises details et summary affichent la réponse à l'activation, à la souris, au clavier et au toucher.",
		marker: { avant: 'le débosselage.</span></button>', apres: 'le débosselage.</p>\n\t\t</details>' },
		changes: [
			{
				files: VISITS,
				after: `		<details class="aide">
			<summary>Pourquoi les chevaliers paient-ils plus cher ?</summary>
			<p>L'armure attire les dragons. Le supplément couvre le débosselage.</p>
		</details>`,
				before: `		<button type="button" class="infobulle">Pourquoi les chevaliers paient-ils plus cher ? <span>L'armure attire les dragons. Le supplément couvre le débosselage.</span></button>`,
			},
			{
				files: STYLES,
				after: '.retrait {\n',
				before: '.infobulle span {\n\tdisplay: none;\n}\n\n.infobulle:hover span {\n\tdisplay: block;\n}\n\n.retrait {\n',
			},
		],
		example: {
			after: `<details class="aide">
	<summary>Pourquoi les chevaliers paient-ils plus cher ?</summary>
	<p>L'armure attire les dragons. …</p>
</details>`,
			before: `<button type="button" class="infobulle">Pourquoi les chevaliers paient-ils plus cher ? <span>L'armure attire les dragons. …</span></button>

.infobulle span {
	display: none;
}

.infobulle:hover span {
	display: block;
}`,
		},
	},
	{
		id: 'infobulle-envahissante',
		page: 'visites',
		test: '7.3.6',
		alsoFails: ['7.3.7'],
		title: 'Une bulle qui cache la suite',
		impact: "L'explication recouvre le titre suivant, et la touche Échap ne la ferme pas. Avec un fort zoom, on veut déplacer le pointeur dessus pour la lire : elle disparaît.",
		fix: "Plus d'infobulle : le texte s'ouvre dans la page, sans rien recouvrir, et se referme à la demande.",
		marker: { avant: 'le débosselage.</span></button>', apres: 'le débosselage.</p>\n\t\t</details>' },
		changes: [
			{
				files: STYLES,
				after: '.infobulle:hover span {\n\tdisplay: block;\n}',
				before: `.infobulle {
	position: relative;
}

.infobulle:hover span {
	display: block;
	position: absolute;
	top: 100%;
	left: 0;
	width: 100%;
	padding: 1rem;
	background: #2b1d14;
	pointer-events: none;
}`,
			},
		],
		example: {
			after: `<details class="aide">
	<summary>Pourquoi les chevaliers paient-ils plus cher ?</summary>
	<p>L'armure attire les dragons. …</p>
</details>`,
			before: `.infobulle:hover span {
	display: block;
	position: absolute;
	top: 100%;
	…
	pointer-events: none;
}`,
		},
	},
	{
		id: 'langue-fausse',
		page: 'visites',
		test: '8.2.1',
		title: 'Une page qui se croit anglaise',
		impact: "La page a été copiée d'un modèle anglais. La synthèse vocale lit tout le français avec une voix anglaise : les tarifs deviennent un exercice d'écoute.",
		fix: 'L\'attribut lang de la balise html porte la langue du texte : « fr ».',
		marker: '<h1>Visites et tarifs</h1>',
		changes: [{ files: VISITS, after: '<html lang="fr">', before: '<html lang="en">' }],
	},
	{
		id: 'titre-de-cadre-vague',
		page: 'visites',
		test: '2.2.1',
		title: 'Un cadre qui s\'appelle « iframe »',
		impact: "Le cadre a bien un titre, mais il ne dit que sa balise. On sait qu'il y a un cadre, pas que c'est le plan.",
		fix: 'Le titre décrit le contenu du cadre.',
		marker: 'au numéro 4 du plan.',
		changes: [{ files: VISITS, after: 'title="Plan du refuge"', before: 'title="iframe"' }],
		example: {
			after: '<iframe src="plan.html" title="Plan du refuge"></iframe>',
			before: '<iframe src="plan.html" title="iframe"></iframe>',
		},
	},
	{
		id: 'taille-seule',
		page: 'visites',
		test: '10.9.1',
		alsoFails: ['10.2.1'],
		title: 'Complet, mais seulement en gros',
		impact: "Seule la taille du texte dit quelles visites sont complètes. Au lecteur d'écran, les quatre horaires se valent, et on se déplace pour rien.",
		fix: 'Chaque horaire est suivi de son état, en toutes lettres.',
		marker: 'Les visites de samedi</h2>',
		changes: [
			{
				files: VISITS,
				after: `		<ul>
			<li>14 h : places disponibles</li>
			<li>15 h : complet</li>
			<li>16 h : places disponibles</li>
			<li>17 h : complet</li>
		</ul>`,
				before: `		<p>Les horaires écrits en gros sont complets.</p>
		<ul>
			<li>14 h</li>
			<li class="gros">15 h</li>
			<li>16 h</li>
			<li class="gros">17 h</li>
		</ul>`,
			},
			{ files: STYLES, after: 'summary {\n', before: '.gros {\n\tfont-size: 1.75rem;\n}\n\nsummary {\n' },
		],
	},
	{
		id: 'transcription',
		page: 'visites',
		test: '4.5.1',
		title: 'Un avertissement à écouter, sans transcription',
		impact: "Le ronflement qui annonce la flamme est une information de survie. Une personne sourde n'a aucun moyen de l'apprendre ici.",
		fix: "Une transcription, juste après le lecteur, décrit les sons et ce qu'ils annoncent.",
		marker: 'Ouvrez bien les oreilles, puis les yeux.',
		changes: [
			{
				files: VISITS,
				after: `		<details class="transcription">
			<summary>Transcription du ronflement de Gérard</summary>
			<p>Trois ronflements graves et lents, suivis chacun d'un petit sifflement : tout va bien. Puis quatre ronflements courts, de plus en plus rapides. Un sifflement monte dans les aigus : sortez. Un long souffle de flamme : trop tard.</p>
		</details>
`,
				before: '',
			},
		],
		example: {
			after: `<audio controls src="../sons/ronflement.mp3"></audio>
<details class="transcription">
	<summary>Transcription du ronflement de Gérard</summary>
	<p>Trois ronflements graves et lents, …</p>
</details>`,
			before: '<audio controls src="../sons/ronflement.mp3"></audio>',
		},
	},
	{
		id: 'media-non-identifie',
		page: 'visites',
		test: '4.1.1',
		title: 'Un lecteur audio venu de nulle part',
		impact: "Rien ne dit ce que l'on va entendre. Il faut lancer le son pour le savoir, et c'est un ronflement de dragon.",
		fix: "Une phrase, juste avant le lecteur, présente l'enregistrement.",
		marker: 'Ouvrez bien les oreilles, puis les yeux.',
		changes: [
			{ files: VISITS, after: '\t\t<p>Enregistrement : le ronflement de Gérard, paisible puis inquiétant.</p>\n', before: '' },
			{ files: VISITS, after: ' aria-label="Le ronflement de Gérard"', before: '' },
		],
		example: {
			after: '<p>Enregistrement : le ronflement de Gérard, paisible puis inquiétant.</p>\n<audio controls src="../sons/ronflement.mp3" aria-label="Le ronflement de Gérard"></audio>',
			before: '<audio controls src="../sons/ronflement.mp3"></audio>',
		},
	},
	{
		id: 'lecteur-maison',
		page: 'visites',
		test: '4.3.2',
		alsoFails: ['4.3.3', '7.1.1'],
		blocking: "Au clavier, l'avertissement sonore ne se lance pas.",
		title: 'Un lecteur fait maison, et à la souris',
		impact: "Un triangle dans un div lance le son. Au clavier, impossible de l'atteindre. Au lecteur d'écran, il n'a ni nom, ni rôle, ni état : on ignore qu'il y a quelque chose à écouter.",
		fix: 'Le lecteur du navigateur : la balise audio avec son attribut controls.',
		marker: 'Ouvrez bien les oreilles, puis les yeux.',
		changes: [
			{
				files: VISITS,
				after: '<audio controls src="../sons/ronflement.mp3"></audio>',
				before: '<audio src="../sons/ronflement.mp3"></audio>\n\t\t<div class="lecture">▶</div>',
			},
			{
				files: SCRIPT,
				after: '// Raccourci\n',
				before: `// Lecteur
const sound = document.querySelector('audio');
const playButton = document.querySelector('.lecture');

playButton?.addEventListener('click', () => {
	if (sound.paused) sound.play();
	else sound.pause();
	playButton.textContent = sound.paused ? '▶' : '❚❚';
});

// Raccourci
`,
			},
			{
				files: STYLES,
				after: '.avis {\n',
				before: '.lecture {\n\twidth: 3rem;\n\tbackground: #8f3205;\n\tcolor: #fff;\n\tfont-size: 1.5rem;\n\tline-height: 3rem;\n\ttext-align: center;\n\tcursor: pointer;\n}\n\n.avis {\n',
			},
		],
		example: {
			after: '<audio controls src="../sons/ronflement.mp3"></audio>',
			before: "<audio src=\"../sons/ronflement.mp3\"></audio>\n<div class=\"lecture\">▶</div>\n\nplayButton.addEventListener('click', () => …);",
		},
	},
	{
		id: 'alternative-vague',
		page: 'visites',
		test: '1.3.1',
		title: 'Un panneau qui dit « Panneau »',
		impact: "L'image a bien une alternative, mais elle ne transmet pas l'interdiction. On saura qu'il y avait un panneau.",
		fix: "L'alternative donne le sens du panneau, pas sa nature.",
		marker: 'respectez ce panneau :',
		changes: [{ files: VISITS, after: 'alt="Vol de nuit interdit"', before: 'alt="Panneau"' }],
		example: {
			after: '<img src="../images/vol-de-nuit.svg" alt="Vol de nuit interdit" width="120" height="120">',
			before: '<img src="../images/vol-de-nuit.svg" alt="Panneau" width="120" height="120">',
		},
	},
	{
		id: 'balise-de-presentation',
		page: 'visites',
		test: '9.5.1',
		title: 'Une citation de personne',
		impact: "La balise de citation ne sert qu'à décaler le texte. Le lecteur d'écran annonce une citation, alors que c'est une consigne.",
		fix: 'Un div, décalé avec CSS. La balise blockquote est gardée pour les vraies citations.',
		marker: 'à plus de dix mètres de Josiane.',
		changes: [
			{
				files: VISITS,
				after: `		<div class="retrait">
			<p>Les enfants restent à moins d'un mètre d'un adulte, et à plus de dix mètres de Josiane.</p>
		</div>`,
				before: `		<blockquote>
			<p>Les enfants restent à moins d'un mètre d'un adulte, et à plus de dix mètres de Josiane.</p>
		</blockquote>`,
			},
		],
	},
	{
		id: 'document-inaccessible',
		page: 'visites',
		test: '13.3.1',
		title: 'Un règlement enfermé dans un PDF',
		impact: "Le PDF n'a ni balises ni langue. Un lecteur d'écran peut le lire de travers ou pas du tout, et le règlement explique quoi faire en cas de flamme.",
		fix: 'Le même règlement existe en page HTML, et le lien est juste à côté.',
		marker: 'Règlement du refuge (PDF, 1 ko)</a>',
		changes: [
			{ files: [...PAGES, 'espace.html'], after: '\t\t\t<li><a href="reglement.html">Règlement du refuge</a></li>\n', before: '' },
			{
				files: SCRIPT,
				after: "\t{ file: 'reglement.html', title: 'Règlement du refuge', words: 'règles interdit barbecue' },\n",
				before: '',
			},
			{ files: VISITS, after: '\t\t<p><a href="reglement.html">Règlement du refuge, version HTML</a></p>\n', before: '' },
		],
		example: {
			after: '<a href="../documents/reglement.pdf">Règlement du refuge (PDF, 1 ko)</a>\n<a href="reglement.html">Règlement du refuge, version HTML</a>',
			before: '<a href="../documents/reglement.pdf">Règlement du refuge (PDF, 1 ko)</a>',
		},
	},
	{
		id: 'citation',
		page: 'visites',
		test: '9.4.2',
		title: 'Un témoignage sans guillemets',
		impact: "Seul l'italique montre que le comte parle. Au lecteur d'écran, l'histoire des sourcils devient celle du refuge.",
		fix: 'Le bloc de citation est dans une balise blockquote.',
		marker: 'venu en juin :',
		changes: [
			{
				files: VISITS,
				after: `		<blockquote class="avis">
			<p>Accueil chaleureux. Très chaleureux. Mes sourcils repoussent bien.</p>
		</blockquote>`,
				before: `		<div class="avis">
			<p>Accueil chaleureux. Très chaleureux. Mes sourcils repoussent bien.</p>
		</div>`,
			},
		],
	},
	{
		id: 'changement-de-contexte',
		page: 'visites',
		test: '7.4.1',
		title: 'Une liste qui vous téléporte',
		impact: "La page change dès qu'on choisit une option. Au clavier, une flèche de trop suffit : on se retrouve devant les dragons sans l'avoir demandé.",
		fix: "Choisir une option ne fait rien. C'est un bouton explicite qui ouvre la page.",
		marker: 'Et maintenant ?</h2>',
		changes: [
			{ files: VISITS, after: '\n\t\t\t<button type="button" id="continuer">Ouvrir la page choisie</button>', before: '' },
			{
				files: SCRIPT,
				after: "document.querySelector('#continuer')?.addEventListener('click', openDestination);",
				before: "destination?.addEventListener('change', openDestination);",
			},
		],
		example: {
			after: `<select id="destination">…</select>
<button type="button" id="continuer">Ouvrir la page choisie</button>

document.querySelector('#continuer').addEventListener('click', openDestination);`,
			before: `<select id="destination">…</select>

destination.addEventListener('change', openDestination);`,
		},
	},
	{
		id: 'etiquette-vague',
		page: 'visites',
		test: '11.2.1',
		alsoFails: ['11.2.2'],
		title: 'Une étiquette qui décrit la forme',
		impact: "« Liste », d'accord, mais liste de quoi ? Au lecteur d'écran, on entend « Liste, liste déroulante » et on n'est pas plus avancé.",
		fix: "L'étiquette dit à quoi sert le champ.",
		marker: 'Et maintenant ?</h2>',
		changes: [
			{ files: VISITS, after: '<label for="destination">Continuer vers</label>', before: '<label for="destination">Liste</label>' },
		],
	},
	{
		id: 'captcha-sans-issue',
		page: 'adopter',
		test: '16.2.1',
		blocking: "Qui ne voit pas l'image ne peut pas envoyer sa demande d'adoption.",
		title: 'Un test anti-robot qui bloque des humains',
		impact: "Il faut lire des lettres tordues dans une image. Sans voir l'image, ou avec une vue basse, la demande est impossible à envoyer : aucune autre solution n'est proposée.",
		fix: "Une question en texte remplace l'image. Elle se lit, s'écoute et s'agrandit.",
		marker: { avant: 'Recopiez le code de sécurité :', apres: 'Un dragon ne se rapporte pas au magasin.' },
		changes: [
			{
				files: FORM,
				after: '<label for="robot">Question anti-robot : combien font deux dragons plus un dragon ? (obligatoire, en chiffres)</label>\n\t\t\t\t<input id="robot"',
				before: 'Recopiez le code de sécurité :<br>\n\t\t\t\t<img src="../images/captcha.png" alt="Code de sécurité à recopier" width="220" height="70">\n\t\t\t\t<input id="robot" placeholder="Code"',
			},
			{
				files: SCRIPT,
				after: "name: 'Question anti-robot', format: /^\\s*3\\s*$/, help: 'Comptez sur vos doigts, puis écrivez le total. Exemple de format : 5'",
				before: "name: 'Code de sécurité', format: /^\\s*fumee7\\s*$/i",
			},
		],
		example: {
			after: '<label for="robot">Question anti-robot : combien font deux dragons plus un dragon ? (obligatoire, en chiffres)</label>\n<input id="robot" name="robot" type="text" required>',
			before: '<img src="../images/captcha.png" …>\n<input id="robot" placeholder="Code" name="robot" type="text">',
		},
	},
	{
		id: 'captcha-mal-nomme',
		page: 'adopter',
		test: '16.1.1',
		alsoFails: ['1.3.1'],
		title: 'Une image qui ne dit pas ce qu\'elle est',
		impact: "Le lecteur d'écran lit « captcha.png ». Rien n'explique que cette image est un test à passer, ni ce qu'il faut en faire.",
		fix: "Il n'y a plus d'image. Si on en garde une, son alternative donne sa nature et sa fonction : « Code de sécurité à recopier ».",
		marker: { avant: 'Recopiez le code de sécurité :', apres: 'Un dragon ne se rapporte pas au magasin.' },
		changes: [{ files: FORM, after: 'alt="Code de sécurité à recopier"', before: 'alt="captcha.png"' }],
		example: {
			after: '<label for="robot">Question anti-robot : combien font deux dragons plus un dragon ? (obligatoire, en chiffres)</label>',
			before: '<img src="../images/captcha.png" alt="captcha.png" width="220" height="70">',
		},
	},
	{
		id: 'champs-sans-etiquette',
		page: 'adopter',
		test: '11.1.2',
		alsoFails: ['11.1.1'],
		blocking: "Au lecteur d'écran, on ne sait pas quoi écrire dans les champs : la demande d'adoption ne s'envoie pas.",
		title: 'Des champs sans étiquette',
		impact: "Le texte indicatif disparaît dès la première lettre saisie. Le placeholder ne remplace pas une étiquette : il ne fait pas partie des moyens que le test accepte.",
		fix: 'Chaque champ a une balise label visible, reliée par son attribut for.',
		marker: '<p class="champ">',
		changes: [
			{
				files: FORM,
				after: '<label for="nom">Nom et prénom (obligatoire)</label>\n\t\t\t\t<input id="nom"',
				before: '<input id="nom" placeholder="Nom et prénom"',
			},
			{
				files: FORM,
				after: '<label for="email">E-mail (obligatoire, format : nom@exemple.fr)</label>\n\t\t\t\t<input id="email"',
				before: '<input id="email" placeholder="E-mail"',
			},
			{
				files: FORM,
				after: '<label for="telephone">Téléphone (obligatoire, 10 chiffres)</label>\n\t\t\t\t<input id="telephone"',
				before: '<input id="telephone" placeholder="Téléphone"',
			},
			{
				files: FORM,
				after: '<label for="visite">Date de visite (obligatoire, format : JJ/MM/AAAA)</label>\n\t\t\t\t<input id="visite"',
				before: '<input id="visite" placeholder="Date de visite"',
			},
		],
		example: {
			after: '<label for="nom">Nom et prénom (obligatoire)</label>\n<input id="nom" name="nom" type="text">',
			before: '<input id="nom" placeholder="Nom et prénom" name="nom" type="text">',
		},
	},
	{
		id: 'boutons-radio',
		page: 'adopter',
		test: '11.4.1',
		title: 'Des boutons radio livrés à eux-mêmes',
		impact: "Le lecteur d'écran annonce « Grotte, bouton radio » sans la question posée. Est-ce votre logement, ou votre prochaine destination ?",
		fix: 'Un fieldset regroupe les choix, et sa legend pose la question.',
		marker: { avant: 'Votre logement</p>', apres: 'Votre logement</legend>' },
		changes: [
			{
				files: FORM,
				after: '<fieldset class="champ">\n\t\t\t\t<legend>Votre logement</legend>',
				before: '<div class="champ">\n\t\t\t\t<p>Votre logement</p>',
			},
			{ files: FORM, after: 'sans ascenseur</label></p>\n\t\t\t</fieldset>', before: 'sans ascenseur</label></p>\n\t\t\t</div>' },
		],
		example: {
			after: '<fieldset class="champ">\n\t<legend>Votre logement</legend>\n\t…\n</fieldset>',
			before: '<div class="champ">\n\t<p>Votre logement</p>\n\t…\n</div>',
		},
	},
	{
		id: 'identifiants-en-double',
		page: 'adopter',
		test: '11.1.2',
		alsoFails: ['11.2.2'],
		title: 'Trois boutons, un seul identifiant',
		impact: "Le même id est copié trois fois. Les trois étiquettes pointent donc vers le premier bouton : cliquer « Studio » coche « Grotte ». Au lecteur d'écran, deux boutons n'ont plus de nom.",
		fix: "Chaque id est unique dans la page, et chaque étiquette vise son propre bouton.",
		marker: { avant: 'Votre logement</p>', apres: 'Votre logement</legend>' },
		changes: ['grotte', 'chateau', 'studio'].flatMap((home) => [
			{ files: FORM, after: `id="${home}"`, before: 'id="logement"' },
			{ files: FORM, after: `for="${home}"`, before: 'for="logement"' },
		]),
		example: {
			after: '<input type="radio" name="logement" id="chateau" value="chateau">\n<label for="chateau">Château avec douves</label>\n<input type="radio" name="logement" id="studio" value="studio">\n<label for="studio">Studio, quatrième sans ascenseur</label>',
			before: '<input type="radio" name="logement" id="logement" value="chateau">\n<label for="logement">Château avec douves</label>\n<input type="radio" name="logement" id="logement" value="studio">\n<label for="logement">Studio, quatrième sans ascenseur</label>',
		},
	},
	{
		id: 'groupe-sans-legende',
		page: 'adopter',
		test: '11.5.1',
		title: 'Des cases à cocher sans question',
		impact: "Cheminée, extincteur, assurance : ce que l'on possède, ou ce que l'on commande ? Le groupe existe, mais personne ne dit ce qu'il demande.",
		fix: 'La balise legend, au début du fieldset, pose la question.',
		marker: '<fieldset class="champ equipement-maison">',
		changes: [{ files: FORM, after: '\t\t\t\t<legend>Votre équipement</legend>\n', before: '' }],
		example: {
			after: '<fieldset>\n\t<legend>Votre équipement</legend>\n\t…\n</fieldset>',
			before: '<fieldset>\n\t…\n</fieldset>',
		},
	},
	{
		id: 'legende-vague',
		page: 'adopter',
		test: '11.6.1',
		title: 'Une légende qui ne choisit pas',
		impact: "« Choix » : le matin, le soir, mais pour quoi faire ? Le groupe a une légende, et on ne sait toujours pas à quelle question on répond.",
		fix: 'La légende pose la question.',
		marker: '<fieldset class="champ disponibilites">',
		changes: [{ files: FORM, after: '<legend>Quand peut-on vous rappeler ?</legend>', before: '<legend>Choix</legend>' }],
	},
	{
		id: 'options-en-vrac',
		page: 'adopter',
		test: '11.7.1',
		title: 'Huit dragons en vrac',
		impact: "Les dormeurs et les cracheurs de feu se suivent sans distinction. On choisit Berthe pour son prénom, et on découvre le reste à la maison.",
		fix: 'Deux groupes optgroup, chacun avec un label qui dit à qui on a affaire.',
		marker: '<select id="dragon" name="dragon">',
		changes: [
			{
				files: FORM,
				after: `					<optgroup label="Dorment presque tout le temps">
						<option>Gérard</option>
						<option>Kévin</option>
						<option>Marguerite</option>
						<option>Anselme</option>
					</optgroup>
					<optgroup label="Crachent encore du feu">
						<option>Josiane</option>
						<option>Raoul</option>
						<option>Berthe</option>
						<option>Tiburce</option>
					</optgroup>`,
				before: `					<option>Gérard</option>
					<option>Josiane</option>
					<option>Raoul</option>
					<option>Kévin</option>
					<option>Berthe</option>
					<option>Marguerite</option>
					<option>Tiburce</option>
					<option>Anselme</option>`,
			},
		],
	},
	{
		id: 'envoi-sans-confirmation',
		page: 'adopter',
		test: '11.16.1',
		title: 'Un contrat signé par accident',
		impact: "L'envoi vaut contrat d'adoption, et part au premier appui sur Entrée. Une erreur de saisie, un geste involontaire, et Josiane emménage.",
		fix: "Une case à cocher demande de confirmer, avant tout envoi.",
		marker: 'Un dragon ne se rapporte pas au magasin.',
		changes: [
			{
				files: FORM,
				after: `			<p class="champ">
				<input type="checkbox" id="confirmation" name="confirmation" required>
				<label for="confirmation">J'ai relu ma demande et je confirme l'adoption (obligatoire)</label>
			</p>

`,
				before: '',
			},
			{ files: SCRIPT, after: "\t{ id: 'confirmation', name: 'Confirmation', help: \"Cochez la case pour confirmer l'adoption\" },\n", before: '' },
		],
		example: {
			after: '<input type="checkbox" id="confirmation" name="confirmation" required>\n<label for="confirmation">J\'ai relu ma demande et je confirme l\'adoption (obligatoire)</label>\n…\n<button type="submit">Envoyer ma demande d\'adoption</button>',
			before: '<button type="submit">…</button>',
		},
	},
	{
		id: 'bouton-ok',
		page: 'adopter',
		test: '11.9.1',
		alsoFails: ['11.9.2'],
		title: '« OK » pour quoi ?',
		impact: "De bouton en bouton, au lecteur d'écran, on n'entend que « OK ». Rien ne dit que ce bouton engage pour les trois prochains siècles.",
		fix: "L'intitulé du bouton décrit son action.",
		marker: { avant: 'OK</button>', apres: "Envoyer ma demande d'adoption</button>" },
		changes: [{ files: FORM, after: ">Envoyer ma demande d'adoption<", before: '>OK<' }],
		example: {
			after: '<button type="submit" id="envoyer">Envoyer ma demande d\'adoption</button>',
			before: '<button type="submit" id="envoyer">OK</button>',
		},
	},
	{
		id: 'bordures-pales',
		page: 'adopter',
		test: '3.3.1',
		title: 'Des champs qui se fondent dans la page',
		impact: "Le contour beige sur fond crème est presque invisible. Avec une vue basse, on ne sait pas où cliquer pour écrire.",
		fix: 'Le contour des champs atteint un rapport de contraste d\'au moins 3:1 avec le fond.',
		marker: '<p class="champ">',
		changes: [
			{
				files: STYLES,
				after: '.champ > .erreur {',
				before: '#adoption .champ input,\n#adoption .champ select {\n\tborder-color: #d9c7b5;\n}\n\n.champ > .erreur {',
			},
		],
		example: {
			after: '.champ select,\n.champ input {\n\tborder: 2px solid #8a6d5a;\n}',
			before: '#adoption .champ select,\n#adoption .champ input {\n\tborder-color: #d9c7b5;\n}',
		},
	},
	{
		id: 'langue-absente',
		page: 'adopter',
		test: '8.1.1',
		title: 'Une page sans langue',
		impact: "Le lecteur d'écran ne sait pas quelle voix prendre. Il garde celle de la personne : avec une voix anglaise ou allemande, le formulaire devient incompréhensible.",
		fix: 'La balise html a un attribut lang.',
		marker: '<h1>Adopter un dragon</h1>',
		changes: [{ files: FORM, after: '<html lang="fr">', before: '<html>' }],
	},
	{
		id: 'champs-obligatoires',
		page: 'adopter',
		test: '11.10.1',
		alsoFails: ['11.11.1'],
		title: 'Des champs obligatoires, mais en secret',
		impact: "Rien ne dit quels champs remplir, ni sous quel format. La demande est refusée, et on ne sait toujours pas pourquoi.",
		fix: "L'étiquette indique le caractère obligatoire et le format attendu. L'attribut required le transmet aux technologies d'assistance.",
		marker: "rien n'est envoyé ni conservé.",
		changes: [{ files: FORM, after: ' required', before: '' }],
		example: {
			after: '<label for="visite">Date de visite (obligatoire, format : JJ/MM/AAAA)</label>\n<input id="visite" name="visite" type="text" required>',
			before: '<input id="visite" placeholder="Date de visite" name="visite" type="text">',
		},
	},
	{
		id: 'erreur-sans-exemple',
		page: 'adopter',
		test: '11.15.2',
		alsoFails: ['11.15.1'],
		title: "Une erreur qui n'aide pas à corriger",
		impact: "« Saisie manquante ou invalide. » Soit, mais que faut-il écrire ? Il ne reste qu'à essayer.",
		fix: "Le message d'erreur donne un exemple de valeur attendue.",
		marker: 'role="status"></div>',
		changes: [
			{ files: SCRIPT, after: ", help: 'Exemple : Camille Braise'", before: '' },
			{ files: SCRIPT, after: ", help: 'Exemple : camille@exemple.fr'", before: '' },
			{ files: SCRIPT, after: ", help: 'Exemple : 01 99 00 12 34'", before: '' },
			{ files: SCRIPT, after: ", help: 'Exemple : 14/03/2030'", before: '' },
		],
		example: {
			after: 'Date de visite : réponse incorrecte. Exemple : 14/03/2030',
			before: 'Saisie manquante ou invalide.',
		},
	},
	{
		id: 'erreur-anonyme',
		page: 'adopter',
		test: '11.14.2',
		alsoFails: ['11.14.1'],
		title: 'Une erreur, mais dans quel champ ?',
		impact: 'Cinq champs, un seul message, aucun indice. Pendant ce temps, Gérard, 412 ans, attend sa famille.',
		fix: "Chaque message nomme son champ et s'affiche juste après lui. Le champ porte aria-invalid et le message lui est relié.",
		marker: 'role="status"></div>',
		changes: [
			{
				files: SCRIPT,
				after: `function showError(field, message) {
	const input = document.getElementById(field.id);
	const error = document.createElement('span');
	error.id = \`erreur-\${field.id}\`;
	error.className = 'erreur';
	error.textContent = message;
	input.parentElement.append(error);
	input.setAttribute('aria-invalid', 'true');
	input.setAttribute('aria-describedby', error.id);
}

function clearErrors() {
	document.querySelectorAll('.erreur').forEach((error) => error.remove());
	for (const { id } of fields) {
		document.getElementById(id).removeAttribute('aria-invalid');
		document.getElementById(id).removeAttribute('aria-describedby');
	}
}

`,
				before: '',
			},
			{ files: SCRIPT, after: '\tclearErrors();\n', before: '' },
			{
				files: SCRIPT,
				after: `	for (const field of invalid) {
		const input = document.getElementById(field.id);
		const missing = input.type === 'checkbox' || input.value.trim() === '';
		showError(field, \`\${field.name} : \${missing ? 'réponse obligatoire' : 'réponse incorrecte'}. \${field.help}\`);
	}
`,
				before: '',
			},
			{
				files: SCRIPT,
				after: "`Demande non envoyée. À corriger : ${invalid.map((field) => field.name).join(', ')}.`",
				before: "'Saisie manquante ou invalide.'",
			},
		],
		example: {
			after: '<input id="visite" … aria-invalid="true" aria-describedby="erreur-visite">\n<span id="erreur-visite" class="erreur">Date de visite : réponse incorrecte. Exemple : 14/03/2030</span>',
			before: '<input id="visite" …>\n…\n<div id="erreurs" class="erreurs">Saisie manquante ou invalide.</div>',
		},
	},
	{
		id: 'autocompletion',
		page: 'adopter',
		test: '11.12.1',
		title: 'Tout à ressaisir à la main',
		impact: "Le navigateur ne peut pas remplir les coordonnées de façon fiable. C'est une charge de plus pour qui a du mal à écrire ou à mémoriser.",
		fix: "L'attribut autocomplete précise la nature de chaque coordonnée demandée.",
		marker: "rien n'est envoyé ni conservé.",
		changes: [
			{ files: FORM, after: ' autocomplete="name"', before: '' },
			{ files: FORM, after: ' autocomplete="email"', before: '' },
			{ files: FORM, after: ' autocomplete="tel"', before: '' },
		],
		example: {
			after: '<input id="email" name="email" type="email" autocomplete="email">',
			before: '<input id="email" name="email" type="email">',
		},
	},
	{
		id: 'erreur-silencieuse',
		page: 'adopter',
		test: '7.5.2',
		title: 'Un message d\'erreur muet',
		impact: "Le message apparaît à l'écran, mais le lecteur d'écran n'annonce rien. La demande semble partie.",
		fix: 'Le message s\'affiche dans une zone role="alert", déjà présente dans la page.',
		marker: 'role="status"></div>',
		changes: [
			{
				files: FORM,
				after: '<div id="erreurs" class="erreurs" role="alert"></div>',
				before: '<div id="erreurs" class="erreurs"></div>',
			},
		],
	},
	{
		id: 'ordre-de-tabulation',
		page: 'adopter',
		test: '12.7.1',
		title: 'Une tabulation qui joue à la marelle',
		impact: 'Au clavier, le focus commence par la date, remonte au téléphone, puis au nom. On perd vite le fil du formulaire.',
		fix: "Aucun tabindex positif : le focus suit l'ordre du code, qui est aussi l'ordre visuel.",
		marker: "rien n'est envoyé ni conservé.",
		changes: [
			{ files: FORM, after: '<input id="visite"', before: '<input id="visite" tabindex="1"' },
			{ files: FORM, after: '<input id="telephone"', before: '<input id="telephone" tabindex="2"' },
			{ files: FORM, after: '<input id="nom"', before: '<input id="nom" tabindex="3"' },
			{ files: FORM, after: '<input id="email"', before: '<input id="email" tabindex="4"' },
			{ files: FORM, after: 'id="envoyer"', before: 'id="envoyer" tabindex="5"' },
		],
		example: {
			after: '<input id="nom">\n<input id="email">\n<input id="telephone">\n<input id="visite">',
			before: '<input id="nom" tabindex="3">\n<input id="email" tabindex="4">\n<input id="telephone" tabindex="2">\n<input id="visite" tabindex="1">',
		},
	},
	{
		id: 'piege-au-clavier',
		page: 'livre-d-or',
		test: '12.8.1',
		disarmed: true,
		blocking: "Au clavier, on reste coincé dans le champ : le reste de la page et du site devient inaccessible.",
		title: 'Un champ dont on ne sort plus',
		impact: "La touche Tabulation ajoute des espaces au lieu de passer à la suite. Au clavier, on est enfermé dans le champ : le reste de la page n'existe plus.",
		fix: 'La touche Tabulation garde son rôle : aller à l\'élément suivant.',
		marker: '<h2>Laisser un mot</h2>',
		changes: [
			{
				files: GUESTBOOK,
				after: '<textarea id="mot" rows="6">',
				before: `<textarea id="mot" rows="6" onkeydown="if (event.key === 'Tab') { event.preventDefault(); this.setRangeText('    ', this.selectionStart, this.selectionEnd, 'end'); }">`,
			},
			{
				files: GUESTBOOK,
				after: "<h1>Livre d'or</h1>\n",
				before: "<h1>Livre d'or</h1>\n\n\t\t<p><strong>Démonstration : le champ de cette page retient le clavier.</strong> Pour partir, revenez en arrière avec le navigateur ou fermez l'onglet.</p>\n",
			},
		],
	},
	{
		id: 'recherche-deplacee',
		page: 'livre-d-or',
		test: '12.2.6',
		alsoFails: ['12.2.5', '12.2.7', '12.10.2'],
		title: 'La recherche a changé de place',
		impact: "Partout ailleurs, « Rechercher » est dans le pied de page. Ici, le lien a un autre nom, en haut du contenu. Quand on a appris où le trouver, on le croit disparu.",
		fix: 'Le lien vers la recherche a le même nom et la même place sur toutes les pages.',
		marker: 'Gérard se fait tout lire le dimanche.',
		changes: [
			{ files: GUESTBOOK, after: '\t\t\t<li><a href="recherche.html">Rechercher</a></li>\n', before: '' },
			{
				files: GUESTBOOK,
				after: 'Gérard se fait tout lire le dimanche.</p>\n',
				before: 'Gérard se fait tout lire le dimanche.</p>\n\t\t<p><a href="recherche.html">Trouver une page</a></p>\n',
			},
		],
		example: {
			after: '<ul class="pied-liens">\n\t<li><a href="plan-du-site.html">Plan du site</a></li>\n\t<li><a href="recherche.html">Rechercher</a></li>\n\t…\n</ul>',
			before: '<p><a href="recherche.html">Trouver une page</a></p>\n…\n<ul class="pied-liens">\n\t<li><a href="plan-du-site.html">Plan du site</a></li>\n\t…\n</ul>',
		},
	},
	{
		id: 'rafraichissement',
		page: 'direct',
		test: '13.1.1',
		disarmed: true,
		blocking: "La page se recharge toutes les 60 secondes : qui lit ou écrit lentement perd sa place à chaque fois.",
		title: 'Une page qui se recharge sans prévenir',
		impact: "Toutes les minutes, la page repart de zéro. Au lecteur d'écran, la lecture reprend au début. Avec une loupe, on perd sa place. Et Gérard, lui, dort toujours.",
		fix: 'La page ne se recharge plus seule : un lien permet de demander les nouveaux relevés.',
		marker: 'Les derniers relevés</h2>',
		changes: [
			{
				files: LIVE,
				after: '<meta name="robots" content="noindex">\n',
				before: '<meta name="robots" content="noindex">\n\t<meta http-equiv="refresh" content="60">\n',
			},
			{
				files: LIVE,
				after: '<h1>Gérard en direct</h1>\n',
				before: '<h1>Gérard en direct</h1>\n\n\t\t<p><strong>Démonstration : cette page se recharge toutes les 60 secondes.</strong></p>\n',
			},
			{ files: LIVE, after: '\t\t<p><a href="direct.html">Actualiser les relevés</a></p>\n', before: '' },
		],
		example: {
			after: '<a href="direct.html">Actualiser les relevés</a>',
			before: '<meta http-equiv="refresh" content="60">',
		},
	},
	{
		id: 'plan-introuvable',
		page: 'direct',
		test: '12.2.2',
		title: 'Le plan du site a disparu',
		impact: "Toutes les pages mènent au plan du site, sauf celle-ci. Qui navigue par le plan se retrouve coincé avec Gérard, qui dort.",
		fix: 'Le lien vers le plan du site est au même endroit sur toutes les pages.',
		marker: "Aucun dragon n'a été réveillé.",
		changes: [{ files: LIVE, after: '\t\t\t<li><a href="plan-du-site.html">Plan du site</a></li>\n', before: '' }],
	},
	{
		id: 'description-hors-sujet',
		page: 'chiffres',
		test: '1.5.1',
		title: 'Une description qui décrit le décor',
		impact: "On apprend la couleur des barres, pas leurs valeurs. La description existe, mais on ne sait toujours pas combien d'heures dort Kévin.",
		fix: 'La description donne les mêmes valeurs que le graphique.',
		marker: 'Les siestes</h2>',
		changes: [
			{
				files: FIGURES,
				after: `			<ul>
				<li>Gérard : 14 heures</li>
				<li>Josiane : 9 heures</li>
				<li>Kévin : 22 heures</li>
			</ul>`,
				before: '\t\t\t<p>Trois barres marron sur un fond crème. La dernière est la plus haute.</p>',
			},
		],
	},
	{
		id: 'resume-creux',
		page: 'chiffres',
		test: '5.2.1',
		title: 'Un résumé qui ne résume rien',
		impact: "Le résumé annonce des lignes et des colonnes : c'est un tableau, on s'en doutait. Les deux niveaux d'en-têtes restent à découvrir case par case.",
		fix: 'Le résumé explique comment le tableau est construit.',
		marker: 'Les incendies</h2>',
		changes: [
			{
				files: FIGURES,
				after: 'Pour chaque année, une colonne pour les incendies évités et une pour les incendies déclarés.',
				before: 'Ce tableau contient des lignes et des colonnes.',
			},
		],
		example: {
			after: '<caption>Incendies par enclos. Pour chaque année, une colonne pour les incendies évités et une pour les incendies déclarés.</caption>',
			before: '<caption>Incendies par enclos. Ce tableau contient des lignes et des colonnes.</caption>',
		},
	},
	{
		id: 'titre-de-tableau-vague',
		page: 'chiffres',
		test: '5.4.1',
		title: 'Le tableau numéro 2',
		impact: "Au lecteur d'écran, on passe d'un tableau à l'autre par leur titre. « Tableau 2 » ne dit pas que l'on va apprendre combien Josiane mange.",
		fix: 'Le titre dit ce que contient le tableau.',
		marker: 'La cantine</h2>',
		changes: [{ files: FIGURES, after: 'Repas servis chaque semaine à la cantine', before: 'Tableau 2' }],
		example: {
			after: '<caption>Repas servis chaque semaine à la cantine</caption>',
			before: '<caption>Tableau 2</caption>',
		},
	},
	{
		id: 'version-incomplete',
		page: 'chiffres',
		test: '13.4.1',
		title: 'Une version HTML sans les allergènes',
		impact: "Le PDF prévient que la sauce peut contenir des traces de chevalier. La version HTML, la seule lisible par un lecteur d'écran, l'a oublié.",
		fix: 'La version HTML donne toutes les informations du PDF.',
		marker: 'Menu de la cantine, version HTML</a>',
		changes: [
			{
				files: ['cantine.html'],
				after: '\t\t<p>Allergènes : la sauce au soufre peut contenir des traces de chevalier.</p>\n',
				before: '',
			},
		],
	},
	{
		id: 'taille-mal-doublee',
		page: 'chiffres',
		test: '10.10.1',
		title: 'Un texte caché à côté de la question',
		impact: "La taille dit qui est chez le dentiste. Un texte caché était prévu pour le lecteur d'écran, mais il dit « important » : l'absence de Gérard reste un mystère.",
		fix: "L'état de chaque dragon est écrit en toutes lettres, pour tout le monde.",
		marker: 'Les absents du jour</h2>',
		changes: [
			{
				files: FIGURES,
				after: `		<ul>
			<li>Gérard : chez le dentiste</li>
			<li>Josiane : au refuge</li>
			<li>Kévin : chez le dentiste</li>
		</ul>`,
				before: `		<p>Les dragons écrits en gros sont chez le dentiste.</p>
		<ul>
			<li class="gros">Gérard <span class="masque">(important)</span></li>
			<li>Josiane</li>
			<li class="gros">Kévin <span class="masque">(important)</span></li>
		</ul>`,
			},
			{
				files: STYLES,
				after: '/* Chiffres, cinéma et jeux */\n',
				before: '/* Chiffres, cinéma et jeux */\n.masque {\n\tposition: absolute;\n\twidth: 1px;\n\theight: 1px;\n\toverflow: hidden;\n\tclip-path: inset(50%);\n}\n\n',
			},
		],
	},
	{
		id: 'carte-sans-alternative',
		page: 'chiffres',
		test: '4.15.1',
		alsoFails: ['1.2.7'],
		title: 'Une carte dessinée, et rien à côté',
		impact: "La carte est un canvas : des pixels, sans texte. Au lecteur d'écran, elle n'existe pas. Impossible de savoir que les bains de lave sont à 900 degrés.",
		fix: 'Le canvas a un nom, et un lien juste après mène aux mêmes informations en texte.',
		marker: 'Choisissez un enclos pour connaître sa température.',
		changes: [
			{ files: FIGURES, after: ' role="img" aria-label="Plan de trois enclos : nord, sud et bains de lave"', before: '' },
			{ files: FIGURES, after: '\t\t<p><a href="#temperatures">Lire toutes les températures en texte</a></p>\n', before: '' },
			{
				files: FIGURES,
				after: `
		<h2 id="temperatures" tabindex="-1">Toutes les températures</h2>
		<ul>
			<li>Enclos nord : 38 degrés</li>
			<li>Enclos sud : 61 degrés</li>
			<li>Bains de lave : 900 degrés</li>
		</ul>
`,
				before: '',
			},
		],
		example: {
			after: '<canvas id="carte" role="img" aria-label="Plan de trois enclos : nord, sud et bains de lave"></canvas>\n<p><a href="#temperatures">Lire toutes les températures en texte</a></p>',
			before: '<canvas id="carte"></canvas>',
		},
	},
	{
		id: 'carte-a-la-souris',
		page: 'chiffres',
		test: '4.17.1',
		alsoFails: ['4.17.2'],
		blocking: "Au clavier, on n'ouvre aucun enclos de la carte : leur contenu reste hors d'atteinte.",
		title: 'Une carte réservée à la souris',
		impact: "Il faut cliquer sur un enclos du dessin pour voir sa température. Au clavier, rien ne reçoit le focus : la carte reste muette.",
		fix: 'Un bouton par enclos fait la même chose que le clic sur la carte, et le résultat est annoncé.',
		marker: 'Choisissez un enclos pour connaître sa température.',
		changes: [
			{
				files: FIGURES,
				after: `		<div class="carte-commandes">
			<button type="button" data-enclos="0">Enclos nord</button>
			<button type="button" data-enclos="1">Enclos sud</button>
			<button type="button" data-enclos="2">Bains de lave</button>
		</div>
		<p id="temperature" role="status"></p>
`,
				before: '',
			},
			{
				files: SCRIPT,
				after: "\tdocument.querySelector('#temperature').textContent = `${ENCLOSURES[index].name} : ${ENCLOSURES[index].temperature} degrés.`;\n",
				before: '',
			},
			{
				files: SCRIPT,
				after: "\tdocument.querySelectorAll('[data-enclos]').forEach((button) => button.addEventListener('click', () => showTemperature(Number(button.dataset.enclos))));\n",
				before: '',
			},
		],
		example: {
			after: '<canvas id="carte" …></canvas>\n<button type="button" data-enclos="0">Enclos nord</button>\n<button type="button" data-enclos="1">Enclos sud</button>\n<button type="button" data-enclos="2">Bains de lave</button>\n<p id="temperature" role="status"></p>',
			before: "<canvas id=\"carte\"></canvas>\n\nmap.addEventListener('click', (event) => …);",
		},
	},
	{
		id: 'arbre-mal-decrit',
		page: 'chiffres',
		test: '4.16.1',
		alsoFails: ['1.5.5'],
		title: "Un arbre sans ses branches",
		impact: "L'alternative cite les prénoms, pas les liens de parenté. C'est pourtant tout l'intérêt d'un arbre de famille.",
		fix: "L'alternative dit qui est la mère de qui, comme le dessin.",
		marker: 'La famille de Josiane</h2>',
		changes: [
			{
				files: FIGURES,
				after: `			<ul>
				<li>Marguerite est la mère de Josiane et de Raoul.</li>
				<li>Josiane est la mère de Berthe.</li>
			</ul>`,
				before: "\t\t\t<p>Quatre dragons de la même famille : Marguerite, Josiane, Raoul et Berthe.</p>",
			},
		],
	},
	{
		id: 'alternative-perimee',
		page: 'chiffres',
		test: '7.2.2',
		title: 'Un volcan qui dort encore, en théorie',
		impact: "Le bouton remplace l'image du volcan endormi par celle d'une éruption. L'alternative, elle, ne bouge pas : au lecteur d'écran, « Le volcan dort ». C'est rassurant, et faux.",
		fix: "Le script change l'alternative en même temps que l'image, et annonce la nouvelle mesure.",
		marker: "L'humeur du volcan</h2>",
		changes: [
			{
				files: SCRIPT,
				after: `	volcano.alt = angry ? 'Le volcan crache de la lave' : 'Le volcan dort';
	document.querySelector('#mesure').textContent = \`Nouvelle mesure : \${volcano.alt.toLowerCase()}.\`;
`,
				before: '',
			},
			{ files: FIGURES, after: '\t\t<p id="mesure" role="status"></p>\n', before: '' },
		],
		example: {
			after: "volcano.src = '../images/volcan-colere.svg';\nvolcano.alt = 'Le volcan crache de la lave';",
			before: "volcano.src = '../images/volcan-colere.svg';",
		},
	},
	{
		id: 'son-automatique',
		page: 'cinema',
		test: '4.2.1',
		alsoFails: ['4.3.1'],
		disarmed: true,
		title: 'Un ronflement qui démarre tout seul',
		impact: "Onze secondes de ronflement couvrent la voix du lecteur d'écran, au moment où il faudrait l'écouter pour trouver comment l'arrêter. Et rien ne permet de l'arrêter.",
		fix: "Aucun son ne part sans qu'on le demande.",
		marker: '<h1>Le ciné du volcan</h1>',
		changes: [
			{
				files: CINEMA,
				after: '<h1>Le ciné du volcan</h1>\n',
				before: '<h1>Le ciné du volcan</h1>\n\n\t\t<p><strong>Démonstration : un son de onze secondes peut partir tout seul sur cette page.</strong></p>\n\t\t<audio src="../sons/ronflement.mp3" autoplay></audio>\n',
			},
		],
		example: {
			after: '<audio controls src="../sons/ronflement.mp3"></audio>',
			before: '<audio src="../sons/ronflement.mp3" autoplay></audio>',
		},
	},
	{
		id: 'video-sans-sous-titres',
		page: 'cinema',
		test: '4.7.1',
		title: 'Un film sans sous-titres',
		impact: "Tout se passe dans le son. Une personne sourde voit une image fixe pendant huit secondes, et rate la fausse note.",
		fix: 'Des sous-titres synchronisés, avec une balise track et kind="captions".',
		marker: 'Gérard fait ses gammes</h2>',
		changes: [
			{
				files: CINEMA,
				after: '\t\t\t<track kind="captions" srclang="fr" label="Français" src="../videos/gammes.vtt" default>\n',
				before: '',
			},
		],
	},
	{
		id: 'sous-titres-vagues',
		page: 'cinema',
		test: '4.8.1',
		title: 'Des sous-titres qui disent « Bruit »',
		impact: "Les sous-titres existent, et affichent « [Bruit] » du début à la fin. Deux coups de cloche ou une alerte, on ne verra pas la différence.",
		fix: 'Les sous-titres nomment chaque son et ce qu\'il signifie.',
		marker: 'Josiane sonne le repas</h2>',
		changes: [{ files: CINEMA, after: 'src="../videos/cloche.vtt"', before: 'src="../videos/cloche-vague.vtt"' }],
		example: {
			after: "00:00.000 --> 00:04.000\n[Deux coups de cloche espacés : le repas est prêt]\n\n00:04.000 --> 00:08.000\n[Quatre coups rapides : le repas s'enfuit]",
			before: '00:00.000 --> 00:08.000\n[Bruit]',
		},
	},
	{
		id: 'transcription-vague',
		page: 'cinema',
		test: '4.6.3',
		title: 'Une transcription qui ne transcrit pas',
		impact: "« Une vidéo avec du son. » Une personne sourde et aveugle, qui lit en braille, n'a que ce texte. Elle ne saura jamais que le repas s'enfuit.",
		fix: 'La transcription reprend tout ce que le son raconte.',
		marker: 'Josiane sonne le repas</h2>',
		changes: [
			{
				files: CINEMA,
				after: "<p>Deux coups de cloche espacés : le repas est prêt. Quatre coups rapides : il est en train de s'enfuir.</p>",
				before: '<p>Une vidéo avec du son.</p>',
			},
		],
	},
	{
		id: 'video-decorative-annoncee',
		page: 'cinema',
		test: '4.18.1',
		title: 'Des braises qui se présentent',
		impact: "Le lecteur d'écran annonce une vidéo « Braises du volcan » sans son ni sens. On cherche ce qu'elle montre, il n'y a rien à comprendre.",
		fix: 'La vidéo décorative porte aria-hidden="true" : les technologies d\'assistance la passent.',
		marker: 'parti en charbon.</p>',
		changes: [{ files: CINEMA, after: 'width="480" height="60" aria-hidden="true"></video>', before: 'width="480" height="60" title="Braises du volcan"></video>' }],
	},
	{
		id: 'commandes-cachees',
		page: 'cinema',
		test: '4.4.1',
		title: "Des sous-titres au fond d'un tiroir",
		impact: "Pour lancer le film, un bouton. Pour les sous-titres ou l'audiodescription, il faut ouvrir « Plus d'options » puis « Pistes ». Qui en a besoin passe deux portes que les autres ne voient pas.",
		fix: "Les boutons des sous-titres et de l'audiodescription sont dans la barre, à côté de la lecture.",
		marker: '<div class="lecteur">',
		changes: [
			{
				files: CINEMA,
				after: '\t\t\t\t<button type="button" class="lecteur-sous-titres" aria-pressed="true">Sous-titres</button>\n\t\t\t\t<button type="button" class="lecteur-audiodescription" aria-pressed="false">Audiodescription</button>\n',
				before: "\t\t\t\t<details>\n\t\t\t\t\t<summary>Plus d'options</summary>\n\t\t\t\t\t<details>\n\t\t\t\t\t\t<summary>Pistes</summary>\n\t\t\t\t\t\t<button type=\"button\" class=\"lecteur-sous-titres\" aria-pressed=\"true\">Sous-titres</button>\n\t\t\t\t\t\t<button type=\"button\" class=\"lecteur-audiodescription\" aria-pressed=\"false\">Audiodescription</button>\n\t\t\t\t\t</details>\n\t\t\t\t</details>\n",
			},
		],
	},
	{
		id: 'doublage-absent',
		page: 'cinema',
		test: '4.11.1',
		title: "De l'anglais à lire, et rien à écouter",
		impact: "Josiane parle anglais, les sous-titres traduisent. Une personne aveugle qui ne parle pas anglais n'entend que la version originale : rien ne lui lit la traduction.",
		fix: 'Un bouton « Doublage en français » lance une version où la traduction est dite à voix haute.',
		marker: 'Le grand départ</h2>',
		changes: [
			{ files: CINEMA, after: 'Sous-titres en français, doublage et audiodescription à la demande.', before: 'Sous-titres en français, audiodescription à la demande.' },
			{ files: CINEMA, after: '\t\t\t\t<button type="button" class="lecteur-doublage" aria-pressed="false">Doublage en français</button>\n', before: '' },
		],
		example: {
			after: '<button type="button" class="lecteur-doublage" aria-pressed="false">Doublage en français</button>',
			before: '<!-- Aucun doublage -->',
		},
	},
	{
		id: 'reglages-sous-titres',
		page: 'cinema',
		test: '4.10.1',
		title: 'Des sous-titres taille unique',
		impact: "Le site impose sa police et ses couleurs aux sous-titres, par-dessus les réglages du système. Et son menu ne propose que la taille : une personne malvoyante qui a besoin de jaune sur fond noir ne l'obtient plus.",
		fix: "Rien n'est imposé par défaut, et le menu propose la taille, la police, la couleur du texte, le contour, la couleur et l'opacité du fond.",
		marker: 'Apparence des sous-titres</summary>',
		changes: [
			{
				files: CINEMA,
				after: "\t\t\t\t<p>Les réglages de sous-titres de votre système s'appliquent tant que vous ne changez rien ici.</p>\n",
				before: '\t\t\t\t<style>.lecteur video::cue { font-family: Georgia, serif; color: #f6e3cb; background-color: rgba(29, 35, 64, 0.6); }</style>\n',
			},
			{
				files: CINEMA,
				after: `\t\t\t\t<label>Police <select data-cue="font-family"><option value="">Par défaut</option><option value="Verdana, sans-serif">Verdana</option><option value="Georgia, serif">Georgia</option><option value="'Courier New', monospace">Courier</option></select></label>
				<label>Couleur du texte <select data-cue="color"><option value="">Par défaut</option><option value="#fff">Blanc</option><option value="#ff0">Jaune</option><option value="#0ff">Cyan</option></select></label>
				<label>Couleur du contour <select data-cue="--contour"><option value="">Aucun</option><option value="#000">Noir</option><option value="#fff">Blanc</option></select></label>
				<label>Couleur du fond <select data-cue="--fond"><option value="">Par défaut</option><option value="0, 0, 0">Noir</option><option value="255, 255, 255">Blanc</option><option value="0, 0, 128">Bleu nuit</option></select></label>
				<label>Opacité du fond <select data-cue="--opacite"><option value="">Par défaut</option><option value="1">Opaque</option><option value="0.75">75 %</option><option value="0.5">50 %</option><option value="0">Transparent</option></select></label>
`,
				before: '',
			},
		],
		example: {
			after: '<label>Couleur du texte <select data-cue="color">…</select></label>\n<label>Couleur du fond <select data-cue="--fond">…</select></label>',
			before: '<style>.lecteur video::cue { font-family: Georgia, serif; color: #f6e3cb; … }</style>\n<!-- Seule la taille se règle -->',
		},
	},
	{
		id: 'telechargement-incomplet',
		page: 'cinema',
		test: '4.9.1',
		alsoFails: ['4.14.1'],
		title: 'Un film qui perd ses sous-titres en route',
		impact: "Le fichier téléchargé n'a ni sous-titres ni audiodescription. Une personne sourde qui regarde le film hors ligne n'a plus que des images ; une personne aveugle, plus que la voix anglaise.",
		fix: "Le fichier téléchargé garde la piste de sous-titres et l'audiodescription en seconde piste audio.",
		marker: { avant: 'Télécharger le film (WebM, 63 Ko)', apres: 'Télécharger le film avec ses sous-titres et son audiodescription (WebM, 103 Ko)' },
		changes: [
			{
				files: CINEMA,
				after: '<a href="../videos/grand-depart-complet.webm" download>Télécharger le film avec ses sous-titres et son audiodescription (WebM, 103 Ko)</a>',
				before: '<a href="../videos/grand-depart.webm" download>Télécharger le film (WebM, 63 Ko)</a>',
			},
		],
	},
	{
		id: 'page-sans-titre',
		page: 'bienvenue',
		test: '8.5.1',
		title: 'Une page sans nom',
		impact: "L'onglet affiche l'adresse du fichier, et le lecteur d'écran la lit. Avec plusieurs onglets ouverts, impossible de retrouver celui-ci.",
		fix: 'La page a une balise title, qui la nomme.',
		marker: '<h1>Bienvenue à tous</h1>',
		changes: [{ files: WELCOME, after: '\t<title>Bienvenue à tous - Le Refuge des Vieilles Flammes</title>\n', before: '' }],
	},
	{
		id: 'mauvaise-langue',
		page: 'bienvenue',
		test: '8.4.1',
		title: "De l'anglais annoncé en allemand",
		impact: "Le changement de langue est bien indiqué, mais c'est la mauvaise langue. La synthèse vocale lit l'anglais avec une voix allemande.",
		fix: 'Le code de langue est celui du passage : « en ».',
		marker: 'En anglais</h2>',
		changes: [{ files: WELCOME, after: '<p lang="en">', before: '<p lang="de">' }],
		example: {
			after: '<p lang="en">Welcome to the dragon shelter. Please do not feed the knights.</p>',
			before: '<p lang="de">Welcome to the dragon shelter. Please do not feed the knights.</p>',
		},
	},
	{
		id: 'sens-de-lecture',
		page: 'bienvenue',
		test: '8.7.1',
		title: "De l'arabe rangé à gauche",
		impact: "L'arabe se lit de droite à gauche. Sans l'indiquer, la phrase se colle à gauche et sa ponctuation passe du mauvais côté.",
		fix: 'L\'attribut dir="rtl" indique le sens de lecture du passage.',
		marker: 'En arabe</h2>',
		changes: [{ files: WELCOME, after: '<p lang="ar" dir="rtl">', before: '<p lang="ar">' }],
		example: {
			after: '<p lang="ar" dir="rtl">مرحبًا بكم في ملجأ التنانين.</p>',
			before: '<p lang="ar">مرحبًا بكم في ملجأ التنانين.</p>',
		},
	},
	{
		id: 'fenetre-automatique',
		page: 'jeux',
		test: '13.2.1',
		disarmed: true,
		title: "Une fenêtre que personne n'a demandée",
		impact: "Une autre page tente de s'ouvrir à l'arrivée. Au lecteur d'écran, on change de fenêtre sans le savoir, et le bouton Retour ne répond plus. Beaucoup de navigateurs la bloquent, mais le code reste en échec.",
		fix: "Aucune fenêtre ne s'ouvre sans qu'on le demande.",
		marker: '<h1>La salle de jeux</h1>',
		changes: [
			{ files: GAMES, after: '<body>\n', before: '<body onload="window.open(\'adopter.html\')">\n' },
			{
				files: GAMES,
				after: '<h1>La salle de jeux</h1>\n',
				before: "<h1>La salle de jeux</h1>\n\n\t\t<p><strong>Démonstration : cette page tente d'ouvrir une autre fenêtre à son arrivée.</strong></p>\n",
			},
		],
	},
	{
		id: 'geste-complexe',
		page: 'jeux',
		test: '13.11.2',
		alsoFails: ['13.13.1', '7.3.1'],
		title: 'Des caresses au kilomètre',
		impact: "Il faut glisser le doigt sur le ventre de Gérard. Avec un tremblement, une commande vocale ou un pointeur à la tête, le geste est impossible. Au clavier aussi.",
		fix: "Un bouton fait la même chose en un seul appui. Le geste reste, pour qui l'aime.",
		marker: 'Caresser Gérard</h2>',
		changes: [
			{ files: GAMES, after: ', ou utilisez le bouton.</p>\n\t\t<div class="caresse">', before: '.</p>\n\t\t<div class="caresse">' },
			{ files: GAMES, after: '\t\t<p><button type="button" id="caresser">Caresser Gérard</button></p>\n', before: '' },
			{ files: SCRIPT, after: "document.querySelector('#caresser')?.addEventListener('click', pet);\n", before: '' },
		],
		example: {
			after: '<div class="caresse">…</div>\n<button type="button" id="caresser">Caresser Gérard</button>',
			before: '<div class="caresse">…</div>',
		},
	},
	{
		id: 'appui-sans-retour',
		page: 'jeux',
		test: '13.14.1',
		title: "Une guimauve partie trop tôt",
		impact: "L'action part dès que le doigt se pose. D'habitude, on peut glisser hors du bouton pour annuler : ici, la guimauve est déjà perdue.",
		fix: "L'action part au relâchement, avec l'événement click.",
		marker: 'Lancer une guimauve</h2>',
		changes: [
			{
				files: SCRIPT,
				after: "document.querySelector('#lancer')?.addEventListener('click', throwMarshmallow);",
				before: `document.querySelector('#lancer')?.addEventListener('pointerdown', throwMarshmallow);
document.querySelector('#lancer')?.addEventListener('keydown', (event) => {
	if (event.key === 'Enter') throwMarshmallow();
});`,
			},
		],
		example: {
			after: "throwButton.addEventListener('click', throwMarshmallow);",
			before: "throwButton.addEventListener('pointerdown', throwMarshmallow);",
		},
	},
	{
		id: 'secousse-obligatoire',
		page: 'jeux',
		test: '13.15.1',
		alsoFails: ['13.15.3'],
		title: 'Secouer, ou laisser dormir',
		impact: "Kévin ne se réveille que si l'on secoue l'appareil. Avec un téléphone fixé à un fauteuil roulant, c'est impossible. Et si la main tremble, il se réveille sans arrêt, sans réglage pour l'éviter.",
		fix: "Un bouton fait la même chose. La secousse est coupée au départ, et une case permet de l'activer.",
		marker: 'Réveiller Kévin</h2>',
		changes: [
			{
				files: GAMES,
				after: `		<p>Utilisez le bouton. Sur un téléphone, vous pouvez aussi activer la secousse.</p>
		<p><button type="button" id="reveiller">Réveiller Kévin</button></p>
		<p><input type="checkbox" id="secousse"> <label for="secousse">Réveiller aussi en secouant l'appareil</label></p>`,
				before: '\t\t<p>Secouez votre téléphone pour réveiller Kévin.</p>',
			},
			{
				files: SCRIPT,
				after: `const shake = document.querySelector('#secousse');

shake?.addEventListener('change', () => globalThis.DeviceMotionEvent?.requestPermission?.());
document.querySelector('#reveiller')?.addEventListener('click', wake);
`,
				before: "const bed = document.querySelector('#reveil');\n\n",
			},
			{ files: SCRIPT, after: 'shake?.checked &&', before: 'bed &&' },
		],
		example: {
			after: '<button type="button" id="reveiller">Réveiller Kévin</button>\n<input type="checkbox" id="secousse">\n<label for="secousse">Réveiller aussi en secouant l\'appareil</label>',
			before: "<p>Secouez votre téléphone pour réveiller Kévin.</p>\n\nwindow.addEventListener('devicemotion', …);",
		},
	},
	{
		id: 'orientation-imposee',
		page: 'jeux',
		test: '13.10.1',
		title: 'Une course à regarder de travers',
		impact: "En portrait, l'heure et le lieu de la course disparaissent : il faut tourner l'appareil. Quand il est fixé à un fauteuil ou à un lit, on ne peut pas.",
		fix: 'Le contenu est le même en portrait et en paysage.',
		marker: 'La course en sac</h2>',
		changes: [
			{
				files: GAMES,
				after: '<p class="course">',
				before: '<p class="tourner">Tournez votre appareil pour lire les détails de la course.</p>\n\t\t<p class="course">',
			},
			{
				files: STYLES,
				after: '/* Formulaire */\n',
				before: '.tourner {\n\tdisplay: none;\n}\n\n@media (orientation: portrait) {\n\t.tourner {\n\t\tdisplay: block;\n\t}\n\n\t.course {\n\t\tdisplay: none;\n\t}\n}\n\n/* Formulaire */\n',
			},
		],
		example: {
			after: '<p class="course">Départ samedi à 15 h, au pied du volcan. …</p>',
			before: '@media (orientation: portrait) {\n\t.course {\n\t\tdisplay: none;\n\t}\n}',
		},
	},
	{
		id: 'emoticone-mal-expliquee',
		page: 'jeux',
		test: '13.7.1',
		title: 'Une émoticône définie par « émoticône »',
		impact: "Le dessin en caractères a bien une définition, mais elle dit ce qu'il est, pas ce qu'il veut dire. La réaction de Kévin reste un secret.",
		fix: "L'attribut title donne le sens du dessin. Le rôle img et son nom évitent la lecture signe par signe.",
		marker: 'Kévin a perdu la dernière course.',
		changes: [
			{
				files: GAMES,
				after: 'role="img" aria-label="Kévin hausse les épaules" title="Kévin hausse les épaules"',
				before: 'title="Émoticône"',
			},
		],
		example: {
			after: '<span role="img" aria-label="Kévin hausse les épaules" title="Kévin hausse les épaules">¯\\_(ツ)_/¯</span>',
			before: '<span title="Émoticône">¯\\_(ツ)_/¯</span>',
		},
	},
	{
		id: 'plan-incomplet',
		page: 'plan-du-site',
		test: '12.4.1',
		title: 'Un plan du site à trous',
		impact: "Les tarifs et l'adoption manquent au plan. Qui s'en sert pour trouver une page en conclut qu'on ne peut ni visiter, ni adopter.",
		fix: 'Le plan cite toutes les pages du site.',
		marker: 'Toutes les pages</h2>',
		changes: [
			{
				files: SITE_MAP,
				after: '\t\t<ul>\n\t\t\t<li><a href="index.html">Accueil</a></li>\n\t\t\t<li><a href="pensionnaires.html">Nos pensionnaires</a></li>\n\t\t\t<li><a href="visites.html">Visites et tarifs</a></li>\n\t\t\t<li><a href="adopter.html">Adopter un dragon</a></li>\n',
				before: '\t\t<ul>\n\t\t\t<li><a href="index.html">Accueil</a></li>\n\t\t\t<li><a href="pensionnaires.html">Nos pensionnaires</a></li>\n',
			},
		],
	},
	{
		id: 'etiquettes-incoherentes',
		page: 'plan-du-site',
		test: '12.10.2',
		title: 'Un même champ, deux noms',
		impact: "Sur la page de recherche, ce champ s'appelle « Rechercher sur le site ». Ici, « Retrouver une page ». Est-ce le même outil ? Il faut essayer pour le savoir.",
		fix: 'Deux champs qui font la même chose ont la même étiquette.',
		marker: 'Vous ne trouvez pas ?</h2>',
		changes: [{ files: SITE_MAP, after: '<label for="q">Rechercher sur le site</label>', before: '<label for="q">Retrouver une page</label>' }],
	},
	{
		id: 'navigation-unique',
		page: 'musee',
		test: '12.1.1',
		title: 'Un seul chemin dans le musée',
		impact: "Le musée n'a qu'un menu, et l'œuf doré n'y est pas. Sans plan ni recherche, il faut ouvrir les pages une à une pour le trouver.",
		fix: 'Un plan du musée, en pied de page, complète le menu.',
		marker: 'Découvrir la collection</a>',
		changes: [{ files: MUSEUM, after: '\t\t\t<li><a href="musee-plan.html">Plan du musée</a></li>\n', before: '' }],
	},
	{
		id: 'fond-non-declare',
		page: 'musee',
		test: '10.7.1',
		title: 'Une couleur de texte sans son fond',
		impact: "La page choisit un texte sombre sans choisir le fond. Si on a réglé son navigateur sur un fond noir pour ménager ses yeux, le texte sombre devient illisible.",
		fix: 'La couleur du texte et celle du fond sont déclarées ensemble.',
		marker: 'qui les a presque toutes couvées.',
		changes: [{ files: ['musee.css'], after: '\tbackground: #eef2f0;\n\tcolor: #1f2d28;', before: '\tcolor: #1f2d28;' }],
		example: {
			after: 'body {\n\tbackground: #eef2f0;\n\tcolor: #1f2d28;\n}',
			before: 'body {\n\tcolor: #1f2d28;\n}',
		},
	},
	{
		id: 'alerte-qui-masque',
		page: 'accueil',
		test: '10.6.1',
		title: 'Une alerte posée sur les liens',
		impact: "L'alerte reste collée en bas de l'écran. Au clavier, les derniers liens du pied de page prennent le focus dessous : on ne voit plus où l'on est.",
		fix: "La page garde sous l'alerte une marge de sa hauteur, et le défilement s'arrête au-dessus d'elle.",
		marker: 'prévoyez un parapluie ignifugé.</p>',
		changes: [
			{
				files: STYLES,
				after: '\n\nhtml:has(.alerte:not([hidden])) {\n\tscroll-padding-bottom: calc(var(--alerte, 5rem) + 1rem);\n}\n\nbody:has(.alerte:not([hidden])) {\n\tpadding-bottom: calc(var(--alerte, 5rem) + 1rem);\n}',
				before: '',
			},
		],
	},
	{
		id: 'croix-minuscule',
		page: 'accueil',
		test: '10.13.1',
		title: 'Une croix grande comme une puce',
		impact: "Le bouton qui ferme l'alerte mesure seize pixels, collé au lien « Voir les consignes ». Avec une main qui tremble ou un doigt sur un téléphone, on le rate ou on ouvre les consignes à la place.",
		fix: 'Le bouton mesure au moins 44 pixels de côté.',
		marker: 'aria-label="Fermer l\'alerte">×</button>',
		changes: [
			{
				files: STYLES,
				after: '.alerte-fermer {\n\tmin-width: 2.75rem;\n\tmin-height: 2.75rem;\n\tfont-size: 1.5rem;\n\tline-height: 1;\n}',
				before: '.alerte-fermer {\n\tpadding: 0 0.125rem;\n\tfont-size: 0.75rem;\n\tline-height: 1;\n}',
			},
		],
	},
	{
		id: 'adresse-a-ressaisir',
		page: 'adopter',
		test: '11.13.1',
		title: 'La même adresse, deux fois',
		impact: "L'adresse de livraison est presque toujours celle du foyer, mais il faut la retaper. Pour qui écrit lentement, avec une commande vocale ou un clavier virtuel, c'est un effort pour rien, et une faute de frappe de plus.",
		fix: "Une case « Identique à l'adresse du foyer » remplit l'adresse de livraison.",
		marker: 'Adresse de livraison des croquettes</legend>',
		changes: [
			{
				files: FORM,
				after: '\t\t\t\t<p><input type="checkbox" id="meme-adresse" name="meme-adresse"> <label for="meme-adresse">Identique à l\'adresse du foyer</label></p>\n',
				before: '',
			},
		],
		example: {
			after: '<input type="checkbox" id="meme-adresse" name="meme-adresse">\n<label for="meme-adresse">Identique à l\'adresse du foyer</label>',
			before: '<!-- Rien : l\'adresse est à retaper -->',
		},
	},
	{
		id: 'aide-baladeuse',
		page: 'adopter',
		test: '12.3.2',
		title: "L'aide qui change de place",
		impact: "Partout, « Besoin d'aide ? » est dans le pied de page. Ici, il remonte en haut du formulaire. Qui a appris où le trouver, avec une loupe ou au lecteur d'écran, le cherche au mauvais endroit, au moment où il en a le plus besoin.",
		fix: "Le lien « Besoin d'aide ? » reste dans le pied de page, après « Rechercher », comme sur les autres pages.",
		marker: { avant: "<p class=\"aide\"><a href=\"mentions.html#aide\">Besoin d'aide ?</a></p>", apres: "<a href=\"mentions.html#aide\">Besoin d'aide ?</a>" },
		changes: [
			{ files: FORM, after: "\t\t\t<li><a href=\"mentions.html#aide\">Besoin d'aide ?</a></li>\n", before: '' },
			{
				files: FORM,
				after: '<h1>Adopter un dragon</h1>\n',
				before: "<h1>Adopter un dragon</h1>\n\n\t\t<p class=\"aide\"><a href=\"mentions.html#aide\">Besoin d'aide ?</a></p>\n",
			},
		],
	},
	{
		id: 'preferences-ignorees',
		page: 'gabarit',
		test: '13.18.1',
		alsoFails: ['13.18.2'],
		title: 'Les réglages du visiteur passent à la trappe',
		impact: "Le texte est fixé en pixels et les couleurs refusent le mode de contraste élevé du système. Une personne malvoyante qui a grossi la police de son navigateur ou choisi le contraste élevé retrouve les réglages du site.",
		fix: "Le texte est en rem, il suit la taille choisie dans le navigateur ; le site passe en contraste renforcé quand le système le demande et laisse faire le mode de couleurs forcées.",
		marker: '<h1>Mentions légales</h1>',
		changes: [
			{
				files: STYLES,
				after: "\tfont: 1.0625rem/1.6 Georgia, 'Times New Roman', serif;\n}",
				before: "\tfont: 17px/1.6 Georgia, 'Times New Roman', serif;\n\tforced-color-adjust: none;\n}",
			},
			{ files: ['conte.css'], after: '\tfont: 1.1875rem/1.6 Alegreya, Georgia, serif;', before: '\tfont: 19px/1.6 Alegreya, Georgia, serif;' },
			{ files: STYLES, after: '\n@media (prefers-contrast: more) {\n\tbody,\n\tbody *:not(svg, svg *) {\n\t\tbackground: #fff !important;\n\t\tcolor: #000 !important;\n\t\ttext-shadow: none !important;\n\t}\n\n\tbody a {\n\t\tcolor: #00008b !important;\n\t}\n}\n', before: '' },
		],
		example: {
			after: "/* refuge.css */\nbody {\n\tfont: 1.0625rem/1.6 Georgia, serif;\n}\n\n@media (prefers-contrast: more) { … }\n\n/* conte.css */\nbody {\n\tfont: 1.1875rem/1.6 Alegreya, Georgia, serif;\n}",
			before: "/* refuge.css */\nbody {\n\tfont: 17px/1.6 Georgia, serif;\n\tforced-color-adjust: none;\n}\n\n/* conte.css */\nbody {\n\tfont: 19px/1.6 Alegreya, Georgia, serif;\n}",
		},
	},
	{
		id: 'accessibilite-muette',
		page: 'gabarit',
		test: '14.1.1',
		alsoFails: ['14.1.2', '14.1.3'],
		title: '« Ce site est accessible. » Et puis ?',
		impact: "La rubrique ne dit ni ce que le site propose, ni comment s'en servir, ni ce qui ne marche pas. Une personne qui a besoin de l'audiodescription ne sait pas qu'elle existe.",
		fix: "La rubrique liste les fonctions d'accessibilité, explique comment les activer, dit ce qui n'est pas conforme et comment obtenir de l'aide.",
		marker: '<h2>Accessibilité</h2>',
		changes: [
			{
				files: ['mentions.html'],
				after: `		<p>Le site vise le RGAA 5. Les pages et leurs rapports sont détaillés dans la présentation de la démonstration.</p>
		<h3>Ce que le site propose</h3>
		<ul>
			<li>Au ciné, des sous-titres réglables, une audiodescription et un doublage, en boutons à côté de la lecture.</li>
			<li>Un contraste renforcé, qui suit aussi le réglage « contraste élevé » de votre système.</li>
			<li>Un lien « Aller au contenu », en tête de chaque page.</li>
		</ul>
		<h3>Comment s'en servir</h3>
		<p>Le contraste renforcé s'active avec ce bouton, et reste actif d'une page à l'autre jusqu'à ce que vous le désactiviez.</p>
`,
				before: '\t\t<p>Ce site est accessible.</p>\n',
			},
			{
				files: ['mentions.html'],
				after: "\t\t<h3>Ce qui n'est pas encore conforme</h3>\n\t\t<p>Aucune non-conformité connue. Les verdicts ont été posés par un agent IA et attendent la relecture d'un auditeur.</p>\n",
				before: '',
			},
		],
		example: {
			after: "<h3>Ce que le site propose</h3>\n<ul>…</ul>\n<h3>Comment s'en servir</h3>\n…\n<h3>Ce qui n'est pas encore conforme</h3>\n…",
			before: '<p>Ce site est accessible.</p>',
		},
	},
	{
		id: 'contraste-cache',
		page: 'gabarit',
		test: '14.2.1',
		alsoFails: ['13.12.1'],
		title: 'Un contraste au bout de trois raccourcis',
		impact: "Le contraste renforcé existe, mais il faut presser Ctrl, Alt, Maj et C trois fois en une seconde. Les personnes qui en ont besoin voient mal ; beaucoup ont aussi du mal à enchaîner quatre touches à cette vitesse.",
		fix: 'Un bouton « Contraste renforcé » active le mode, et le réglage du système suffit à le déclencher.',
		marker: { avant: '<p>Contraste renforcé : pressez', apres: 'aria-pressed="false">Contraste renforcé</button>' },
		changes: [
			{
				files: ['mentions.html'],
				after: '<p><button type="button" class="contraste-bouton" aria-pressed="false">Contraste renforcé</button></p>',
				before: '<p>Contraste renforcé : pressez Ctrl + Alt + Maj + C trois fois de suite, en moins d\'une seconde.</p>',
			},
			{
				files: SCRIPT,
				after: "contrastButton?.addEventListener('click', () => setContrast(!document.documentElement.classList.contains('contraste')));\n",
				before: "contrastButton?.addEventListener('click', () => setContrast(!document.documentElement.classList.contains('contraste')));\nlet contrastPresses = [];\ndocument.addEventListener('keydown', (event) => {\n\tif (!(event.ctrlKey && event.altKey && event.shiftKey && event.key.toLowerCase() === 'c')) return;\n\tcontrastPresses = [...contrastPresses.filter((time) => event.timeStamp - time < 1000), event.timeStamp];\n\tif (contrastPresses.length >= 3) setContrast(!document.documentElement.classList.contains('contraste'));\n});\n",
			},
		],
	},
	{
		id: 'test-de-memoire',
		page: 'espace',
		test: '16.3.1',
		alsoFails: ['11.12.1'],
		blocking: "Qui ne peut pas réciter son mot de passe à l'envers n'entre jamais dans son espace.",
		title: 'Un mot de passe à réciter à l\'envers',
		impact: "Il faut retaper son mot de passe de mémoire, à l'envers, sans pouvoir le coller ni laisser le gestionnaire de mots de passe le remplir. Une personne dyslexique, ou qui a des troubles de la mémoire, reste à la porte.",
		fix: "Le champ accepte le collage et le remplissage automatique, et la connexion ne demande rien d'autre que le mot de passe.",
		marker: '<label for="mot-de-passe">Mot de passe</label>',
		changes: [
			{
				files: ['espace.html'],
				after: '<input id="mot-de-passe" name="mot-de-passe" type="password" autocomplete="current-password">',
				before: '<input id="mot-de-passe" name="mot-de-passe" type="password" autocomplete="off" onpaste="return false">',
			},
			{
				files: ['espace.html'],
				after: '\t\t\t<p>Votre gestionnaire de mots de passe peut remplir ces champs, et vous pouvez y coller votre mot de passe.</p>\n',
				before: '\t\t\t<p class="champ">\n\t\t\t\t<label for="mot-de-passe-bis">Pour vérifier que c\'est bien vous, retapez votre mot de passe de mémoire, à l\'envers</label>\n\t\t\t\t<input id="mot-de-passe-bis" name="mot-de-passe-bis" type="password" autocomplete="off" onpaste="return false">\n\t\t\t</p>\n',
			},
		],
	},
	{
		id: 'visage-obligatoire',
		page: 'espace',
		test: '16.4.1',
		blocking: "Sans caméra, ou sans pouvoir se placer face à elle, le dossier d'adoption reste fermé.",
		title: 'Un dossier qui ne s\'ouvre qu\'au visage',
		impact: "Pour ouvrir son dossier, il faut montrer son visage à la caméra, sans autre moyen. Sans caméra, avec un visage que l'appareil reconnaît mal, ou pour une personne aveugle qui ne sait pas se placer, le dossier reste fermé.",
		fix: 'Un code reçu par e-mail confirme aussi l\'identité.',
		marker: 'Confirmer avec mon visage</button></p>',
		changes: [{ files: ['espace.html'], after: '\t\t<p><button type="button" class="valider-code">Confirmer avec un code reçu par e-mail</button></p>\n', before: '' }],
		example: {
			after: '<button type="button" class="valider-visage">Confirmer avec mon visage</button>\n<button type="button" class="valider-code">Confirmer avec un code reçu par e-mail</button>',
			before: '<button type="button" class="valider-visage">Confirmer avec mon visage</button>',
		},
	},
	{
		id: 'appel-sans-texte',
		page: 'espace',
		test: '17.1.1',
		blocking: "Une personne sourde ou qui ne parle pas n'a aucun moyen de joindre le soigneur.",
		title: 'Un soigneur qui ne répond qu\'à la voix',
		impact: "On ne peut joindre le soigneur qu'en l'appelant. Une personne sourde, malentendante ou qui ne parle pas n'a aucun moyen de lui écrire en direct : la norme EN 301 549 demande du texte en temps réel à côté de la voix.",
		fix: 'Un champ de texte en temps réel accompagne l\'appel, et s\'utilise en même temps que la voix.',
		marker: 'Parler au soigneur</h2>',
		changes: [
			{
				files: ['espace.html'],
				after: 'Le soigneur répond en direct, à la voix ou par écrit, et vous pouvez faire les deux en même temps.',
				before: 'Le soigneur répond en direct, à la voix.',
			},
			{
				files: ['espace.html'],
				after: '\t\t<p class="champ">\n\t\t\t<label for="texte-direct">Texte en temps réel : le soigneur voit chaque lettre pendant que vous l\'écrivez</label>\n\t\t\t<textarea id="texte-direct" rows="3"></textarea>\n\t\t</p>\n',
				before: '',
			},
		],
		example: {
			after: '<button type="button" class="appel-voix" aria-pressed="false">Appel vocal</button>\n<label for="texte-direct">Texte en temps réel : …</label>\n<textarea id="texte-direct" rows="3"></textarea>',
			before: '<button type="button" class="appel-voix" aria-pressed="false">Appel vocal</button>',
		},
	},
	{
		id: "editeur-sans-alternative",
		page: 'livre-d-or',
		test: "15.1.1",
		title: "Un éditeur qui ne laisse pas décrire l'image",
		impact: "La carte souvenir accepte une image, mais l'éditeur n'a aucun champ pour son texte de remplacement : chaque carte sort avec une image muette, et son auteur n'y peut rien.",
		fix: "Un champ « Texte de remplacement de l'image » et une case « Image décorative » accompagnent le choix de l'image.",
		marker: "<label for=\"carte-image\">Image</label>",
		changes: [
			{ files: GUESTBOOK, after: "\t\t\t<p class=\"champ carte-alternative\">\n\t\t\t\t<label for=\"carte-alt\">Texte de remplacement de l'image</label>\n\t\t\t\t<input id=\"carte-alt\" name=\"alt\" type=\"text\">\n\t\t\t</p>\n\t\t\t<p class=\"carte-alternative\"><input type=\"checkbox\" id=\"carte-decorative\" name=\"decorative\"> <label for=\"carte-decorative\">Image décorative : elle n'apporte aucune information</label></p>\n", before: "" },
		],
	},
	{
		id: "editeur-sans-aide",
		page: 'livre-d-or',
		test: "15.2.1",
		title: "Aucun conseil pour écrire une carte lisible",
		impact: "L'éditeur ne dit nulle part comment faire une carte accessible. Qui ne connaît pas les règles ne peut pas deviner qu'il faut des intertitres, ni décrire ses images.",
		fix: "Un bloc « Conseils pour une carte que tout le monde peut lire » s'ouvre en tête de l'éditeur.",
		marker: "Elle s'affiche en aperçu sous le formulaire.</p>",
		changes: [
			{ files: GUESTBOOK, after: "\t\t\t<details class=\"carte-conseils\">\n\t\t\t\t<summary>Conseils pour une carte que tout le monde peut lire</summary>\n\t\t\t\t<ul>\n\t\t\t\t\t<li>Découpez un long texte en parties, chacune sous un intertitre.</li>\n\t\t\t\t\t<li>Décrivez chaque image qui apporte une information ; cochez « Image décorative » pour les autres.</li>\n\t\t\t\t\t<li>Le modèle « Carte simple » garde des contrastes et une police lisibles.</li>\n\t\t\t\t</ul>\n\t\t\t</details>\n", before: "" },
		],
	},
	{
		id: "structure-perdue",
		page: 'livre-d-or',
		test: "15.3.1",
		title: "Des intertitres et des listes qui ne sont que du gras",
		impact: "L'étiquette promet intertitres et listes, mais la carte créée ne contient que des paragraphes, en gras ou avec une puce dessinée. Un lecteur d'écran n'y trouve ni titre pour se repérer, ni liste à compter.",
		fix: "Les lignes en « # » deviennent des balises h4, les suites de lignes en « - » une liste ul.",
		marker: "<label for=\"carte-texte\">",
		changes: [
			{ files: SCRIPT, after: "\tconst toHtml = (text) => {\n\t\tconst blocks = [];\n\t\tfor (const line of text.split('\\n').map((value) => value.trim()).filter(Boolean)) {\n\t\t\tif (line.startsWith('# ')) blocks.push(`<h4>${escapeHtml(line.slice(2))}</h4>`);\n\t\t\telse if (line.startsWith('- ')) {\n\t\t\t\tif (!blocks.at(-1)?.startsWith('<ul>')) blocks.push('<ul></ul>');\n\t\t\t\tblocks[blocks.length - 1] = blocks.at(-1).replace('</ul>', `<li>${escapeHtml(line.slice(2))}</li></ul>`);\n\t\t\t} else blocks.push(`<p>${escapeHtml(line)}</p>`);\n\t\t}\n\t\treturn blocks.join('');\n\t};\n\n", before: "\tconst toHtml = (text) =>\n\t\ttext.split('\\n').map((value) => value.trim()).filter(Boolean).map((line) => (line.startsWith('# ') ? `<p><strong>${escapeHtml(line.slice(2))}</strong></p>` : line.startsWith('- ') ? `<p>• ${escapeHtml(line.slice(2))}</p>` : `<p>${escapeHtml(line)}</p>`)).join('');\n\n" },
		],
	},
	{
		id: "verification-sans-suggestion",
		page: 'livre-d-or',
		test: "15.4.1",
		title: "Une vérification qui signale sans dire quoi faire",
		impact: "« Vérifier l'accessibilité » liste les erreurs, mais ne dit jamais comment les corriger. L'auteur sait que sa carte pose problème, pas comment la réparer.",
		fix: "Chaque erreur est suivie d'une suggestion de correction.",
		marker: "class=\"carte-verifier\"",
		changes: [
			{ files: SCRIPT, after: "item.textContent = fix ? `${message} Suggestion : ${fix}` : message;", before: "item.textContent = message;" },
		],
	},
	{
		id: "modele-anonyme",
		page: 'livre-d-or',
		test: "15.5.2",
		title: "Un modèle accessible que rien ne signale",
		impact: "Des trois modèles, seul « Carte simple » garde des contrastes et une police lisibles, mais rien ne le dit. L'auteur choisit au hasard, souvent le parchemin en italique.",
		fix: "L'intitulé du modèle dit qu'il est accessible et pourquoi.",
		marker: "<legend>Modèle de carte</legend>",
		changes: [
			{ files: GUESTBOOK, after: " (modèle accessible : contrastes, police et structure conformes)", before: "" },
		],
	},
	{
		id: "pdf-a-plat",
		page: "chiffres",
		test: "13.5.1",
		title: "Une conversion en PDF qui perd la structure",
		impact: "Le menu HTML a un titre et une liste, mais sa conversion en PDF n'a aucune balise : un lecteur d'écran y lit un bloc de texte, sans titre ni liste, et la langue est perdue.",
		fix: "La conversion produit un PDF balisé, qui garde le titre, la liste et la langue de la page.",
		marker: "Menu de la cantine, version HTML</a></p>",
		changes: [
			{ files: ['cantine.html'], after: "<a href=\"../documents/menu-cantine.pdf\">Ce menu en PDF, converti depuis cette page (PDF balisé, 108 ko)</a>", before: "<a href=\"../documents/menu-cantine-sans-balises.pdf\">Ce menu en PDF, converti depuis cette page (PDF, 100 ko)</a>" },
		],
	},
	{
		id: "zoom-a-deux-doigts",
		page: "jeux",
		test: "13.12.1",
		alsoFails: ['13.11.1'],
		title: "Un zoom qui demande deux doigts à la fois",
		impact: "Pour voir les écailles de près, il faut écarter deux doigts en même temps. Avec une seule main, un stylet, une souris ou un clavier, l'image reste petite.",
		fix: "Des boutons « Agrandir » et « Réduire » font le même zoom, d'un seul geste.",
		marker: "<h2>Observer les écailles de Kévin</h2>",
		changes: [
			{ files: GAMES, after: "\t\t<p class=\"loupe-boutons\"><button type=\"button\" id=\"agrandir\">Agrandir</button> <button type=\"button\" id=\"reduire\">Réduire</button></p>\n", before: "" },
			{ files: GAMES, after: "Écartez deux doigts sur l'image pour zoomer, ou utilisez les boutons.", before: "Écartez deux doigts sur l'image pour zoomer." },
		],
	},
	{
		id: "repetition-trop-rapide",
		page: "jeux",
		test: "13.16.1",
		title: "Un souffle qui se répète trop vite",
		impact: "Le souffle se répète au bout de 0,3 seconde, puis toutes les 0,3 seconde, sans réglage. Qui met du temps à relâcher le bouton souffle dix fois au lieu d'une.",
		fix: "Deux listes règlent le délai avant la répétition et l'intervalle entre deux souffles, jusqu'à 3 secondes, ou coupent la répétition.",
		marker: "<h2>Souffler sur les braises</h2>",
		changes: [
			{ files: GAMES, after: "\t\t<p class=\"champ\">\n\t\t\t<label for=\"delai-souffle\">Délai avant la répétition</label>\n\t\t\t<select id=\"delai-souffle\">\n\t\t\t\t<option value=\"300\">0,3 seconde</option>\n\t\t\t\t<option value=\"1000\">1 seconde</option>\n\t\t\t\t<option value=\"2000\">2 secondes</option>\n\t\t\t\t<option value=\"3000\">3 secondes</option>\n\t\t\t\t<option value=\"0\">Pas de répétition</option>\n\t\t\t</select>\n\t\t</p>\n\t\t<p class=\"champ\">\n\t\t\t<label for=\"intervalle-souffle\">Intervalle entre deux souffles</label>\n\t\t\t<select id=\"intervalle-souffle\">\n\t\t\t\t<option value=\"300\">0,3 seconde</option>\n\t\t\t\t<option value=\"1000\">1 seconde</option>\n\t\t\t\t<option value=\"2000\">2 secondes</option>\n\t\t\t\t<option value=\"3000\">3 secondes</option>\n\t\t\t</select>\n\t\t</p>\n", before: "" },
		],
	},
	{
		id: "majuscules-muettes",
		page: "jeux",
		test: "13.17.1",
		title: "Une touche Majuscules qui ne se fait pas entendre",
		impact: "L'état de la touche Majuscules du clavier de Kévin ne se voit qu'à l'écran. Qui ne regarde pas le clavier, ou le voit mal, ne sait pas s'il écrit en majuscules.",
		fix: "La touche émet un bip, aigu à l'activation et grave à la désactivation, et fait vibrer l'appareil quand il le peut.",
		marker: "<h2>Écrire à Kévin</h2>",
		changes: [
			{ files: SCRIPT, after: "\t\tsignalLock(locked);\n", before: "" },
			{ files: GAMES, after: "La touche Majuscules s'allume quand elle est active, et sonne : un bip aigu quand elle s'active, un bip grave quand elle se coupe.", before: "La touche Majuscules s'allume quand elle est active." },
		],
	},
];
