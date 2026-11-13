/**
 * Shared motion constants for anime.js v4 animations
 */

export const MOTION = {
  durations: {
    instant: 150,
    fast: 300,
    normal: 600,
    slow: 900,
    reveal: 1100,
    count: 1200,
    float: 2500,
    loopScan: 2400,
    loopPath: 5000,
    wave: 6000,
    marquee: 30000,
  },
  eases: {
    default: "outExpo",
    smooth: "inOutSine",
    elastic: "outElastic(1, .6)",
    quart: "outQuart",
    quad: "outQuad",
    linear: "linear",
  },
  staggers: {
    micro: 40,
    fast: 60,
    medium: 80,
    grid: 90,
    cards: 100,
    titles: 120,
    section: 150,
    rings: 600,
  },
} as const;
