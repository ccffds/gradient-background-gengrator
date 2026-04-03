import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function colorToParam(color: string): string {
  if (typeof color !== 'string') {
    return 'hex_000000';
  }
  if (color.startsWith('#')) {
    return 'hex_' + color.slice(1);
  }
  return color;
}

export function paramToColor(param: string): string {
  if (typeof param !== 'string') {
    return '#000000';
  }
  if (param.startsWith('hex_')) {
    return '#' + param.slice(4);
  }
  return param;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface HSV {
  h: number;
  s: number;
  v: number;
}

export function hsvToHsl(hsv: HSV): HSL {
  let { h, s, v } = hsv;
  s /= 100;
  v /= 100;
  const l = v * (1 - s / 2);
  const newS = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return { h, s: newS * 100, l: l * 100 };
}

export function hslToHsv(hsl: HSL): HSV {
  let { h, s, l } = hsl;
  s /= 100;
  l /= 100;
  const v = l + s * Math.min(l, 1 - l);
  const newS = v === 0 ? 0 : 2 * (1 - l / v);
  return { h, s: newS * 100, v: v * 100 };
}

export function hsvToHex(hsv: HSV): string {
  const hsl = hsvToHsl(hsv);
  return hslToHex(hsl);
}

export function hexToHsv(hex: string): HSV {
  const hsl = hexToHsl(hex);
  return hslToHsv(hsl);
}

export function hexToHsl(hex: string): HSL {
  if (typeof hex !== 'string') {
    return { h: 0, s: 0, l: 0 };
  }
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16) / 255;
    g = parseInt(hex[2] + hex[2], 16) / 255;
    b = parseInt(hex[3] + hex[3], 16) / 255;
  } else if (hex.length === 7) {
    r = parseInt(hex[1] + hex[2], 16) / 255;
    g = parseInt(hex[3] + hex[4], 16) / 255;
    b = parseInt(hex[5] + hex[6], 16) / 255;
  }
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToHex(hsl: HSL): string {
  let { h, s, l } = hsl;
  h /= 360;
  s /= 100;
  l /= 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export type ColorScheme = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';

export function recommendColors(baseHex: string, scheme: ColorScheme = 'analogous'): string[] {
  const baseHsl = hexToHsl(baseHex);
  const colors: string[] = [baseHex];

  const addColor = (hOffset: number, sOffset: number = 0, lOffset: number = 0) => {
    const newH = (baseHsl.h + hOffset + 360) % 360;
    const newS = Math.max(0, Math.min(100, baseHsl.s + sOffset));
    const newL = Math.max(0, Math.min(100, baseHsl.l + lOffset));
    const newColor = hslToHex({ h: newH, s: newS, l: newL });
    if (!colors.includes(newColor)) {
      colors.push(newColor);
    }
  };

  switch (scheme) {
    case 'complementary':
      addColor(180);
      addColor(180, 10, -10);
      addColor(180, -10, 10);
      addColor(0, 10, -10);
      addColor(0, -10, 10);
      break;
    case 'analogous':
      addColor(-30);
      addColor(30);
      addColor(-60);
      addColor(60);
      addColor(-30, 0, 15);
      addColor(30, 0, -15);
      break;
    case 'triadic':
      addColor(120);
      addColor(240);
      addColor(120, 0, 15);
      addColor(240, 0, -15);
      addColor(0, 0, -15);
      break;
    case 'split-complementary':
      addColor(150);
      addColor(210);
      addColor(150, 0, 15);
      addColor(210, 0, -15);
      addColor(0, 0, 15);
      break;
    case 'tetradic':
      addColor(60);
      addColor(180);
      addColor(240);
      addColor(60, 0, 15);
      addColor(180, 0, -15);
      break;
    case 'monochromatic':
      addColor(0, 0, 20);
      addColor(0, 0, -20);
      addColor(0, 15, 10);
      addColor(0, -15, -10);
      addColor(0, 0, 35);
      addColor(0, 0, -35);
      break;
  }
  
  return colors.slice(0, 8);
}