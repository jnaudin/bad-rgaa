import type { Defect, DemoFile } from './types';

export function introduceDefects(file: DemoFile, source: string, defects: Defect[]): string {
	return defects
		.flatMap((defect) => defect.changes.map((change) => ({ ...change, id: defect.id })))
		.filter((change) => change.files.includes(file))
		.reduce((text, change) => {
			if (!text.includes(change.after)) throw new Error(`${change.id}: "${change.after}" is not in ${file}`);
			return text.replaceAll(change.after, () => change.before);
		}, source);
}
