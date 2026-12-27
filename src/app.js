import express from 'express';
import { getInfo } from './controllers/tasks.controller.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './middleware/logger.js';
import { notFound } from './middleware/notFound.js';
import { requestId } from './middleware/requestId.js';
import tasksRouter from './routes/tasks.routes.js';

const app = express();

// 1. Request ID
app.use(requestId);
// 2. Logger
app.use(logger);
// 3. JSON body parser
app.use(express.json());

// 4. Info route & resource router
app.get('/', getInfo);
app.use('/api/tasks', tasksRouter);

// 5. 404 handler
app.use(notFound);

// 6. Centralized error handler (always last)
app.use(errorHandler);

export default app;