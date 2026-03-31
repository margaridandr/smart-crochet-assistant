module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Webpack 5's ModuleConcatenationPlugin (scope hoisting) fails to serialize
      // supplementary-plane Unicode characters (emoji) during code generation.
      // Disabling it has minimal real-world impact and keeps builds stable.
      webpackConfig.optimization.concatenateModules = false;
      return webpackConfig;
    },
  },
};
