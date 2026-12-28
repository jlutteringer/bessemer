import Zod, { ZodArray, ZodOptional } from 'zod'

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
