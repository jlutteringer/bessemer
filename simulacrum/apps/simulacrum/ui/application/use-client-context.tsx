'use client'

import { PropsWithChildren } from 'react'
import { ApplicationClientModule } from '@simulacrum/application/client'
import { ApplicationUiLayer } from '@simulacrum/application/ui-layer'
import { BessemerClientProps } from '@bessemer/core/bessemer'
import { ApplicationContext, ClientContext } from '@simulacrum/application'
import { BessemerClientProvider, useBessemerClientContext } from '@bessemer/framework-next/hooks/use-client-context'
import { UiServices } from '@bessemer/framework-next/ui-services'

UiServices.initialize(ApplicationUiLayer)

export const ClientApplicationProvider = ({ props, children }: PropsWithChildren<{ props: BessemerClientProps<ApplicationContext> }>) => {
  return (
    <BessemerClientProvider
      client={ApplicationClientModule}
      props={props}
    >
      {children}
    </BessemerClientProvider>
  )
}

export const useClientContext = (): ClientContext => {
  return useBessemerClientContext()
}
