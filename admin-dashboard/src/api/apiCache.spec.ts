import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  buildCacheKey,
  clearApiCache,
  getCachedResponse,
  setCachedResponse,
} from './apiCache';

describe('admin apiCache', () => {
  beforeEach(() => {
    clearApiCache();
  });

  it('returns cached value within TTL and expires afterwards', () => {
    const key = buildCacheKey('/properties', { limit: 100 }, 'token-user-a');
    setCachedResponse(key, { total: 15 }, 25_000, 1_000);

    assert.deepEqual(getCachedResponse(key, 10_000), { total: 15 });
    assert.equal(getCachedResponse(key, 26_000), null);
  });

  it('isolates cache keys across auth tokens and normalizes param order', () => {
    const keyA1 = buildCacheKey('/properties', { page: 1, limit: 100 }, 'token-a');
    const keyA2 = buildCacheKey('/properties', { limit: 100, page: 1 }, 'token-a');
    const keyB = buildCacheKey('/properties', { page: 1, limit: 100 }, 'token-b');

    assert.equal(keyA1, keyA2);
    assert.notEqual(keyA1, keyB);
  });

  it('wipes all cached entries on clearApiCache()', () => {
    const key = buildCacheKey('/houses', undefined, 'token-a');
    setCachedResponse(key, [{ code: 'NHA-01' }], 25_000, 1_000);
    assert.deepEqual(getCachedResponse(key, 2_000), [{ code: 'NHA-01' }]);

    clearApiCache();
    assert.equal(getCachedResponse(key, 2_000), null);
  });
});
