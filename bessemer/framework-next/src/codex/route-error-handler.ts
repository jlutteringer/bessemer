import { RouteErrorHandler } from '@bessemer/framework-next/route'
import { BessemerNextApplicationContext } from '@bessemer/framework-next/application'
import { ErrorCauses, ErrorEvents, Loggers, Objects, Tiptap } from '@bessemer/cornerstone'
import { Codex } from '@bessemer/core'
import { TiptapExtension } from '@bessemer/cornerstone/tiptap'
import { NextRequest, NextResponse } from 'next/server'
import { ContentKey } from '@bessemer/cornerstone/content'
import { Throwable } from '@bessemer/cornerstone/types'

const logger = Loggers.logger('RouteErrorHandler')

export const codexRouteErrorHandler =
  (extensions: Array<TiptapExtension>): RouteErrorHandler<BessemerNextApplicationContext> =>
  async (error: Throwable, context: BessemerNextApplicationContext, request: NextRequest) => {
    logger.error(() => `Handling error at endpoint: ${request.url}`, { error })

    let errorEvent = ErrorEvents.fromThrowable(error)
    const cause = errorEvent.causes[0]!
    const content = await Codex.fetchTextByKey(`${ErrorEvents.Namespace}.${cause.code}` as ContentKey, { tags: context.client.tags })

    if (Objects.isPresent(content)) {
      // FUTURE how do we establish common property context for placeholder resolution?
      const message = Tiptap.toHtml(Tiptap.replacePlaceholders(content.data, cause.attributes), extensions)
      errorEvent = { ...errorEvent, message }
    }

    const status = Objects.getAttribute(cause.attributes, ErrorCauses.HttpStatusCodeAttribute) ?? 500
    return NextResponse.json(errorEvent, { status })
  }
