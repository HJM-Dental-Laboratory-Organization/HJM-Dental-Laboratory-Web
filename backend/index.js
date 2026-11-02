/**
 * HJM Dental Laboratory Backend Entry Point
 * Delegates to src/server.js
 */

const { app, startServer } = require('./src/server');

if (require.main === module) {
  startServer();
}

module.exports = app;

