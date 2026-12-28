import { NextRequest, NextResponse } from 'next/server'
import { Services } from '@bessemer/framework'
import { BessemerApplicationContext } from '@bessemer/core'
import { Throwable } from '@bessemer/cornerstone/types'
import { Tags } from '@bessemer/cornerstone'
import { ApplicationRuntime, ApplicationRuntimeTag } from '@bessemer/core/runtime'
import { BessemerNext } from '@bessemer/framework-next'
import { BessemerNextApplicationContext } from '@bessemer/framework-next/application'
import { UnknownRecord } from 'type-fest'

export type NextRouteHandler<Params extends UnknownRecord = {}> = (
  request: NextRequest,
  context: { params: Promise<Params> }
) => Promise<NextResponse>

export type RouteHandler<ApplicationContext extends BessemerApplicationContext = BessemerApplicationContext, Params extends UnknownRecord = {}> = (
  context: ApplicationContext,
  request: NextRequest,
  nextContext: { params: Promise<Params> }
) => Promise<NextResponse>

export type RouteErrorHandler<ApplicationContext extends BessemerApplicationContext = BessemerApplicationContext> = (
  error: Throwable,
  context: ApplicationContext,
  request: NextRequest,
  nextContext: { params: Promise<UnknownRecord> }
) => Promise<NextResponse>

export const RouteErrorHandler = Services.define<RouteErrorHandler<any>>()('RouteErrorHandler')

export const DefaultRouteErrorHandler: RouteErrorHandler = (error: Throwable) => {
  throw error
}

export const route = <ApplicationContext extends BessemerNextApplicationContext, Params extends UnknownRecord>(
  handler: RouteHandler<ApplicationContext, Params>
): NextRouteHandler<Params> => {
  return async (request: NextRequest, nextContext) => {
    const context = await BessemerNext.getApplication<ApplicationContext>([Tags.tag(ApplicationRuntimeTag, ApplicationRuntime.Api)])

    try {
      return await handler(context, request, nextContext)
    } catch (e: any) {
      return await RouteErrorHandler.get()(e, context, request, nextContext)
    }
  }
}
