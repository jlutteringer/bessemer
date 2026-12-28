import {
  BessemerNextApplicationContext,
  BessemerNextApplicationModule,
  BessemerNextClientContext,
  BessemerNextOptions,
} from '@bessemer/framework-next/application'
import { BessemerModule } from '@bessemer/core'

export type FoundryOptions = BessemerNextOptions

export type FoundryApplicationContext = BessemerNextApplicationContext

export type FoundryClientContext = BessemerNextClientContext

export const FoundryApplicationModule: BessemerModule<FoundryApplicationContext, FoundryOptions> = {
  dependencies: [BessemerNextApplicationModule],
}
