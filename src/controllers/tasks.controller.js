import * as TasksModel from '../models/tasks.model.js';

export function getInfo(_req, res) {
  res.status(200).json({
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

export async function listTasks(req, res) {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const data = await TasksModel.findAll(status);
  res.status(200).json({ count: data.length, data });
}

export async function getTaskById(req, res) {
  const task = await TasksModel.findById(req.params.id);
  if (!task) {
    return res.status(404).json({
      error: { status: 404, message: `Task with id "${req.params.id}" not found` },
    });
  }
  res.status(200).json({ data: task });
}

export async function createTask(req, res) {
  const task = await TasksModel.create(req.body);
  res.status(201).set('Location', `/api/tasks/${task.id}`).json({ data: task });
}

export async function replaceTask(req, res) {
  const task = await TasksModel.replaceById(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({
      error: { status: 404, message: `Task with id "${req.params.id}" not found` },
    });
  }
  res.status(200).json({ data: task });
}

export async function patchTask(req, res) {
  const task = await TasksModel.updateById(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({
      error: { status: 404, message: `Task with id "${req.params.id}" not found` },
    });
  }
  res.status(200).json({ data: task });
}

export async function deleteTask(req, res) {
  const deleted = await TasksModel.removeById(req.params.id);
  if (!deleted) {
    return res.status(404).json({
      error: { status: 404, message: `Task with id "${req.params.id}" not found` },
    });
  }
  res.status(204).end();
}