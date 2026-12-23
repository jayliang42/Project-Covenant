import type { SceneController as Controller, SceneOptions } from './tabernacle.js';
export type { SceneOptions, SceneQuality } from './tabernacle.js';

/** The stops of Acts 27:1-28:1, in order. */
export type SceneName = 'myra' | 'havens' | 'storm' | 'cargo' | 'dark' | 'anchors' | 'bread' | 'bay' | 'malta';

/**
 * Same promises as the first scene. Here `setAerial(true)` shows a chart of the voyage, `project(name)` gives the
 * place of a stop on that chart, and `setTime` does nothing: each stop has its own hour.
 */
export type SceneController = Omit<Controller, 'project'> & {
  project(name: SceneName): { x: number; y: number; visible: boolean };
};

/** Throws (after calling onError) when the browser has no WebGL. */
export function mountShipwreck(canvas: HTMLCanvasElement, options?: SceneOptions): Promise<SceneController>;
