export interface Hsv {
  h: number; // 0-360
  s: number; // 0-1
  v: number; // 0-1
}

export function hsvToHex({ h, s, v }: Hsv) {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`.toUpperCase();
}

function toOklab(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}

/**
 * Closeness of two colours, 0 to 100, based on their distance in OKLab so it
 * follows perception rather than hex digits. Tuned so a barely visible
 * difference scores about 95 and a different hue family falls under 20.
 */
export function matchScore(a: string, b: string) {
  const [x, y] = [toOklab(a), toOklab(b)];
  const distance = Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
  return Math.round(100 * Math.exp(-((distance / 0.13) ** 1.2)));
}

/** Readable text colour (dark or light) on top of a given background. */
export const inkOn = (hex: string) => (toOklab(hex)[0] > 0.66 ? '#140F2D' : '#FFFFFF');
