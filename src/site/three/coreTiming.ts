/** Scroll timing of the core scene, shared with the page so its list lights up as each part is wired in. No three.js here. */
export const CORE_TIMING = {
  land: (i: number) => [0.07 + i * 0.075, 0.07 + i * 0.075 + 0.13] as const,
  wired: (i: number) => 0.07 + i * 0.075 + 0.13 + 0.06,
  frame: [0.6, 0.78] as const,
  live: 0.84,
};
