import { describe, expect, it } from 'vitest';
import { createTodoSchema, updateTodoSchema } from './todo.js';

describe('createTodoSchema', () => {
  it('trims the title', () => {
    expect(createTodoSchema.parse({ title: '  Buy milk ' })).toEqual({ title: 'Buy milk' });
  });

  it('rejects an empty title', () => {
    expect(createTodoSchema.safeParse({ title: '   ' }).success).toBe(false);
  });
});

describe('updateTodoSchema', () => {
  it('requires at least one field', () => {
    expect(updateTodoSchema.safeParse({}).success).toBe(false);
    expect(updateTodoSchema.safeParse({ completed: true }).success).toBe(true);
  });
});
