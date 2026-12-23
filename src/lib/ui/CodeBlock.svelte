<!--
	Code, a selector, a secret, a token: text the reader copies rather than
	reads, in the mono face.

	Inline it is a `code` in the running text, as a criterion's selector
	under its comment. As a block it is a `pre` holding a `code`, named
	when the page says what it holds, so a screen reader announces "code,
	clé de secours" rather than reading a string of letters cold. A long
	value wraps anywhere rather than pushing the page sideways: a token
	of forty characters at 320 pixels is the one thing that made the lab
	scroll horizontally (criterion 10.11).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** In the running text, as a `code` element; otherwise a block. */
		inline?: boolean;
		/** What the block holds, as its accessible name: "Clé de secours". Block only. */
		label?: string;
		/** The text. */
		children: Snippet;
	}
	let { inline = false, label, children }: Props = $props();
</script>

{#if inline}
	<code class="rl-code">{@render children()}</code>
{:else}
	<!-- A name needs a role that takes one: a bare pre is generic, and ARIA forbids aria-label there (criterion 7.1). -->
	<pre class="rl-code-block" role={label ? 'group' : undefined} aria-label={label}><code>{@render children()}</code></pre>
{/if}

<style>
	.rl-code,
	.rl-code-block {
		font-family: var(--rl-font-mono);
		font-size: var(--rl-text-sm);
		color: var(--rl-ink);
		background: var(--rl-sunken);
		border-radius: var(--rl-radius);
		/* A value breaks anywhere rather than the page scrolling sideways. */
		overflow-wrap: anywhere;
	}

	.rl-code {
		padding: 0 var(--rl-space-1-5);
	}

	.rl-code-block {
		margin: 0;
		padding: var(--rl-space-3) var(--rl-space-4);
		white-space: pre-wrap;
		border: var(--rl-border) solid var(--rl-line);
	}
</style>
