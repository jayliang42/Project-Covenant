// The order of the stops in a walk-through scene, apart from the page, so that it can be tested.

/** The stop that “Back” opens. A stop that the reader has left out on purpose stays left out. */
export function stopBefore(current: number, leftOut: ReadonlySet<number>): number {
  let i = current - 1;
  while (i >= 0 && leftOut.has(i)) i -= 1;
  return i;
}

/** The stop that “Go on” opens. It passes over a stop that the reader has left out, too. */
export function stopAfter(current: number, leftOut: ReadonlySet<number>): number {
  let i = current + 1;
  while (leftOut.has(i)) i += 1;
  return i;
}

export type Box = { x: number; y: number; w: number; h: number };
export type Spot = { x: number; y: number; r: number };

/** How far a place is from the edge of a name; 0 inside it. */
const away = (b: Box, s: Spot) => Math.hypot(Math.max(b.x - s.x, 0, s.x - b.x - b.w), Math.max(b.y - s.y, 0, s.y - b.y - b.h));
/** True when a name covers a place on the map. */
export const covers = (b: Box, s: Spot) => away(b, s) < s.r;
const touch = (a: Box, b: Box, gap: number) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

type Point = { x: number; y: number };
const middle = (b: Box): Point => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const side = (a: Point, b: Point, c: Point) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const cross = (a: Point, b: Point, c: Point, d: Point) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
/** How near the line from a to b comes to p. */
const near = (a: Point, b: Point, p: Point) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y);
};

/** Puts the names in the given order; each one takes the nearest free height. */
function settle(names: readonly Box[], spots: readonly Spot[], order: number[], top: number, bottom: number): Box[] {
  const out: Box[] = [];
  const done: Box[] = [];
  for (const i of order) {
    const n = names[i];
    const find = (clear: (b: Box) => boolean) => {
      for (let d = 0; d <= bottom - top; d += 2) {
        const y = [n.y + d, n.y - d].find((v) => v >= top && v + n.h <= bottom && clear({ ...n, y: v }));
        if (y !== undefined) return y;
      }
    };
    const alone = (b: Box) => !done.some((o) => touch(o, b, 4));
    // When there is no room beside the places, a name may cover a place, but not another name.
    const y = find((b) => alone(b) && !spots.some((s) => covers(b, s))) ?? find(alone) ?? n.y;
    done.push((out[i] = { ...n, y }));
  }
  return out;
}

/**
 * How hard a map is to read. Worst: names on names or on places. Then: a wrong name beside a place, names that stand
 * in another order than their places, a line through another place, lines that cross. Long lines count too.
 */
function faults(boxes: readonly Box[], spots: readonly Spot[]) {
  let n = 0;
  /** False for places inside one ring: they are one place on the map. */
  const apart = (i: number, k: number) => Math.hypot(spots[k].x - spots[i].x, spots[k].y - spots[i].y) > spots[i].r;
  boxes.forEach((a, i) => {
    const from = middle(a);
    n += 20 * spots.filter((s) => covers(a, s)).length + (away(a, spots[i]) / 40) ** 2;
    const next = boxes.reduce((m, b, k) => (away(b, spots[i]) < away(boxes[m], spots[i]) ? k : m), i);
    const beside = spots[i].r + 14;
    if (apart(i, next) && away(a, spots[i]) > beside && away(boxes[next], spots[i]) < beside) n += spots[i].r > 8 ? 15 : 1;
    boxes.forEach((b, k) => {
      if (k > i && touch(a, b, 0)) n += 40;
      if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y && spots[i].y > spots[k].y) n += 3;
      if (k > i && cross(from, spots[i], middle(b), spots[k])) n += 2;
      if (apart(k, i) && near(from, spots[i], spots[k]) < spots[k].r) n += 2;
    });
  });
  return n;
}

/**
 * Moves names up or down until none covers another name or a place on the map. `spots[i]` is the place of `names[i]`.
 * Names that are all clear stay where they are. When there is no room between `top` and `bottom`, a name may cover a place.
 * The names are put one after another; a name changes its turn as long as that makes the map easier to read.
 */
export function spread(names: readonly Box[], spots: readonly Spot[], top: number, bottom: number): Box[] {
  const down = names.map((_, i) => i);
  const plain = settle(names, spots, down, top, bottom);
  if (plain.every((b, i) => b.y === names[i].y)) return plain;
  let best = { boxes: plain, n: faults(plain, spots) };
  for (let order of [down, [...down].reverse()]) {
    let least = Infinity;
    const attempt = (next: number[]) => {
      const boxes = settle(names, spots, next, top, bottom);
      const n = faults(boxes, spots);
      if (n < best.n - 0.01) best = { boxes, n };
      if (n > least - 0.01) return false;
      [order, least] = [next, n];
      return true;
    };
    attempt(order);
    for (let round = 0, better = true; better && round < 6; round++) {
      better = false;
      for (let i = 0; i < names.length; i++)
        for (let k = 0; k < names.length; k++) {
          const next = [...order];
          next.splice(k, 0, ...next.splice(i, 1));
          if (i !== k && attempt(next)) better = true;
        }
    }
  }
  return best.boxes;
}
