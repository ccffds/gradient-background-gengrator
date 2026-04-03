export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'splitComplementary' | 'tetradic' | 'monochromatic';

export function hexToRgb(hex: string): RGB {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360;
}

export function generateHarmony(baseColor: string, type: HarmonyType): string[] {
  const baseHsl = hexToHsl(baseColor);
  const colors: string[] = [baseColor];

  switch (type) {
    case 'complementary':
      colors.push(
        hslToHex({
          ...baseHsl,
          h: normalizeHue(baseHsl.h + 180),
        })
      );
      break;

    case 'analogous':
      colors.push(
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h - 30) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 30) })
      );
      break;

    case 'triadic':
      colors.push(
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 120) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 240) })
      );
      break;

    case 'splitComplementary':
      colors.push(
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 150) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 210) })
      );
      break;

    case 'tetradic':
      colors.push(
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 60) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 180) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 240) })
      );
      break;

    case 'monochromatic':
      colors.push(
        hslToHex({ ...baseHsl, l: Math.max(20, baseHsl.l - 30) }),
        hslToHex({ ...baseHsl, l: Math.min(80, baseHsl.l + 30) }),
        hslToHex({ ...baseHsl, s: Math.max(20, baseHsl.s - 30), l: Math.min(80, baseHsl.l + 15) })
      );
      break;
  }

  return colors;
}

export function getAllHarmonies(baseColor: string): Record<HarmonyType, string[]> {
  return {
    complementary: generateHarmony(baseColor, 'complementary'),
    analogous: generateHarmony(baseColor, 'analogous'),
    triadic: generateHarmony(baseColor, 'triadic'),
    splitComplementary: generateHarmony(baseColor, 'splitComplementary'),
    tetradic: generateHarmony(baseColor, 'tetradic'),
    monochromatic: generateHarmony(baseColor, 'monochromatic'),
  };
}

export function colorDistance(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
}

export function recommendBestHarmony(baseColor: string): { type: HarmonyType; colors: string[]; score: number } {
  const harmonies = getAllHarmonies(baseColor);
  const scores: { type: HarmonyType; colors: string[]; score: number }[] = [];

  for (const [type, colors] of Object.entries(harmonies)) {
    let score = 0;

    let totalDistance = 0;
    let pairs = 0;
    for (let i = 0; i < colors.length; i++) {
      for (let j = i + 1; j < colors.length; j++) {
        totalDistance += colorDistance(colors[i], colors[j]);
        pairs++;
      }
    }
    const avgDistance = pairs > 0 ? totalDistance / pairs : 0;

    switch (type) {
      case 'complementary':
        score = avgDistance * 1.2;
        break;
      case 'analogous':
        score = avgDistance * 0.8;
        break;
      case 'triadic':
        score = avgDistance * 1.1;
        break;
      case 'splitComplementary':
        score = avgDistance * 1.15;
        break;
      case 'tetradic':
        score = avgDistance * 1.0;
        break;
      case 'monochromatic':
        score = avgDistance * 0.7;
        break;
    }

    scores.push({ type: type as HarmonyType, colors, score });
  }

  scores.sort((a, b) => b.score - a.score);
  return scores[0];
}
