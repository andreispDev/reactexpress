import { TodoList } from '../features/todos/TodoList';

export function HomePage() {
  return (
    <>
      <h1>Your todos</h1>
      <TodoList />
    </>
  );
}
