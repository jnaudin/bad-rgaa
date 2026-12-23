import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.webp': 'image/webp',
	'.webm': 'video/webm',
	'.vtt': 'text/vtt',
	'.mp3': 'audio/mpeg',
	'.pdf': 'application/pdf',
	'.woff2': 'font/woff2',
};

/** Serves a built folder on a free local port, answering /x with x.html then x/index.html, as the host does. */
export function serve(root) {
	const server = createServer(async (req, res) => {
		const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
		for (const candidate of [join(root, path), join(root, `${path}.html`), join(root, path, 'index.html')]) {
			try {
				if (!(await stat(candidate)).isFile()) continue;
				res.writeHead(200, { 'content-type': TYPES[extname(candidate)] ?? 'application/octet-stream' });
				res.end(await readFile(candidate));
				return;
			} catch {
				// Next candidate.
			}
		}
		res.writeHead(404).end('not found');
	});
	return new Promise((resolve) => {
		server.listen(0, '127.0.0.1', () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` }));
	});
}
