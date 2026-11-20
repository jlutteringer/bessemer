import Zod from 'zod'
import { Uris, Objects } from '@bessemer/cornerstone'
import * as Tiptap from '@bessemer/core/tiptap'
import { RulesetEntity, RulesetEntityProps, RulesetEntityReference, RulesetEntitySchema, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'

export type ActionClassReference = RulesetEntityReference<typeof RulesetEntityType.ActionClass>

export const ActionClassSchema = RulesetEntitySchema.extend({
  id: Zod.string().transform((it) => it as ActionClassReference),
})

export type ActionClass = RulesetEntity & {
  id: ActionClassReference
}

export const defineActionClass = (reference: string, props: RulesetEntityProps): ActionClass => {
  return ActionClassSchema.parse({
    id: Uris.format({ scheme: RulesetEntityType.ActionClass, location: { path: reference } }),
    name: props.name,
    description: Objects.isNil(props.description) ? null : Tiptap.markdownToJson(props.description),
  })
}
