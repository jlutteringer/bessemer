import { getSchema } from '@tiptap/core'
import { Tiptap } from '@bessemer/cornerstone'
import { RichTextMarkType, RichTextNodeType } from '@bessemer/cornerstone/rich-text'

// Jest resolves the browser build, which refuses to run in Node
jest.mock('@tiptap/html', () => require('@tiptap/html/server'))

test('replacePlaceholders fills in text and leaves values escaped when rendered', () => {
  const content = Tiptap.fromHtml('Status <b>{{status}}</b>, value {{value}}, {{unknown}}')
  const result = Tiptap.replacePlaceholders(content, { status: 404, value: '<img src=x onerror="alert(1)">' })

  expect(Tiptap.toHtml(result)).toBe('Status <strong>404</strong>, value &lt;img src=x onerror="alert(1)"&gt;, {{unknown}}')
  expect(Tiptap.toHtml(content)).toContain('{{status}}')
})

test('toHtml only unwraps a single paragraph', () => {
  expect(Tiptap.toHtml(Tiptap.fromHtml('<p>one</p>'))).toBe('one')
  expect(Tiptap.toHtml(Tiptap.fromHtml('<p>one</p><p>two</p>'))).toBe('<p>one</p><p>two</p>')
})

test('RichTextNodeType and RichTextMarkType match the default extensions', () => {
  const schema = getSchema(Tiptap.DefaultExtensions)
  expect(Object.values(RichTextNodeType).sort()).toEqual(Object.keys(schema.nodes).sort())
  expect(Object.values(RichTextMarkType).sort()).toEqual(Object.keys(schema.marks).sort())
})
