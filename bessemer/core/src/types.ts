import { Tag } from '@bessemer/cornerstone/tag'
import { DEPRECATEDDeepPartial } from '@bessemer/cornerstone/types'

export type BessemerOptions = {
  public?: {}
}

// Request scoped, application-wide configuration belongs in services
export type BessemerApplicationContext = {
  id: string
  client: {
    correlationId: string
    tags: Array<Tag>
  }
}

export type ClientContextType<T extends Pick<BessemerApplicationContext, 'client'>> = {
  client: T['client']
}

export type BessemerClientContext = ClientContextType<BessemerApplicationContext> & {}

export type BessemerModule<ApplicationContext extends BessemerApplicationContext, ApplicationOptions extends BessemerOptions> = {
  tags?: (tags: Array<Tag>) => Promise<Array<Tag>>
  configure?: (options: ApplicationOptions, context: DEPRECATEDDeepPartial<ApplicationContext>) => Promise<DEPRECATEDDeepPartial<ApplicationContext>>
  dependencies?: Array<BessemerModule<ApplicationContext, ApplicationOptions>>
}

export type BessemerClientModule<
  ApplicationContext extends BessemerApplicationContext,
  ClientApplication extends ClientContextType<BessemerApplicationContext> = ClientContextType<BessemerApplicationContext>
> = {
  useInitializeClient: (initialClient: ClientContextType<ApplicationContext>) => ClientApplication
}
