import type { APIRoute } from 'astro';
import { RELATED_BRIDGES } from '../../../../data/related';
import { loadTracks } from '../../../../lib/content';

// Curated links for the lessons of one course, so the home page fetches a small file instead of a whole path's.
export const getStaticPaths = async () =>
  (await loadTracks()).flatMap((t) => t.units.map((u) => ({ params: { track: t.id, unit: u.id } })));

export const GET: APIRoute = async ({ params }) => {
  const unit = (await loadTracks()).find((t) => t.id === params.track)?.units.find((u) => u.id === params.unit);
  const ids = new Set((unit?.lessons || []).map((l) => l.id));
  const body = Object.fromEntries(Object.entries(RELATED_BRIDGES).filter(([id]) => ids.has(id)));
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
