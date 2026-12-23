import { describe, expect, it } from 'vitest';
import { CRITERIA, officialCriterion, officialTest, qualified, REFERENTIAL } from './referential';

describe('referential', () => {
	describe('when bad reads its referential', () => {
		it('is the RGAA 5 web beta, frozen on one commit', () => {
			expect(REFERENTIAL.id).toBe('rgaa-5-web');
			expect(REFERENTIAL.source.commit).toMatch(/^[0-9a-f]{40}$/);
			expect(CRITERIA).toHaveLength(126);
		});
	});

	describe('when a test is looked up', () => {
		it('gives its criterion and its official wording', () => {
			expect(officialTest('1.1.1')).toMatchObject({ id: '1.1.1', criterion: '1.1' });
		});

		it('gives its official wording as plain text, without the Markdown links of the source', () => {
			expect(officialTest('1.1.1').enonce).toMatch(/^Chaque image décorative \(balise `<img>`\)/);
		});

		it('refuses a code the referential does not have', () => {
			expect(() => officialTest('18.1.1')).toThrow(/18\.1\.1/);
			expect(() => officialCriterion('18.1')).toThrow(/18\.1/);
		});
	});

	describe('when a code leaves bad', () => {
		it('names its referential', () => {
			expect(qualified('10.5')).toBe('rgaa-5-web:10.5');
		});
	});
});
