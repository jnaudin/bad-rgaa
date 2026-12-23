<!--
	A zone that scrolls, reachable at the keyboard.

	A table wider than its column scrolls sideways. It scrolls with the
	mouse, the wheel, a finger, and not with the keyboard, because a div in
	overflow: auto does not take the focus. The off-screen columns are then
	out of reach without a mouse.

	The defect was found once, on the report, five zones, and fixed there.
	It remained elsewhere: four zones on the site (the three coverage pages,
	the pricing grid) and two in the app (the dashboard and the site page,
	the first screens after login, and those whose tables overflow first).

	DataTable composes this component, but twelve tables of the product have
	cells too particular for it. The wrapper is therefore taken on its own.

	The accessible name is not decorative: without it one tabs into a region
	that does not say what it holds.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** What one enters. Becomes the region's accessible name, with "(zone défilante)" appended. */
		label?: string;
		/** The id of a heading already on the page, when the region is announced by it. One of `label` or `labelledBy` is required, or the stop is silent. */
		labelledBy?: string;
		/** Layout classes for the container: margins, gutters. */
		class?: string;
		/** A hairline frame. Off by default: the region is not a control. */
		framed?: boolean;
		children: Snippet;
	}

	let { label, labelledBy, class: klass = '', framed = false, children }: Props = $props();
</script>

<!--
	tabindex="0" puts the zone in the tab order, role="region" gives it a
	role that accepts an accessible name. The two go together: a tabindex
	without a name makes a silent stop.

	Svelte's warning, "a non-interactive element does not take a tabindex",
	is right in general and wrong here: a zone that scrolls must be walkable
	at the keyboard. It is silenced at this one place rather than in the
	nine templates that copied the pattern.
-->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	class="rl-scroll-region {framed ? 'rl-scroll-region--framed' : ''} {klass}"
	tabindex="0"
	role="region"
	aria-label={label ? `${label} (zone défilante)` : undefined}
	aria-labelledby={label ? undefined : labelledBy}
>
	{@render children()}
</div>

<style>
	.rl-scroll-region {
		overflow-x: auto;
	}

	/* Paper does not scroll: a region that clipped its overflow would cut the columns off the sheet. */
	@media print {
		.rl-scroll-region {
			overflow: visible;
		}
	}

	.rl-scroll-region--framed {
		border: var(--rl-border) solid var(--rl-line);
		border-radius: var(--rl-radius);
	}
</style>
