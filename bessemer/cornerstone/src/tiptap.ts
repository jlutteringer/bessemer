import { RichText, RichTextJson, RichTextString } from '@bessemer/cornerstone/rich-text'
import { Extension } from '@tiptap/core'
import { StarterKit } from '@tiptap/starter-kit'
import { TableKit } from '@tiptap/extension-table'
import { generateHTML, generateJSON } from '@tiptap/html'
import { MarkdownManager } from '@tiptap/markdown'
import { Objects, Strings } from '@bessemer/cornerstone'
import { UnknownRecord } from 'type-fest'

export type TiptapExtension = Extension

export const DefaultExtensions: Array<TiptapExtension> = [StarterKit, TableKit]

export const textToJson = (text: RichText, extensions: Array<TiptapExtension> = DefaultExtensions): RichTextJson => {
  if (Objects.isObject(text)) {
    return text
  }

  return generateJSON(text, extensions) as RichTextJson
}

// Building a MarkdownManager is far more expensive than parsing with one, so each set of extensions shares a single manager
const markdownManagers = new WeakMap<Array<TiptapExtension>, MarkdownManager>()

const getMarkdownManager = (extensions: Array<TiptapExtension>): MarkdownManager => {
  let manager = markdownManagers.get(extensions)
  if (Objects.isNil(manager)) {
    manager = new MarkdownManager({ extensions })
    markdownManagers.set(extensions, manager)
  }

  return manager
}

export const markdownToJson = (markdown: string, extensions: Array<TiptapExtension> = DefaultExtensions): RichTextJson => {
  return getMarkdownManager(extensions).parse(markdown) as RichTextJson
}

export const jsonToString = (text: RichTextJson, extensions: Array<TiptapExtension> = DefaultExtensions): RichTextString => {
  let html = generateHTML(text, extensions)
  html = Strings.removeStart(html, '<p>')
  html = Strings.removeEnd(html, '</p>')
  return html
}

// Replaces placeholders in text only, so values are escaped along with the rest of the text when it is rendered
export const replacePlaceholders = (text: RichTextJson, parameters: UnknownRecord): RichTextJson => {
  return {
    ...text,
    ...(Objects.isPresent(text.text) && { text: Strings.replacePlaceholders(text.text, parameters) }),
    ...(Objects.isPresent(text.content) && { content: text.content.map((it) => replacePlaceholders(it, parameters)) }),
  }
}
