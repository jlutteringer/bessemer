import { Objects } from '@bessemer/cornerstone'
import * as Tiptap from '@bessemer/core/tiptap'
import { buildReference, RulesetEntity, RulesetEntityProps, RulesetEntityReference, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'

export type TagEntityType =
  | typeof RulesetEntityType.TraitTag
  | typeof RulesetEntityType.AbilityTag
  | typeof RulesetEntityType.ActionTag
  | typeof RulesetEntityType.ZoneTag
  | typeof RulesetEntityType.CreatureTag
  | typeof RulesetEntityType.ConditionTag
  | typeof RulesetEntityType.TestTag

export type TagReference<T extends TagEntityType = TagEntityType> = RulesetEntityReference<T>

export type Tag<T extends TagEntityType = TagEntityType> = RulesetEntity & {
  id: TagReference<T>
}

export type TraitTag = Tag<typeof RulesetEntityType.TraitTag>
export type TraitTagReference = TagReference<typeof RulesetEntityType.TraitTag>

export type AbilityTag = Tag<typeof RulesetEntityType.AbilityTag>
export type AbilityTagReference = TagReference<typeof RulesetEntityType.AbilityTag>

export type ActionTag = Tag<typeof RulesetEntityType.ActionTag>
export type ActionTagReference = TagReference<typeof RulesetEntityType.ActionTag>

export type ZoneTag = Tag<typeof RulesetEntityType.ZoneTag>
export type ZoneTagReference = TagReference<typeof RulesetEntityType.ZoneTag>

export type CreatureTag = Tag<typeof RulesetEntityType.CreatureTag>
export type CreatureTagReference = TagReference<typeof RulesetEntityType.CreatureTag>

export type ConditionTag = Tag<typeof RulesetEntityType.ConditionTag>
export type ConditionTagReference = TagReference<typeof RulesetEntityType.ConditionTag>

/** A kind of test (skill check, saving throw, attack roll), defined by the ruleset. */
export type TestTag = Tag<typeof RulesetEntityType.TestTag>
export type TestTagReference = TagReference<typeof RulesetEntityType.TestTag>

const defineTag = <T extends TagEntityType>(type: T, reference: string, props: RulesetEntityProps): Tag<T> => {
  return {
    id: buildReference(type, reference),
    name: props.name,
    description: Objects.isNil(props.description) ? null : Tiptap.markdownToJson(props.description),
  }
}

export const defineTraitTag = (reference: string, props: RulesetEntityProps): TraitTag => {
  return defineTag(RulesetEntityType.TraitTag, reference, props)
}

export const defineAbilityTag = (reference: string, props: RulesetEntityProps): AbilityTag => {
  return defineTag(RulesetEntityType.AbilityTag, reference, props)
}

export const defineActionTag = (reference: string, props: RulesetEntityProps): ActionTag => {
  return defineTag(RulesetEntityType.ActionTag, reference, props)
}

export const defineZoneTag = (reference: string, props: RulesetEntityProps): ZoneTag => {
  return defineTag(RulesetEntityType.ZoneTag, reference, props)
}

export const defineCreatureTag = (reference: string, props: RulesetEntityProps): CreatureTag => {
  return defineTag(RulesetEntityType.CreatureTag, reference, props)
}

export const defineConditionTag = (reference: string, props: RulesetEntityProps): ConditionTag => {
  return defineTag(RulesetEntityType.ConditionTag, reference, props)
}

export const defineTestTag = (reference: string, props: RulesetEntityProps): TestTag => {
  return defineTag(RulesetEntityType.TestTag, reference, props)
}

export type TagFilter<R extends TagReference = TagReference> = Array<Array<R>>

export type TagFilterProps<A extends Tag = Tag> = Array<A | Array<A>>

export const filter = <A extends Tag>(props: TagFilterProps<A>): TagFilter<A['id']> => {
  return props.map((group) => (Array.isArray(group) ? group.map((it) => it.id) : [group.id]))
}
