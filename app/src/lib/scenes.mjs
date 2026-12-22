// Walk-through scenes (src/data/scenes/*.yaml), joined with the scripture lock.
// Checked by tools/check_scenes.py. Used at build time only.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'yaml';
import { verse } from './cards.mjs';

const DIR = ['src/data/scenes', 'app/src/data/scenes'].map((p) => resolve(process.cwd(), p)).find((p) => existsSync(p));

/**
 * @typedef {{ zh: string, en: string }} Text
 * @typedef {{ id: string, name: Text, place?: Text, size: Text, about: Text, stated: Text, guess: Text, go: Text,
 *   verses: { ref: string, refEn: string, zh: string, en: string }[],
 *   history: { text: Text, source: { label: Text, url: string } }[],
 *   check?: { q: Text, options: Text[], answer: number, explain: Text } }} Station
 * @typedef {{ slug: string, title: Text, summary: Text, minutes: number, engine: string,
 *   start: Text, above: { button: Text, note: Text }, night?: boolean,
 *   stations: Station[], lessons?: Record<string, string> }} Scene
 */

/** A verse taken out of a longer speech can open or close a quotation that it does not finish. @param {string} t */
const balanced = (t) => {
  const open = t.split('“').length;
  const close = t.split('”').length;
  if (open > close && t.startsWith('“')) return t.slice(1);
  if (close > open && t.endsWith('”')) return t.slice(0, -1);
  return t;
};
/** @param {string} ref */
const quoted = (ref) => {
  const v = verse(ref);
  return { ...v, zh: balanced(v.zh), en: balanced(v.en) };
};

/** @type {Scene[] | undefined} */
let scenes;
/** Every scene, with `slug` and the text of its verses filled in. @returns {Scene[]} */
export function loadScenes() {
  scenes ??= readdirSync(String(DIR))
    .filter((f) => f.endsWith('.yaml'))
    .sort()
    .map((f) => {
      const raw = parse(readFileSync(resolve(String(DIR), f), 'utf8'));
      return { ...raw, slug: f.replace(/\.yaml$/, ''), stations: raw.stations.map((/** @type {any} */ s) => ({ ...s, history: s.history || [], verses: s.verses.map(quoted) })) };
    });
  return /** @type {Scene[]} */ (scenes);
}

/** The scene stop a lesson links to. @param {string} lessonId @returns {{ scene: Scene, index: number, station: Station } | undefined} */
export function sceneForLesson(lessonId) {
  for (const scene of loadScenes()) {
    const id = scene.lessons?.[lessonId];
    if (!id) continue;
    const index = scene.stations.findIndex((s) => s.id === id);
    if (index < 0) throw new Error(`scenes/${scene.slug}.yaml: lesson ${lessonId} names an unknown stop "${id}"`);
    return { scene, index, station: scene.stations[index] };
  }
  return undefined;
}
