// Run with plain Node (not inside Jest): the packages that package.json
// "overrides" forces to newer majors are ES modules, which Node loads with
// require() but Jest's module sandbox can't. webpack itself also runs them
// in plain Node, so this is the same path `npm run build` takes.
// Prints one JSON line with what each check saw.
const fs = require('fs');
const os = require('os');
const path = require('path');
const webpack = require('webpack');

const root = path.join(__dirname, '..', '..');
const resolveFrom = (pkg, request) =>
  require.resolve(request, { paths: [path.dirname(require.resolve(`${pkg}/package.json`, { paths: [root] }))] });

async function htmlLoader() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'twju-html-'));
  // One of the jQuery UI theme images that the app build already ships.
  fs.copyFileSync(resolveFrom('webpack-jquery-ui', 'jquery-ui/themes/base/images/ui-icons_444444_256x240.png'),
    path.join(dir, 'icon.png'));
  fs.writeFileSync(path.join(dir, 'page.html'), '<div class="box"><img src="./icon.png" alt="icon"></div>\n');
  fs.writeFileSync(path.join(dir, 'entry.js'), 'module.exports = require("./page.html");\n');
  const config = require(path.join(root, 'webpack.config.js'));
  const stats = await new Promise((resolve, reject) => {
    webpack({
      ...config,
      devtool: false,
      target: 'node',
      plugins: [],
      resolveLoader: { modules: [path.join(root, 'node_modules')] },
      context: dir,
      entry: './entry.js',
      output: { path: path.join(dir, 'out'), filename: 'out.js', publicPath: '', library: { type: 'commonjs2' } }
    }, (err, s) => (err ? reject(err) : resolve(s)));
  });
  const info = stats.toJson({ all: false, errors: true, assets: true });
  const mod = info.errors.length ? null : require(path.join(dir, 'out', 'out.js'));
  return {
    errors: info.errors.map((e) => e.message),
    assets: info.assets.map((a) => a.name),
    html: mod === null ? null : (typeof mod === 'string' ? mod : mod.default)
  };
}

function prettyError() {
  // pretty-error is what html-webpack-plugin uses to show its errors.
  const PrettyError = require(resolveFrom('html-webpack-plugin', 'pretty-error'));
  return new PrettyError().withoutColors().render(new Error('boom'));
}

(async () => {
  const result = { html: await htmlLoader(), prettyError: prettyError() };
  process.stdout.write(JSON.stringify(result) + '\n');
})().catch((e) => {
  process.stderr.write(String(e && e.stack || e) + '\n');
  process.exit(1);
});
