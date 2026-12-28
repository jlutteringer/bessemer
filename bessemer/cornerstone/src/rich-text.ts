import { ValueOf } from 'type-fest'
import Zod, { ZodArray, ZodOptional } from 'zod'

export const RichTextNodeType = {
  Doc: 'doc',
  Paragraph: 'paragraph',
  Text: 'text',
  Heading: 'heading',
  BulletList: 'bulletList',
  OrderedList: 'orderedList',
  ListItem: 'listItem',
  HorizontalRule: 'horizontalRule',
  HardBreak: 'hardBreak',
  Blockquote: 'blockquote',
  CodeBlock: 'codeBlock',
  Table: 'table',
  TableRow: 'tableRow',
  TableCell: 'tableCell',
  TableHeader: 'tableHeader',
} as const
export type RichTextNodeType = ValueOf<typeof RichTextNodeType>

export const RichTextMarkType = {
  Bold: 'bold',
  Italic: 'italic',
  Strike: 'strike',
  Underline: 'underline',
  Code: 'code',
  Link: 'link',
} as const
export type RichTextMarkType = ValueOf<typeof RichTextMarkType>

export const RichTextSchema = Zod.looseObject({
  type: Zod.string().optional(),
  attrs: Zod.record(Zod.string(), Zod.any()).optional(),
  get content(): ZodOptional<ZodArray<typeof RichTextSchema>> {
    return Zod.array(RichTextSchema).optional()
  },
  marks: Zod.array(
    Zod.looseObject({
      type: Zod.string(),
      attrs: Zod.record(Zod.string(), Zod.any()).optional(),
    })
  ).optional(),
  text: Zod.string().optional(),
})

export type RichText = Zod.infer<typeof RichTextSchema>
