import 'server-only'
import { Content } from '@bessemer/cornerstone'
import { BessemerConfiguration } from '@bessemer/core/bessemer'
import { CodexProvider } from '@bessemer/core/codex'
import { textContentNormalizer } from '@bessemer/core/codex/normalizer'
import { BessemerNextLayer } from '@bessemer/framework-next/layer'
import { TiptapExtensions } from '@bessemer/core/tiptap-extensions'
import { Layers } from '@bessemer/framework'
import { ApplicationModule } from '@simulacrum/application'
import { ApplicationProperties } from '@simulacrum/application/properties'
import { ApplicationContent } from '@simulacrum/application/content'

// FUTURE enable redis by overriding this with redisLayer({ connectionUrl: 'redis://localhost:6379' })
export const ApplicationLayer = Layers.override(
  BessemerNextLayer,
  Layers.merge(
    Layers.of(BessemerConfiguration, [], () => ({ applicationProvider: ApplicationModule, properties: ApplicationProperties })),
    Layers.of(CodexProvider, [TiptapExtensions], (extensions) => Content.staticProvider(ApplicationContent, [textContentNormalizer(extensions)]))
  )
)
