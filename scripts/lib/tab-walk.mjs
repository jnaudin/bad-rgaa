/*
	A page walked with the Tab key, stop by stop.

	The extension's keyboard audit and the design site's keyboard script
	pressed Tab the same way and read each stop the same way; this is the
	one walk. Each stop's name and role come from Chromium's accessibility
	tree (Accessibility.getPartialAXTree), not from our own computation: it
	is what a screen reader consumes, and measuring with one's own ruler
	proves nothing. What each script counts as a fault stays with it.

	The walk ends when the focus comes back to its first stop, when it leaves
	for the body, when it falls into a cycle the first stop is not part of,
	or after `max` stops. The last two are traps, and the caller is told
	which: `trapped` names the stop the cycle closed on, `exhausted` says the
	walk never came back. Chromium only: the tree is read over CDP.
*/

const MARKER = 'data-keyboard-stop';

/**
 * @typedef {object} Stop
 * @property {string} tag lowercase element name
 * @property {string} id
 * @property {string} className the first class, for a listing
 * @property {string} text the first forty characters of the text content
 * @property {number} key the element's position in the document, to tell two stops with the same text apart
 * @property {boolean} hasSize a box with a width and a height
 * @property {boolean} onScreen the box crosses the viewport vertically
 * @property {boolean} focusVisible an outline or a box shadow on the focused element
 * @property {boolean} escaped outside the `confine` selector, when one was given
 * @property {string} name the accessible name Chromium exposes
 * @property {string} role the role Chromium exposes
 */

/**
 * @param {import('playwright').Page} page
 * @param {{ max?: number, confine?: string | null }} [options] `confine`: a selector the focus must stay inside, a modal's
 * @returns {Promise<{ stops: Stop[], exhausted: boolean, trapped: Stop | null }>} `exhausted`: the walk hit `max`
 * without coming back. `trapped`: the last stop before the focus cycled back to somewhere other than its first stop.
 */
export async function tabWalk(page, { max = 150, confine = null } = {}) {
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Accessibility.enable');
	await cdp.send('DOM.enable');

	/** @type {Stop[]} */
	const stops = [];
	const seen = new Set();
	let exhausted = true;
	/** @type {Stop | null} */
	let trapped = null;
	let firstKey = null;
	await page.evaluate(() => document.body.focus());

	for (let i = 0; i < max; i++) {
		await page.keyboard.press('Tab');
		const raw = await page.evaluate(
			({ confine, marker }) => {
				const el = document.activeElement;
				if (!el || el === document.body) return null;
				// Inside a same-origin frame, the indicator is on the frame's own focused element, or on the frame.
				let focused = el;
				while (focused.contentDocument?.activeElement) focused = focused.contentDocument.activeElement;
				const showsFocus = (element) => {
					const style = element.ownerDocument.defaultView.getComputedStyle(element);
					return (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) || style.boxShadow !== 'none';
				};
				const rect = el.getBoundingClientRect();
				el.setAttribute(marker, '1');
				return {
					tag: el.tagName.toLowerCase(),
					id: el.id || '',
					className: String(el.className).split(' ')[0] || '',
					text: (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40),
					key: [...document.querySelectorAll('*')].indexOf(el),
					hasSize: rect.width > 0 && rect.height > 0,
					onScreen: rect.bottom > 0 && rect.top < window.innerHeight,
					focusVisible: showsFocus(focused) || showsFocus(el),
					escaped: confine ? !el.closest(confine) : false,
				};
			},
			{ confine, marker: MARKER }
		);
		if (!raw) {
			exhausted = false;
			break;
		}
		const previous = stops[stops.length - 1];
		if (['iframe', 'audio', 'video'].includes(raw.tag) && raw.key === previous?.key) {
			// Still inside the frame or the player: one stop. One that never lets go ends as `exhausted`.
			// Every focus in a frame must be visible; a player's buttons are out of reach, and the browser draws their ring.
			if (raw.tag === 'iframe') previous.focusVisible &&= raw.focusVisible;
			await page.evaluate((marker) => document.querySelector(`[${marker}]`)?.removeAttribute(marker), MARKER);
			continue;
		}
		if (seen.has(raw.key)) {
			/*
				Coming back to the FIRST stop is the walk closing its loop, and
				the only revisit that means nothing is wrong. Coming back to any
				other stop is a cycle the start is not part of: the focus is
				held between a few elements and everything after them is
				unreachable by Tab. Reading both as "came back to its start"
				ended the walk early and reported no fault, which is the one
				thing this walk exists to catch.
			*/
			await page.evaluate((marker) => document.querySelector(`[${marker}]`)?.removeAttribute(marker), MARKER);
			if (raw.key !== firstKey) trapped = stops[stops.length - 1] ?? null;
			exhausted = false;
			break;
		}
		seen.add(raw.key);
		if (firstKey === null) firstKey = raw.key;

		let name = '';
		let role = '';
		try {
			const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
			const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[${MARKER}]` });
			if (nodeId) {
				const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
				const node = nodes.find((n) => !n.ignored) ?? nodes[0];
				name = node?.name?.value ?? '';
				role = node?.role?.value ?? '';
			}
		} catch {
			// The tree is not available for this node; the name stays empty and the caller reports it.
		}
		await page.evaluate((marker) => document.querySelector(`[${marker}]`)?.removeAttribute(marker), MARKER);

		stops.push({ ...raw, name: name.replace(/\s+/g, ' ').trim().slice(0, 60), role });
	}

	await cdp.detach();
	return { stops, exhausted, trapped };
}
