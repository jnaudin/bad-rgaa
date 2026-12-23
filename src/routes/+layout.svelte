<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import { Link, SkipLink, ThemeSwitch } from '$lib/ui';

	let { children } = $props();

	const links = [
		{ href: '/', label: 'Présentation' },
		{ href: '/#les-pages', label: 'Les pages' },
	];
</script>

<SkipLink />

<header class="rl-container rl-container--wide header">
	<p class="brand">Avant / Après RGAA</p>
	<ThemeSwitch />
	<nav aria-label="Menu principal">
		<ul>
			{#each links as { href, label } (href)}
				<li><a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{label}</a></li>
			{/each}
		</ul>
	</nav>
</header>

<main id="main" class="rl-container rl-container--wide" tabindex="-1">
	{@render children()}
</main>

<footer class="rl-container rl-container--wide footer">
	<p>
		Une démonstration de <Link href="https://rgaa.dev">RGAA Lab</Link>. Le refuge, ses dragons et leurs états d'âme sont fictifs. Le
		principe s'inspire de la <Link href="https://www.w3.org/WAI/demos/bad/" hreflang="en"><span lang="en">Before and After Demonstration</span> du W3C</Link>.
	</p>
</footer>

<style>
	.header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rl-space-4);
		padding-block: var(--rl-space-4);
		border-bottom: var(--rl-border) solid var(--rl-line);
	}

	.brand {
		margin: 0;
		font-size: var(--rl-text-lg);
		font-weight: var(--rl-weight-bold);
	}

	nav ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rl-space-2) var(--rl-space-6);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	nav a {
		display: inline-block;
		padding-block: var(--rl-space-1);
		color: var(--rl-action);
	}

	nav a[aria-current] {
		color: var(--rl-ink);
		font-weight: var(--rl-weight-bold);
		text-decoration-thickness: var(--rl-border-strong);
	}

	main {
		padding-block: var(--rl-space-8);
	}

	.footer {
		padding-block: var(--rl-space-6);
		border-top: var(--rl-border) solid var(--rl-line);
	}
</style>
