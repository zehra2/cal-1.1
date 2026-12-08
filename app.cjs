/**
 * cPanel "Setup Node.js App" (Phusion Passenger) startup file.
 *
 * In cPanel -> Setup Node.js App:
 *   - Node.js version: 20.x or 22.x
 *   - Application mode: Production
 *   - Application root: (folder containing package.json and app.cjs)
 *   - Application URL: americacalculator.com
 *   - Application startup file: app.cjs
 */
'use strict';

const { register } = require('tsx/esm/api');

register();
import('./server.ts').catch((err) => {
  console.error('Failed to start AmericaCalculator server:', err);
  process.exit(1);
});
