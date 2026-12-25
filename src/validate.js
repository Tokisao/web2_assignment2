// src/validate.js
const ALLOWED_STATUSES = ['todo', 'in-progress', 'done'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

/**
 * Extracts only allowed client fields
 */
export function pickTaskFields(body, { partial = false } = {}) {
  const result = {};

  if (!partial || Object.hasOwn(body, 'title')) {
    result.title = body.title;
  }
  if (!partial || Object.hasOwn(body, 'description')) {
    result.description = body.description;
  }
  if (!partial || Object.hasOwn(body, 'status')) {
    result.status = body.status;
  }
  if (!partial || Object.hasOwn(body, 'dueDate')) {
    result.dueDate = body.dueDate;
  }

  return result;
}

/**
 * Validates task payload.
 * For POST/PUT (mode = 'full'), checks all required fields.
 * For PATCH (mode = 'partial'), checks only provided fields.
 */
export function validateTask(payload, mode = 'full') {
  const errors = [];
  const isFull = mode === 'full';

  // title: required string, 1-100 chars
  if (isFull || Object.hasOwn(payload, 'title')) {
    if (typeof payload.title !== 'string' || payload.title.trim().length === 0) {
      errors.push('title is required');
    } else if (payload.title.trim().length > 100) {
      errors.push('title must be between 1 and 100 characters');
    }
  }

  // description: optional/string in spec; default to '' on full create/replace if omitted
  if (Object.hasOwn(payload, 'description') && typeof payload.description !== 'string') {
    errors.push('description must be a string');
  }

  // status: required enum
  if (isFull || Object.hasOwn(payload, 'status')) {
    if (typeof payload.status !== 'string' || !ALLOWED_STATUSES.includes(payload.status)) {
      errors.push(`status must be one of: ${ALLOWED_STATUSES.join(', ')}`);
    }
  }

  // dueDate: required YYYY-MM-DD
  if (isFull || Object.hasOwn(payload, 'dueDate')) {
    if (!isValidDateString(payload.dueDate)) {
      errors.push('dueDate must be a valid date in YYYY-MM-DD format');
    }
  }

  return errors;
}