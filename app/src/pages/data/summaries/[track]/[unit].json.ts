import type { APIRoute } from 'astro';
import { loadTracks } from '../../../../lib/content';

// Lesson summaries for one course, for the cards on the home page.
export const getStaticPaths = async () =>
  (await loadTracks()).flatMap((t) => t.units.map((u) => ({ params: { track: t.id, unit: u.id } })));

export const GET: APIRoute = async ({ params }) => {
  const unit = (await loadTracks()).find((t) => t.id === params.track)?.units.find((u) => u.id === params.unit);
  const body = Object.fromEntries((unit?.lessons || []).filter((l) => l.data.status === 'published').map((l) => [l.id, l.data.summary]));
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
