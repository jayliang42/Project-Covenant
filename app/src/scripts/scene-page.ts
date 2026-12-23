// The page around a walk-through scene: stops, quiz, text version. The 3D itself is in ./scenes/.
import type { SceneOptions } from './scenes/tabernacle.js';
import { spread, stopAfter, stopBefore } from './scene-steps';

/** What every engine gives the page; each engine has its own stop names. Some scenes have a slider at some stops. */
type SceneController = Omit<import('./scenes/tabernacle.js').SceneController, 'project'> & { project(name: string): { x: number; y: number; visible: boolean; r?: number }; setDial?(value: number): void };

type Engine = (canvas: HTMLCanvasElement, o: SceneOptions & { onDial?: (value: number) => void }) => Promise<SceneController>;
const engines: Record<string, () => Promise<Engine>> = {
  tabernacle: () => import('./scenes/tabernacle.js').then((m) => m.mountTabernacle as Engine),
  shipwreck: () => import('./scenes/shipwreck.js').then((m) => m.mountShipwreck as unknown as Engine),
  noah: () => import('./scenes/noah.js').then((m) => m.mountNoah as unknown as Engine),
  temple: () => import('./scenes/temple.js').then((m) => m.mountTemple as unknown as Engine),
  capernaum: () => import('./scenes/capernaum.js').then((m) => m.mountCapernaum as unknown as Engine),
  philippi: () => import('./scenes/philippi.js').then((m) => m.mountPhilippi as unknown as Engine),
};

