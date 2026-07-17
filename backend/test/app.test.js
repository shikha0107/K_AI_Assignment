import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../app.js';
import { loginSchema, taskSchema } from '../utils/validation.js';

async function withServer(run) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

test('health endpoint is available', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
  });
});

test('protected task endpoints reject an unauthenticated request', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/tasks`);
    assert.equal(response.status, 401);
  });
});

test('validation normalizes email and rejects a past due date', () => {
  assert.equal(loginSchema.parse({ email: '  PERSON@EXAMPLE.COM ', password: 'password123' }).email, 'person@example.com');
  assert.equal(taskSchema.safeParse({ title: 'Old task', priority: 'Low', status: 'Pending', dueDate: '2020-01-01' }).success, false);
});
