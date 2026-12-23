import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { DemoFile, Version } from '../defects/types';

/** The source of a demo page; only read at build time, since the whole site is prerendered. */
export const readDemoSource = (version: Version, file: DemoFile) => readFileSync(resolve('static', version, file), 'utf8');
