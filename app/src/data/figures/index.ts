// The drawings for the lessons, looked up by id. A lesson names one with `figures: [{ id, section }]`.
import type { Figure, Go, Sheet } from './types.ts';
import { bonds, count } from './acts.ts';
import { acts2 } from './acts2.ts';
import { acts3 } from './acts3.ts';
import { acts4 } from './acts4.ts';
import { acts5 } from './acts5.ts';
import { acts6 } from './acts6.ts';
import { acts7 } from './acts7.ts';
import { acts8 } from './acts8.ts';
import { acts9 } from './acts9.ts';
import { acts10 } from './acts10.ts';
import { family } from './family.ts';
import { maps } from './maps.ts';
import { laterMaps } from './maps2.ts';
import { kingMaps } from './maps3.ts';
import { dividedMaps } from './maps4.ts';
import { exileDrawings } from './maps5.ts';
import { storyEndMaps } from './maps6.ts';
import { jesusMaps } from './maps7.ts';
import { crossSheets } from './maps8.ts';
import { bookSheets } from './maps9.ts';
import { seeking } from './seeking.ts';
import { threeTrays } from './sorting.ts';
import { lives, spread, story } from './scrolls.ts';
import { BOOK_ROWS } from '../../lib/bible-books.mjs';

export type { Fact, Figure, Go, Label, Lives, Ref, Scroll, Sheet, Text } from './types.ts';
export const FIGURES: Figure[] = [story(), spread(), lives(), ...maps(), family(), count(), bonds(), ...laterMaps(), ...acts2(), ...acts3(), ...kingMaps(), ...acts4(), ...dividedMaps(), ...acts5(), ...acts6(), ...acts7(), ...exileDrawings(), ...storyEndMaps(), ...jesusMaps(), ...acts8(), ...acts9(), ...crossSheets(), ...acts10(), ...bookSheets(), ...seeking(), threeTrays()];

export function figureById(id: string): Figure {
  const found = FIGURES.find((f) => f.id === id);
  if (!found) throw new Error(`No drawing with the id "${id}". The ids in app/src/data/figures are: ${FIGURES.map((f) => f.id).join(', ')}.`);
  return found;
}

/** The buttons at a stop of a drawing with `asks` (0 is the opening): its own choices, or the next fact, and at the end the opening again. */
export function waysOn(f: Sheet, n: number): Go[] {
  const own = n ? f.facts[n - 1].go : f.go;
  return own || [n < f.facts.length ? { text: f.facts[n].ask!, to: n + 1 } : { text: { zh: '从头再来', en: 'Start again' }, to: 0 }];
}

/** "Genesis 12:6-7" → "创 12:6–7". */
export function refZh(ref: string): string {
  const m = /^(.+?) (\d.*)$/.exec(ref);
  const book = m && (BOOK_ROWS as [string, string, string, number, string][]).find((b) => b[0] === m[1]);
  if (!m || !book) throw new Error(`Drawings: "${ref}" is not a Bible reference such as "Genesis 12:6-7"`);
  return `${book[2]} ${m[2].replace('-', '–')}`;
}
