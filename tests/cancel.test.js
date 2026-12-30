import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

test('1. Hủy lịch chưa bắt đầu thì được: mã 200, lịch thành "Đã hủy"', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '11:00', '12:00');
  assert.equal(created.status, 201);

  const cancelled = await app.cancel(created.body.id);
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.body.status, 'Đã hủy');

  const items = await app.list();
  assert.equal(items[0].status, 'Đã hủy');
});

test('2. Hủy lịch đã qua thì bị từ chối: mã 409, lịch vẫn "Đã đặt"', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '08:00', '09:00');
  assert.equal(created.status, 201);

  const cancelled = await app.cancel(created.body.id);
  assert.equal(cancelled.status, 409);

  const items = await app.list();
  assert.equal(items[0].status, 'Đã đặt');
});

test('3. Hủy lịch bắt đầu đúng lúc này cũng bị từ chối: mã 409, lịch vẫn "Đã đặt"', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '10:00', '11:00');
  assert.equal(created.status, 201);

  const cancelled = await app.cancel(created.body.id);
  assert.equal(cancelled.status, 409);

  const items = await app.list();
  assert.equal(items[0].status, 'Đã đặt');
});
