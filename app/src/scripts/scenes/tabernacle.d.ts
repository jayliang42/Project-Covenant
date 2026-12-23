/** 'high' has bloom and lamp shadows; 'low' is for phones with little power. */
export type SceneQuality = 'high' | 'low';
export type SceneName = 'gate' | 'altar' | 'basin' | 'tent' | 'lampstand' | 'table' | 'incense' | 'veil' | 'ark';

export interface SceneOptions {
  /** 'auto' guesses from the device and drops to 'low' when frames stay slow for two seconds. */
  quality?: 'auto' | SceneQuality;
  /** No walking (cuts instead), no sway, no moving particles. */
  reducedMotion?: boolean;
  /** The first frames are on the screen. */
  onReady?(): void;
  /** The visitor stands at station i (-1 is the opening view). */
  onArrive?(i: number): void;
  onQuality?(quality: SceneQuality): void;
  onError?(error: unknown): void;
}

export interface SceneController {
  readonly stations: number;
  /** Walks to a neighbour. Cuts when `jump` is set or the station is further away. Resolves on arrival. */
  go(i: number, options?: { jump?: boolean }): Promise<void>;
  setAerial(on: boolean): void;
  /** Where to put a name, in CSS pixels of the canvas. */
  project(name: SceneName): { x: number; y: number; visible: boolean };
  /** CSS pixels covered by the text card. */
  setInset(inset: { left?: number; bottom?: number }): void;
  /** 0 = dusk, 1 = night. The scene moves there by itself. */
  setTime(t: number): void;
  setQuality(quality: SceneQuality): void;
  pause(): void;
  resume(): void;
  dispose(): void;
  readonly debug: { info(): { calls: number; triangles: number; quality: SceneQuality; s: number; station: number } };
}

/** Throws (after calling onError) when the browser has no WebGL. */
export function mountTabernacle(canvas: HTMLCanvasElement, options?: SceneOptions): Promise<SceneController>;
