// Builds the app once with the real webpack config into a temp folder,
// so the tests check the same bundle that `npm run build` makes.
const fs = require('fs');
const os = require('os');
const path = require('path');
const webpack = require('webpack');

module.exports = async () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'twju-'));
  const config = require('../webpack.config.js');
  const stats = await new Promise((resolve, reject) => {
    webpack({ ...config, output: { ...config.output, path: outDir } }, (err, s) => (err ? reject(err) : resolve(s)));
  });
  const info = stats.toJson({ all: false, errors: true, warnings: true, assets: true });
  fs.writeFileSync(path.join(outDir, 'stats.json'), JSON.stringify(info));
  process.env.TWJU_BUILD_DIR = outDir;
};
