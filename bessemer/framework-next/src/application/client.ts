import { BessemerClientModule } from '@bessemer/core'
import { CoreClientModule } from '@bessemer/core/application/client'
import { BessemerNextApplicationContext, BessemerNextClientContext } from '@bessemer/framework-next/application'
import { Objects } from '@bessemer/cornerstone'
import { usePathname } from 'next/navigation'

export const BessemerNextClientModule: BessemerClientModule<BessemerNextApplicationContext, BessemerNextClientContext> = {
  useInitializeClient: (initialClient) => {
    const baseClient = CoreClientModule.useInitializeClient(initialClient)
    const pathname = usePathname()
    return Objects.deepMerge(baseClient, initialClient, { pathname })
  },
}
