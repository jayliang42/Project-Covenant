import type { APIRoute } from 'astro';
import { loadTracks } from '../../../lib/content';
import { TRACK_ORDER } from '../../../config';
import { prepare } from '../../../lib/quiz';

// Quiz questions for a whole path. The daily review now fetches the per-course files in [track]/;
// it falls back to this file for lessons a copy saved offline earlier does not have.
export const getStaticPaths = () => TRACK_ORDER.map((track) => ({ params: { track } }));

export const GET: APIRoute = async ({ params }) => {
  const track = (await loadTracks()).find((t) => t.id === params.track);
  const body = Object.fromEntries((track?.path || []).filter((l) => l.data.check.length).map((l) => [l.id, l.data.check.map((q) => prepare(q, l.data.scripture))]));
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
