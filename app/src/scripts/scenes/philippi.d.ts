import type { SceneController as Controller, SceneOptions as Options } from './tabernacle.js';
export type { SceneQuality } from './tabernacle.js';

/** The stops of Acts 16:11-40, in order. */
export type SceneName = 'city' | 'river' | 'forum' | 'midnight' | 'quake' | 'here' | 'house' | 'morning';

/** `onDial` tells where the slider of a stop stands when the stop opens. */
export type SceneOptions = Options & { onDial?: (value: number) => void };

/**
 * Same promises as the first scene. Here `setAerial(true)` shows the city from above, `project(name)` gives the place
 * of a stop in that view, and `setTime` does nothing: each stop has its own hour.
 * `setDial(0..1)` is the visitor's own hand: at `midnight` the light of the lamp, at `quake` the strength of the shaking,
 * at `here` the lamps that are brought in, at `house` the way from the yard up to the table.
 * At the other stops it does nothing and `dial` is null.
 */
export type SceneController = Omit<Controller, 'project'> & {
  /** `r` is the radius of the dashed ring round a place that is not known. */
  project(name: SceneName): { x: number; y: number; visible: boolean; r?: number };
  setDial(value: number): void;
  readonly dial: number | null;
};

/** The strength of the shaking `seconds` after the stop opens, before the visitor touches the slider. */
export function quakeRise(seconds: number, rest: number): number;

/** Throws (after calling onError) when the browser has no WebGL. */
export function mountPhilippi(canvas: HTMLCanvasElement, options?: SceneOptions): Promise<SceneController>;
