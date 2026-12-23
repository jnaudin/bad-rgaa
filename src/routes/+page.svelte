<script lang="ts">
	import { Callout, CodeBlock, Heading, Link, Table } from '$lib/ui';

	let { data } = $props();

	const FLASHING_CODE = `@keyframes eclair {
	50% {
		background: #fff;
	}
}

.orage {
	animation: eclair 0.1s infinite;
}`;
</script>

<svelte:head>
	<title>Avant / Après RGAA : un site inaccessible et sa version corrigée</title>
	<meta
		name="description"
		content="Un site fictif en deux versions, l'une pleine de défauts d'accessibilité, l'autre corrigée, avec le test du RGAA 5 en échec pour chacun."
	/>
</svelte:head>

<Heading level={1} size="3xl">Un refuge pour dragons, avant et après le RGAA</Heading>

<div class="rl-prose intro">
	<p>
		Le Refuge des Vieilles Flammes place des dragons à la retraite. Son site existe en deux versions qui se ressemblent beaucoup à
		l'œil. La première contient {data.total} défauts d'accessibilité, la seconde les corrige. Ces défauts
		font échouer {data.failedCriteria} des {data.referential.criteria} critères du {data.referential.name}.
	</p>
	<p>Pour chaque défaut, le corrigé donne le test du {data.referential.name} en échec, ses conséquences pour les personnes et le code avant et après.</p>

	<h2>Comment s'en servir</h2>
	<ol>
		<li>Ouvrez une page « avant » et cherchez ses défauts, au clavier puis avec un lecteur d'écran.</li>
		<li>Ouvrez la même page annotée : un repère numéroté signale chaque défaut, une note l'explique.</li>
		<li>
			Lisez le rapport : les {data.referential.criteria} critères, page par page, puis la synthèse du site, avec son taux, son état de
			conformité et ses points bloquants selon la méthode du RGAA 5 (<a href="/rapports/avant">avant</a>, <a href="/rapports/apres">après</a>).
		</li>
		<li>Refaites le parcours sur la page « après ».</li>
	</ol>
</div>

<Callout>
	<p>
		<strong>Avant d'entrer :</strong> les pages « avant » sont volontairement difficiles, voire impossibles, à utiliser au clavier ou avec
		un lecteur d'écran. Pour en sortir, revenez en arrière avec le navigateur.
	</p>
	<ul>
		<li>Accueil : les braises et le carrousel ne s'arrêtent pas, et la touche D change de dragon.</li>
		<li>Livre d'or : le champ retient le clavier, la touche Tabulation n'en sort plus.</li>
		<li>Gérard en direct : la page se recharge toutes les 60 secondes.</li>
		<li>Le ciné du volcan : un son de onze secondes peut partir tout seul.</li>
		<li>La salle de jeux : la page tente d'ouvrir une autre fenêtre.</li>
	</ul>
	<p>Les quatre derniers défauts sont désactivés sur les pages annotées.</p>
</Callout>

<div class="pages">
	<Heading level={2} id="les-pages">Les pages</Heading>
	<Table caption="Les pages de la démonstration, avec leurs versions, leur corrigé et leurs rapports">
		<thead>
			<tr>
				<th scope="col">Page</th>
				<th scope="col">Défauts</th>
				<th scope="col">Avant</th>
				<th scope="col">Après</th>
				<th scope="col">Corrigé</th>
				<th scope="col">Rapports</th>
			</tr>
		</thead>
		<tbody>
			{#each data.pages as { slug, name, scope, file, count } (slug)}
				<tr>
					<th scope="row">{name}{scope ? `, ${scope}` : ''}</th>
					<td>{count}</td>
					{#each ['avant', 'apres'] as version (version)}
						<td>
							<ul class="versions">
								<li><Link href="/{version}/{file}" data-sveltekit-reload>Page</Link></li>
								<li><Link href="/annotations/{version}/{file}" data-sveltekit-reload>Annotée</Link></li>
							</ul>
						</td>
					{/each}
					<td><Link href="/corrige/{slug}">Corrigé</Link></td>
					<td>
						<ul class="versions">
							<li><Link href="/rapports/avant/{slug}">Avant</Link></li>
							<li><Link href="/rapports/apres/{slug}">Après</Link></li>
						</ul>
					</td>
				</tr>
			{/each}
		</tbody>
	</Table>
</div>

<div class="rl-prose">
	<h2>Les limites</h2>
	<ul>
		<li>Un critère en échec l'est par un exemple : la démonstration ne montre pas toutes les façons d'échouer.</li>
		<li>La version « après » est corrigée, elle n'est pas déclarée conforme : les verdicts de ses rapports viennent d'un agent IA et attendent la relecture d'un auditeur.</li>
	</ul>

	<h2>Le critère qu'on ne montre pas</h2>
	<p>
		Le critère 13.7 porte sur les flashs. À plus de trois par seconde, sur une zone assez grande, ils peuvent déclencher une crise
		d'épilepsie, parfois chez une personne qui ne se savait pas photosensible. Un avertissement ne suffit pas : aucune page de ce site
		n'en contient.
	</p>
	<p>Voici le genre de code qui le met en échec, ici dix flashs par seconde. Il est affiché, jamais exécuté.</p>
</div>

<CodeBlock label="Exemple de code en échec sur le critère 13.7, non exécuté">{FLASHING_CODE}</CodeBlock>

<div class="rl-prose">
	<p>La correction : supprimer l'effet, ou rester sous trois flashs par seconde.</p>

	<h2>Pour les outils</h2>
	<p>
		La liste des critères non conformes, page par page, existe en JSON : <a href="/corrige.json" data-sveltekit-reload>corrige.json</a>.
	</p>
</div>

<style>
	.versions {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.versions li + li {
		margin-top: var(--rl-space-2);
	}

	.pages {
		margin-block: var(--rl-space-8);
		scroll-margin-top: var(--rl-space-4);
	}

	.intro {
		margin-top: var(--rl-space-6);
	}
</style>
