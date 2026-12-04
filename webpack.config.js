const CopyWebpackPlugin = require('copy-webpack-plugin');
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const webpack = require('webpack');

const manifestFileName = process.env.BROWSER === 'firefox' ? 'manifest_firefox.json' : 'manifest_chrome.json';

module.exports = (_env, argv) => ({
  entry: {
    popup: './src/popup/index.js',
    slotsContentScript: './src/contentScript/slots.js',
    pictureContentScript: './src/contentScript/picture.js',
    background: './src/background.js',
  },
  stats: {warnings:false},
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].bundle.js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: { loader: 'babel-loader', options: { envName: argv.mode || 'production' } },
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/popup/popup.html',
      filename: 'popup.html',
      chunks: ['popup'],
    }),
    new CopyWebpackPlugin({
      patterns: [
        { from: `src/${manifestFileName}`, to: 'manifest.json' },
        { from: 'public/icons', to: 'icons' },
      ],
    }),
    new webpack.DefinePlugin({
      'process.env.BROWSER': JSON.stringify(process.env.BROWSER),
    }),
  ],
  resolve: {
    extensions: ['.js', '.jsx'],
  },
});
