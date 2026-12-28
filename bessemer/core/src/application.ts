import { BessemerApplicationContext, BessemerModule, BessemerOptions } from '@bessemer/core/types'
import { DEPRECATEDDeepPartial } from '@bessemer/cornerstone/types'
import * as Environments from '@bessemer/core/environment'

export type CoreOptions = BessemerOptions

export type CoreApplicationContext = BessemerApplicationContext

export const CoreApplicationModule: BessemerModule<CoreApplicationContext, CoreOptions> = {
  tags: async (tags) => {
    return [Environments.getEnvironmentTag(), ...tags]
  },
  configure: async () => {
    const application: DEPRECATEDDeepPartial<CoreApplicationContext> = {
      client: {
        correlationId: 'asdf',
      },
    }

    return application
  },
}
