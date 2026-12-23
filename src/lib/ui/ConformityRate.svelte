<!--
	The conformity rate, said one way.

	It is the product's central figure, and it showed five ways a few clicks
	apart: tinted with its symbol on the dashboard and the site page, through
	two copies of the same tinting function, bare on the audit page, on a
	third scale in the report, and without a symbol for the report's average.

	The audit page even carried a written justification: "the rate does not
	change colour with its value, a threshold said by tint alone does not
	read in greyscale". The reasoning is right, and it is exactly why the
	symbol exists: the three glyphs say the band without the colour. Once the
	symbol is there, the tint can confirm without ever carrying alone.

	The bands are 75 and 50. The
	referential offers no "warning" colour, so the middle band stays in the
	ink; it is neither a success nor a failure, and saying otherwise would
	lie.

	When the rate cannot be published, the official sentence shows, never an
	approximate figure: an unfinished audit has no rate.
-->
<script lang="ts">
	const symboleDuTaux = (rate: number) => (rate >= 75 ? '●' : rate >= 50 ? '◐' : '○');

	interface Props {
		/** The rate in percent, or `null` when the audit cannot publish one. */
		rate: number | null;
		/** What prevents publishing, word for word from the official grid. */
		unavailableReason?: string | null;
		/** What the figure qualifies, read after it: "de conformité". */
		suffix?: string;
		/** A site's average carries one decimal; a page's rate none. */
		decimals?: number;
	}

	let { rate, unavailableReason = null, suffix = '', decimals = 0 }: Props = $props();

	const band = $derived(rate === null ? 'none' : rate >= 75 ? 'high' : rate >= 50 ? 'middle' : 'low');
	/* French figures take a comma: "71,4 %", as the report and the declaration write it. */
	const figure = $derived(rate === null ? '' : rate.toFixed(decimals).replace('.', ','));
</script>

{#if rate === null}
	<span class="rl-conformity-rate rl-conformity-rate--unavailable">
		{unavailableReason ?? 'Taux indisponible.'}
	</span>
{:else}
	<span class="rl-conformity-rate rl-conformity-rate--{band}">
		<!-- The symbol says the band; the tint only confirms it (3.1). -->
		<span aria-hidden="true">{symboleDuTaux(rate)}</span>
		<b class="rl-conformity-rate__figure">{figure}&nbsp;%</b>{#if suffix}&nbsp;{suffix}{/if}
	</span>
{/if}

<style>
	.rl-conformity-rate--unavailable {
		color: var(--rl-ink-soft);
	}

	.rl-conformity-rate--high {
		color: var(--rl-c);
	}

	/* The middle band is neither a success nor a failure: the ink, no status colour. */
	.rl-conformity-rate--middle {
		color: var(--rl-ink);
	}

	.rl-conformity-rate--low {
		color: var(--rl-nc);
	}

	.rl-conformity-rate__figure {
		font-weight: var(--rl-weight-bold);
		font-variant-numeric: tabular-nums;
	}
</style>
