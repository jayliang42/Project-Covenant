// The page around a walk-through scene: stops, quiz, text version. The 3D itself is in ./scenes/.
import type { SceneOptions } from './scenes/tabernacle.js';

/** What every engine gives the page; each engine has its own stop names. Some scenes have a slider at some stops. */
type SceneController = Omit<import('./scenes/tabernacle.js').SceneController, 'project'> & { project(name: string): { x: number; y: number; visible: boolean }; setDial?(value: number): void };

type Engine = (canvas: HTMLCanvasElement, o: SceneOptions & { onDial?: (value: number) => void }) => SceneController;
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
  $('.scene-card').scrollTop = 0;
  $('#prev').style.visibility = i > 0 ? 'visible' : 'hidden';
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
    return p?.visible ? [{ b, x: p.x, y: p.y, along: wide ? p.x : p.y, across: wide ? p.y : p.x, size: wide ? b.offsetWidth : 36, at: 0, side: 0 }] : [];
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
      n.b.style.transform = `translate(${x}px, ${y}px)`;
      const ex = wide ? x + w / 2 : side < 0 ? x + w : x;
      const ey = wide ? (side < 0 ? y + 36 : y) : y + 18;
      lines += `<path d="M${ex} ${ey}L${n.x} ${n.y}"/><circle cx="${n.x}" cy="${n.y}" r="4"/>`;
    }
  }
  $('.labels svg').innerHTML = lines;
  requestAnimationFrame(place);
}

const stopFromHash = () => stops.findIndex((s) => `#${s.dataset.stop}` === location.hash);

async function start() {
  body.dataset.mode = '3d';
  show('open');
  try {
    const mount = await engines[body.dataset.engine!]();
    scene = mount($<HTMLCanvasElement>('#gl'), {
      quality: 'auto',
      reducedMotion: calm,
      onReady: () => {
        $<HTMLButtonElement>('#start').disabled = false;
        const i = stopFromHash();
        if (i >= 0) go(i);
      },
      onDial: (v) => all<HTMLInputElement>('.dial input').forEach((d) => (d.value = String(v))),
      onError: textOnly,
    });
    body.dataset.has3d = '';
    inset();
  } catch (e) {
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
$('#prev').addEventListener('click', () => go(current - 1));
all('.next').forEach((b) => b.addEventListener('click', () => go(current + 1)));
all('.skip').forEach((b) => b.addEventListener('click', () => go(stops.findIndex((s) => s.dataset.stop === b.dataset.skip))));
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
  else scene?.resume();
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
  if (e.key === 'ArrowRight') go(current + 1);
  if (e.key === 'ArrowLeft' && current > 0) go(current - 1);
});

const gl = document.createElement('canvas').getContext('webgl2');
if (gl) {
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  void start();
} else textOnly('no WebGL 2');
