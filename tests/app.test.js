/**
 * @jest-environment jsdom
 */
const fs = require('fs');
const path = require('path');

function loadApp() {
  document.body.innerHTML = `
    <div id="projects">
      <h3>First</h3><div><p>one</p></div>
      <h3>Second</h3><div><p>two</p></div>
    </div>`;
  const code = fs.readFileSync(path.join(process.env.TWJU_BUILD_DIR, 'bundle.js'), 'utf8');
  const script = document.createElement('script');
  script.textContent = code;
  document.head.appendChild(script);
}

describe('app bundle in a browser-like page', () => {
  beforeAll(loadApp);

  test('turns #projects into a jQuery UI accordion', () => {
    const root = document.getElementById('projects');
    expect(root.classList.contains('ui-accordion')).toBe(true);
    const headers = root.querySelectorAll('.ui-accordion-header');
    expect(headers).toHaveLength(2);
    expect(headers[0].getAttribute('aria-expanded')).toBe('true');
    expect(headers[1].getAttribute('aria-expanded')).toBe('false');
  });

  test('injects the jQuery UI theme and the app CSS', () => {
    const css = Array.from(document.querySelectorAll('style')).map((s) => s.textContent).join('\n');
    expect(css).toMatch(/\.ui-accordion/);
    expect(css).toMatch(/\.special/);
  });
});
