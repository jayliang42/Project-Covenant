// In 中英 mode, show a paragraph one Chinese sentence followed by its English
// sentence, instead of the whole Chinese paragraph followed by the whole
// English paragraph.
//
// Runs after rehypeBilingual. It looks for a block holding exactly one
// Chinese segment and one English segment (span.lang-seg), splits each into
// sentences, and when both sides have the same number of sentences (2 or more)
// and every pair has a plausible length ratio, appends a span.sent-pairs that
// interleaves them. The original segments stay in place for 中文 and EN modes;
// CSS shows one or the other. When the counts differ nothing changes, so the
// paragraph keeps the paragraph-by-paragraph layout.
//
// Sentences end at 。！？ (Chinese) or . ! ? followed by a space and a capital
// letter, digit or opening quote (English), and only outside “double quotes”,
// so a quoted verse with several sentences stays in one piece. Links, glossary
// terms and other inline elements are never cut.
//
// The pair spans carry no data-lang attribute, so read-aloud and the language
// switch keep using the original segments.

const CJK = /[㐀-鿿豈-﫿]/g;
const LATIN_WORD = /[A-Za-z]+(?:['’][A-Za-z]+)*/g;
const ZH_END = new Set(['。', '！', '？']);
const EN_END = new Set(['.', '!', '?']);
const CLOSERS = new Set(['”', '’', '」', '』', '）', ')', '"']);
const ABBR = /(?:\b(?:St|Mr|Mrs|Ms|Dr|Jr|Sr|vs|cf|ca|c|e\.g|i\.e|etc|No|Vol|pp?|ch|vv?|A\.D|B\.C|U\.S|ed|eds|trans)|\b[A-Z])\.$/;

function textOf(node) {
  if (node.type === 'text') return node.value;
  if (!node.children) return '';
  return node.children.map(textOf).join('');
}

// Turn a segment's children into a flat list of atoms: one per character of a
// direct text node, one per inline element (kept whole).
function atoms(children) {
  const out = [];
  for (const n of children) {
    if (n.type === 'text') for (const ch of n.value) out.push({ ch });
    else out.push({ node: n, text: textOf(n) });
  }
  return out;
}

function quoteDelta(s) {
  let d = 0;
  for (const ch of s) {
    if (ch === '“' || ch === '「') d++;
    else if (ch === '”' || ch === '」') d--;
  }
  return d;
}

// Returns the cut points (atom indexes where a new sentence starts).
function cuts(list, lang) {
  const res = [];
  let depth = 0;
  let sofar = '';
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    const s = a.ch ?? a.text;
    depth = Math.max(0, depth + quoteDelta(s));
    sofar += s;
    if (a.ch === undefined) continue;
    const ends = lang === 'zh' ? ZH_END : EN_END;
    if (!ends.has(a.ch)) continue;
    // absorb closing quotes/brackets that belong to this sentence
    let j = i + 1;
    let tail = '';
    while (j < list.length && list[j].ch !== undefined && CLOSERS.has(list[j].ch)) {
      tail += list[j].ch;
      j++;
    }
    const d = Math.max(0, depth + quoteDelta(tail));
    if (d !== 0) continue;
    if (lang === 'zh') {
      // a reference such as （创 45:1） or a further mark belongs to this sentence
      const next = list[j];
      if (!next) continue;
      if (next.ch !== undefined && /[（(，、；：。！？]/.test(next.ch)) continue;
      res.push(j);
    } else {
      if (ABBR.test(sofar.trimEnd())) continue;
      const sp = list[j];
      if (!sp || sp.ch === undefined || !/\s/.test(sp.ch)) continue;
      let k = j;
      while (k < list.length && list[k].ch !== undefined && /\s/.test(list[k].ch)) k++;
      const nx = list[k];
      if (!nx) continue;
      const first = nx.ch ?? nx.text.charAt(0);
      if (!/[A-Z0-9“"‘]/.test(first)) continue;
      res.push(k);
    }
  }
  return res;
}

function toNodes(list) {
  const out = [];
  for (const a of list) {
    if (a.ch === undefined) out.push(structuredClone(a.node));
    else if (out.length && out[out.length - 1].type === 'text') out[out.length - 1].value += a.ch;
    else out.push({ type: 'text', value: a.ch });
  }
  // trim the whitespace left at the edges of a sentence
  if (out[0]?.type === 'text') out[0].value = out[0].value.replace(/^\s+/, '');
  const last = out[out.length - 1];
  if (last?.type === 'text') last.value = last.value.replace(/\s+$/, '');
  return out.filter((n) => n.type !== 'text' || n.value);
}

function sentences(children, lang) {
  const list = atoms(children);
  const at = [0, ...cuts(list, lang), list.length];
  const parts = [];
  for (let i = 0; i < at.length - 1; i++) {
    const nodes = toNodes(list.slice(at[i], at[i + 1]));
    if (nodes.some((n) => textOf(n).trim())) parts.push(nodes);
  }
  return parts;
}

const size = (nodes, lang) => {
  const t = nodes.map(textOf).join('');
  return lang === 'zh' ? (t.match(CJK) || []).length : (t.match(LATIN_WORD) || []).length;
};

// Every pair must sit within a factor of 3 of the paragraph's overall ratio,
// so a split that drifts out of step is rejected.
function plausible(zh, en) {
  const zt = zh.reduce((s, x) => s + size(x, 'zh'), 0);
  const et = en.reduce((s, x) => s + size(x, 'en'), 0);
  if (!zt || !et) return false;
  const overall = zt / et;
  return zh.every((z, i) => {
    const a = size(z, 'zh');
    const b = size(en[i], 'en');
    if (!a || !b) return false;
    const r = a / b / overall;
    return r > 1 / 3 && r < 3;
  });
}

const isSeg = (n, lang) =>
  n.type === 'element' && n.tagName === 'span' && n.properties?.dataLang === lang && (n.properties.className || []).includes('lang-seg');

function pairBlock(el) {
  const kids = el.children.filter((c) => c.type === 'element');
  if (kids.length !== 2) return;
  const zhSeg = kids.find((k) => isSeg(k, 'zh'));
  const enSeg = kids.find((k) => isSeg(k, 'en'));
  if (!zhSeg || !enSeg) return;
  const zh = sentences(zhSeg.children, 'zh');
  const en = sentences(enSeg.children, 'en');
  if (zh.length < 2 || zh.length !== en.length || !plausible(zh, en)) return;
  const pairs = zh.map((z, i) => ({
    type: 'element',
    tagName: 'span',
    properties: { className: ['sent-pair'] },
    children: [
      { type: 'element', tagName: 'span', properties: { className: ['sp-zh'] }, children: z },
      { type: 'element', tagName: 'span', properties: { className: ['sp-en'], lang: 'en' }, children: en[i] },
    ],
  }));
  el.children.push({ type: 'element', tagName: 'span', properties: { className: ['sent-pairs'] }, children: pairs });
  el.properties = { ...el.properties, className: [...(el.properties.className || []), 'has-pairs'] };
}

function visit(node) {
  for (const child of node.children || []) {
    if (child.type !== 'element') continue;
    if ((child.tagName === 'p' || child.tagName === 'li') && child.properties?.dataLang === 'both') pairBlock(child);
    else visit(child);
  }
}

export default function rehypeSentencePairs() {
  return (tree) => visit(tree);
}
