// The step view of a lesson (front matter `steps: true`): which screens it has, in which order,
// and how the rendered body is cut into its `## ` sections.
// No DOM and no Astro here: the build, the browser and the tests all import this file.

export type StepKind = 'open' | 'passage' | 'section' | 'figure' | 'question' | 'more' | 'finish';
/** One screen. `at` is the section number (1-based) for a section, or the index in `figures` or `check`. */
export interface Step { kind: StepKind; at?: number }

/** How many `## ` headings a Markdown body has. Lines inside a fenced code block do not count. */
export function countSections(markdown: string): number {
  let fence = '';
  let n = 0;
  for (const line of markdown.split(/\r?\n/)) {
    const mark = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (mark && !fence) fence = mark;
    else if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = '';
    else if (!fence && /^ {0,3}##\s+\S/.test(line)) n++;
  }
  return n;
}

/** Cuts a rendered body at its h2 headings. Joining the parts again gives the same HTML. */
export function splitSections(html: string): { intro: string; sections: { heading: string; body: string }[] } {
  const [intro, ...rest] = html.split(/(?=<h2[\s>])/);
  if (intro.startsWith('<h2')) rest.unshift(intro);
  return {
    intro: intro.startsWith('<h2') ? '' : intro,
    sections: rest.map((part) => {
      const end = part.indexOf('</h2>') + '</h2>'.length;
      return { heading: part.slice(0, end), body: part.slice(end) };
    }),
  };
}

/** `check` and `figures` entries that point past the last section, for the build to report. */
export function sectionProblems(count: number, check: { section?: number }[], figures: { id: string; section: number }[]): string[] {
  const has = `the lesson has ${count} "## " section${count === 1 ? '' : 's'}`;
  return [
    ...check.flatMap((q, i) => (q.section && q.section > count ? [`check #${i + 1}: section ${q.section} does not exist, ${has}`] : [])),
    ...figures.flatMap((f) => (f.section > count ? [`figure "${f.id}": section ${f.section} does not exist, ${has}`] : [])),
  ];
}

/**
 * Every screen of a lesson in reading order: the text of a section, its drawings, its questions.
 * A question without `section` comes after the last section.
 */
export function planSteps(sections: number, check: { section?: number }[], hasPassage: boolean, figures: { section: number }[] = []): Step[] {
  const steps: Step[] = [{ kind: 'open' }];
  if (hasPassage) steps.push({ kind: 'passage' });
  const ask = (section?: number) => check.forEach((q, at) => { if (q.section === section) steps.push({ kind: 'question', at }); });
  for (let s = 1; s <= sections; s++) {
    steps.push({ kind: 'section', at: s });
    figures.forEach((f, at) => { if (f.section === s) steps.push({ kind: 'figure', at }); });
    ask(s);
  }
  ask(undefined);
  return [...steps, { kind: 'more' }, { kind: 'finish' }];
}

/** The address of a screen: the opening screen is the plain page, the others are #step-2, #step-3 … */
export const hashOfStep = (i: number) => (i > 0 ? `#step-${i + 1}` : '');

/** The screen an address asks for, or null when the hash names something else (a heading, a verse). */
export function stepOfHash(hash: string, total: number): number | null {
  if (!hash || hash === '#') return 0;
  const n = Number(hash.match(/^#step-(\d+)$/)?.[1] ?? NaN);
  return n >= 1 && n <= total ? n - 1 : null;
}
