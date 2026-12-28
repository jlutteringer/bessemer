import { Duration } from '@bessemer/cornerstone/temporal/duration'
import { RetryProps } from '@bessemer/cornerstone/retry'
import { WeakBrand } from '@bessemer/cornerstone/brand'
import { Arrays, Assertions, Durations, Loggers, Objects, Results, Retry } from '@bessemer/cornerstone'
import * as Services from '@bessemer/framework/service'
import { AsyncResult } from '@bessemer/cornerstone/result'
import { Unit } from '@bessemer/cornerstone/unit'
import { ResourceKey } from '@bessemer/cornerstone/resource-key'
import { RecordEntry } from '@bessemer/cornerstone/entry'
import { Arrayable, PartialDeep } from 'type-fest'

const logger = Loggers.logger('AdvisoryLock')

export type AdvisoryLockProps = {
  duration: Duration
  retry: RetryProps
}

export type AdvisoryLockOptions = PartialDeep<AdvisoryLockProps> & { provider?: AdvisoryLockProvider }

export const DefaultAdvisoryLockProps: AdvisoryLockProps = {
  duration: Durations.fromSeconds(5),
  retry: {
    attempts: 10,
    delay: Durations.fromMilliseconds(300),
  },
}

export type AdvisoryLock = {
  resourceKeys: Array<ResourceKey>
  props: AdvisoryLockProps
  provider: AdvisoryLockProvider
  providerLock: ProviderAdvisoryLock // The underlying provider's lock object
}

export type ProviderAdvisoryLock = WeakBrand<'ProviderAdvisoryLock'>

export interface AdvisoryLockProvider {
  acquireLock: (resourceKeys: Array<ResourceKey>, props: AdvisoryLockProps) => AsyncResult<ProviderAdvisoryLock>
  extendLock: (lock: AdvisoryLock) => AsyncResult<ProviderAdvisoryLock>
  releaseLock: (lock: AdvisoryLock) => AsyncResult<Unit>
}

export const AdvisoryLockProvider = Services.define<AdvisoryLockProvider>()('AdvisoryLockProvider')

export const usingLock = async <T>(
  resourceKeys: Arrayable<ResourceKey>,
  computeValue: () => Promise<T>,
  options: AdvisoryLockOptions = {}
): Promise<T> => {
  const lock = await acquireLock(resourceKeys, options)
  if (!Results.isSuccess(lock)) {
    return computeValue()
  }

  return withLock(lock, computeValue, options)
}

export const usingIncrementalLocks = async <T>(
  resourceKeys: Array<ResourceKey>,
  fetchIncrementalValues: (resourceKeys: Array<ResourceKey>) => Promise<Array<RecordEntry<T>>>,
  computeValues: (resourceKeys: Array<ResourceKey>) => Promise<Array<RecordEntry<T>>>,
  options: AdvisoryLockOptions = {}
): Promise<Array<RecordEntry<T>>> => {
  let remainingKeys = resourceKeys
  const incrementalResults: Array<RecordEntry<T>> = []

  const result = await Retry.usingRetry(async () => {
    logger.trace(() => `usingIncrementalLocks - Fetching incremental values: ${JSON.stringify(remainingKeys)}`)
    const incrementalValues = await fetchIncrementalValues(remainingKeys)

    incrementalResults.push(...incrementalValues)
    remainingKeys = remainingKeys.filter((it) => !incrementalValues.find(([key, _]) => key === it))

    if (Arrays.isEmpty(remainingKeys)) {
      return Results.success(incrementalResults)
    }

    logger.trace(() => `usingIncrementalLocks - Unresolved incremental values: ${JSON.stringify(remainingKeys)}`)

    const lock = await tryAcquireLock(remainingKeys, options)
    if (Results.isSuccess(lock)) {
      const values = await withLock(lock, async () => {
        return await computeValues(remainingKeys)
      })

      return Results.success([...incrementalResults, ...values])
    }

    return Results.failure()
  }, options.retry)

  if (!Results.isSuccess(result)) {
    const values = await computeValues(remainingKeys)
    return [...incrementalResults, ...values]
  }

  return result
}

export const usingOptimisticLock = async <T>(
  resourceKeys: Arrayable<ResourceKey>,
  testValue: () => Promise<T | undefined>,
  computeValue: () => Promise<T>,
  options: AdvisoryLockOptions = {}
): Promise<T> => {
  const result = await Retry.usingRetry(async () => {
    const result = await testValue()
    if (Objects.isPresent(result)) {
      return Results.success(result)
    }

    const lock = await tryAcquireLock(resourceKeys, options)
    if (Results.isSuccess(lock)) {
      const value = await withLock(lock, async () => {
        return await computeValue()
      })

      return Results.success(value)
    }

    return Results.failure()
  }, options.retry)

  if (!Results.isSuccess(result)) {
    return await computeValue()
  }

  return result
}

const withLock = async <T>(lock: AdvisoryLock, computeValue: () => Promise<T>, options: AdvisoryLockOptions = {}): Promise<T> => {
  // FUTURE automatically extend lock in here ?
  try {
    const value = await computeValue()
    return value
  } finally {
    await releaseLock(lock)
  }
}

export const tryAcquireLock = async (resourceKeys: Arrayable<ResourceKey>, options: AdvisoryLockOptions = {}): AsyncResult<AdvisoryLock> => {
  return await acquireLock(resourceKeys, { ...options, retry: Retry.None })
}

export const acquireLock = async (
  resourceKeys: Arrayable<ResourceKey>,
  { provider = AdvisoryLockProvider.get(), ...options }: AdvisoryLockOptions = {}
): AsyncResult<AdvisoryLock> => {
  Assertions.assert(!Arrays.isEmpty(Arrays.toArray(resourceKeys)), () => `Illegal call to acquireLock with empty resourceKeys`)

  const sortedKeys = Arrays.sort(Arrays.toArray(resourceKeys))
  const props = Objects.deepMerge(DefaultAdvisoryLockProps, options)

  logger.trace(() => `acquireLock - Attempting to acquire lock for keys: ${JSON.stringify(sortedKeys)}`)

  const providerLock = await provider.acquireLock(sortedKeys, props)

  logger.trace(() => {
    if (Results.isSuccess(providerLock)) {
      return `acquireLock - Successfully acquired lock for keys: ${JSON.stringify(sortedKeys)}`
    } else {
      return `acquireLock - Failed to acquire lock for keys: ${JSON.stringify(sortedKeys)}`
    }
  })

  return Results.map(providerLock, (it) => {
    return {
      resourceKeys: sortedKeys,
      props,
      provider,
      providerLock: it,
    }
  })
}

export const extendLock = async (lock: AdvisoryLock): AsyncResult<AdvisoryLock> => {
  const providerLock = await lock.provider.extendLock(lock)

  return Results.map(providerLock, (it) => {
    return {
      resourceKeys: lock.resourceKeys,
      props: lock.props,
      provider: lock.provider,
      providerLock: it,
    }
  })
}

export const releaseLock = (lock: AdvisoryLock): AsyncResult<Unit> => {
  return lock.provider.releaseLock(lock)
}
