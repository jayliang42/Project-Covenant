import type { APIRoute } from 'astro';
import { loadTracks } from '../../lib/content';

// The course map used by the client script for progress, "continue" and stats.
// One small shared file instead of a copy inside every page.
export const GET: APIRoute = async () => {
  const tracks = await loadTracks();
  const body = {
    tracks: tracks.map((t) => {
      const units = t.units.map((u) => ({ id: u.id, title: u.title }));
      const index = new Map(units.map((u, i) => [u.id, i]));
      return {
        id: t.id,
        color: t.data.color,
        title: t.data.title,
        units,
        lessons: t.path.map((l) => [l.id.split('/')[1], l.data.title.zh, l.data.title.en || '', index.get(l.data.unit) ?? 0, l.data.minutes]),
      };
    }),
  };
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
