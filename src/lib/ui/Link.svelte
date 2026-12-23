<!--
	A link in running text.

	The underline carries the link; the colour only supports it. A link told
	from its sentence by colour alone is criterion 3.1's most common failure
	on the web, and the one the product audits other sites for. The
	underline sits under the descenders and thickens on hover, so the hover
	is not a colour change either.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAnchorAttributes, 'children' | 'href'> {
		/** The destination. */
		href: string;
		/** Layout classes only: a margin. */
		class?: string;
		/** The text, which says the destination on its own. */
		children: Snippet;
	}
	let { href, class: klass = '', children, ...rest }: Props = $props();
</script>

<a {href} {...rest} class="rl-link {klass}">{@render children()}</a>

<style>
	.rl-link {
		font-weight: var(--rl-weight-bold);
		color: var(--rl-action);
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}

	/* Hover thickens the line: a change of shape, readable without colour. */
	.rl-link:hover {
		color: var(--rl-action-hover);
		text-decoration-thickness: 2px;
	}
</style>
