import { Layers } from '@bessemer/framework'
import { AdvisoryLockProvider } from '@bessemer/core/advisory-lock'
import { BuildId } from '@bessemer/core/build-id'
import { CacheConfiguration, CacheProviderRegistries, DefaultCacheConfiguration } from '@bessemer/core/cache/cache-configuration'
import { CacheManager } from '@bessemer/core/cache/cache-manager'
import { CacheStore } from '@bessemer/core/cache/CacheStore'
import { MemoryCacheProvider } from '@bessemer/core/cache/MemoryCacheProvider'
import { RedisAdvisoryLockProvider } from '@bessemer/redis/advisory-lock/RedisAdvisoryLockProvider'
import { RedisCacheManager } from '@bessemer/redis/cache/RedisCacheManager'
import { RedisCacheProvider } from '@bessemer/redis/cache/RedisCacheProvider'
import { RedisClient } from '@bessemer/redis/redis'
import IoRedis from 'ioredis'

export type RedisLayerOptions = {
  connectionUrl: string
}

export const redisLayer = ({ connectionUrl }: RedisLayerOptions) => {
  return Layers.merge(
    Layers.of(
      RedisClient,
      [],
      () => new IoRedis(connectionUrl),
      (it) => it.disconnect()
    ),
    Layers.of(AdvisoryLockProvider, [RedisClient], (client) => new RedisAdvisoryLockProvider(client)),
    Layers.of(CacheConfiguration, [], () => ({
      ...DefaultCacheConfiguration,
      defaults: { providers: [...DefaultCacheConfiguration.defaults.providers, { type: RedisCacheProvider.Type, maxSize: null }] },
    })),
    Layers.of(CacheProviderRegistries, [RedisClient, BuildId], (client, buildId) => [
      MemoryCacheProvider.register(),
      RedisCacheProvider.register(client, buildId),
    ]),
    Layers.of(
      CacheManager,
      [CacheStore, RedisClient, BuildId],
      (store, client, buildId) => new RedisCacheManager(store, client, buildId),
      (it) => it.dispose()
    )
  )
}
