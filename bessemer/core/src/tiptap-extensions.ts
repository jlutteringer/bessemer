import { TiptapExtension } from '@bessemer/cornerstone/tiptap'
import { Services } from '@bessemer/framework'

export const TiptapExtensions = Services.define<Array<TiptapExtension>>()('TiptapExtensions')
