import { json } from '@sveltejs/kit';
import { buildReference } from '$lib/defects/answer-key';

export const prerender = true;

export const GET = () => json(buildReference('https://bad.rgaa.dev'));
