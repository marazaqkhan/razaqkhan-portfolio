// Types for flock.js (the starling murmuration engine).

export type FalconScreen = { x: number; y: number; a: number; size: number } | null;

export interface Flock {
  N: number;
  t: number;
  centre: number[];
  /** Set how many birds fly (up to 5,000). */
  setN(n: number): void;
  /** Tell a roaming flock how much of the canvas is visible, so it uses the whole area. */
  setView(W: number, H: number): void;
  /** Advance the simulation by one 1/60 s tick. */
  step(): void;
  /** Work out every bird's screen segment for a canvas of W×H with its centre at H×cyFrac. */
  project(W: number, H: number, cyFrac: number): void;
  /** Stroke one depth band: 0 near, 1 mid, 2 far, 3 scared. */
  stroke(x: CanvasRenderingContext2D, band: number): void;
  /** Send a falcon through the flock, toward a point in flock units (default: its centre). */
  sendFalcon(tx?: number, ty?: number): void;
  falconScreen(W: number, H: number, cyFrac: number): FalconScreen;
  /** Convert a canvas point to flock units (for "send the falcon here"). */
  toWorld(W: number, H: number, cyFrac: number, sx: number, sy: number): [number, number];
  /** Half the visible width and height in flock units (after setView). */
  view: [number, number];
  /** Roaming flocks: pick their own targets around the screen. */
  auto: boolean;
  /** Roaming flocks: keep birds inside the visible sky. */
  edges: boolean;
  placeAt(x: number, y: number, z: number, hvx?: number, hvy?: number): void;
  goTo(x: number, y: number, z: number, speed?: number): void;
  retarget(x: number, y: number, z: number): void;
  arrived(): boolean;
  resumeRoaming(): void;
}

export function createFlock(opt?: { roam?: boolean; autoFalcon?: boolean; max?: number }): Flock;
export function drawFalcon(x: CanvasRenderingContext2D, p: FalconScreen, color: string): void;
/** Runs step at a fixed 60 per second and draw every frame; returns a function that stops it. */
export function runLoop(stepFn: () => void, drawFn: () => void, isPaused: () => boolean): () => void;
