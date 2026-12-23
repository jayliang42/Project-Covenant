import type { SceneController as Controller, SceneOptions as Options } from './tabernacle.js';
export type { SceneQuality } from './tabernacle.js';

/** The stops of Mark 2:1-12, in order. */
export type SceneName = 'shore' | 'lane' | 'courtyard' | 'door' | 'four' | 'steps' | 'roof' | 'opening' | 'room' | 'out';

/** `onDial` tells where the slider of a stop stands when the stop opens. */
export type SceneOptions = Options & { onDial?: (value: number) => void };

/**
 * Same promises as the first scene. Here `setAerial(true)` shows the village from above, `project(name)` gives the place
 * of a stop in that view, and `setTime` does nothing: each stop has its own hour.
 * `setDial(0..1)` is the visitor's own hand. At `roof` it lays the four layers, at `opening` and `room` it lets the mat down.
 * At the other stops it does nothing and `dial` is null.
 */
export type SceneController = Omit<Controller, 'project'> & {
  project(name: SceneName): { x: number; y: number; visible: boolean };
  setDial(value: number): void;
  readonly dial: number | null;
};

/** Throws (after calling onError) when the browser has no WebGL. */
export function mountCapernaum(canvas: HTMLCanvasElement, options?: SceneOptions): Promise<SceneController>;
