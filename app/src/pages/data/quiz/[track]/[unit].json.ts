import type { APIRoute } from 'astro';
import { loadTracks } from '../../../../lib/content';
import { prepare } from '../../../../lib/quiz';

// Quiz questions for one course (unit), so the daily review fetches only the courses it needs.
// The whole-path file next to this one stays for copies saved offline before these files existed.
export const getStaticPaths = async () =>
  (await loadTracks()).flatMap((t) => t.units.map((u) => ({ params: { track: t.id, unit: u.id } })));

export const GET: APIRoute = async ({ params }) => {
  const unit = (await loadTracks()).find((t) => t.id === params.track)?.units.find((u) => u.id === params.unit);
  const lessons = (unit?.lessons || []).filter((l) => l.data.status === 'published' && l.data.check.length);
  const body = Object.fromEntries(lessons.map((l) => [l.id, l.data.check.map((q) => prepare(q, l.data.scripture))]));
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