const body = document.body;
const $ = <E extends HTMLElement>(sel: string) => document.querySelector<E>(sel)!;
const all = <E extends HTMLElement>(sel: string) => [...document.querySelectorAll<E>(sel)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stops = all<HTMLElement>('article[data-stop]');
const fade = $('#fade');
let scene: SceneController | undefined;
let current = -1;
let above = false;
/** Stops that the reader passed with the button of a note, and notes that have been on the screen. */
const leftOut = new Set<number>();
const seen = new Set<number>();
/** Until when “Go on” waits, because a note has just come on the screen. */
let pause = 0;

for (const ask of all<HTMLElement>('.ask')) {
  const right = Number(ask.dataset.answer);
  const again = ask.querySelector<HTMLElement>('.again')!;
  const why = ask.querySelector<HTMLElement>('.why')!;
  for (const b of ask.querySelectorAll<HTMLButtonElement>('button')) {
    b.addEventListener('click', () => {
      const ok = Number(b.dataset.k) === right;
      b.className = ok ? 'ok' : 'no';
      why.hidden = !ok;
      again.hidden = ok;
    });
  }
}

/** Darken the screen, change something, light it again. */
function cut(change: () => void) {
  if (calm) return change();
  fade.style.opacity = '1';
  setTimeout(() => {
    change();
    fade.style.opacity = '0';
  }, 320);
}

/** Height that the note of the view from above takes at the foot of the screen. */
const noteRoom = () => Math.max(100, Math.ceil(innerHeight - $('.above-note').getBoundingClientRect().top) + 8);

function inset() {
  if (!scene) return;
  const on = body.dataset.view === 'stop';
  const wide = innerWidth >= 760;
  scene.setInset({ left: on && wide ? 390 : 0, bottom: on && !wide ? Math.round(innerHeight * 0.46) : above ? noteRoom() : 0 });
}

function show(view: 'open' | 'stop' | 'above') {
  body.dataset.view = view;
  above = view === 'above';
  $('#above').setAttribute('aria-pressed', String(above));
  inset();
  if (above) requestAnimationFrame(place);
}

function openStop(i: number) {
  current = i;
  stops.forEach((s, k) => s.toggleAttribute('data-on', k === i));
  $('.stops').scrollTop = 0;
  all('.next').forEach((b) => (b.hidden = Number(b.dataset.from) !== i));
  all('.dial').forEach((d) => (d.hidden = Number(d.dataset.at) !== i));
  all('.care-next').forEach((n) => (n.hidden = Number(n.dataset.from) !== i)); // the note before a hard stop
  leftOut.delete(i);
  $('#prev').style.visibility = stopBefore(i, leftOut) >= 0 ? 'visible' : 'hidden';
  all('.dots button').forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
  history.replaceState(null, '', `#${stops[i].dataset.stop}`);
}

function go(to: number) {
  if (!scene) return;
  const i = (to + stops.length) % stops.length;
  const far = above || calm || (current >= 0 && Math.abs(i - current) > 1);
  const move = () => {
    if (above) scene!.setAerial(false);
    openStop(i);
    show('stop');
    void scene!.go(i, { jump: far });
  };
  if (far) cut(move);
  else move();
}

/** The note at the end of the open card, as long as its button has not been on the screen. */
function unseenNote() {
  const note = all('.care-next').find((n) => !n.hidden);
  if (!note || seen.has(current)) return;
  const box = $('.stops').getBoundingClientRect();
  const button = (note.querySelector('.skip') ?? note).getBoundingClientRect();
  if (button.top < box.top - 1 || button.bottom > box.bottom + 1) return note;
  seen.add(current);
}

/**
 * Goes to the next stop. When a note stands before it, a press shows the note first, from its beginning,
 * and on a low screen the next press shows the button that leaves the stop out. Only then it goes on.
 */
function forward() {
  if (performance.now() < pause) return; // the second half of a double tap
  const note = unseenNote();
  if (!note) return go(stopAfter(current, leftOut));
  const list = $('.stops');
  const box = list.getBoundingClientRect();
  const at = note.getBoundingClientRect();
  const button = (note.querySelector('.skip') ?? note).getBoundingClientRect();
  const begun = at.top < box.top + Math.min(40, box.height * 0.3);
  const top = Math.min(list.scrollHeight - list.clientHeight, list.scrollTop + (begun ? button.bottom - box.bottom + 10 : at.top - box.top - 10));
  if (Math.abs(top - list.scrollTop) < 2) seen.add(current); // it cannot come nearer
  list.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
  note.focus({ preventScroll: true });
  pause = performance.now() + 700;
}
const back = () => go(stopBefore(current, leftOut));
/** Leaves out the stop with the note, and goes on to the one after it. */
function skip(to: number) {
  leftOut.add(to - 1);
  go(to);
}

/** How far the names on a narrow screen are moved, and for which picture. While the reader drags the map, the last moves are kept. */
const laid = { key: '', done: '', moves: [] as number[] };

/**
 * Names for the view from above. They stand beside the row of objects, on the side where the object is,
 * and a line runs from each name to a dot on its object. A wide screen shows the row lying down.
 */
function place() {
  if (!above || !scene) return;
  const wide = innerWidth > innerHeight;
  const names = all<HTMLButtonElement>('.labels button').flatMap((b) => {
    const p = scene!.project(b.dataset.label!);
    b.hidden = !p?.visible;
    return p?.visible ? [{ b, x: p.x, y: p.y, along: wide ? p.x : p.y, across: wide ? p.y : p.x, size: wide ? b.offsetWidth : b.offsetHeight, r: p.r ?? 4, at: 0, side: 0 }] : [];
  });
  names.sort((m, n) => m.along - n.along);
  const middle = names.map((n) => n.across).sort((m, n) => m - n)[Math.floor(names.length / 2)] ?? 0;
  const gap = Math.max(46, (wide ? innerHeight : innerWidth) * 0.13);
  let last = 1;
  for (const n of names) {
    n.side = Math.abs(n.across - middle) > 5 ? Math.sign(n.across - middle) : -last;
    last = n.side;
  }
  let lines = '';
  const put: { n: (typeof names)[number]; box: { x: number; y: number; w: number; h: number } }[] = [];
  for (const side of [-1, 1]) {
    const row = names.filter((n) => n.side === side);
    let edge = -Infinity;
    let moved = 0;
    for (const n of row) {
      n.at = Math.max(n.along - n.size / 2, edge);
      moved += n.at - (n.along - n.size / 2);
      edge = n.at + n.size + 8;
    }
    // Share the push between both ends of the row, inside the screen.
    const limit = wide ? innerWidth - 8 : innerHeight - Math.max(120, noteRoom());
    const back = Math.max(edge - limit, Math.min(moved / (row.length || 1), (row[0]?.at ?? 0) - (wide ? 8 : 64)));
    for (const n of row) {
      const at = n.at - back;
      // Beside the row, and clear of every object at the same height.
      const local = names.filter((o) => Math.abs(o.along - at - n.size / 2) < n.size / 2 + 12).map((o) => side * (o.across - middle));
      const near = middle + side * Math.max(gap, ...local.map((d) => d + 28));
      const w = n.b.offsetWidth;
      const x = wide ? at : Math.max(4, Math.min(innerWidth - w - 4, side < 0 ? near - w : near));
      const y = wide ? (side < 0 ? near - 36 : near) : at;
      put.push({ n, box: { x, y, w, h: n.b.offsetHeight } });
    }
  }
  if (!wide) {
    // On a narrow screen the two rows can meet, and a name can cover a place.
    put.sort((a, b) => a.box.y - b.box.y);
    const boxes = put.map((p) => p.box);
    const spots = put.map(({ n }) => ({ x: n.x, y: n.y, r: n.r + 3 }));
    const key = [innerHeight, ...boxes.flatMap((b) => [b.x, b.y, b.w, b.h]), ...spots.flatMap((s) => [s.x, s.y])].map(Math.round).join();
    if (key === laid.key && key !== laid.done) {
      laid.moves = spread(boxes, spots, 62, innerHeight - noteRoom()).map((b, i) => b.y - boxes[i].y);
      laid.done = key;
    }
    laid.key = key;
    put.forEach((p, i) => (p.box.y += laid.moves[i] ?? 0));
  }
  for (const { n, box } of put) {
    n.b.style.transform = `translate(${box.x}px, ${box.y}px)`;
    // The line starts at the middle of the edge that looks at the place.
    const ex = wide || (n.x > box.x && n.x < box.x + box.w) ? box.x + box.w / 2 : n.x > box.x ? box.x + box.w : box.x;
    const ey = ex === box.x + box.w / 2 ? (n.y > box.y ? box.y + box.h : box.y) : box.y + box.h / 2;
    lines += `<path d="M${ex} ${ey}L${n.x} ${n.y}"/><circle cx="${n.x}" cy="${n.y}" r="4"/>`;
  }
  $('.labels svg').innerHTML = lines;
  requestAnimationFrame(place);
}

const stopFromHash = () => stops.findIndex((s) => `#${s.dataset.stop}` === location.hash);

let started = false;
async function start() {
  started = true;
  body.dataset.mode = '3d';
  body.dataset.has3d = ''; // the text version can be opened while the scene is being built
  show('open');
  const slow = setTimeout(() => ($('.slow').hidden = false), 6000);
  try {
    const mount = await engines[body.dataset.engine!]();
    scene = await mount($<HTMLCanvasElement>('#gl'), {
      quality: 'auto',
      reducedMotion: calm,
      onReady: () => {
        clearTimeout(slow);
        $('.slow').hidden = true;
        $<HTMLButtonElement>('#start').disabled = false;
        const i = stopFromHash();
        if (i >= 0) go(i);
      },
      onDial: (v) => all<HTMLInputElement>('.dial input').forEach((d) => (d.value = String(v))),
      onError: textOnly,
    });
    inset();
    if (body.dataset.mode === 'text') scene.pause(); // the reader has opened the text version meanwhile
  } catch (e) {
    clearTimeout(slow);
    textOnly(e);
  }
}

function textOnly(e?: unknown) {
  console.warn('scene: showing the text version', e);
  scene?.dispose();
  scene = undefined;
  body.dataset.mode = 'text';
  delete body.dataset.has3d;
  $('.no3d').hidden = false;
}

$('#start').addEventListener('click', () => go(0));
$('#prev').addEventListener('click', back);
all('.next').forEach((b) => b.addEventListener('click', forward));
all('.skip').forEach((b) => b.addEventListener('click', () => skip(stops.findIndex((s) => s.dataset.stop === b.dataset.skip))));
all('[data-goto]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.goto))));
$('#above').addEventListener('click', () =>
  cut(() => {
    const on = !above;
    scene?.setAerial(on);
    show(on ? 'above' : current < 0 ? 'open' : 'stop');
  }),
);
$('#night').addEventListener('click', () => {
  const on = $('#night').getAttribute('aria-pressed') !== 'true';
  $('#night').setAttribute('aria-pressed', String(on));
  scene?.setTime(on ? 1 : 0);
});
all<HTMLInputElement>('.dial input').forEach((d) => d.addEventListener('input', () => scene?.setDial?.(Number(d.value))));
$('#mode').addEventListener('click', () => {
  const text = body.dataset.mode === '3d';
  body.dataset.mode = text ? 'text' : '3d';
  if (text) scene?.pause();
  else if (started) scene?.resume();
  else void start();
  scrollTo(0, 0);
});
$('[data-exit]').addEventListener('click', (e) => {
  // Readers who came from a lesson go back to it.
  if (document.referrer.startsWith(location.origin) && history.length > 1) {
    e.preventDefault();
    history.back();
  }
});
addEventListener('resize', inset);
addEventListener('hashchange', () => {
  const i = stopFromHash();
  if (i >= 0 && i !== current) go(i);
});
addEventListener('keydown', (e) => {
  if (body.dataset.mode !== '3d' || above) return;
  if ((e.target as HTMLElement).matches?.('input')) return; // the arrows move the slider
  if (e.key === 'ArrowRight') forward();
  if (e.key === 'ArrowLeft' && stopBefore(current, leftOut) >= 0) back();
});

const gl = document.createElement('canvas').getContext('webgl2');
if (gl) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const byProcessor = /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (byProcessor) {
    // Without a graphics chip the scene takes minutes. The text version comes first; the reader may still ask for 3D.
    body.dataset.has3d = '';
    $('.no-chip').hidden = false;
  } else void start();
} else textOnly('no WebGL 2');
