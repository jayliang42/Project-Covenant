// The home page now fetches the per-course files in [track]/. This whole-path file stays for older cached pages.
import type { APIRoute } from 'astro';
import { loadTracks } from '../../../lib/content';
import { TRACK_ORDER } from '../../../config';

export const getStaticPaths = () => TRACK_ORDER.map((track) => ({ params: { track } }));

export const GET: APIRoute = async ({ params }) => {
  const track = (await loadTracks()).find((t) => t.id === params.track);
  const body = Object.fromEntries((track?.path || []).map((l) => [l.id, l.data.summary]));
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
