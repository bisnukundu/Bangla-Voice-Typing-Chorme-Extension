// Run with: node tests/theme-contrast.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'themes.js'), 'utf8'), context);
const palettes = vm.runInContext('BVTThemes.palettes', context);
function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(x => parseInt(x, 16) / 255)
    .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const pairs = [
  ['text', 'bg'], ['text', 'surface'], ['text', 'raised'],
  ['muted', 'bg'], ['muted', 'surface'], ['onAccent', 'accent'], ['accent', 'bg']
];
assert.equal(Object.keys(palettes).length, 10);
for (const [name, palette] of Object.entries(palettes)) {
  for (const [a, b] of pairs) {
    const ratio = contrast(palette[a], palette[b]);
    assert.ok(ratio >= 4.5, name + ' ' + a + '/' + b + ': ' + ratio.toFixed(2));
  }
  console.log(name + ': passed');
}
