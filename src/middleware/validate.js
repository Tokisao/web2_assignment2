import { validateTaskPayload } from '../models/tasks.model.js';

export function validateTask(mode = 'full') {
  return (req, res, next) => {
    const errors = validateTaskPayload(req.body, mode);
    if (errors.length > 0) {
      return res.status(400).json({
        error: {
          status: 400,
          message: 'Validation failed',
          details: errors,
        },
      });
    }
    next();
  };
}