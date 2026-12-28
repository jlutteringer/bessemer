import { Routes } from '@bessemer/framework-next'
import { NextRequest, NextResponse } from 'next/server'
import { Caches } from '@bessemer/core'
import { CacheEvictRequest } from '@bessemer/client/cache/types'
import { BessemerNextApplicationContext } from '@bessemer/framework-next/application'

// FUTURE consider - should the evict endpoint be able to infer the application sector for you? is this valuable?
export const POST = Routes.route(async (_: BessemerNextApplicationContext, request: NextRequest) => {
  const payload: CacheEvictRequest = await request.json()
  await Caches.evictValues(payload)

  return NextResponse.json({ status: 'Ok!' })
})
