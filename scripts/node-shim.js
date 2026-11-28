// Shim to spoof Node.js version for Next.js compatibility
Object.defineProperty(process, 'version', {
  value: 'v18.18.0',
  configurable: true,
  writable: false,
});

Object.defineProperty(process.versions, 'node', {
  value: '18.18.0',
  configurable: true,
  writable: false,
});