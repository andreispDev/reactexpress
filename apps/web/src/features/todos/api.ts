import type { CreateTodoInput, Todo, UpdateTodoInput } from '@app/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api-client';

const todosKey = ['todos'] as const;

export function useTodos() {
  return useQuery({
    queryKey: todosKey,
    queryFn: ({ signal }) => apiFetch<{ data: Todo[] }>('/todos', { signal }).then((r) => r.data),
  });
}

export function useCreateTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTodoInput) =>
      apiFetch<{ data: Todo }>('/todos', { method: 'POST', body: JSON.stringify(input) }).then(
        (r) => r.data,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: todosKey }),
  });
}

export function useUpdateTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateTodoInput & { id: string }) =>
      apiFetch<{ data: Todo }>(`/todos/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: todosKey }),
  });
}

export function useDeleteTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/todos/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: todosKey }),
  });
}
