import { LocalKeyValueStore } from '@bessemer/cornerstone/store'
import {
  AsyncCache,
  CacheConfiguration,
  CacheConfigurationSection,
  CacheName,
  CacheProps,
  CacheProvider,
  LocalCache,
  LocalCacheProvider,
} from '@bessemer/cornerstone/cache'
import { Entries, Objects, Stores } from '@bessemer/cornerstone'
import * as Services from '@bessemer/framework/service'
import { AdvisoryLockProvider } from '@bessemer/core/advisory-lock'
import { CacheImpl } from '@bessemer/core/cache/CacheImpl'
import { LocalCacheImpl } from '@bessemer/core/cache/LocalCacheImpl'
import { CacheProviderRegistries } from '@bessemer/core/cache/cache-configuration'

export interface CacheStore {
  getCache: <T>(name: CacheName) => AsyncCache<T>
  getLocalCache: <T>(name: CacheName) => LocalCache<T>
  getCaches: () => Array<AsyncCache<unknown>>
}

export const CacheStore = Services.define<CacheStore>()('CacheStore')

export class CacheStoreImpl implements CacheStore {
  private readonly caches: LocalKeyValueStore<AsyncCache<any>> = Stores.fromMap()
  private readonly localCaches: LocalKeyValueStore<LocalCache<any>> = Stores.fromMap()

  constructor(
    private readonly configuration: CacheConfiguration,
    private readonly registries: CacheProviderRegistries,
    private readonly lockProvider: AdvisoryLockProvider
  ) {}

  getCache = <T>(name: CacheName): AsyncCache<T> => {
    const existingCache = this.caches.getValue(name)
    if (Objects.isPresent(existingCache)) {
      return existingCache
    }

    const cache = new CacheImpl<T>(name, this.buildProviders<T>(name, this.configuration), this.lockProvider)
    this.caches.setValue(name, cache)
    return cache
  }

  getLocalCache = <T>(name: CacheName): LocalCache<T> => {
    const existingCache = this.localCaches.getValue(name)
    if (Objects.isPresent(existingCache)) {
      return existingCache
    }

    const providers = this.buildProviders<T>(name, this.configuration.local) as Array<LocalCacheProvider<T>>
    const cache = new LocalCacheImpl<T>(name, providers)
    this.localCaches.setValue(name, cache)
    return cache
  }

  getCaches = (): Array<AsyncCache<unknown>> => {
    return Entries.values(this.caches.getEntries())
  }

  private buildProviders = <T>(name: CacheName, configuration: CacheConfigurationSection): Array<CacheProvider<T>> => {
    const { providers } = { ...configuration.defaults, ...configuration.caches?.[name] }

    return providers.map((provider) => {
      const registry = this.registries.find((it) => it.type === provider.type)
      if (Objects.isNil(registry)) {
        throw new Error(`Unrecognized CacheProvider type: ${provider.type}`)
      }

      return registry.construct<T>(CacheProps.buildCacheProps(provider))
    })
  }
}
