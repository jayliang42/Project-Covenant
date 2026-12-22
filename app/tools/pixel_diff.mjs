// Compares two pictures pixel by pixel. page_shots.py runs this inside Chromium, and
// app/tests/page-shots.test.ts tests it in Node. It touches nothing but its arguments.

/** A pixel counts as changed when one of its channels differs by more than this (0 to 255). */
export const TOLERANCE = 2;

/**
 * @typedef {{ width: number, height: number, data: Uint8ClampedArray }} Picture RGBA, row by row
 * @param {Picture} before
 * @param {Picture} after
 * @returns {{ changed: number, total: number, picture: Picture }}
 *   `picture` is the new page in pale grey with every changed pixel in red. Where one picture is
 *   longer than the other, the extra part counts as changed.
 */
export function diffPixels(before, after, tolerance = TOLERANCE) {
  const width = Math.max(before.width, after.width);
  const height = Math.max(before.height, after.height);
  const data = new Uint8ClampedArray(width * height * 4);
  let changed = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const inBefore = x < before.width && y < before.height;
      const inAfter = x < after.width && y < after.height;
      const a = (y * before.width + x) * 4;
      const b = (y * after.width + x) * 4;
      let differs = inBefore !== inAfter;
      for (let c = 0; !differs && inBefore && c < 4; c++) differs = Math.abs(before.data[a + c] - after.data[b + c]) > tolerance;
      const out = (y * width + x) * 4;
      if (differs) {
        changed += 1;
        data.set([214, 0, 40, 255], out);
      } else {
        const grey = inAfter ? (after.data[b] + after.data[b + 1] + after.data[b + 2]) / 3 : 255;
        const pale = 200 + (grey * 55) / 255;
        data.set([pale, pale, pale, 255], out);
      }
    }
  }
  return { changed, total: width * height, picture: { width, height, data } };
}
