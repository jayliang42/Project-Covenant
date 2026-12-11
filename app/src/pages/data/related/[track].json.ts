// The home page now fetches the per-course files in [track]/. This whole-path file stays for older cached pages.
import type { APIRoute } from 'astro';
import { RELATED_BRIDGES } from '../../../data/related';
import { TRACK_ORDER } from '../../../config';

export const getStaticPaths = () => TRACK_ORDER.map((track) => ({ params: { track } }));

export const GET: APIRoute = ({ params }) => {
  const prefix = `${params.track}/`;
  const body = Object.fromEntries(Object.entries(RELATED_BRIDGES).filter(([id]) => id.startsWith(prefix)));
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
