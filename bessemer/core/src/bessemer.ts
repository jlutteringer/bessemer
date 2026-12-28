import { BessemerApplicationContext, BessemerModule, BessemerOptions, ClientContextType } from '@bessemer/core/types'
import { PropertyRecord } from '@bessemer/cornerstone/property'
import { Assertions, Hashes, Loggers, Objects, Properties } from '@bessemer/cornerstone'
import { RscRuntimes } from '@bessemer/react'
import { createGlobalVariable } from '@bessemer/cornerstone/global-variable'
import { Tag } from '@bessemer/cornerstone/tag'
import { DEPRECATEDDeepPartial } from '@bessemer/cornerstone/types'

const logger = Loggers.logger('Bessemer')

export type BessemerInstance<ApplicationContext extends BessemerApplicationContext, ApplicationOptions extends BessemerOptions> = {
  context: ApplicationContext
  clientProps: BessemerClientProps<ApplicationContext>
}

export type BessemerClientProps<ApplicationContext extends BessemerApplicationContext> = ClientContextType<ApplicationContext>

export type BessemerConfiguration<ApplicationContext extends BessemerApplicationContext, ApplicationOptions extends BessemerOptions> = {
  applicationProvider: BessemerModule<ApplicationContext, ApplicationOptions>
  properties: PropertyRecord<ApplicationOptions>
}

const GlobalConfiguration = createGlobalVariable<BessemerConfiguration<any, any> | null>('BessemerConfiguration', () => null)

// The latest configuration wins, so modules re-evaluated by a hot reload apply to the next request
export const configure = <ApplicationContext extends BessemerApplicationContext, ApplicationOptions extends BessemerOptions>(
  configuration: BessemerConfiguration<ApplicationContext, ApplicationOptions>
): void => {
  Assertions.assert(RscRuntimes.isServer)
  GlobalConfiguration.setValue(configuration)
}

const getConfiguration = <ApplicationContext extends BessemerApplicationContext, ApplicationOptions extends BessemerOptions>(): BessemerConfiguration<
  ApplicationContext,
  ApplicationOptions
> => {
  Assertions.assert(RscRuntimes.isServer)

  const configuration = GlobalConfiguration.getValue()
  Assertions.assertPresent(configuration, () => 'Unable to resolve Bessemer configuration, did you call Bessemer.configure(...)?')
  return configuration
}

export const initialize = async <ApplicationContext extends BessemerApplicationContext, ApplicationOptions extends BessemerOptions>(
  additionalTags: Array<Tag> = []
): Promise<BessemerInstance<ApplicationContext, ApplicationOptions>> => {
  const { applicationProvider, properties } = getConfiguration<ApplicationContext, ApplicationOptions>()

  const dependencyList = buildDependencyList(applicationProvider)
  const tags = await dependencyList.reduce(async (tags, module) => (await module.tags?.(await tags)) ?? (await tags), Promise.resolve(additionalTags))
  logger.info(() => `Initializing Application with tags: ${JSON.stringify(tags)}`)

  const options = Properties.resolve(properties, tags)
  const context = await dependencyList.reduce(async (context, module) => {
    const awaitedContext = await context
    const partialContext = (await module?.configure?.(options, awaitedContext as DEPRECATEDDeepPartial<ApplicationContext>)) ?? {}
    return Objects.deepMerge(awaitedContext, partialContext)
  }, Promise.resolve({} as ApplicationContext))

  context.id = await Hashes.insecureHash(JSON.stringify(options))
  context.client.tags = tags

  // FUTURE validate that context is complete
  return { context, clientProps: { client: context.client } }
}

const buildDependencyList = <ApplicationContext extends BessemerApplicationContext, ApplicationOptions extends BessemerOptions>(
  module: BessemerModule<ApplicationContext, ApplicationOptions>
): Array<BessemerModule<ApplicationContext, ApplicationOptions>> => {
  const visited = new Set<BessemerModule<ApplicationContext, ApplicationOptions>>()
  const result: Array<BessemerModule<ApplicationContext, ApplicationOptions>> = []

  const visit = (
    currentModule: BessemerModule<ApplicationContext, ApplicationOptions>,
    path = new Set<BessemerModule<ApplicationContext, ApplicationOptions>>()
  ) => {
    if (path.has(currentModule)) {
      throw new Error('Circular dependency detected')
    }

    if (visited.has(currentModule)) {
      return
    }

    path.add(currentModule)

    const dependencies = currentModule.dependencies ?? []
    for (const dependency of dependencies) {
      visit(dependency, new Set(path))
    }

    visited.add(currentModule)
    result.push(currentModule)

    path.delete(currentModule)
  }

  // Start the traversal
  visit(module)
  return result
}
