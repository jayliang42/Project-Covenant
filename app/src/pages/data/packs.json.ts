import type { APIRoute } from 'astro';
import { loadPacks } from '../../lib/packs';

// The list of card packs: id, kind, title, section and the keys of its cards (so progress needs no other file).
export const GET: APIRoute = async () => {
  const body = (await loadPacks()).map((p) => ({ id: p.id, kind: p.kind, title: p.title, section: p.section, keys: p.cards.map((c) => c.key) }));
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
