<!--
	The skip link: the first stop of the page, hidden until focused.

	Whoever tabs through a page pays the header and its menu before every
	piece of content; the skip link is the one link that lets them jump to
	the main landmark. Hidden off-screen rather than display: none, which
	would take it out of the tab order, which is precisely what it exists to
	repair.

	The target must be able to receive the focus: a main with tabindex="-1".
	The site's sheet on the subject measured what happens otherwise: the
	page scrolls, nothing takes the focus, and the next Tab starts from
	wherever the browser decided.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** The target: the id of the main landmark, with the hash. The element must carry tabindex="-1" to take the focus. */
		href?: string;
		/** The text; "Aller au contenu" when none. */
		children?: Snippet;
	}
	let { href = '#main', children }: Props = $props();
</script>

<a {href} class="rl-skip-link">{#if children}{@render children()}{:else}Aller au contenu{/if}</a>

<style>
	.rl-skip-link {
		position: absolute;
		top: -3rem;
		left: var(--rl-space-4);
		z-index: var(--rl-z-skip);
		padding: var(--rl-space-2) var(--rl-space-4);
		font-weight: var(--rl-weight-bold);
		color: var(--rl-on-fill);
		background: var(--rl-action);
		border-radius: var(--rl-radius);
		transition: top var(--rl-duration-base) var(--rl-ease);
	}

	.rl-skip-link:focus {
		top: var(--rl-space-4);
	}

	/* Off the paper: a printed page has no focus to move. */
	@media print {
		.rl-skip-link {
			display: none;
		}
	}
</style>
