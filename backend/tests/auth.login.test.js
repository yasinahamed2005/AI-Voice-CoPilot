const test = require('node:test');
const assert = require('node:assert/strict');

const { resolveAuthUser } = require('../src/controllers/auth.controller');

test('resolveAuthUser returns the seeded demo admin when Mongo is unavailable', async () => {
  const user = await resolveAuthUser('admin@example.com', 'admin1234', false);

  assert.ok(user);
  assert.equal(user.email, 'admin@example.com');
  assert.equal(user.username, 'admin');
  assert.equal(user.role, 'admin');
});

test('resolveAuthUser returns the demo agent when the agent credentials are used', async () => {
  const user = await resolveAuthUser('agent@company.com', 'password123', false);

  assert.ok(user);
  assert.equal(user.email, 'agent@company.com');
  assert.equal(user.username, 'agent');
  assert.equal(user.role, 'agent');
});
