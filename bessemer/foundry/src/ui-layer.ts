import { Layers } from '@bessemer/framework'
import { CodexRenderers } from '@bessemer/framework-next/codex/renderers'
import { LabelCodexRenderer, TextCodexRenderer } from '@bessemer/foundry/codex/renderers'

export const FoundryUiLayer = Layers.of(CodexRenderers, [], () => [TextCodexRenderer, LabelCodexRenderer])
