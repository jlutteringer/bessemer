import { Routes } from '@bessemer/framework-next'
import { BessemerNextApplicationContext } from '@bessemer/framework-next/application'
import { Codex } from '@bessemer/core'
import { Objects } from '@bessemer/cornerstone'
import { NextRequest, NextResponse } from 'next/server'
import { ContentReference } from '@bessemer/cornerstone/content'

export const GET = Routes.route(
  async (_context: BessemerNextApplicationContext, _request: NextRequest, { params }: { params: Promise<{ contentId: string }> }) => {
    const contentId = (await params).contentId
    const content = await Codex.fetchTextById(contentId as ContentReference)

    if (Objects.isNil(content)) {
      return NextResponse.json({ error: `Content Item: [${contentId}] Not Found` }, { status: 404 })
    }

    return NextResponse.json(content)
  }
)
