import { Loggers, Objects, Tags, Urls } from '@bessemer/cornerstone'
import { LogLevel } from '@bessemer/cornerstone/logger'
import { PinoLogger } from '@bessemer/logger-pino'
import { pino } from 'pino'
import { Services } from '@bessemer/framework'
import { BessemerModule, ClientContextType } from '@bessemer/core'
import { headers } from 'next/headers'
import { FoundryApplicationContext, FoundryApplicationModule, FoundryClientContext, FoundryOptions } from '@bessemer/foundry/application'
import { ApplicationLayer } from '@simulacrum/application/layer'

Loggers.initialize(new PinoLogger(pino({ level: LogLevel.Trace })))
Services.initialize(ApplicationLayer)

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
