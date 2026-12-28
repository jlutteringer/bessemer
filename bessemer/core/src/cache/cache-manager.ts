import { AsyncCache, CacheName, CacheSector } from '@bessemer/cornerstone/cache'
import { Arrays, Entries, Globs, Objects, ResourceKeys } from '@bessemer/cornerstone'
import * as Services from '@bessemer/framework/service'
import { CacheStore } from '@bessemer/core/cache/CacheStore'
import { CacheDetail, CacheEvictRequest, CacheSummary, CacheTarget, CacheWriteRequest } from '@bessemer/client/cache/types'

export interface CacheManager {
  writeValues: (request: CacheWriteRequest) => Promise<void>

  evictValues: (request: CacheEvictRequest) => Promise<void>

  getCaches: () => Promise<Array<CacheSummary>>

  getCacheDetails: (name: CacheName) => Promise<CacheDetail | null>
}

export const CacheManager = Services.define<CacheManager>()('CacheManager')

export class LocalCacheManager implements CacheManager {
  constructor(private readonly store: CacheStore) {}

  writeValues = async (request: CacheWriteRequest): Promise<void> => {
    const applicableCaches = this.filterForTarget(this.store.getCaches(), request.caches)

    await Promise.all(
      applicableCaches.map((cache) => {
        const values = Arrays.toArray(request.values).map(([key, value]) => Entries.of(ResourceKeys.namespaceKey(key, request.namespace), value))
        return cache.writeValues(values)
      })
    )
  }

  evictValues = async (request: CacheEvictRequest): Promise<void> => {
    const applicableCaches = this.filterForTarget(this.store.getCaches(), request.caches)

    await Promise.all(
      applicableCaches.map(async (cache) => {
        if (Objects.isPresent(request.sectors)) {
          await cache.evictAll(CacheSector.of(request.sectors))
        }

        if (Objects.isPresent(request.keys) && Objects.isPresent(request.namespace)) {
          const keys = Arrays.toArray(request.keys)
          await cache.writeValues(
            keys.map((it) => Entries.of(Objects.isPresent(request.namespace) ? ResourceKeys.namespaceKey(it, request.namespace) : it, undefined))
          )
        }
      })
    )
  }

  getCaches = async (): Promise<Array<CacheSummary>> => {
    const summaries = this.store.getCaches().map((cache) => {
      const summary: CacheSummary = {
        name: cache.name,
      }

      return summary
    })

    return summaries
  }

  getCacheDetails = async (name: CacheName): Promise<CacheDetail | null> => {
    return null
  }

  private filterForTarget = (caches: Array<AsyncCache<unknown>>, cacheTarget: CacheTarget): Array<AsyncCache<unknown>> => {
    return caches.filter((cache) => {
      const targets = Arrays.toArray(cacheTarget)

      return targets.some((target) => {
        return Globs.match(cache.name, target)
      })
    })
  }
}
