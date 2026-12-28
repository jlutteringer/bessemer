import { Results } from '@bessemer/cornerstone'
import * as Layers from '@bessemer/framework/layer'
import * as Services from '@bessemer/framework/service'
import { AdvisoryLockProvider } from '@bessemer/core/advisory-lock'
import { CoreLayer } from '@bessemer/core/layer'
import { CacheManager } from '@bessemer/core/cache/cache-manager'
import { CacheStore } from '@bessemer/core/cache/CacheStore'

const lockProvider = (locks: Array<Array<string>>): AdvisoryLockProvider => ({
  acquireLock: async (resourceKeys) => {
    locks.push(resourceKeys)
    return Results.failure()
  },
  extendLock: async () => Results.failure(),
  releaseLock: async () => Results.failure(),
})

test('each container has its own caches', async () => {
  const [first, second] = [Services.build(CoreLayer), Services.build(CoreLayer)]
  await first
    .get(CacheStore)
    .getCache('test')
    .fetchValue('key', async () => 'first')
  const value = await second
    .get(CacheStore)
    .getCache('test')
    .fetchValue('key', async () => 'second')

  expect(value).toBe('second')
  expect(await second.get(CacheManager).getCaches()).toEqual([{ name: 'test' }])

  await first.dispose()
  await second.dispose()
})

test('caches lock with the provider they were built with, not the initialized one', async () => {
  const [initialized, own]: Array<Array<Array<string>>> = [[], []]
  Services.initialize(Layers.of(AdvisoryLockProvider, [], () => lockProvider(initialized!)))
  const container = Services.build(
    Layers.override(
      CoreLayer,
      Layers.of(AdvisoryLockProvider, [], () => lockProvider(own!))
    )
  )

  // The provider never grants a lock, so the value is computed after the retries run out
  jest.spyOn(global, 'setTimeout').mockImplementation(((callback: () => void) => setImmediate(callback)) as any)
  await container
    .get(CacheStore)
    .getCache('test')
    .fetchValue('key', async () => 'value')

  expect(initialized).toEqual([])
  expect(own!.length).toBeGreaterThan(0)
})
