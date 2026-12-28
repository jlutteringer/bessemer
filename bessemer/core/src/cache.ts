import { AsyncCache, CacheName, LocalCache } from '@bessemer/cornerstone/cache'
import { CacheStore } from '@bessemer/core/cache/CacheStore'
import { CacheManager } from '@bessemer/core/cache/cache-manager'
import { CacheDetail, CacheEvictRequest, CacheSummary, CacheWriteRequest } from '@bessemer/client/cache/types'

export const getCache = <T>(name: CacheName): AsyncCache<T> => {
  return CacheStore.get().getCache<T>(name)
}

export const getLocalCache = <T>(name: CacheName): LocalCache<T> => {
  return CacheStore.get().getLocalCache<T>(name)
}

export const getCaches = async (): Promise<Array<CacheSummary>> => {
  return await CacheManager.get().getCaches()
}

export const getCacheDetails = async (name: CacheName): Promise<CacheDetail | null> => {
  return await CacheManager.get().getCacheDetails(name)
}

export const evictValues = async (request: CacheEvictRequest): Promise<void> => {
  await CacheManager.get().evictValues(request)
}

export const writeValues = async (request: CacheWriteRequest): Promise<void> => {
  await CacheManager.get().writeValues(request)
}
