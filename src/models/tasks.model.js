import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_FILE = path.resolve(process.cwd(), 'data', 'tasks.json');
const ALLOWED_STATUSES = ['todo', 'in-progress', 'done'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

export function validateTaskPayload(body, mode = 'full') {
  const errors = [];
  const isFull = mode === 'full';

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object'];
  }

  if (isFull || Object.hasOwn(body, 'title')) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push('title is required');
    } else if (body.title.trim().length > 100) {
      errors.push('title must be between 1 and 100 characters');
    }
  }

  if (Object.hasOwn(body, 'description') && typeof body.description !== 'string') {
    errors.push('description must be a string');
  }

  if (isFull || Object.hasOwn(body, 'status')) {
    if (typeof body.status !== 'string' || !ALLOWED_STATUSES.includes(body.status)) {
      errors.push(`status must be one of: ${ALLOWED_STATUSES.join(', ')}`);
    }
  }

  if (isFull || Object.hasOwn(body, 'dueDate')) {
    if (!isValidDate(body.dueDate)) {
      errors.push('dueDate must be a valid date in YYYY-MM-DD format');
    }
  }

  return errors;
}

async function readAll() {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
      return [];
    }
    throw err;
  }
}

async function writeAll(items) {
  await fs.writeFile(DATA_FILE, `${JSON.stringify(items, null, 2)}\n`, 'utf8');
}

export async function findAll(statusFilter) {
  const items = await readAll();
  if (!statusFilter) return items;
  return items.filter(
    (item) =>
      typeof item.status === 'string' &&
      item.status.toLowerCase() === statusFilter.toLowerCase()
  );
}

export async function findById(id) {
  const items = await readAll();
  return items.find((item) => item.id === id) || null;
}

export async function create(data) {
  const items = await readAll();
  const now = new Date().toISOString();

  const task = {
    id: crypto.randomUUID(),
    title: data.title.trim(),
    description: typeof data.description === 'string' ? data.description : '',
    status: data.status,
    dueDate: data.dueDate,
    createdAt: now,
    updatedAt: now,
  };

  items.push(task);
  await writeAll(items);
  return task;
}

export async function replaceById(id, data) {
  const items = await readAll();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const existing = items[index];
  const updated = {
    id: existing.id,
    title: data.title.trim(),
    description: typeof data.description === 'string' ? data.description : '',
    status: data.status,
    dueDate: data.dueDate,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  items[index] = updated;
  await writeAll(items);
  return updated;
}

export async function updateById(id, data) {
  const items = await readAll();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const existing = items[index];
  const updated = {
    ...existing,
    ...(Object.hasOwn(data, 'title') ? { title: data.title.trim() } : {}),
    ...(Object.hasOwn(data, 'description') ? { description: data.description } : {}),
    ...(Object.hasOwn(data, 'status') ? { status: data.status } : {}),
    ...(Object.hasOwn(data, 'dueDate') ? { dueDate: data.dueDate } : {}),
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  items[index] = updated;
  await writeAll(items);
  return updated;
}

export async function removeById(id) {
  const items = await readAll();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return false;

  items.splice(index, 1);
  await writeAll(items);
  return true;
}