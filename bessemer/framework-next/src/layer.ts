import * as fs from 'node:fs'
import { Ulids } from '@bessemer/cornerstone'
import { Layers } from '@bessemer/framework'
import { Environment } from '@bessemer/core/environment'
import { CoreLayer } from '@bessemer/core/layer'
import { TiptapExtensions } from '@bessemer/core/tiptap-extensions'
import { codexRouteErrorHandler } from '@bessemer/framework-next/codex/route-error-handler'
import { BuildId } from '@bessemer/core/build-id'
import { RouteErrorHandler } from '@bessemer/framework-next/route'

const resolveBuildId = (environment: Environment): string => {
  try {
    return fs.readFileSync('.next/BUILD_ID').toString()
  } catch {
    // FUTURE this should be an enum? flag? something?
    return environment === 'development' ? 'static' : Ulids.generate()
  }
}

export const BessemerNextLayer = Layers.merge(
  CoreLayer,
  Layers.of(BuildId, [Environment], resolveBuildId),
  Layers.of(RouteErrorHandler, [TiptapExtensions], (extensions) => codexRouteErrorHandler(extensions))
)
