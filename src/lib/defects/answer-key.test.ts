import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildReference, explain } from './answer-key';
import { DEFECTS } from './defects';
import { introduceDefects } from './introduce-defects';
import { FILES } from './types';
import { officialTest } from '../referential/referential';

const STATIC = resolve(import.meta.dirname, '../../../static');
const read = (folder: string, file: string) => readFileSync(resolve(STATIC, folder, file), 'utf8');

describe('introduceDefects', () => {
	describe('when the defects are applied to the corrected pages', () => {
		// After a change in apres/ or in the defects, `pnpm build:before` rewrites avant/.
		it.each(FILES)('gives avant/%s exactly', (file) => {
			expect(introduceDefects(file, read('apres', file), DEFECTS)).toBe(read('avant', file));
		});
	});

	describe('when a corrected extract is no longer in the file', () => {
		it('names the defect and the file', () => {
			expect(() => introduceDefects('index.html', '', DEFECTS.slice(0, 1))).toThrow(/lien-evitement.*index\.html/s);
		});
	});
});

describe('explain', () => {
	describe('when the defect is in the answer key', () => {
		it.each(DEFECTS)('$id names official tests and shows two different extracts', (defect) => {
			const { before, after } = explain(defect);
			expect(before).not.toBe(after);
			for (const id of defect.alsoFails ?? []) expect(() => officialTest(id)).not.toThrow();
		});
	});
});

describe('buildReference', () => {
	describe('when a page has its own defects and those of the template', () => {
		it('lists the criteria of both', () => {
			const home = buildReference('https://example.test').pages.find(({ url }) => url === 'https://example.test/avant/index.html');
			expect(home?.blockingPoints).toEqual([]);
			expect(home?.nonConformities).toEqual(['1.1', '1.2', '2.1', '3.2', '5.7', '5.8', '6.1', '6.2', '7.1', '7.3', '9.1', '9.2', '10.1', '10.3', '10.5', '10.6', '10.8', '10.13', '11.8', '12.5', '12.7', '12.9', '13.6', '13.9', '13.12', '13.18', '14.1', '14.2'].map((code) => `rgaa-5-web:${code}`));
		});
	});

	describe('when a page has a blocking defect', () => {
		it('lists its criterion as a blocking point', () => {
			const form = buildReference('').pages.find(({ url }) => url === '/avant/adopter.html');
			expect(form?.blockingPoints).toEqual(['rgaa-5-web:11.1', 'rgaa-5-web:16.2']);
		});
	});
});
