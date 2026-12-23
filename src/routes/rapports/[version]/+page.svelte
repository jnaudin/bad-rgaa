<script lang="ts">
	import { Callout, ConformityRate, Heading, InlineMarkup, Link, Table } from '$lib/ui';

	let { data } = $props();

	const before = $derived(data.version === 'avant');
	const versionName = $derived(before ? 'avant correction' : 'après correction');
	const { siteRate, averageRate, counts, statusLabel, blocking, failedCriteria, pages } = $derived(data.site);
</script>

<svelte:head>
	<title>Synthèse du site, {versionName} - Avant / Après RGAA</title>
	<meta name="description" content="Le taux de conformité, l'état de conformité et les points bloquants du refuge, {versionName}, selon la méthode du {data.referential.name}." />
</svelte:head>

<Heading level={1} size="3xl">Synthèse du site, {versionName}</Heading>

<ul>
	<li><Link href="/rapports/{before ? 'apres' : 'avant'}">Voir la synthèse {before ? 'après' : 'avant'} correction</Link></li>
	<li><Link href="/">Revenir à la présentation</Link></li>
</ul>

<Callout>
	<p>
		<strong>Ce rapport n'est pas un audit.</strong> Les verdicts ont été posés par un agent IA et attendent la relecture d'un auditeur. Le
		référentiel est le {data.referential.name}, révision {data.referential.commit} : ses critères peuvent encore changer.
	</p>
</Callout>

<section>
	<Heading level={2}>Résultat</Heading>
	<p>
		Sur les {pages.length} pages, {counts.C} critères sont conformes, {counts.NC} non conformes et {counts.NA} non applicables, sur
		{data.referential.criteria}. Un critère non conforme sur une seule page l'est pour tout le site.
	</p>
	<p>
		Taux de conformité du site : <ConformityRate rate={siteRate.rate} unavailableReason={siteRate.unavailableReason} />. Moyenne des taux des
		pages : <ConformityRate rate={averageRate.rate} unavailableReason={averageRate.unavailableReason} decimals={1} />.
	</p>
	<p>
		État de conformité : <strong>{statusLabel}</strong>.
		Selon la méthode du RGAA 5, le site est partiellement conforme à partir de 50 %, mais seulement s'il n'a aucun point bloquant.
	</p>
</section>

<section>
	<Heading level={2}>Points bloquants ({blocking.length})</Heading>
	{#if blocking.length === 0}
		<p>Aucun point bloquant : aucun défaut n'empêche d'atteindre un contenu ou de finir une tâche.</p>
	{:else}
		<p>Chacun empêche d'atteindre un contenu ou de finir une tâche, quel que soit le taux.</p>
		<ul class="blocking">
			{#each blocking as { id, page, title, criterion, reason } (id)}
				<li>
					<Link href="/corrige/{page}#{id}">{title}</Link> (critère {criterion}) : {reason}
				</li>
			{/each}
		</ul>
	{/if}
</section>

{#if failedCriteria.length > 0}
	<section>
		<Heading level={2}>Critères non conformes ({failedCriteria.length})</Heading>
		<Table caption="Critères non conformes, avec les pages où ils échouent" captionHidden variant="report" fixed>
			<colgroup>
				<col class="criterion" />
				<col />
			</colgroup>
			<thead>
				<tr>
					<th scope="col">Critère</th>
					<th scope="col">Pages en échec</th>
				</tr>
			</thead>
			<tbody>
				{#each failedCriteria as { code, title, failingPages } (code)}
					<tr>
						<th scope="row"><Link href="https://rgaa.dev/criteres/{code}">{code}</Link> <InlineMarkup text={title} /></th>
						<td>{failingPages}</td>
					</tr>
				{/each}
			</tbody>
		</Table>
	</section>
{/if}

<section>
	<Heading level={2}>Pages</Heading>
	<Table caption="Taux de conformité et points bloquants, page par page" captionHidden variant="report">
		<thead>
			<tr>
				<th scope="col">Page</th>
				<th scope="col">Taux de conformité</th>
				<th scope="col">Points bloquants</th>
			</tr>
		</thead>
		<tbody>
			{#each pages as { slug, name, conformity, blocking: pageBlocking } (slug)}
				<tr>
					<th scope="row"><Link href="/rapports/{data.version}/{slug}">{name}</Link></th>
					<td><ConformityRate rate={conformity.rate} unavailableReason={conformity.unavailableReason} /></td>
					<td>{pageBlocking}</td>
				</tr>
			{/each}
		</tbody>
	</Table>
</section>

<style>
	section {
		margin-top: var(--rl-space-8);
	}

	section th[scope='row'] {
		font-weight: normal;
	}

	.criterion {
		width: 60%;
	}

	.blocking li + li {
		margin-top: var(--rl-space-2);
	}
</style>
