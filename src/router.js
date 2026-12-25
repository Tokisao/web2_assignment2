// src/router.js
import {
  handleCreateTask,
  handleDeleteTask,
  handleGetTask,
  handleInfo,
  handleListTasks,
  handlePatchTask,
  handleReplaceTask,
} from './handlers.js';
import { sendError } from './utils.js';

const ITEM_PATH_REGEX = /^\/api\/tasks\/([^/]+)$/;

/**
 * Routes incoming HTTP requests by method and pathname.
 */
export async function routeRequest(req, res) {
  const method = req.method ?? 'GET';
  const url = new URL(req.url ?? '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  // Info route
  if (pathname === '/') {
    if (method === 'GET') {
      return handleInfo(req, res, url);
    }
    return sendError(res, 405, 'Method not allowed', undefined, { Allow: 'GET' });
  }

  // Collection route
  if (pathname === '/api/tasks') {
    if (method === 'GET') {
      return handleListTasks(req, res, url);
    }
    if (method === 'POST') {
      return handleCreateTask(req, res, url);
    }
    return sendError(res, 405, 'Method not allowed', undefined, {
      Allow: 'GET, POST',
    });
  }

  // Item route: /api/tasks/:id
  const match = pathname.match(ITEM_PATH_REGEX);
  if (match) {
    const id = decodeURIComponent(match[1]);

    if (method === 'GET') {
      return handleGetTask(req, res, url, { id });
    }
    if (method === 'PUT') {
      return handleReplaceTask(req, res, url, { id });
    }
    if (method === 'PATCH') {
      return handlePatchTask(req, res, url, { id });
    }
    if (method === 'DELETE') {
      return handleDeleteTask(req, res, url, { id });
    }

    return sendError(res, 405, 'Method not allowed', undefined, {
      Allow: 'GET, PUT, PATCH, DELETE',
    });
  }

  // Unknown route
  return sendError(res, 404, 'Route not found');
}