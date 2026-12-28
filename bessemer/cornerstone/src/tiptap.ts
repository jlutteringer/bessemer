import { HtmlString } from '@bessemer/cornerstone/html'
import { RichText, RichTextNodeType } from '@bessemer/cornerstone/rich-text'
import { Extension } from '@tiptap/core'
import { StarterKit } from '@tiptap/starter-kit'
import { TableKit } from '@tiptap/extension-table'
import { generateHTML, generateJSON } from '@tiptap/html'
import { MarkdownManager } from '@tiptap/markdown'
import { Objects, Strings } from '@bessemer/cornerstone'
import { UnknownRecord } from 'type-fest'

export type TiptapExtension = Extension

export const DefaultExtensions: Array<TiptapExtension> = [StarterKit, TableKit]

export const fromHtml = (html: HtmlString, extensions: Array<TiptapExtension> = DefaultExtensions): RichText => {
  return generateJSON(html, extensions) as RichText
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

export const fromMarkdown = (markdown: string, extensions: Array<TiptapExtension> = DefaultExtensions): RichText => {
  return getMarkdownManager(extensions).parse(markdown) as RichText
}

export const toHtml = (text: RichText, extensions: Array<TiptapExtension> = DefaultExtensions): HtmlString => {
  const html = generateHTML(text, extensions)
  const isSingleParagraph = text.content?.length === 1 && text.content[0]!.type === RichTextNodeType.Paragraph
  return isSingleParagraph ? Strings.removeEnd(Strings.removeStart(html, '<p>'), '</p>') : html
}

// Replaces placeholders in text only, so values are escaped along with the rest of the text when it is rendered
export const replacePlaceholders = (text: RichText, parameters: UnknownRecord): RichText => {
  return {
    ...text,
    ...(Objects.isPresent(text.text) && { text: Strings.replacePlaceholders(text.text, parameters) }),
    ...(Objects.isPresent(text.content) && { content: text.content.map((it) => replacePlaceholders(it, parameters)) }),
  }
}
