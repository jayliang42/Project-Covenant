// The drawings for the lessons, looked up by id. A lesson names one with `figures: [{ id, section }]`.
import type { Figure } from './types.ts';
import { bonds, count } from './acts.ts';
import { acts2 } from './acts2.ts';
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
import { lives, spread, story } from './scrolls.ts';
import { BOOK_ROWS } from '../../lib/bible-books.mjs';

export type { Fact, Figure, Label, Lives, Ref, Scroll, Sheet, Text } from './types.ts';
export const FIGURES: Figure[] = [story(), spread(), lives(), ...maps(), family(), count(), bonds(), ...laterMaps(), ...acts2(), ...kingMaps(), ...dividedMaps(), ...exileDrawings(), ...storyEndMaps(), ...jesusMaps(), ...crossSheets(), ...bookSheets()];

export function figureById(id: string): Figure {
  const found = FIGURES.find((f) => f.id === id);
  if (!found) throw new Error(`No drawing with the id "${id}". The ids in app/src/data/figures are: ${FIGURES.map((f) => f.id).join(', ')}.`);
  return found;
}

/** "Genesis 12:6-7" → "创 12:6–7". */
export function refZh(ref: string): string {
  const m = /^(.+?) (\d.*)$/.exec(ref);
  const book = m && (BOOK_ROWS as [string, string, string, number, string][]).find((b) => b[0] === m[1]);
  if (!m || !book) throw new Error(`Drawings: "${ref}" is not a Bible reference such as "Genesis 12:6-7"`);
  return `${book[2]} ${m[2].replace('-', '–')}`;
}
