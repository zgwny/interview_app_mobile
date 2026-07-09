const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// punycode 是 Node 内置模块，React Native 不支持，用 npm 安装的 polyfill 替代
const punycodePolyfill = path.resolve(__dirname, 'node_modules/punycode');

const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'punycode') {
    return { filePath: punycodePolyfill + '/punycode.js', type: 'sourceFile' };
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
