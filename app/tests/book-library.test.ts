// The book-to-library table (src/data/book-library.ts) may only point at published documents and real anchors.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOOK_LIBRARY, libraryForBook, MINOR_PROPHETS_OVERVIEW } from '../src/data/book-library.ts';
import { BOOK_ROWS, slugOf } from '../src/lib/bible-books.mjs';

const allow = new Set(readFileSync('../publication/site-content.txt', 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')));
const books = BOOK_ROWS.map(([en, zh]: [string, string]) => ({ slug: slugOf(en), zh, en }));

test('every book of the Bible has an entry', () => {
  for (const b of books) assert.ok(BOOK_LIBRARY[b.slug]?.length, b.slug);
});

test('every document is published and every anchor exists', () => {
  for (const b of [...books, null]) {
    for (const d of b ? libraryForBook(b) : [MINOR_PROPHETS_OVERVIEW]) {
      const [file, anchor] = d.path.split('#');
      assert.ok(allow.has(file), `${file} is not in publication/site-content.txt`);
      if (anchor) assert.ok(readFileSync(`../${file}`, 'utf8').includes(`<a id="${anchor}"></a>`), `${d.path} has no such anchor`);
      assert.ok(d.label.zh && d.label.en, d.path);
    }
  }
});
