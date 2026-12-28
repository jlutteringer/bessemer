import { BessemerClientModule } from '@bessemer/core'
import { BessemerNextClientModule } from '@bessemer/framework-next/application/client'
import { FoundryApplicationContext, FoundryClientContext } from '@bessemer/foundry/application'

export const FoundryClientModule: BessemerClientModule<FoundryApplicationContext, FoundryClientContext> = {
  useInitializeClient: BessemerNextClientModule.useInitializeClient,
}
