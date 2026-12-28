'use client'

import * as React from 'react'
import { createContext, PropsWithChildren, use } from 'react'
import { BessemerClientProps } from '@bessemer/core/bessemer'
import { BessemerApplicationContext, BessemerClientContext, BessemerClientModule, ClientContextType } from '@bessemer/core'
import { Assertions } from '@bessemer/cornerstone'

const BessemerContext = createContext<BessemerClientContext | null>(null)

export function BessemerClientProvider<Application extends BessemerApplicationContext, ClientApplication extends ClientContextType<Application>>({
  client,
  props,
  children,
}: PropsWithChildren<{
  client: BessemerClientModule<Application, ClientApplication>
  props: BessemerClientProps<Application>
}>) {
  const clientApplication = client.useInitializeClient(props)
  return <BessemerContext.Provider value={clientApplication}>{children}</BessemerContext.Provider>
}

export const useBessemerClientContext = <T extends BessemerClientContext>(): T => {
  const clientApplication = use(BessemerContext)
  Assertions.assertPresent(clientApplication)

  return clientApplication as T
}
