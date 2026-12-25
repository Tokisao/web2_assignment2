// src/server.js
import http from 'node:http';
import { routeRequest } from './router.js';
import { sendError } from './utils.js';

const PORT = Number(process.env.PORT) || 3000;

const server = http.createServer((req, res) => {
  const startTime = process.hrtime.bigint();
  const method = req.method ?? 'UNKNOWN';
  const rawUrl = req.url ?? '/';

  res.on('finish', () => {
    const durationMs = Math.round(Number(process.hrtime.bigint() - startTime) / 1_000_000);
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${method} ${rawUrl} ${res.statusCode} - ${durationMs}ms`);
  });

  routeRequest(req, res).catch((err) => {
    // Expected body parsing errors return 400
    if (err && err.statusCode === 400) {
      if (!res.headersSent) {
        sendError(res, 400, err.message);
      }
      return;
    }

    // Unexpected errors never crash the server and never expose stack traces
    console.error('Unhandled server error:', err);
    if (!res.headersSent) {
      sendError(res, 500, 'Internal server error');
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});