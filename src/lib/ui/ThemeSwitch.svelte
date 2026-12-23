<!--
	The theme switch: auto, light, dark.

	Why an explicit choice

	The surfaces used to follow prefers-color-scheme and nothing else. A good
	default, not a sufficient answer: a report is sometimes read in full sun on
	a machine set to dark, or the reverse. And for whoever lives with
	photophobia or visual fatigue this is a reading condition, not a nicety;
	the system setting does not always follow.

	Why three states and not two

	A two-position toggle forces giving up the system's switch: once the
	choice is frozen, the screen no longer changes at sunset. "Auto" stays an
	answer, and it is the default.

	Why radio buttons

	The three states are visible at once, the arrow keys walk them, and a
	screen reader announces which one is active, all without a line of
	script. A home-made toggle cycling three values would need aria-pressed, a
	changing label, and would leave the user guessing what comes next.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { readTheme, storeTheme, applyTheme, type Theme } from './theme';

	interface Props {
		/** The radio group's name. Two switches on one page each need their own, or the browser merges them into one group. */
		name?: string;
		/** Called with the choice once it is stored and applied: a surface that repaints something else with the theme (the extension's page furniture) hears it here. */
		onchange?: ((theme: Theme) => void) | undefined;
	}
	let { name = 'theme', onchange }: Props = $props();

	const OPTIONS: Array<{ value: Theme; label: string }> = [
		{ value: 'auto', label: 'Auto' },
		{ value: 'light', label: 'Clair' },
		{ value: 'dark', label: 'Sombre' },
	];

	/*
		Read at initialisation, not only in onMount: on the server there is no
		storage and the answer is auto, but at hydration the storage is there,
		and reading it late left the group showing "Auto" on a page already in
		light or dark. The onMount read is the net for the prerendered case.
		Reading, storing and applying belong to the shared module: the app, the
		site and the extension panel do exactly the same thing.
	*/
	let choice = $state<Theme>(readTheme());
	const currentLabel = $derived(OPTIONS.find((o) => o.value === choice)?.label ?? 'Auto');

	onMount(() => {
		choice = readTheme();
	});

	function apply(value: Theme): void {
		choice = value;
		storeTheme(value);
		applyTheme(value);
		onchange?.(value);
	}
</script>

<fieldset class="rl-theme-switch">
	<!--
		The legend carries the group's accessible name: without it one would hear
		"group" without knowing of what, and Auto / Clair / Sombre would float
		with no object. Hidden from the eye because the header already gives the
		context.

		The "currently X" suffix is an assumed redundancy, not a necessity: Tab
		enters the group on the checked option, announced with its state and
		position. It serves whoever explores the bar with the virtual cursor,
		where the legend is heard before the boxes.
	-->
	<legend class="rl-sr-only">Thème d’affichage, actuellement {currentLabel}</legend>
	{#each OPTIONS as option (option.value)}
		<label class="rl-theme-switch__option">
			<!--
				bind:group rather than a computed checked: the attribute set at
				render was never updated afterwards, and the group showed "Auto" on
				a page already switched to light. The binding holds both ways.
			-->
			<input type="radio" {name} value={option.value} bind:group={choice} onchange={() => apply(option.value)} />
			<span class="rl-theme-switch__label">{option.label}</span>
		</label>
	{/each}
</fieldset>

<style>
	.rl-theme-switch {
		display: inline-flex;
		gap: 0;
		margin: 0;
		padding: 2px;
		border: var(--rl-border) solid var(--rl-line-control);
		border-radius: var(--rl-radius);
	}

	.rl-theme-switch__option {
		display: inline-flex;
	}

	/*
		The radio stays in the document, out of the visual field: hiding it with
		display: none would remove it from the tab order and the group would no
		longer be walkable at the keyboard, the most common fault of segmented
		controls.
	*/
	.rl-theme-switch__option input {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.rl-theme-switch__label {
		padding: 3px 9px;
		font-size: var(--rl-text-xs);
		font-weight: var(--rl-weight-bold);
		color: var(--rl-ink-soft);
		border-radius: calc(var(--rl-radius) - 1px);
		cursor: pointer;
	}

	.rl-theme-switch__option input:checked + .rl-theme-switch__label {
		color: var(--rl-on-fill);
		background: var(--rl-action);
	}

	/* The focus shows on the label, since the radio is out of the field. */
	.rl-theme-switch__option input:focus-visible + .rl-theme-switch__label {
		outline: var(--rl-focus-width) solid var(--rl-focus);
		outline-offset: var(--rl-focus-offset);
	}

	.rl-theme-switch__option input:not(:checked) + .rl-theme-switch__label:hover {
		color: var(--rl-ink);
		background: var(--rl-sunken);
	}

	/* Under forced colours a background fill is dropped; the checked option says so with a border instead. */
	@media (forced-colors: active) {
		.rl-theme-switch__option input:checked + .rl-theme-switch__label {
			border: var(--rl-border-strong) solid CanvasText;
			forced-color-adjust: none;
			color: CanvasText;
			background: Canvas;
		}
	}
</style>
