import type { ExplainedDefect } from '../defects/answer-key';
import type { DemoPage } from '../defects/pages';
import type { Version } from '../defects/types';

const VERSIONS: Record<Version, string> = { avant: 'avant correction', apres: 'après correction' };

const escapeHtml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// The official wording marks code with backticks.
const withCode = (text: string) => escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>');

const markerLink = (number: number) =>
	`<a class="repere" id="repere-${number}" href="#note-${number}"><span class="repere-mot">Note </span>${number}</a>`;

/** Undoes the defects that would keep people from reading the notes. */
const disarm = (source: string, defects: ExplainedDefect[]) =>
	defects
		.filter(({ defect }) => defect.disarmed)
		.flatMap(({ defect }) => defect.changes)
		.filter(({ before }) => before)
		.reduce((text, { after, before }) => text.replaceAll(before, () => after), source);

function insertMarkers(source: string, defects: ExplainedDefect[], version: Version): string {
	const positions = defects.map(({ defect }, index) => {
		const text = typeof defect.marker === 'string' ? defect.marker : defect.marker[version];
		const found = source.indexOf(text);
		if (found === -1) throw new Error(`${defect.id}: no place for the marker in "${version}"`);
		return { at: found + text.length, html: markerLink(index + 1) };
	});
	// From the end, so that an insertion does not move the next ones.
	return positions
		.reverse()
		.sort((a, b) => b.at - a.at)
		.reduce((text, { at, html }) => text.slice(0, at) + html + text.slice(at), source);
}

// The annotated page is one folder deeper than the page it copies.
const fromRoot = (source: string, version: Version) =>
	source
		.replaceAll('="../', '="/')
		.replace(/="(refuge\.css|conte\.css|refuge\.js|musee\.css|plan\.html|reglement\.html|cantine\.html|recherche\.html|musee-[a-z-]+\.html)"/g, `="/${version}/$1"`)
		.replace('</head>', '\t<link rel="stylesheet" href="/annotations.css">\n</head>');

function toolbar({ name, slug, file }: DemoPage, version: Version): string {
	const other: Version = version === 'avant' ? 'apres' : 'avant';
	const links = [
		{ href: '#notes', label: 'Aller aux notes' },
		{ href: `/${version}/${file}`, label: 'Masquer les annotations' },
		{ href: `/annotations/${other}/${file}`, label: `Même page, ${VERSIONS[other]}` },
		{ href: `/rapports/${version}/${slug}`, label: 'Rapport de la page' },
		{ href: '/', label: 'Présentation' },
	];
	return `
	<nav class="annotations-barre" aria-label="Outils de la démonstration">
		<p><strong>${escapeHtml(name)}, ${VERSIONS[version]}, avec annotations</strong></p>
		<ul>
${links.map(({ href, label }) => `\t\t\t<li><a href="${href}">${label}</a></li>`).join('\n')}
		</ul>
	</nav>
`;
}

function note({ defect, test, before, after }: ExplainedDefect, number: number, version: Version): string {
	const code = version === 'avant' ? before : after;
	const status = version === 'avant' ? 'en échec' : 'respecté';
	return `
		<article class="note" aria-labelledby="note-${number}">
			<h3 id="note-${number}" tabindex="-1">Note ${number} : ${escapeHtml(defect.title)}${version === 'apres' ? ' (corrigé)' : ''}</h3>
			<p>${escapeHtml(version === 'avant' ? defect.impact : defect.fix)}</p>
			${version === 'avant' && defect.disarmed ? '<p><strong>Désactivé sur cette page annotée</strong>, pour que les notes restent lisibles. Le défaut est actif sur la page « avant ».</p>' : ''}
			<p><strong>Test RGAA ${test.id}, ${status} :</strong> ${withCode(test.enonce)}</p>
			${code ? `<pre tabindex="0" role="region" aria-label="Code de la note ${number}"><code>${escapeHtml(code)}</code></pre>` : "<p>Pas de code à montrer : l'élément manque.</p>"}
			<p><a href="#repere-${number}">Revenir au repère ${number}</a></p>
		</article>`;
}

/** The demo page with a numbered marker at each defect, and the matching notes below it. */
export function annotate(source: string, page: DemoPage, version: Version, defects: ExplainedDefect[]): string {
	const notes = `
	<section id="notes" class="annotations" aria-labelledby="notes-titre" tabindex="-1">
		<h2 id="notes-titre">Annotations</h2>
${defects.map((defect, index) => note(defect, index + 1, version)).join('\n')}
	</section>
`;
	return fromRoot(insertMarkers(version === 'avant' ? disarm(source, defects) : source, defects, version), version)
		.replace(/<title>(.*?)<\/title>/, '<title>Annotations : $1</title>')
		.replace('<body>', () => `<body>${toolbar(page, version)}`)
		.replace('</body>', () => `${notes}</body>`);
}
