import { HtmlString } from '@bessemer/cornerstone/html'
import { RichText } from '@bessemer/cornerstone/rich-text'
import { ContentData, ContentNormalizer, TextContent, TextContentType } from '@bessemer/cornerstone/content'
import { Objects, Tiptap } from '@bessemer/cornerstone'
import { TiptapExtension } from '@bessemer/cornerstone/tiptap'

export const textContentNormalizer = (extensions: Array<TiptapExtension>): ContentNormalizer<TextContent> => ({
  type: TextContentType,
  normalize: async (initialData) => {
    const data = initialData as Array<ContentData<typeof TextContentType, RichText | HtmlString>>
    return data.map((it) => ({ ...it, data: Objects.isObject(it.data) ? it.data : Tiptap.fromHtml(it.data, extensions) }))
  },
})
