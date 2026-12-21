import { createTodoSchema } from '@app/shared';
import { useState, type FormEvent } from 'react';
import { useCreateTodo, useDeleteTodo, useTodos, useUpdateTodo } from './api';

export function TodoList() {
  const { data: todos, isPending, isError, error } = useTodos();
  const createTodo = useCreateTodo();
  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();
  const [title, setTitle] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = createTodoSchema.safeParse({ title });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Invalid title');
      return;
    }
    setFormError(null);
    createTodo.mutate(parsed.data, { onSuccess: () => setTitle('') });
  }

  const remaining = todos?.filter((t) => !t.completed).length ?? 0;

  return (
    <section className="card" aria-labelledby="todos-heading">
      <header className="card-header">
        <h2 id="todos-heading">Todos</h2>
        {todos && <span className="muted">{remaining} left</span>}
      </header>

      <form onSubmit={handleSubmit} className="todo-form" noValidate>
        <label htmlFor="todo-title" className="visually-hidden">
          New todo
        </label>
        <input
          id="todo-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?"
          maxLength={200}
          aria-invalid={formError ? true : undefined}
          aria-describedby={formError ? 'todo-title-error' : undefined}
        />
        <button type="submit" disabled={createTodo.isPending}>
          {createTodo.isPending ? 'Adding…' : 'Add'}
        </button>
      </form>
      {(formError ?? createTodo.error) && (
        <p id="todo-title-error" role="alert" className="error">
          {formError ?? createTodo.error?.message}
        </p>
      )}

      {isPending && <p className="muted">Loading…</p>}
      {isError && (
        <p role="alert" className="error">
          Couldn't load todos: {error.message}
        </p>
      )}
      {todos?.length === 0 && <p className="muted">Nothing here yet. Add your first todo.</p>}

      <ul className="todo-list">
        {todos?.map((todo) => (
          <li key={todo.id} className={todo.completed ? 'done' : undefined}>
            <label>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={(e) => updateTodo.mutate({ id: todo.id, completed: e.target.checked })}
              />
              <span>{todo.title}</span>
            </label>
            <button
              type="button"
              className="ghost"
              onClick={() => deleteTodo.mutate(todo.id)}
              aria-label={`Delete "${todo.title}"`}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
