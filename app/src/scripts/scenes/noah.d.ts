import type { SceneController as Controller, SceneOptions } from './tabernacle.js';
export type { SceneOptions, SceneQuality } from './tabernacle.js';

/** The stops of Genesis 6:13-9:17, in order. */
export type SceneName = 'building' | 'door' | 'decks' | 'rain' | 'waters' | 'ararat' | 'dove' | 'ground' | 'rainbow';

/**
 * Same promises as the first scene. Here `setAerial(true)` shows the year of the flood as one long relief,
 * `project(name)` gives the place of a stop on it, and `setTime` does nothing: each stop has its own hour.
 */
export type SceneController = Omit<Controller, 'project'> & {
  project(name: SceneName): { x: number; y: number; visible: boolean };
};

/** Throws (after calling onError) when the browser has no WebGL. */
export function mountNoah(canvas: HTMLCanvasElement, options?: SceneOptions): Promise<SceneController>;
