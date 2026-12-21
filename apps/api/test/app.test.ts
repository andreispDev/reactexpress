import type { Todo } from '@app/shared';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('API', () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    app = createApp();
  });

  it('reports liveness and readiness', async () => {
    await request(app).get('/health/live').expect(200, { status: 'ok' });
    const res = await request(app).get('/health/ready').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('sets security headers and a request id', async () => {
    const res = await request(app).get('/health/live');
    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('propagates a valid incoming request id', async () => {
    const res = await request(app).get('/health/live').set('x-request-id', 'abc-123');
    expect(res.headers['x-request-id']).toBe('abc-123');
  });

  it('returns a structured 404 for unknown routes', async () => {
    const res = await request(app).get('/nope').expect(404);
    expect(res.body.error).toMatchObject({ code: 'NOT_FOUND' });
    expect(res.body.error.requestId).toBeTruthy();
  });

  it('runs the todo CRUD lifecycle', async () => {
    const created = await request(app)
      .post('/api/v1/todos')
      .send({ title: '  Ship it  ' })
      .expect(201);
    const todo = created.body.data as Todo;
    expect(todo).toMatchObject({ title: 'Ship it', completed: false });
    expect(created.headers.location).toBe(`/api/v1/todos/${todo.id}`);

    const list = await request(app).get('/api/v1/todos').expect(200);
    expect(list.body.data).toHaveLength(1);

    const updated = await request(app)
      .patch(`/api/v1/todos/${todo.id}`)
      .send({ completed: true })
      .expect(200);
    expect(updated.body.data.completed).toBe(true);

    await request(app).delete(`/api/v1/todos/${todo.id}`).expect(204);
    await request(app).get(`/api/v1/todos/${todo.id}`).expect(404);
  });

  it('rejects invalid input with a validation error', async () => {
    const res = await request(app).post('/api/v1/todos').send({ title: '' }).expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');

    await request(app).get('/api/v1/todos/not-a-uuid').expect(400);
  });

  it('rejects malformed JSON with a 400', async () => {
    const res = await request(app)
      .post('/api/v1/todos')
      .set('content-type', 'application/json')
      .send('{"title":')
      .expect(400);
    expect(res.body.error.message).toBeTruthy();
  });
});
