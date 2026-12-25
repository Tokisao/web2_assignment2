// src/utils.js
import { StringDecoder } from 'node:string_decoder';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
};

/**
 * Sends a JSON response with consistent headers and status code.
 */
export function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    ...JSON_HEADERS,
    ...extraHeaders,
  });
  res.end(body);
}

/**
 * Sends a standardized error response.
 */
export function sendError(res, statusCode, message, details, extraHeaders = {}) {
  const error = {
    status: statusCode,
    message,
  };

  if (Array.isArray(details) && details.length > 0) {
    error.details = details;
  }

  sendJson(res, statusCode, { error }, extraHeaders);
}

/**
 * Reads the incoming request stream and parses JSON.
 */
export async function parseBody(req, maxBytes = 1_000_000) {
  const decoder = new StringDecoder('utf8');
  let raw = '';
  let byteLength = 0;

  for await (const chunk of req) {
    byteLength += chunk.length;
    if (byteLength > maxBytes) {
      const err = new Error('Request body too large');
      err.statusCode = 400;
      throw err;
    }
    raw += decoder.write(chunk);
  }
  raw += decoder.end();

  if (raw.trim() === '') {
    const err = new Error('Request body must be a valid JSON object');
    err.statusCode = 400;
    throw err;
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const err = new Error('Invalid JSON in request body');
    err.statusCode = 400;
    throw err;
  }

  // Reject arrays, null, primitives
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    const err = new Error('Request body must be a JSON object');
    err.statusCode = 400;
    throw err;
  }

  return parsed;
}