import type { APIRoute } from 'astro';
import { loadTracks } from '../../../lib/content';
import { TRACK_ORDER } from '../../../config';

// Quiz questions per track, fetched only by the daily review page.
export const getStaticPaths = () => TRACK_ORDER.map((track) => ({ params: { track } }));

export const GET: APIRoute = async ({ params }) => {
  const track = (await loadTracks()).find((t) => t.id === params.track);
  const body = Object.fromEntries((track?.path || []).filter((l) => l.data.check.length).map((l) => [l.id, l.data.check]));
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
