import { Objects, Tags, Urls } from '@bessemer/cornerstone'
import { BessemerModule, ClientContextType } from '@bessemer/core'
import { headers } from 'next/headers'
import { FoundryApplicationContext, FoundryApplicationModule, FoundryClientContext, FoundryOptions } from '@bessemer/foundry/application'

export type ApplicationOptions = FoundryOptions

export type ApplicationContext = FoundryApplicationContext

export type ClientContext = ClientContextType<ApplicationContext> & FoundryClientContext & {}

export const ApplicationModule: BessemerModule<ApplicationContext, ApplicationOptions> = {
  tags: async (tags) => {
    // TODO this is all janky test code
    const headersList = await headers()
    const urlString = headersList.get('x-url')

    if (Objects.isNil(urlString)) {
      return tags
    }

    const url = Urls.from(urlString)
    if (url.location.path === '/subscription') {
      return [...tags, Tags.tag('Tenant', 'subscription')]
    }

    return tags
  },
  dependencies: [FoundryApplicationModule],
}
