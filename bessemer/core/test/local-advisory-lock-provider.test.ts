import { Durations, Results, Retry } from '@bessemer/cornerstone'
import { LocalAdvisoryLockProvider } from '@bessemer/core/advisory-lock/LocalAdvisoryLockProvider'

beforeEach(() => jest.useFakeTimers())
afterEach(() => jest.useRealTimers())

const props = (seconds: number) => ({ duration: Durations.fromSeconds(seconds), retry: Retry.None })

test('garbage collection keeps active locks and removes expired ones', async () => {
  const provider = new LocalAdvisoryLockProvider()
  await provider.acquireLock(['active'], props(300))
  await provider.acquireLock(['expired'], props(5))

  jest.advanceTimersByTime(61_000)

  expect(Array.from(provider['expiryMap'].keys())).toEqual(['active'])
  expect(Results.isSuccess(await provider.acquireLock(['active'], props(5)))).toBe(false)
  provider.dispose()
})
