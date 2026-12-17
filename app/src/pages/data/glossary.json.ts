import type { APIRoute } from 'astro';
import { loadGlossary } from '../../lib/glossary.mjs';
import { loadWordCards } from '../../lib/cards.mjs';

// Glossary terms for the word cards in the daily review:
// id -> [Chinese, English, Chinese definition, English definition, example verse or null, easy-to-mix-up ids].
export const GET: APIRoute = () => {
  const extra = loadWordCards();
  const body = Object.fromEntries(
    loadGlossary().terms.map((t) => [t.id, [t.zh, t.en, t.defZh, t.defEn, extra[t.id]?.verse || null, extra[t.id]?.confuse || []]]),
  );
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
