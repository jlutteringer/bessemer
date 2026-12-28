import { Content, Tiptap } from '@bessemer/cornerstone'
import { AdvisoryLockProvider } from '@bessemer/core/advisory-lock'
import { LocalAdvisoryLockProvider } from '@bessemer/core/advisory-lock/LocalAdvisoryLockProvider'
import { CacheConfiguration, CacheProviderRegistries, DefaultCacheConfiguration } from '@bessemer/core/cache/cache-configuration'
import { CacheManager, LocalCacheManager } from '@bessemer/core/cache/cache-manager'
import { CacheStore, CacheStoreImpl } from '@bessemer/core/cache/CacheStore'
import { MemoryCacheProvider } from '@bessemer/core/cache/MemoryCacheProvider'
import { CodexProvider } from '@bessemer/core/codex'
import { Environment, resolveEnvironment } from '@bessemer/core/environment'
import { TiptapExtensions } from '@bessemer/core/tiptap-extensions'
import { Layers } from '@bessemer/framework'

export const CoreLayer = Layers.merge(
  Layers.of(Environment, [], resolveEnvironment),
  Layers.of(
    AdvisoryLockProvider,
    [],
    () => new LocalAdvisoryLockProvider(),
    (it) => it.dispose()
  ),
  Layers.of(CacheConfiguration, [], () => DefaultCacheConfiguration),
  Layers.of(CacheProviderRegistries, [], () => [MemoryCacheProvider.register()]),
  Layers.of(
    CacheStore,
    [CacheConfiguration, CacheProviderRegistries, AdvisoryLockProvider],
    (configuration, registries, lockProvider) => new CacheStoreImpl(configuration, registries, lockProvider)
  ),
  Layers.of(CacheManager, [CacheStore], (store) => new LocalCacheManager(store)),
  Layers.of(CodexProvider, [], () => Content.staticProvider([])),
  Layers.of(TiptapExtensions, [], () => Tiptap.DefaultExtensions)
)
