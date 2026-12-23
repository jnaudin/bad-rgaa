/*
	The theme choice, the same way on every surface.

	Three states, not two: auto follows the system, light and dark are explicit
	and win over it. Auto is stored as the absence of a key and applied as the
	absence of `data-theme`, because that absence is what the token sheet reads
	as "follow the system", and the only way to let the media query take over
	again.

	Plain TypeScript with no Svelte, so the extension's vanilla code and a test
	can call it. The storage and the media query are parameters for the same
	reason.

	The extension panel used to keep its choice under another key, with light
	and dark only. The first read through here moves that value under the
	shared key and removes the old one, so an auditor's choice survives the
	change. The legacy list goes once a release has done the move.
*/

export type Theme = 'auto' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_KEY = 'rgaa-theme';
export const THEME_ATTRIBUTE = 'data-theme';
const LEGACY_KEYS = ['a11y-sidebar-theme'];

/** The order the panel's one-button toggle cycles through. */
export const THEME_CYCLE: readonly Theme[] = ['auto', 'light', 'dark'];

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function storageOrNull(storage?: StorageLike): StorageLike | null {
	if (storage) return storage;
	try {
		return typeof localStorage === 'undefined' ? null : localStorage;
	} catch {
		// A profile that blocks site data throws on the getter itself.
		return null;
	}
}

function isTheme(value: unknown): value is Theme {
	return value === 'auto' || value === 'light' || value === 'dark';
}

/**
	The stored choice; auto when nothing was chosen or storage refuses.

	Reading can throw (strict private browsing), and a surface without a theme
	is worse than a surface with the default one, so the failure is swallowed.
*/
export function readTheme(storage?: StorageLike): Theme {
	const store = storageOrNull(storage);
	if (!store) return 'auto';
	try {
		const stored = store.getItem(THEME_KEY);
		if (isTheme(stored)) return stored === 'auto' ? 'auto' : stored;
		for (const legacy of LEGACY_KEYS) {
			const old = store.getItem(legacy);
			if (old === 'light' || old === 'dark') {
				store.setItem(THEME_KEY, old);
				store.removeItem(legacy);
				return old;
			}
		}
	} catch {}
	return 'auto';
}

/** Remembers the choice; silent if storage refuses. Auto removes the key. */
export function storeTheme(theme: Theme, storage?: StorageLike): void {
	const store = storageOrNull(storage);
	if (!store) return;
	try {
		if (theme === 'auto') store.removeItem(THEME_KEY);
		else store.setItem(THEME_KEY, theme);
	} catch {}
}

/** Puts the choice on the root, where the token sheet reads it. Auto removes the attribute. */
export function applyTheme(theme: Theme, root: Element = document.documentElement): void {
	if (theme === 'auto') root.removeAttribute(THEME_ATTRIBUTE);
	else root.setAttribute(THEME_ATTRIBUTE, theme);
}

/**
	What auto amounts to right now: the system's preference, light when there
	is no way to ask (a test, a server). The callers that must know one set,
	such as the panel's toggle icon or the furniture it draws into a page,
	read this; everything painted by CSS never needs it.
*/
export function resolvedTheme(theme: Theme = readTheme(), matchMedia?: (query: string) => { matches: boolean }): ResolvedTheme {
	if (theme !== 'auto') return theme;
	const query = matchMedia ?? (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia.bind(window) : null);
	if (!query) return 'light';
	try {
		return query('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	} catch {
		return 'light';
	}
}

/** The choice after this one, for a single button that cycles. */
export function nextTheme(theme: Theme): Theme {
	const index = THEME_CYCLE.indexOf(theme);
	return THEME_CYCLE[(index + 1) % THEME_CYCLE.length] ?? 'auto';
}
