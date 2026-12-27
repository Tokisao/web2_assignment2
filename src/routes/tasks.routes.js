import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  patchTask,
  replaceTask,
} from '../controllers/tasks.controller.js';
import { validateTask } from '../middleware/validate.js';

const router = Router();

router
  .route('/')
  .get(listTasks)
  .post(validateTask('full'), createTask)
  .all((_req, res) => {
    res.set('Allow', 'GET, POST').status(405).json({
      error: { status: 405, message: 'Method not allowed' },
    });
  });

router
  .route('/:id')
  .get(getTaskById)
  .put(validateTask('full'), replaceTask)
  .patch(validateTask('partial'), patchTask)
  .delete(deleteTask)
  .all((_req, res) => {
    res.set('Allow', 'GET, PUT, PATCH, DELETE').status(405).json({
      error: { status: 405, message: 'Method not allowed' },
    });
  });

export default router;