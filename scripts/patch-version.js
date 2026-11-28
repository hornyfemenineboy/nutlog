try {
  Object.defineProperty(process, 'version', {
    value: 'v18.18.0',
    configurable: true,
    writable: true,
  });
} catch(e) {
  process.version = 'v18.18.0';
}

try {
  Object.defineProperty(process.versions, 'node', {
    value: '18.18.0',
    configurable: true,
    writable: true,
  });
} catch(e) {
  process.versions.node = '18.18.0';
}