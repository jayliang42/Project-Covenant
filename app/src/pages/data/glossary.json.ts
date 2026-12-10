import type { APIRoute } from 'astro';
import { loadGlossary } from '../../lib/glossary.mjs';

// Glossary terms for the word cards in the daily review: id -> [Chinese, English, Chinese definition, English definition].
export const GET: APIRoute = () => {
  const body = Object.fromEntries(loadGlossary().terms.map((t) => [t.id, [t.zh, t.en, t.defZh, t.defEn]]));
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
