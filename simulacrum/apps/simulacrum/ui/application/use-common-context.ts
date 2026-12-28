import { ApplicationContext } from '@simulacrum/application'
import { useBessemerCommonContext } from '@bessemer/framework-next/hooks/use-common-context'
import { ClientContextType } from '@bessemer/core'

export const useCommonContext = (): ClientContextType<ApplicationContext> => {
  return useBessemerCommonContext()
}
