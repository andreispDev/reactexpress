import { z } from 'zod';

export const todoSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1).max(200),
  completed: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type Todo = z.infer<typeof todoSchema>;

export const createTodoSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
});
export type CreateTodoInput = z.infer<typeof createTodoSchema>;

export const updateTodoSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    completed: z.boolean().optional(),
  })
  .refine((v) => v.title !== undefined || v.completed !== undefined, {
    message: 'Provide at least one field to update',
  });
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;

export const todoIdParamsSchema = z.object({ id: z.uuid() });
