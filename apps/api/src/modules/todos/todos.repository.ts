import type { CreateTodoInput, Todo, UpdateTodoInput } from '@app/shared';
import { randomUUID } from 'node:crypto';

/**
 * Storage port for todos. Swap InMemoryTodoRepository for a database-backed
 * implementation (Postgres, etc.) without touching routes or services.
 */
export interface TodoRepository {
  list(): Promise<Todo[]>;
  get(id: string): Promise<Todo | undefined>;
  create(input: CreateTodoInput): Promise<Todo>;
  update(id: string, input: UpdateTodoInput): Promise<Todo | undefined>;
  delete(id: string): Promise<boolean>;
}

export class InMemoryTodoRepository implements TodoRepository {
  private readonly items = new Map<string, Todo>();

  async list() {
    return [...this.items.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async get(id: string) {
    return this.items.get(id);
  }

  async create(input: CreateTodoInput) {
    const now = new Date().toISOString();
    const todo: Todo = {
      id: randomUUID(),
      title: input.title,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    this.items.set(todo.id, todo);
    return todo;
  }

  async update(id: string, input: UpdateTodoInput) {
    const existing = this.items.get(id);
    if (!existing) return undefined;
    const updated: Todo = {
      ...existing,
      ...(input.title !== undefined && { title: input.title }),
      ...(input.completed !== undefined && { completed: input.completed }),
      updatedAt: new Date().toISOString(),
    };
    this.items.set(id, updated);
    return updated;
  }

  async delete(id: string) {
    return this.items.delete(id);
  }
}
