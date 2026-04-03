/**
 * 色彩理论算法测试脚本
 * 用于验证色彩转换和推荐算法的正确性
 */

// HEX 转 RGB
function hexToRgb(hex) {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

// RGB 转 HEX
function rgbToHex(rgb) {
  const toHex = (n) => n.toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

// RGB 转 HSL
function rgbToHsl(rgb) {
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

// HSL 转 RGB
function hslToRgb(hsl) {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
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

// HEX 转 HSL
function hexToHsl(hex) {
  return rgbToHsl(hexToRgb(hex));
}

// HSL 转 HEX
function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

// 标准化色相
function normalizeHue(hue) {
  return ((hue % 360) + 360) % 360;
}

// 生成色彩和谐
function generateHarmony(baseColor, type) {
  const baseHsl = hexToHsl(baseColor);
  const colors = [baseColor];

  switch (type) {
    case 'complementary':
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 180),
      }));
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

// 获取所有和谐方案
function getAllHarmonies(baseColor) {
  return {
    complementary: generateHarmony(baseColor, 'complementary'),
    analogous: generateHarmony(baseColor, 'analogous'),
    triadic: generateHarmony(baseColor, 'triadic'),
    splitComplementary: generateHarmony(baseColor, 'splitComplementary'),
    tetradic: generateHarmony(baseColor, 'tetradic'),
    monochromatic: generateHarmony(baseColor, 'monochromatic'),
  };
}

// 计算颜色距离
function colorDistance(color1, color2) {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
}

// 推荐最佳和谐方案
function recommendBestHarmony(baseColor) {
  const harmonies = getAllHarmonies(baseColor);
  const scores = [];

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

    scores.push({ type, colors, score });
  }

  scores.sort((a, b) => b.score - a.score);
  return scores[0];
}

// 测试函数
function runTests() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║         Color Theory Algorithm Test Suite                  ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  // 测试 1: HEX <-> RGB 转换
  console.log('📋 Test 1: HEX <-> RGB Conversion');
  console.log('─────────────────────────────────────────────────────────────');
  const testHex = '#FF5733';
  const rgb = hexToRgb(testHex);
  const backToHex = rgbToHex(rgb);
  console.log(`  Input:    ${testHex}`);
  console.log(`  RGB:      (${rgb.r}, ${rgb.g}, ${rgb.b})`);
  console.log(`  Back:     ${backToHex}`);
  console.log(`  ✓ Pass:   ${testHex.toLowerCase() === backToHex ? '✅' : '❌'}\n`);

  // 测试 2: RGB <-> HSL 转换
  console.log('📋 Test 2: RGB <-> HSL Conversion');
  console.log('─────────────────────────────────────────────────────────────');
  const testRGB = { r: 255, g: 87, b: 51 };
  const hsl = rgbToHsl(testRGB);
  const backToRGB = hslToRgb(hsl);
  console.log(`  Input RGB:    (${testRGB.r}, ${testRGB.g}, ${testRGB.b})`);
  console.log(`  HSL:          (${hsl.h}°, ${hsl.s}%, ${hsl.l}%)`);
  console.log(`  Back RGB:     (${backToRGB.r}, ${backToRGB.g}, ${backToRGB.b})`);
  const rgbMatch = Math.abs(backToRGB.r - testRGB.r) <= 1 &&
                   Math.abs(backToRGB.g - testRGB.g) <= 1 &&
                   Math.abs(backToRGB.b - testRGB.b) <= 1;
  console.log(`  ✓ Pass:       ${rgbMatch ? '✅' : '❌'}\n`);

  // 测试 3: 色彩和谐生成
  console.log('📋 Test 3: Color Harmony Generation');
  console.log('─────────────────────────────────────────────────────────────');
  const baseColor = '#FF0000';
  const harmonies = getAllHarmonies(baseColor);

  const harmonyNames = {
    complementary: 'Complementary (互补色)',
    analogous: 'Analogous (类似色)',
    triadic: 'Triadic (三色搭配)',
    splitComplementary: 'Split Complementary (分裂互补色)',
    tetradic: 'Tetradic (四色搭配)',
    monochromatic: 'Monochromatic (单色搭配)',
  };

  console.log(`  Base Color: ${baseColor}\n`);
  for (const [type, colors] of Object.entries(harmonies)) {
    console.log(`  ${harmonyNames[type]}:`);
    console.log(`    Colors: ${colors.join(', ')}`);
  }
  console.log();

  // 测试 4: 最佳推荐
  console.log('📋 Test 4: Best Harmony Recommendation');
  console.log('─────────────────────────────────────────────────────────────');
  const testColors = ['#5135FF', '#FF5733', '#00FF00', '#FFD700'];

  for (const color of testColors) {
    const rec = recommendBestHarmony(color);
    console.log(`  Base: ${color} → Recommended: ${rec.type} (score: ${rec.score.toFixed(2)})`);
    console.log(`        Colors: ${rec.colors.join(', ')}`);
  }
  console.log();

  // 测试 5: 颜色距离
  console.log('📋 Test 5: Color Distance Calculation');
  console.log('─────────────────────────────────────────────────────────────');
  const dist1 = colorDistance('#FF0000', '#00FF00');
  const dist2 = colorDistance('#FF0000', '#FF8080');
  console.log(`  Red to Green:     ${dist1.toFixed(2)}`);
  console.log(`  Red to Pink:      ${dist2.toFixed(2)}`);
  console.log(`  ✓ Red-Green > Red-Pink: ${dist1 > dist2 ? '✅' : '❌'}\n`);

  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║              All Tests Completed! ✅                       ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
}

// 运行测试
runTests();
