import { CacheName } from '@bessemer/cornerstone/cache'
import { CacheManager, LocalCacheManager } from '@bessemer/core/cache/cache-manager'
import { CacheStore } from '@bessemer/core/cache/CacheStore'
import { RedisClient } from '@bessemer/redis/redis'
import { Loggers, ResourceKeys } from '@bessemer/cornerstone'
import { CacheDetail, CacheEvictRequest, CacheSummary, CacheWriteRequest } from '@bessemer/client/cache/types'

export enum RedisCacheMutationType {
  Write = 'Write',
  Evict = 'Evict',
}

export type RedisCacheMutation = {} & (
  | {
      type: RedisCacheMutationType.Write
      request: CacheWriteRequest
    }
  | {
      type: RedisCacheMutationType.Evict
      request: CacheEvictRequest
    }
)

const logger = Loggers.logger('RedisCacheManager')

export class RedisCacheManager implements CacheManager {
  private readonly localCacheManager: LocalCacheManager
  private readonly subscriber: RedisClient
  private readonly channel: string

  constructor(store: CacheStore, private readonly client: RedisClient, buildId: string) {
    logger.info(() => 'Initializing RedisCacheManager')

    this.localCacheManager = new LocalCacheManager(store)
    this.channel = ResourceKeys.namespaceKey('RedisCacheManager', ResourceKeys.createNamespace(buildId))

    // A subscribed connection can't run other commands, so it needs its own
    this.subscriber = client.duplicate()

    this.subscriber.subscribe(this.channel, (err, count) => {
      // FUTURE how to handle?
      if (err) {
        // Just like other commands, subscribe() can fail for some reasons,
        // ex network issues.
        logger.error(() => 'Failed to subscribe', { error: err })
      }
    })

    this.subscriber.on('message', async (channel, message) => {
      if (channel !== this.channel) {
        return
      }

      const mutation: RedisCacheMutation = JSON.parse(message)
      if (mutation.type === RedisCacheMutationType.Write) {
        logger.trace(() => `Received cache write: ${JSON.stringify(mutation.request)}`)
        await this.localCacheManager.writeValues(mutation.request)
      } else {
        logger.trace(() => `Received cache evict: ${JSON.stringify(mutation.request)}`)
        await this.localCacheManager.evictValues(mutation.request)
      }
    })
  }

  writeValues = async (request: CacheWriteRequest): Promise<void> => {
    const message = { type: RedisCacheMutationType.Write, request }
    this.client.publish(this.channel, JSON.stringify(message))
  }

  evictValues = async (request: CacheEvictRequest): Promise<void> => {
    const message = { type: RedisCacheMutationType.Evict, request }
    this.client.publish(this.channel, JSON.stringify(message))
  }

  dispose = (): void => {
    this.subscriber.disconnect()
  }

  getCaches = async (): Promise<Array<CacheSummary>> => {
    return this.localCacheManager.getCaches()
  }

  getCacheDetails = async (name: CacheName): Promise<CacheDetail | null> => {
    return this.localCacheManager.getCacheDetails(name)
  }
}
