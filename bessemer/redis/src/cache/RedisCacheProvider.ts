import { AbstractCacheProvider, CacheEntry, CacheProps, CacheProviderRegistry, CacheProviderType, CacheSector } from '@bessemer/cornerstone/cache'
import { Assertions, Entries, Loggers, Objects, ResourceKeys } from '@bessemer/cornerstone'
import { RedisKeyValueStore } from '@bessemer/redis/store/RedisKeyValueStore'
import { ResourceKey } from '@bessemer/cornerstone/resource-key'
import { RecordEntry } from '@bessemer/cornerstone/entry'
import { RedisClient } from '@bessemer/redis/redis'

const logger = Loggers.logger('RedisCacheProvider')

export namespace RedisCacheProvider {
  export const Type: CacheProviderType = 'RedisCacheProvider'

  export const register = (client: RedisClient, buildId: string): CacheProviderRegistry => {
    return {
      type: Type,
      construct: (props: CacheProps) => {
        return new RedisCacheProviderImpl(client, buildId, props)
      },
    }
  }
}

export class RedisCacheProviderImpl<T> extends AbstractCacheProvider<T> {
  private store: RedisKeyValueStore<CacheEntry<T>>

  constructor(client: RedisClient, buildId: string, private readonly props: CacheProps) {
    super()

    Assertions.assertNil(props.maxSize, () => 'RedisCacheProvider does not support the maxSize property.')
    Assertions.assertPresent(props.timeToLive, () => 'RedisCacheProvider requires the timeToLive property to be set.')

    this.store = new RedisKeyValueStore(client, {
      namespace: ResourceKeys.createCompositeNamespace(ResourceKeys.createNamespace(buildId), ResourceKeys.createNamespace(RedisCacheProvider.Type)),
      timeToLive: props.timeToLive,
    })
  }

  type = RedisCacheProvider.Type

  fetchValues = async (keys: Array<ResourceKey>): Promise<Array<RecordEntry<CacheEntry<T>>>> => {
    logger.trace(() => `Fetching cache values: ${JSON.stringify(keys)}`)
    const initialResults = await this.store.fetchValues(keys)
    const results = initialResults.filter(([_, value]) => CacheEntry.isAlive(value))

    logger.trace(() => `Cache hit on: ${JSON.stringify(Entries.keys(results))}`)
    return results
  }

  writeValues = async (entries: Array<RecordEntry<CacheEntry<T> | undefined>>): Promise<void> => {
    logger.trace(() => `Writing cache values: ${JSON.stringify(Entries.keys(entries))}`)
    const hydratedEntries = Entries.mapValues(entries, (it) => (Objects.isUndefined(it) ? it : CacheEntry.applyProps(it, this.props)))
    await this.store.writeValues(hydratedEntries)
  }

  evictAll = async (sector: CacheSector): Promise<void> => {
    logger.trace(() => `Evicting cache sector: ${JSON.stringify(sector)}`)
    await this.store.evictAll(sector.globs)
  }
}
