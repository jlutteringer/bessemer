import { RouteErrorHandler } from '@bessemer/framework-next/route'
import { BessemerNextApplicationContext } from '@bessemer/framework-next/application'
import { ErrorEvents, Loggers, Objects, Tiptap } from '@bessemer/cornerstone'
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
    const content = await Codex.fetchTextByKey(errorEvent.causes[0]!.code as string as ContentKey, context)

    if (Objects.isPresent(content)) {
      // FUTURE have a utility that combines these things
      // FUTURE how do we establish common property context for placeholder resolution?
      let message = Tiptap.jsonToString(content.data, extensions)
      // JOHN
      // message = Strings.replacePlaceholders(message, { ...errorEvent.attributes })

      errorEvent = { ...errorEvent, message }
    }

    // JOHN
    // const statusCode = Objects.getAttribute(errorEvent.attributes, ErrorEvents.HttpStatusCodeAttribute) ?? 500
    return NextResponse.json(errorEvent, { status: 500 })
  }
