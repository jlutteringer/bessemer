import { Routes } from '@bessemer/framework-next'
import { NextResponse } from 'next/server'
import { Caches } from '@bessemer/core'
import { CacheSummary } from '@bessemer/client/cache/types'

export const GET = Routes.route(async (): Promise<NextResponse<Array<CacheSummary>>> => {
  const caches = await Caches.getCaches()
  return NextResponse.json(caches)
})
