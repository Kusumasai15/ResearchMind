import test from 'node:test';
import assert from 'node:assert/strict';
import { popRouteHistory, pushRouteHistory } from './navigation';

test('pushRouteHistory records workspace transitions and skips landing/auth or duplicates', () => {
  let stack = pushRouteHistory([], 'landing', 'dashboard');
  assert.deepEqual(stack, []);

  stack = pushRouteHistory(stack, 'dashboard', 'documents');
  assert.deepEqual(stack, ['dashboard']);

  stack = pushRouteHistory(stack, 'documents', 'documents');
  assert.deepEqual(stack, ['dashboard']);

  stack = pushRouteHistory(stack, 'documents', 'history');
  assert.deepEqual(stack, ['dashboard', 'documents']);
});

test('popRouteHistory returns previous route or falls back to dashboard when unavailable', () => {
  const step1 = popRouteHistory(['dashboard', 'documents'], 'dashboard', false);
  assert.equal(step1.target, 'documents');
  assert.deepEqual(step1.nextHistory, ['dashboard']);
  assert.equal(step1.useBrowserBack, false);

  const emptyNoBrowser = popRouteHistory([], 'dashboard', false);
  assert.equal(emptyNoBrowser.target, 'dashboard');
  assert.deepEqual(emptyNoBrowser.nextHistory, []);
  assert.equal(emptyNoBrowser.useBrowserBack, false);

  const emptyWithBrowser = popRouteHistory([], 'dashboard', true);
  assert.equal(emptyWithBrowser.useBrowserBack, true);
});
