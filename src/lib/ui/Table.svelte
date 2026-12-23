<!--
	A table written by hand, held to the same four things as DataTable.

	Twelve tables of the product have cells too particular for DataTable's
	columns and rows: the report's matrix, the comparison, the admin lists
	with their row menus. They write their own thead and tbody, and this
	component gives them what a hand-written table almost always misses: a
	caption (criterion 5.4), the scroll region reachable at the keyboard,
	named by that caption, and the cell rules of the base layer's tableau
	classes, which leave the base layer with their last raw use.

	The scope on each th stays the caller's: the component cannot write it
	for cells it does not render, and the doc says so.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import ScrollRegion from './ScrollRegion.svelte';

	interface Props {
		/** The table's title. Required: that is criterion 5.4, and it names the scroll region. */
		caption: string;
		/** Hides the caption on screen without removing it from the accessible name. */
		captionHidden?: boolean;
		/** `report` for the exported documents: spaced small capitals in the header, cells aligned at the top. */
		variant?: 'default' | 'report';
		/** A fixed layout, with a colgroup that declares the widths; without one the columns split evenly. */
		fixed?: boolean;
		/** Layout classes only. */
		class?: string;
		/** The thead and tbody, with scope on every th. */
		children: Snippet;
	}
	let { caption, captionHidden = false, variant = 'default', fixed = false, class: klass = '', children }: Props = $props();

	const uid = $props.id();
	const captionId = `${uid}-caption`;
</script>

<ScrollRegion labelledBy={captionId} class={klass}>
	<table class="rl-table rl-table--{variant} {fixed ? 'rl-table--fixed' : ''}">
		<caption id={captionId} class="rl-table__caption {captionHidden ? 'rl-sr-only' : ''}">{caption}</caption>
		{@render children()}
	</table>
</ScrollRegion>

<style>
	/*
		No zebra: a second background is a second contrast to check, for a
		gain the line already gives. The cells are the caller's, so the rules
		reach them through :global; the classes below are what a cell may
		write.
	*/
	.rl-table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--rl-text-sm);
	}

	.rl-table--fixed {
		table-layout: fixed;
	}

	.rl-table__caption {
		padding: 0 0 var(--rl-space-3);
		font-weight: var(--rl-weight-bold);
		text-align: left;
		color: var(--rl-ink);
	}

	.rl-table :global(th),
	.rl-table :global(td) {
		padding: var(--rl-space-2) var(--rl-space-3);
		text-align: left;
		vertical-align: middle;
		border-bottom: var(--rl-border) solid var(--rl-line);
	}

	.rl-table :global(thead th) {
		font-weight: var(--rl-weight-bold);
		border-bottom: var(--rl-border-strong) solid var(--rl-line-strong);
	}

	.rl-table--report :global(th),
	.rl-table--report :global(td) {
		vertical-align: top;
	}

	.rl-table--report :global(thead th) {
		font-size: var(--rl-text-xs);
		text-transform: uppercase;
		letter-spacing: var(--rl-tracking-label);
	}

	/* Figures align, and a number never breaks over two lines. */
	.rl-table :global(.rl-table__num) {
		text-align: right;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.rl-table :global(.rl-table__center) {
		text-align: center;
	}

	/*
		A cut value: block because text-overflow is ignored on a cell, so the
		cut goes on an inner span. Double with a title when the cut matters.
	*/
	.rl-table :global(.rl-table__clip) {
		display: block;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		line-height: var(--rl-leading-row);
	}

	/* A line whose height is reserved, text or not, so two rows align to the half pixel. */
	.rl-table :global(.rl-table__line) {
		display: block;
		line-height: var(--rl-leading-row);
		min-height: var(--rl-leading-row);
	}

	/* Firefox splits a table across sheets badly while its caption clips its overflow: a blank sheet after each piece. */
	@media print {
		.rl-table__caption.rl-sr-only {
			overflow: visible;
		}
	}
</style>
