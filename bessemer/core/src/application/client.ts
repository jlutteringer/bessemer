import { BessemerClientModule } from '@bessemer/core/types'
import { CoreApplicationContext } from '@bessemer/core/application'

export const CoreClientModule: BessemerClientModule<CoreApplicationContext> = {
  useInitializeClient: (initialClient) => initialClient,
}
