// src/storage.js
import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_FILE = path.resolve(process.cwd(), 'data', 'tasks.json');

/**
 * Ensures the data directory and JSON file exist.
 * Creates the file with [] if missing.
 */
async function ensureStorageFile() {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
  }
}

/**
 * Reads all records from data/tasks.json asynchronously.
 */
export async function readAll() {
  await ensureStorageFile();
  const content = await fs.readFile(DATA_FILE, 'utf8');
  const parsed = JSON.parse(content);
  return Array.isArray(parsed) ? parsed : [];
}

/**
 * Writes all records to data/tasks.json asynchronously.
 */
export async function writeAll(records) {
  await ensureStorageFile();
  const serialized = `${JSON.stringify(records, null, 2)}\n`;
  await fs.writeFile(DATA_FILE, serialized, 'utf8');
}