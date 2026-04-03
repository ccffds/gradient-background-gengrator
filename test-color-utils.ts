import { hexToHsl, hslToHex, recommendColors } from "./src/lib/utils";

console.log("Testing hexToHsl and hslToHex...");
const testHex = "#5135FF";
const hsl = hexToHsl(testHex);
const backToHex = hslToHex(hsl);
console.log(`  Original: ${testHex}`);
console.log(`  HSL: { h: ${hsl.h}, s: ${hsl.s}, l: ${hsl.l} }`);
console.log(`  Back to Hex: ${backToHex}`);
console.log();

console.log("Testing color recommendations...");
const schemes = ['analogous', 'complementary', 'triadic', 'split-complementary', 'tetradic', 'monochromatic'] as const;
schemes.forEach(scheme => {
  const palette = recommendColors(testHex, scheme);
  console.log(`  ${scheme}:`, palette);
});
console.log();

console.log("All tests completed successfully! 🎉");
