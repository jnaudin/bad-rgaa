<script lang="ts">
	import { Callout, ConformityRate, Heading, InlineMarkup, Link, Table } from '$lib/ui';

	let { data } = $props();

	const VERDICTS = { C: 'Conforme', NC: 'Non conforme', NA: 'Non applicable' };

	const before = $derived(data.version === 'avant');
	const versionName = $derived(before ? 'avant correction' : 'après correction');
	const { totals, conformity } = $derived(data.report);
</script>

<svelte:head>
	<title>Rapport : {data.page.name}, {versionName} - Avant / Après RGAA</title>
	<meta name="description" content="Les {data.referential.criteria} critères du {data.referential.name} pour la page « {data.page.name} », {versionName}." />
</svelte:head>

<Heading level={1} size="3xl">Rapport : {data.page.name}, {versionName}</Heading>

<ul>
	<li><Link href="/{data.version}/{data.page.file}" data-sveltekit-reload>Voir la page</Link></li>
	<li><Link href="/annotations/{data.version}/{data.page.file}" data-sveltekit-reload>Voir la page avec ses annotations</Link></li>
	<li>
		<Link href="/rapports/{before ? 'apres' : 'avant'}/{data.page.slug}">Voir le rapport {before ? 'après' : 'avant'} correction</Link>
	</li>
	<li><Link href="/rapports/{data.version}">Voir la synthèse du site, {versionName}</Link></li>
</ul>

<Callout>
	<p>
		<strong>Ce rapport n'est pas un audit.</strong> Les verdicts ont été posés par un agent IA, à partir du code, d'un moteur de règles et
		d'un parcours au clavier. Aucun auditeur ne les a encore validés, et aucun lecteur d'écran n'a été utilisé.
	</p>
</Callout>

<div class="result">
	<Heading level={2}>Résultat</Heading>
	<p>
	{totals.C} critères conformes, {totals.NC} non conformes et {totals.NA} non applicables, sur {data.referential.criteria}. Taux de conformité :
		<ConformityRate rate={conformity.rate} unavailableReason={conformity.unavailableReason} />. Méthode et critères : {data.referential.name}.
	</p>
	{#if data.blocking.length > 0}
		<Heading level={3}>Points bloquants ({data.blocking.length})</Heading>
		<p>Un seul suffit à rendre le site non conforme, quel que soit son taux.</p>
		<ul class="defects">
			{#each data.blocking as { id, page, title, criterion, reason } (id)}
				<li>Critère {criterion} : <Link href="/corrige/{page}#{id}">{title}</Link>. {reason}</li>
			{/each}
		</ul>
	{:else}
		<p>Aucun point bloquant sur cette page.</p>
	{/if}
</div>

{#each data.report.themes as { id, name, lines } (id)}
	<section>
		<Heading level={2}>{id}. {name}</Heading>
		<Table caption="Thématique {id}, {name}" captionHidden variant="report" fixed>
			<colgroup>
				<col class="criterion" />
				<col class="verdict" />
				<col />
			</colgroup>
			<thead>
				<tr>
					<th scope="col">Critère</th>
					<th scope="col">Verdict</th>
					<th scope="col">Constat</th>
				</tr>
			</thead>
			<tbody>
				{#each lines as { criterion, verdict, reason, defects } (criterion.code)}
					<tr>
						<th scope="row"><Link href="https://rgaa.dev/criteres/{criterion.code}">{criterion.code}</Link> <InlineMarkup text={criterion.title} /></th>
						<td class={{ failed: verdict === 'NC' }}>{VERDICTS[verdict]}</td>
						<td>
							{#if defects.length > 0}
								<ul class="defects">
									{#each defects as { id: defectId, page, title, test } (`${defectId}-${test}`)}
										<li>Test {test} : <Link href="/corrige/{page}#{defectId}">{title}</Link></li>
									{/each}
								</ul>
							{:else}
								{reason}
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</Table>
	</section>
{/each}

<style>
	section {
		margin-top: var(--rl-space-8);
	}

	section th[scope='row'] {
		font-weight: normal;
	}

	.result {
		margin-top: var(--rl-space-8);
	}

	.criterion {
		width: 48%;
	}

	.verdict {
		width: 16%;
	}

	.failed {
		font-weight: var(--rl-weight-bold);
	}

	.defects {
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
