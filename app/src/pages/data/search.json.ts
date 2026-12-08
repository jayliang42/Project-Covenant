import type { APIRoute } from 'astro';
import { loadTracks } from '../../lib/content';

// Search index, fetched only when the reader opens the search page:
// [id, summary zh, summary en, scripture references].
export const GET: APIRoute = async () => {
  const tracks = await loadTracks();
  const rows = tracks.flatMap((t) =>
    t.path.map((l) => [l.id, l.data.summary.zh, l.data.summary.en || '', l.data.scripture.map((s) => `${s.ref} ${s.refEn}`).join(' ')]),
  );
  return new Response(JSON.stringify(rows), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
