<!--
	A heading. The level is explicit and required: the outline of headings
	is criterion 9.1 of the RGAA, and choosing it "at the size that looks
	right" is exactly the fault the criterion sanctions. The size is a
	parameter separate from the level.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** The real level in the document, independent of the displayed size. */
		level: 1 | 2 | 3 | 4;
		/** `display` for the thesis of a page, otherwise a size of the scale; `base` for a fourth level inside a document. */
		size?: 'display' | '3xl' | '2xl' | 'xl' | 'lg' | 'base';
		/** The maximum line length in characters, so a long heading breaks where it reads. */
		measure?: number;
		/** An id, for a section that names itself by its heading through aria-labelledby. */
		id?: string;
		/** Layout classes only: margins. */
		class?: string;
		children: Snippet;
	}
	let { level, size = '2xl', measure, id, class: klass = '', children }: Props = $props();

	const style = $derived(measure ? `max-width: ${measure}ch` : undefined);
</script>

<svelte:element this={`h${level}`} {id} class="rl-heading rl-heading--{size} {klass}" {style}>
	{@render children()}
</svelte:element>

<style>
	/*
		The display typography, separated from the level: this is what lets the
		level come from the outline and the size from the place. Balanced
		wrapping, so a two-line heading does not leave one word alone.
	*/
	.rl-heading {
		margin: 0;
		font-family: var(--rl-font-sans);
		font-weight: var(--rl-display-weight);
		letter-spacing: var(--rl-display-tracking);
		line-height: var(--rl-display-leading);
		color: var(--rl-ink);
		text-wrap: balance;
	}

	.rl-heading--display {
		font-size: var(--rl-display);
	}

	.rl-heading--3xl {
		font-size: var(--rl-text-3xl);
	}

	.rl-heading--2xl {
		font-size: var(--rl-text-2xl);
	}

	.rl-heading--xl {
		font-size: var(--rl-text-xl);
	}

	.rl-heading--lg {
		font-size: var(--rl-text-lg);
	}

	/* The fourth level of a document: a criterion inside a theme inside a part. */
	.rl-heading--base {
		font-size: var(--rl-text-base);
	}
</style>
