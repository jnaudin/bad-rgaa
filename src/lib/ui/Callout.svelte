<!--
	A block framed by a structural line.

	It was rewritten by hand some fifteen times during the redesign, each
	page copying the same border style. A copied shape ends up diverging:
	that is how a strong line combined with a top-only border started
	framing a section instead of underlining it.

	status changes only the colour of the line, never a fill: the direction
	refuses colour slabs, and a tinted line is enough to place a block
	without creating a zone whose contrast would have to be checked apart.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** `strong` for a block that carries an argument, `subtle` for an aside. */
		rule?: 'strong' | 'subtle';
		/** Borrows the colour of an audit status. Always with the word inside the block. */
		status?: 'NC' | 'C';
		/** Renders an `aside`: for content truly beside the point. */
		aside?: boolean;
		/** Layout classes only, margins and the like. */
		class?: string;
		children: Snippet;
	}
	let { rule = 'strong', status, aside = false, class: klass = '', children }: Props = $props();

	const classes = $derived(
		['rl-callout', `rl-callout--${rule}`, status ? `rl-callout--${status.toLowerCase()}` : '', klass].filter(Boolean).join(' ')
	);
</script>

{#if aside}
	<aside class={classes}>{@render children()}</aside>
{:else}
	<div class={classes}>{@render children()}</div>
{/if}

<style>
	.rl-callout {
		padding: var(--rl-space-6);
		border: var(--rl-border-strong) solid var(--rl-line-strong);
		border-radius: var(--rl-radius);
	}

	@media (min-width: 640px) {
		.rl-callout {
			padding: var(--rl-space-8);
		}
	}

	.rl-callout--subtle {
		border-width: var(--rl-border);
		border-color: var(--rl-line);
	}

	/* A status colour on the line only; the words inside say the status. */
	.rl-callout--nc {
		border-color: var(--rl-nc);
	}

	.rl-callout--c {
		border-color: var(--rl-c);
	}
</style>
