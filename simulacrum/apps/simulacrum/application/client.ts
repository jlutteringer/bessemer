import { ApplicationContext, ClientContext } from '@simulacrum/application'
import { BessemerClientModule } from '@bessemer/core'
import { Objects } from '@bessemer/cornerstone'
import { FoundryClientModule } from '@bessemer/foundry/application/client'

export const ApplicationClientModule: BessemerClientModule<ApplicationContext, ClientContext> = {
  useInitializeClient: (initialClient): ClientContext => {
    const coreClient = FoundryClientModule.useInitializeClient(initialClient)
    return Objects.deepMerge(coreClient, initialClient)
  },
}
