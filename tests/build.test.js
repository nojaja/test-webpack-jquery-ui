const fs = require('fs');
const path = require('path');

const outDir = process.env.TWJU_BUILD_DIR;
const stats = JSON.parse(fs.readFileSync(path.join(outDir, 'stats.json'), 'utf8'));

describe('webpack build', () => {
  test('compiles without errors or warnings', () => {
    expect(stats.errors).toEqual([]);
    expect(stats.warnings).toEqual([]);
  });

  test('emits bundle.js and the jQuery UI theme images', () => {
    const names = stats.assets.map((a) => a.name);
    expect(names).toContain('bundle.js');
    expect(names.some((n) => /^assets\/images\/ui-icons_.*\.png$/.test(n))).toBe(true);
    expect(fs.existsSync(path.join(outDir, 'bundle.js'))).toBe(true);
  });
});
