import {
  createTodoSchema,
  todoIdParamsSchema,
  updateTodoSchema,
  type CreateTodoInput,
  type UpdateTodoInput,
} from '@app/shared';
import { Router } from 'express';
import { AppError } from '../../lib/errors.js';
import { validate } from '../../middleware/validate.js';
import type { TodoRepository } from './todos.repository.js';

export function todosRouter(repo: TodoRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json({ data: await repo.list() });
  });

  router.get('/:id', validate({ params: todoIdParamsSchema }), async (_req, res) => {
    const todo = await repo.get(res.locals.params.id);
    if (!todo) throw AppError.notFound('Todo not found');
    res.json({ data: todo });
  });

  router.post('/', validate({ body: createTodoSchema }), async (req, res) => {
    const todo = await repo.create(req.body as CreateTodoInput);
    res.status(201).location(`${req.baseUrl}/${todo.id}`).json({ data: todo });
  });

  router.patch(
    '/:id',
    validate({ params: todoIdParamsSchema, body: updateTodoSchema }),
    async (req, res) => {
      const todo = await repo.update(res.locals.params.id, req.body as UpdateTodoInput);
      if (!todo) throw AppError.notFound('Todo not found');
      res.json({ data: todo });
    },
  );

  router.delete('/:id', validate({ params: todoIdParamsSchema }), async (_req, res) => {
    const deleted = await repo.delete(res.locals.params.id);
    if (!deleted) throw AppError.notFound('Todo not found');
    res.status(204).end();
  });

  return router;
}
