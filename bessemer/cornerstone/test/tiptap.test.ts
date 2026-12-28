import { Tiptap } from '@bessemer/cornerstone'
import { RichTextString } from '@bessemer/cornerstone/rich-text'

// Jest resolves the browser build, which refuses to run in Node
jest.mock('@tiptap/html', () => require('@tiptap/html/server'))

test('replacePlaceholders fills in text and leaves values escaped when rendered', () => {
  const content = Tiptap.textToJson('Status <b>{{status}}</b>, value {{value}}, {{unknown}}' as RichTextString)
  const result = Tiptap.replacePlaceholders(content, { status: 404, value: '<img src=x onerror="alert(1)">' })

  expect(Tiptap.jsonToString(result)).toBe('Status <strong>404</strong>, value &lt;img src=x onerror="alert(1)"&gt;, {{unknown}}')
  expect(Tiptap.jsonToString(content)).toContain('{{status}}')
})
