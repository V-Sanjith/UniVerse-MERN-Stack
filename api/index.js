const app = require('../server/server.js');
const { ensureReady } = require('../server/config/db');

// Vercel serverless handler — ensure DB is initialized before handling requests
let isReady = false;

module.exports = async (req, res) => {
  if (!isReady) {
    await ensureReady();
    isReady = true;
  }
  return app(req, res);
};
