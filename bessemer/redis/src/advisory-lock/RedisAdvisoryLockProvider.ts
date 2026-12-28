import { AsyncResult } from '@bessemer/cornerstone/result'
import { AdvisoryLock, AdvisoryLockProps, AdvisoryLockProvider, ProviderAdvisoryLock } from '@bessemer/core/advisory-lock'
import { Results } from '@bessemer/cornerstone'
import { Unit } from '@bessemer/cornerstone/unit'
import { RedlockClient, RedlockLock } from '@bessemer/redis/redlock/RedlockClient'
import { RedisClient } from '@bessemer/redis/redis'
import { ResourceKey } from '@bessemer/cornerstone/resource-key'

export class RedisAdvisoryLockProvider implements AdvisoryLockProvider {
  private readonly redlock: RedlockClient

  constructor(client: RedisClient) {
    this.redlock = new RedlockClient([client])
  }

  acquireLock = async (resourceKeys: Array<ResourceKey>, props: AdvisoryLockProps): AsyncResult<ProviderAdvisoryLock> => {
    return await Results.tryValue(async () => {
      const lock = await this.redlock.acquire(resourceKeys, props)
      return lock as ProviderAdvisoryLock
    })
  }

  extendLock = async (lock: AdvisoryLock): AsyncResult<ProviderAdvisoryLock> => {
    return await Results.tryValue(async () => {
      const providerLock = await this.redlock.extend(lock.providerLock as RedlockLock, lock.props)
      return providerLock as ProviderAdvisoryLock
    })
  }

  releaseLock = async (lock: AdvisoryLock): AsyncResult<Unit> => {
    return Results.tryValue(async () => {
      await this.redlock.release(lock.providerLock as RedlockLock, lock.props)
      return Unit
    })
  }
}
