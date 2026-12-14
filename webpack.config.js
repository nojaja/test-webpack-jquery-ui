const path = require('path');
const src = path.join(__dirname, 'src');
const dist = path.join(__dirname, 'dist');
const webpack = require('webpack');
//require('jquery-ui/ui/core.js');
//require('jquery-ui/ui/widgets/resizable.js');

module.exports = {
  mode: 'development',
  devtool: 'inline-source-map',
  devServer: {
    static: dist
  },
  context: src,
  entry: {
    main: './js/index.js',
  },
  output: {
    filename: 'bundle.js',
    sourceMapFilename: '[name].map',
    path: dist,
    publicPath: ""
  },
  module: {
    rules: [{
      test: /\.css$/,
      use: ["style-loader", "css-loader"]
    }, {
      test: /\.(jpe?g|png|gif)$/i,
      type: 'asset/resource',
      generator: {
        filename: 'assets/images/[name][ext]'
      }
    }, {
      test: /\.html$/,
      use: ['html-loader']
    }, {
      test: /\.ttf$/,
      type: 'asset/resource'
    }]
  },
  plugins: [
    new webpack.ProvidePlugin({
      $: 'jquery',
      jQuery: 'jquery',
      "window.jQuery": "jquery",
      "window.$": "jquery"
    })
  ]
};
