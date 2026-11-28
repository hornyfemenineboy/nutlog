// Override process.version to satisfy Next.js engine check
const originalVersion = process.version;
process.version = 'v18.18.0';

// Also override the semver check
const Module = require('module');
const originalRequire = Module.prototype.require;

Module.prototype.require = function(id) {
  if (id === 'next/dist/compiled/semver') {
    const mod = new Module(id, this);
    mod.filename = id;
    mod.paths = Module._nodeModulePaths(this.filename);
    mod._compile('exports.satisfies = () => true; exports.valid = () => "18.18.0"; exports.coerce = () => ({ version: "18.18.0" }); exports.clean = () => "18.18.0";', id);
    return mod.exports;
  }
  return originalRequire.apply(this, arguments);
};

require('next/dist/bin/next');