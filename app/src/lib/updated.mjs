// Last-changed month for each lesson, read once from git history at build time.
// If git or the history is unavailable (a shallow clone, a tarball), nothing is shown.
import { execFileSync } from 'node:child_process';

let cache;
/** @returns {Map<string, string>} lesson id (track/file without .md) -> "YYYY-MM-DD" */
export function lessonDates() {
  if (cache) return cache;
  cache = new Map();
  try {
    const out = execFileSync('git', ['log', '--format=@%cs', '--name-only', '--', 'src/content/lessons'], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    let date = '';
    for (const line of out.split('\n')) {
      if (line.startsWith('@')) date = line.slice(1);
      else {
        const m = /src\/content\/lessons\/(.+)\.md$/.exec(line.trim());
        if (m && date && !cache.has(m[1])) cache.set(m[1], date);
      }
    }
  } catch {
    // no git: leave the map empty
  }
  return cache;
}
