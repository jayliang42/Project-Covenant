// What a drawing is made of. The drawings are built once, when the site is built.
export interface Text { zh: string; en: string }
/** One place in the Bible, written in English ("Genesis 12:6-7"); the Chinese form is worked out from it. */
export type Ref = string;

/** One stop, person or event. The list of these under a drawing carries everything the drawing says. */
export interface Fact {
  name: Text;
  text: Text;
  refs: Ref[];
  /** On a drawing with `asks`: the words on the button that opens this fact, and its mark in the list. */
  ask?: Text;
  mark?: string;
  /** On a drawing with `asks`: the ways on from here, when the reader has a choice. Without it the next fact follows. */
  go?: Go[];
}
/** A button and the fact it opens (1-based, 0 is the opening). */
export interface Go { text: Text; to: number }

/** A word on the drawing. x and y are in drawing units; `side` says where the word sits from that point. */
export interface Label {
  x: number;
  y: number;
  text: Text;
  side?: 'l' | 'r' | 't' | 'b' | 'c';
  /** `chapter` and `verse` are numbers on a drawn page of a Bible: the number is the knot, without a ring. */
  kind?: 'place' | 'water' | 'land' | 'person' | 'note' | 'chapter' | 'verse';
  /** 1-based number of the fact this word belongs to; the word then opens that fact. */
  facts?: number[];
  /** Show a knot at the point itself: with the fact numbers, or with these characters. */
  knot?: boolean | string;
  /** Move a word above or below its point to the right, in hundredths of the drawing's width. */
  dx?: number;
  /** The knot says enough: keep the word for screen readers only. */
  bare?: boolean;
  /** The Bible names the place, but nobody is sure where it was. */
  unsure?: boolean;
  /** A wrong answer that stands beside the right one: it can be tapped, and its stop does not mark it. */
  also?: boolean;
  /** Let a long name break over two lines. */
  narrow?: boolean;
  /** A class of the drawing's own, for a word that belongs to some of the stops. */
  cls?: string;
}

/** A small thing to look for on a drawing. It is not graded. `tap` is the English word on the drawing that
 * answers it; `no` follows the word the reader tapped ("Hebron" + "is not the place…"). */
export interface Task { ask: Text; /** A small picture beside the question, 40 by 48 round (0, 0). */ art?: string; tap: string; yes: Text; no: Text; refs: Ref[]; /** The words on the button to the next thing to find, if they are not “Find one more”. */ go?: Text; /** A second word that is right as well, and what to say when the reader taps it. */ also?: { tap: string; yes: Text }; /** The part of the sheet to show, top and bottom in drawing units. */ view: [number, number] }

interface Base { id: string; title: Text; lead: Text; note?: Text; mapCredit?: boolean }
/** A drawing on one sheet with words placed on it: the maps and the family tree. */
export interface Sheet extends Base { kind: 'sheet'; w: number; h: number; art: string; labels: Label[]; facts: Fact[]; walk: Text; tasks?: Task[]; /** Show all of it at every stop. */ whole?: boolean; /** The reader goes on with a button that asks the next question. */ asks?: boolean; /** With `asks`: the choices at the opening. */ go?: Go[]; /** The tasks are the point of the drawing: cards to sort. The words on the button that begins, and on the one that shows the answers. Until then the stops are out of reach. */ sorts?: { start: Text; key: Text; /** What to do while a card is open. */ tap: Text } }
/** Small scenes in order. `beside` is a list of rows that fold, `under` is a strip that moves sideways. */
export interface Scroll extends Base { kind: 'scroll'; layout: 'beside' | 'under'; w: number; h: number; scenes: (Fact & { art: string })[] }
/** One line for each life, as long as the years the text gives. */
export interface Lives extends Base { kind: 'lives'; max: number; lives: { name: Text; years: number; sonAt: number; son: Text; end: Text; refs: Ref[]; taken?: boolean }[] }
export type Figure = Sheet | Scroll | Lives;
