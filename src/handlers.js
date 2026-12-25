// src/handlers.js
import crypto from 'node:crypto';
import { readAll, writeAll } from './storage.js';
import { pickTaskFields, validateTask } from './validate.js';
import { parseBody, sendError, sendJson } from './utils.js';

const RESOURCE_PATH = '/api/tasks';

/**
 * GET /
 */
export async function handleInfo(_req, res) {
  sendJson(res, 200, {
    fullName: 'Zharylgapova Dayana',
    group: 'SE-2538',
    variant: 0,
    resource: 'tasks',
    endpoints: [
      'GET /',
      'GET /api/tasks',
      'GET /api/tasks/:id',
      'POST /api/tasks',
      'PUT /api/tasks/:id',
      'PATCH /api/tasks/:id',
      'DELETE /api/tasks/:id',
    ],
  });
}

/**
 * GET /api/tasks
 */
export async function handleListTasks(req, res, url) {
  const records = await readAll();
  const statusFilter = url.searchParams.get('status');

  const filtered =
    statusFilter !== null
      ? records.filter(
          (item) =>
            typeof item.status === 'string' &&
            item.status.toLowerCase() === statusFilter.toLowerCase()
        )
      : records;

  sendJson(res, 200, {
    count: filtered.length,
    data: filtered,
  });
}

/**
 * GET /api/tasks/:id
 */
export async function handleGetTask(_req, res, _url, { id }) {
  const records = await readAll();
  const task = records.find((item) => item.id === id);

  if (!task) {
    return sendError(res, 404, `Task with id "${id}" not found`);
  }

  sendJson(res, 200, { data: task });
}

/**
 * POST /api/tasks
 */
export async function handleCreateTask(req, res) {
  const body = await parseBody(req);
  const picked = pickTaskFields(body, { partial: false });
  const errors = validateTask(picked, 'full');

  if (errors.length > 0) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const now = new Date().toISOString();
  const newTask = {
    id: crypto.randomUUID(),
    title: picked.title.trim(),
    description: typeof picked.description === 'string' ? picked.description : '',
    status: picked.status,
    dueDate: picked.dueDate,
    createdAt: now,
    updatedAt: now,
  };

  const records = await readAll();
  records.push(newTask);
  await writeAll(records);

  sendJson(
    res,
    201,
    { data: newTask },
    { Location: `${RESOURCE_PATH}/${newTask.id}` }
  );
}

/**
 * PUT /api/tasks/:id
 */
export async function handleReplaceTask(req, res, _url, { id }) {
  const records = await readAll();
  const index = records.findIndex((item) => item.id === id);

  if (index === -1) {
    return sendError(res, 404, `Task with id "${id}" not found`);
  }

  const body = await parseBody(req);
  const picked = pickTaskFields(body, { partial: false });
  const errors = validateTask(picked, 'full');

  if (errors.length > 0) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const existing = records[index];
  const updatedTask = {
    id: existing.id,
    title: picked.title.trim(),
    description: typeof picked.description === 'string' ? picked.description : '',
    status: picked.status,
    dueDate: picked.dueDate,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  records[index] = updatedTask;
  await writeAll(records);

  sendJson(res, 200, { data: updatedTask });
}

/**
 * PATCH /api/tasks/:id
 */
export async function handlePatchTask(req, res, _url, { id }) {
  const records = await readAll();
  const index = records.findIndex((item) => item.id === id);

  if (index === -1) {
    return sendError(res, 404, `Task with id "${id}" not found`);
  }

  const body = await parseBody(req);
  const picked = pickTaskFields(body, { partial: true });
  const errors = validateTask(picked, 'partial');

  if (errors.length > 0) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const existing = records[index];
  const updatedTask = {
    ...existing,
    ...(Object.hasOwn(picked, 'title') ? { title: picked.title.trim() } : {}),
    ...(Object.hasOwn(picked, 'description') ? { description: picked.description } : {}),
    ...(Object.hasOwn(picked, 'status') ? { status: picked.status } : {}),
    ...(Object.hasOwn(picked, 'dueDate') ? { dueDate: picked.dueDate } : {}),
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  records[index] = updatedTask;
  await writeAll(records);

  sendJson(res, 200, { data: updatedTask });
}

/**
 * DELETE /api/tasks/:id
 */
export async function handleDeleteTask(_req, res, _url, { id }) {
  const records = await readAll();
  const index = records.findIndex((item) => item.id === id);

  if (index === -1) {
    return sendError(res, 404, `Task with id "${id}" not found`);
  }

  records.splice(index, 1);
  await writeAll(records);

  res.writeHead(204);
  res.end();
}