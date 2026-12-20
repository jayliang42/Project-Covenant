import type { APIRoute } from 'astro';
import { loadGlossary } from '../../lib/glossary.mjs';
import { loadWordCards } from '../../lib/cards.mjs';

// Glossary words for the word cards in the daily review:
// id -> [Chinese, English, Chinese definition, English definition, example verse or null, easy-to-mix-up ids,
//        hand-written explain situation [zh, en] or null].
export const GET: APIRoute = () => {
  const extra = loadWordCards();
  const { terms, further } = loadGlossary();
  // The further-study words are not linked in lessons, but they can be practised as cards.
  const body = Object.fromEntries(
    [...terms, ...(further?.terms || [])].map((t) => [t.id, [t.zh, t.en, t.defZh, t.defEn, extra[t.id]?.verse || null, extra[t.id]?.confuse || [], extra[t.id]?.situation ? [extra[t.id].situation.zh, extra[t.id].situation.en] : null]]),
  );
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
