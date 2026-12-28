import { Routes } from '@bessemer/framework-next'
import { BessemerNextApplicationContext } from '@bessemer/framework-next/application'
import { Codex } from '@bessemer/core'
import { Objects, Urls } from '@bessemer/cornerstone'
import { NextRequest, NextResponse } from 'next/server'
import { Tag } from '@bessemer/cornerstone/tag'

export const GET = Routes.route(
  async (context: BessemerNextApplicationContext, request: NextRequest, { params }: { params: Promise<{ contentKey: string }> }) => {
    const contentKey = (await params).contentKey

    const url = Urls.from(request.url)
    const type = Urls.getParameter(url, 'type')
    const tags = Urls.getJsonParameter<Array<Tag>>(url, 'tags')
    const content = await Codex.fetchContentByKey(contentKey, { type, tags: [...context.client.tags, ...(tags ?? [])] })

    if (Objects.isNil(content)) {
      return NextResponse.json({ error: `Content Item: [${contentKey}] Not Found` }, { status: 404 })
    }

    return NextResponse.json(content)
  }
)
