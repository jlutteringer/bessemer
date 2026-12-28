import { WeakBrand } from '@bessemer/cornerstone/brand'
import { Objects, Tags } from '@bessemer/cornerstone'
import { Tag, TagType } from '@bessemer/cornerstone/tag'
import { Services } from '@bessemer/framework'

export type Environment = string & WeakBrand<'Environment'>

export const Environment = Services.define<Environment>()('Environment')

export const getEnvironment = (): Environment => {
  return Environment.get()
}

export const resolveEnvironment = (): Environment => {
  const appEnv = process.env.APP_ENV
  if (Objects.isPresent(appEnv)) {
    return appEnv
  }

  const nodeEnv = process.env.NODE_ENV
  if (Objects.isPresent(nodeEnv)) {
    return nodeEnv
  }

  throw new Error('Environments.resolveEnvironment - unable to resolve environment. (Checking APP_ENV and NODE_ENV)')
}

const EnvironmentTag: TagType<Environment> = 'Environment'

export const getEnvironmentTag = (): Tag => {
  return Tags.tag(EnvironmentTag, getEnvironment())
}
