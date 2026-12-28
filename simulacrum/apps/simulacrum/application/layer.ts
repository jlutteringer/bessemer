import 'server-only'
import { Content } from '@bessemer/cornerstone'
import { CodexProvider } from '@bessemer/core/codex'
import { textContentNormalizer } from '@bessemer/core/codex/normalizer'
import { BessemerNextLayer } from '@bessemer/framework-next/layer'
import { TiptapExtensions } from '@bessemer/core/tiptap-extensions'
import { Layers } from '@bessemer/framework'
import { ApplicationContent } from '@simulacrum/application/content'

// FUTURE enable redis by overriding this with redisLayer({ connectionUrl: 'redis://localhost:6379' })
export const ApplicationLayer = Layers.override(
  BessemerNextLayer,
  Layers.of(CodexProvider, [TiptapExtensions], (extensions) => Content.staticProvider(ApplicationContent, [textContentNormalizer(extensions)]))
)
