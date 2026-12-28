import { RichText } from '@bessemer/cornerstone/rich-text'

const inline = ({ text, marks = [] }: RichText): string => {
  return marks.reduce((it, mark) => {
    switch (mark.type) {
      case 'bold':
        return `**${it}**`
      case 'link':
        return `[${it}](${mark.attrs?.href})`
      default:
        return it
    }
  }, text ?? '')
}

const lines = (node: RichText, depth: number): Array<string> => {
  const content = node.content ?? []
  return node.type === 'paragraph'
    ? [`${'  '.repeat(depth)}${content.map(inline).join('')}`]
    : content.flatMap((it) => lines(it, node.type === 'bulletList' ? depth + 1 : depth))
}

/** Rich text as markdown lines, with each list level indented by two spaces and its bullets left out. */
export const toLines = (node: RichText | null): Array<string> => {
  return node === null ? [] : lines(node, 0)
}
