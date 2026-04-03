/**
 * 色彩理论算法库
 * 提供色彩转换、色彩和谐（配色推荐）算法
 */

export interface HSL {
  h: number; // 色相 0-360
  s: number; // 饱和度 0-100
  l: number; // 亮度 0-100
}

export interface RGB {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

/**
 * 色彩和谐类型
 */
export type HarmonyType =
  | 'complementary'   // 互补色
  | 'analogous'       // 类似色
  | 'triadic'         // 三色搭配
  | 'splitComplementary' // 分裂互补色
  | 'tetradic'        // 四色搭配
  | 'monochromatic';  // 单色搭配

/**
 * HEX 转 RGB
 */
export function hexToRgb(hex: string): RGB {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

/**
 * RGB 转 HEX
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

/**
 * RGB 转 HSL
 */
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

/**
 * HSL 转 RGB
 */
export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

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

/**
 * HEX 转 HSL
 */
export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

/**
 * HSL 转 HEX
 */
export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

/**
 * 标准化色相到 0-360 范围
 */
function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360;
}

/**
 * 生成色彩和谐配色方案
 */
export function generateHarmony(baseColor: string, type: HarmonyType): string[] {
  const baseHsl = hexToHsl(baseColor);
  const colors: string[] = [baseColor];

  switch (type) {
    case 'complementary':
      // 互补色：色相 + 180°
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 180),
      }));
      break;

    case 'analogous':
      // 类似色：色相 -30° 和 +30°
      colors.push(
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h - 30) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 30) })
      );
      break;

    case 'triadic':
      // 三色搭配：色相 +120° 和 +240°
      colors.push(
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 120) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 240) })
      );
      break;

    case 'splitComplementary':
      // 分裂互补色：色相 +150° 和 +210°
      colors.push(
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 150) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 210) })
      );
      break;

    case 'tetradic':
      // 四色搭配（矩形）：色相 +60°, +180°, +240°
      colors.push(
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 60) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 180) }),
        hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 240) })
      );
      break;

    case 'monochromatic':
      // 单色搭配：相同色相，不同亮度和饱和度
      colors.push(
        hslToHex({ ...baseHsl, l: Math.max(20, baseHsl.l - 30) }),
        hslToHex({ ...baseHsl, l: Math.min(80, baseHsl.l + 30) }),
        hslToHex({ ...baseHsl, s: Math.max(20, baseHsl.s - 30), l: Math.min(80, baseHsl.l + 15) })
      );
      break;
  }

  return colors;
}

/**
 * 获取所有色彩和谐方案
 */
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

/**
 * 计算两个颜色之间的色差（欧几里得距离）
 */
export function colorDistance(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
}

/**
 * 根据两个颜色生成渐变色数组
 */
export function generateGradientColors(color1: string, color2: string, steps: number = 4): string[] {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  const colors: string[] = [];

  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const h = hsl1.h + (hsl2.h - hsl1.h) * t;
    const s = hsl1.s + (hsl2.s - hsl1.s) * t;
    const l = hsl1.l + (hsl2.l - hsl1.l) * t;

    colors.push(hslToHex({
      h: normalizeHue(Math.round(h)),
      s: Math.round(s),
      l: Math.round(l),
    }));
  }

  return colors;
}

/**
 * 智能推荐最佳配色方案
 * 基于色彩理论和对比度计算
 */
export function recommendBestHarmony(baseColor: string): { type: HarmonyType; colors: string[]; score: number } {
  const harmonies = getAllHarmonies(baseColor);
  const scores: { type: HarmonyType; colors: string[]; score: number }[] = [];

  for (const [type, colors] of Object.entries(harmonies)) {
    let score = 0;

    // 计算颜色间的平均距离（对比度）
    let totalDistance = 0;
    let pairs = 0;
    for (let i = 0; i < colors.length; i++) {
      for (let j = i + 1; j < colors.length; j++) {
        totalDistance += colorDistance(colors[i], colors[j]);
        pairs++;
      }
    }
    const avgDistance = pairs > 0 ? totalDistance / pairs : 0;

    // 根据和谐类型评分
    switch (type) {
      case 'complementary':
        score = avgDistance * 1.2; // 互补色对比度高，加分
        break;
      case 'analogous':
        score = avgDistance * 0.8; // 类似色对比度低，适合柔和渐变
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

  // 按分数排序，返回最高分
  scores.sort((a, b) => b.score - a.score);
  return scores[0];
}

/**
 * 色彩和谐类型中文名称
 */
export const harmonyTypeNames: Record<HarmonyType, string> = {
  complementary: '互补色',
  analogous: '类似色',
  triadic: '三色搭配',
  splitComplementary: '分裂互补色',
  tetradic: '四色搭配',
  monochromatic: '单色搭配',
};

/**
 * 色彩和谐类型描述
 */
export const harmonyTypeDescriptions: Record<HarmonyType, string> = {
  complementary: '色轮上相对的两种颜色，形成强烈对比',
  analogous: '色轮上相邻的颜色，和谐统一',
  triadic: '色轮上等距的三种颜色，平衡且丰富',
  splitComplementary: '一种颜色与其互补色两侧的颜色，对比柔和',
  tetradic: '色轮上矩形分布的四种颜色，丰富多样',
  monochromatic: '相同色相的不同明度和饱和度，简洁优雅',
};
