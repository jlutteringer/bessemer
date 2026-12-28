import { CacheConfiguration as Configuration, CacheProviderRegistry } from '@bessemer/cornerstone/cache'
import * as Services from '@bessemer/framework/service'
import { MemoryCacheProvider } from '@bessemer/core/cache/MemoryCacheProvider'

export type CacheConfiguration = Configuration

export const CacheConfiguration = Services.define<CacheConfiguration>()('CacheConfiguration')

export type CacheProviderRegistries = Array<CacheProviderRegistry>

export const CacheProviderRegistries = Services.define<CacheProviderRegistries>()('CacheProviderRegistries')

export const DefaultCacheConfiguration: CacheConfiguration = {
  defaults: {
    providers: [{ type: MemoryCacheProvider.Type }],
  },
  local: {
    defaults: {
      providers: [{ type: MemoryCacheProvider.Type }],
    },
  },
}
