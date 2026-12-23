// Checks the packages that package.json "overrides" forces to newer majors
// (parse5 8 under html-loader and jsdom, css-select 7 / htmlparser2 12 under
// renderkid), so a later dependency update can't silently break them.
// jsdom's parse5 is covered by app.test.js, which runs in the jsdom environment.
const { execFileSync } = require('child_process');
const path = require('path');

let result;
beforeAll(() => {
  const out = execFileSync(process.execPath, [path.join(__dirname, 'helpers', 'check-overrides.js')], { encoding: 'utf8' });
  result = JSON.parse(out.trim().split('\n').pop());
});

describe('overridden dependencies', () => {
  test('html-loader (parse5 8) turns an .html import into a module with its image', () => {
    expect(result.html.errors).toEqual([]);
    expect(result.html.assets).toContain('assets/images/icon.png');
    expect(result.html.html).toMatch(/<div class="box"><img src="[^"]*assets\/images\/icon\.png" alt="icon"><\/div>/);
  });

  test('pretty-error (renderkid with css-select 7 / htmlparser2 12) renders an error', () => {
    expect(result.prettyError).toMatch(/Error: boom/);
  });
});
