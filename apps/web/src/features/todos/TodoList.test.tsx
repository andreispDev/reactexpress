import type { Todo } from '@app/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TodoList } from './TodoList';

function makeTodo(overrides: Partial<Todo> = {}): Todo {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: 'Write tests',
    completed: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TodoList />
    </QueryClientProvider>,
  );
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('TodoList', () => {
  let todos: Todo[];

  beforeEach(() => {
    todos = [makeTodo()];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) => {
        if (init?.method === 'POST') {
          const todo = makeTodo({ title: JSON.parse(String(init.body)).title });
          todos.push(todo);
          return json({ data: todo }, 201);
        }
        return json({ data: todos });
      }),
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it('renders todos from the API', async () => {
    renderWithClient();
    expect(await screen.findByText('Write tests')).toBeInTheDocument();
    expect(screen.getByText('1 left')).toBeInTheDocument();
  });

  it('adds a todo', async () => {
    const user = userEvent.setup();
    renderWithClient();
    await screen.findByText('Write tests');

    await user.type(screen.getByLabelText('New todo'), 'Deploy');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(await screen.findByText('Deploy')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText('New todo')).toHaveValue(''));
  });

  it('validates the title before calling the API', async () => {
    const user = userEvent.setup();
    renderWithClient();
    await screen.findByText('Write tests');

    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Title is required');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('shows an error when the API fails', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      json({ error: { code: 'INTERNAL_ERROR', message: 'Boom' } }, 500),
    );
    renderWithClient();
    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load todos: Boom");
  });
});
