<!--
	Text with two enrichments, and two only.

	The criteria sheets are typed data, not Markdown: the extension panel must
	render them offline without embedding a parser. But accessibility
	documentation without code fragments is unreadable; `alt=""` and no `alt`
	do not mean the same thing, and prose does not show it.

	Hence this minimal rendering: backticks give code, double asterisks give
	strong, single ones give em. Nothing else. No links, no headings, no
	lists; a text that needs them should be split into fields in the sheet
	rather than enriched here.

	Italic was omitted at first, and eight passages showed their bare
	asterisks on the public pages. Four different authors had written it
	without agreeing: a format four people get wrong is not an authors'
	problem. So it is accepted, and a test flags any marker left unrendered.

	No HTML string is built: the text is split into segments and rendered by
	real elements. A sheet cannot inject markup, even by accident.
-->
<script lang="ts">
	interface Props {
		/** The sentence, with backticks for code, double asterisks for strong, single ones for emphasis. */
		text: string;
	}
	let { text }: Props = $props();

	type Segment = { type: 'text' | 'code' | 'strong' | 'em'; value: string };

	/*
		One pass. The markers do not nest: inside a code span a double asterisk
		stays literal, which is what a code fragment needs, rendered as written.
	*/
	function split(source: string): Segment[] {
		const segments: Segment[] = [];
		/* Order matters: the double asterisk is tried before the single one,
		   or **strong** reads as an empty emphasis followed by a word. */
		const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\n]+)\*/g;
		let cursor = 0;
		let m: RegExpExecArray | null;

		while ((m = pattern.exec(source)) !== null) {
			if (m.index > cursor) segments.push({ type: 'text', value: source.slice(cursor, m.index) });
			if (m[1] !== undefined) segments.push({ type: 'code', value: m[1] });
			else if (m[2] !== undefined) segments.push({ type: 'strong', value: m[2] });
			else segments.push({ type: 'em', value: m[3]! });
			cursor = m.index + m[0].length;
		}
		if (cursor < source.length) segments.push({ type: 'text', value: source.slice(cursor) });
		return segments;
	}

	const segments = $derived(split(text));
</script>

{#each segments as segment}
	{#if segment.type === 'code'}
		<code class="rl-inline-markup__code">{segment.value}</code>
	{:else if segment.type === 'strong'}
		<strong class="rl-inline-markup__strong">{segment.value}</strong>
	{:else if segment.type === 'em'}
		<em>{segment.value}</em>
	{:else}
		{segment.value}
	{/if}
{/each}

<style>
	/* A code fragment sits on the hollow, a shade under the text, never on a colour. */
	.rl-inline-markup__code {
		font-family: var(--rl-font-mono);
		font-size: 0.92em;
		padding: 0.1em 0.35em;
		background: var(--rl-sunken);
		border-radius: var(--rl-radius);
	}

	.rl-inline-markup__strong {
		font-weight: var(--rl-weight-bold);
		color: var(--rl-ink);
	}
</style>
