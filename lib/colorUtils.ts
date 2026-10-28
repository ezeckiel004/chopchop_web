/**
 * Utility functions for manipulating color hex values and generating
 * derived shades (hover, alpha, light background, shadows).
 */

export function normalizeHex(color?: string, fallback = "#E8181B"): string {
  if (!color || typeof color !== "string") return fallback;
  let hex = color.trim();
  if (!hex.startsWith("#")) hex = "#" + hex;
  if (/^#[0-9A-Fa-f]{3}$/.test(hex)) {
    hex = "#" + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  }
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return fallback;
  return hex;
}

export function hexToRgb(color: string): { r: number; g: number; b: number } {
  const hex = normalizeHex(color);
  const num = parseInt(hex.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function darkenColor(color: string, percent: number): string {
  const { r, g, b } = hexToRgb(color);
  const factor = 1 - Math.min(100, Math.max(0, percent)) / 100;
  const newR = Math.round(r * factor);
  const newG = Math.round(g * factor);
  const newB = Math.round(b * factor);
  return `#${((1 << 24) + (newR << 16) + (newG << 8) + newB).toString(16).slice(1)}`;
}

export function lightenColor(color: string, percent: number): string {
  const { r, g, b } = hexToRgb(color);
  const factor = Math.min(100, Math.max(0, percent)) / 100;
  const newR = Math.round(r + (255 - r) * factor);
  const newG = Math.round(g + (255 - g) * factor);
  const newB = Math.round(b + (255 - b) * factor);
  return `#${((1 << 24) + (newR << 16) + (newG << 8) + newB).toString(16).slice(1)}`;
}

export function adjustAlpha(color: string, alpha: number): string {
  const { r, g, b } = hexToRgb(color);
  const a = Math.min(1, Math.max(0, alpha));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
