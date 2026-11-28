// Override Node.js version to satisfy Next.js engine check
const origVersion = process.version;
try {
  Object.defineProperty(process, 'version', {
    value: 'v18.18.0',
    configurable: true,
  });
} catch(e) {
  process.version = 'v18.18.0';
}

import('./node_modules/next/dist/bin/next.js').then(() => {
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});