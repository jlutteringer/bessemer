import { BessemerClientContext, BessemerModule, ClientContextType } from '@bessemer/core'
import { CoreApplicationContext, CoreApplicationModule, CoreOptions } from '@bessemer/core/application'

export type BessemerNextOptions = CoreOptions

export type BessemerNextApplicationContext = CoreApplicationContext

export type BessemerNextClientContext = BessemerClientContext &
  ClientContextType<BessemerNextApplicationContext> & {
    pathname: string
  }

export const BessemerNextApplicationModule: BessemerModule<BessemerNextApplicationContext, BessemerNextOptions> = {
  dependencies: [CoreApplicationModule],
}
