import { RichText } from '@bessemer/cornerstone/rich-text'
import { ContentData, ContentNormalizer, TextContent, TextContentType } from '@bessemer/cornerstone/content'
import { Tiptap } from '@bessemer/cornerstone'
import { TiptapExtension } from '@bessemer/cornerstone/tiptap'

export const textContentNormalizer = (extensions: Array<TiptapExtension>): ContentNormalizer<TextContent> => ({
  type: TextContentType,
  normalize: async (initialData) => {
    const data = initialData as Array<ContentData<typeof TextContentType, RichText>>
    return data.map((it) => ({ ...it, data: Tiptap.textToJson(it.data, extensions) }))
  },
})
