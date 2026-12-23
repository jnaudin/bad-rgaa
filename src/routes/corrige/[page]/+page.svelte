<script lang="ts">
	import { CodeBlock, Heading, InlineMarkup, Link } from '$lib/ui';
	import { VERSIONS } from '$lib/defects/types';

	let { data } = $props();
</script>

<svelte:head>
	<title>Corrigé : {data.page.name} - Avant / Après RGAA</title>
	<meta name="description" content="Les défauts d'accessibilité de la page « {data.page.name} », avec les tests RGAA en échec." />
</svelte:head>

<Heading level={1} size="3xl">Corrigé : {data.page.name}</Heading>

<p>{data.defects.length} défauts.</p>

<ul>
	{#each VERSIONS as version (version)}
		<li>
			{version === 'avant' ? 'Avant' : 'Après'} correction :
			<Link href="/{version}/{data.page.file}" data-sveltekit-reload>page {version === 'avant' ? 'avant' : 'après'}</Link>,
			<Link href="/annotations/{version}/{data.page.file}" data-sveltekit-reload>page {version === 'avant' ? 'avant' : 'après'}, annotée</Link>,
			<Link href="/rapports/{version}/{data.page.slug}">rapport {version === 'avant' ? 'avant' : 'après'}</Link>
		</li>
	{/each}
</ul>

{#each data.defects as { defect, test, criterion, before, after }, index (defect.id)}
	<section aria-labelledby={defect.id}>
		<Heading level={2} id={defect.id}>{index + 1}. {defect.title}</Heading>
		<p><strong>Conséquence :</strong> {defect.impact}</p>
		<p><strong>Test RGAA {test.id} :</strong> <InlineMarkup text={test.enonce} /></p>
		{#if test.conditions}
			<ul>
				{#each test.conditions as condition (condition)}
					<li><InlineMarkup text={condition} /></li>
				{/each}
			</ul>
		{/if}
		{#if defect.alsoFails}
			<p><strong>Aussi en échec :</strong> {defect.alsoFails.map((id) => `test ${id}`).join(', ')}.</p>
		{/if}
		<p><Link href="https://rgaa.dev/criteres/{criterion.code}">Fiche du critère {criterion.code}</Link></p>

		<Heading level={3} size="lg" class="label">Avant</Heading>
		{#if before}
			<CodeBlock label="Code avant, {defect.title}">{before}</CodeBlock>
		{:else}
			<p>Rien : l'élément manque.</p>
		{/if}

		<Heading level={3} size="lg" class="label">Après</Heading>
		<CodeBlock label="Code après, {defect.title}">{after}</CodeBlock>
		<p><strong>Correction :</strong> {defect.fix}</p>
	</section>
{/each}

<nav aria-label="Autres corrigés" class="suite">
	<ul>
		{#if data.previous}
			<li><Link href="/corrige/{data.previous.slug}">Corrigé précédent : {data.previous.name}</Link></li>
		{/if}
		<li><Link href="/#les-pages">Toutes les pages</Link></li>
		{#if data.next}
			<li><Link href="/corrige/{data.next.slug}">Corrigé suivant : {data.next.name}</Link></li>
		{/if}
	</ul>
</nav>

<style>
	.suite {
		margin-top: var(--rl-space-10);
		padding-top: var(--rl-space-6);
		border-top: var(--rl-border) solid var(--rl-line);
	}

	.suite ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rl-space-2) var(--rl-space-6);
		padding: 0;
		list-style: none;
	}

	section p,
	section ul {
		max-width: var(--rl-measure-prose);
	}

	section :global(.label) {
		margin-block: var(--rl-space-6) var(--rl-space-2);
	}

	section {
		margin-top: var(--rl-space-10);
		padding-top: var(--rl-space-6);
		border-top: var(--rl-border) solid var(--rl-line);
	}
</style>
