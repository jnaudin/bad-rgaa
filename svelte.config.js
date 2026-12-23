import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
export default {
	// Under vitest 2, Vite 6's style preprocessing throws: scripts only.
	preprocess: vitePreprocess({ style: false }),
	kit: { adapter: adapter() },
};
