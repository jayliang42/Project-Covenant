import type { APIRoute } from 'astro';
import { loadTracks } from '../../lib/content';
import { quizVersion } from '../../lib/quiz';

// The course map used by the client script for progress, "continue" and stats.
// One small shared file instead of a copy inside every page.
// Each lesson: [slug, title zh, title en, unit index, minutes, number of quiz questions, quiz version code].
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
        lessons: t.path.map((l) => [l.id.split('/')[1], l.data.title.zh, l.data.title.en || '', index.get(l.data.unit) ?? 0, l.data.minutes, l.data.check.length, l.data.check.length ? quizVersion(l.data.check) : '']),
      };
    }),
  };
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
