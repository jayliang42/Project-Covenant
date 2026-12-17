import type { APIRoute } from 'astro';
import { loadPacks } from '../../../lib/packs';

// One card pack with what its cards show: the verse text or the book's place in the canon.
export const getStaticPaths = async () => (await loadPacks()).map((p) => ({ params: { id: p.id } }));

export const GET: APIRoute = async ({ params }) => {
  const pack = (await loadPacks()).find((p) => p.id === params.id);
  return new Response(JSON.stringify(pack || null), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
