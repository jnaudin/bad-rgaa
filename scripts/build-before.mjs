#!/usr/bin/env node
// avant/ is generated: edit apres/ or defects.ts, never avant/.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DEFECTS } from '../src/lib/defects/defects.ts';
import { introduceDefects } from '../src/lib/defects/introduce-defects.ts';
import { FILES } from '../src/lib/defects/types.ts';

const STATIC = join(import.meta.dirname, '..', 'static');

for (const file of FILES) {
	const corrected = await readFile(join(STATIC, 'apres', file), 'utf8');
	await writeFile(join(STATIC, 'avant', file), introduceDefects(file, corrected, DEFECTS));
	console.log(`avant/${file}`);
}
