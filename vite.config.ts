import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, type UserConfig } from 'vite';

const tests = { include: ['src/**/*.test.ts'] };

// The cast: vitest 2 still types for Vite 5.
export default defineConfig({
	plugins: [sveltekit()],
	resolve: { dedupe: ['svelte'] },
	test: tests,
} as UserConfig & { test: typeof tests });
