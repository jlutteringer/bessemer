import { ReactNode } from 'react'
import { ContentData, ContentDisplayType, ContentTypeConstructor } from '@bessemer/cornerstone/content'
import { UiServices } from '@bessemer/framework-next/ui-services'

export type CodexRenderer<Content extends ContentData = ContentData> = {
  type: ContentTypeConstructor<Content>
  displayTypes: Array<ContentDisplayType>
  render: (content: Content) => ReactNode
}

export const CodexRenderers = UiServices.define<Array<CodexRenderer<any>>>()('CodexRenderers')
