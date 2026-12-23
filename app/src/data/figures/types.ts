// What a drawing is made of. The drawings are built once, when the site is built.
export interface Text { zh: string; en: string }
/** One place in the Bible, written in English ("Genesis 12:6-7"); the Chinese form is worked out from it. */
export type Ref = string;

/** One stop, person or event. The list of these under a drawing carries everything the drawing says. */
export interface Fact { name: Text; text: Text; refs: Ref[] }

/** A word on the drawing. x and y are in drawing units; `side` says where the word sits from that point. */
export interface Label {
  x: number;
  y: number;
  text: Text;
  side?: 'l' | 'r' | 't' | 'b' | 'c';
  kind?: 'place' | 'water' | 'land' | 'person' | 'note';
  /** 1-based number of the fact this word belongs to; the word then opens that fact. */
  facts?: number[];
  /** Show the fact numbers in a knot at the point itself. */
  knot?: boolean;
  /** The Bible names the place, but nobody is sure where it was. */
  unsure?: boolean;
  /** Let a long name break over two lines. */
  narrow?: boolean;
}

interface Base { id: string; title: Text; lead: Text; note?: Text; mapCredit?: boolean }
/** A drawing on one sheet with words placed on it: the maps and the family tree. */
export interface Sheet extends Base { kind: 'sheet'; w: number; h: number; art: string; labels: Label[]; facts: Fact[]; walk: Text; next: Text }
/** Small scenes under one another. `beside` puts the words next to the picture, `under` puts them below. */
export interface Scroll extends Base { kind: 'scroll'; layout: 'beside' | 'under'; w: number; h: number; scenes: (Fact & { art: string })[] }
/** One line for each life, as long as the years the text gives. */
export interface Lives extends Base { kind: 'lives'; max: number; lives: { name: Text; years: number; sonAt: number; son: Text; end: Text; refs: Ref[]; taken?: boolean }[] }
export type Figure = Sheet | Scroll | Lives;
