import type { SceneController as Controller, SceneOptions } from './tabernacle.js';
export type { SceneOptions, SceneQuality } from './tabernacle.js';

/** The stops of the walk through Solomon's temple, in order. */
export type SceneName = 'court' | 'altar' | 'sea' | 'stands' | 'pillars' | 'nave' | 'walls' | 'doors' | 'inner' | 'dedication';

/**
 * Same promises as the first scene. The visitor walks between neighbours; the last stop is another day, so the way
 * to it and back is a short fade. `setAerial(true)` lifts the roof off, and `project(name)` gives the place of a stop's object.
 */
export type SceneController = Omit<Controller, 'project'> & {
  project(name: SceneName): { x: number; y: number; visible: boolean };
};

/** Throws (after calling onError) when the browser has no WebGL. */
export function mountTemple(canvas: HTMLCanvasElement, options?: SceneOptions): Promise<SceneController>;
