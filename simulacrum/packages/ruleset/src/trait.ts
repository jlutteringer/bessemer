import { Assertions, Objects, Tiptap } from '@bessemer/cornerstone'
import { CharacterEffect } from '@simulacrum/ruleset/character-effect'
import * as Tags from '@simulacrum/ruleset/tag'
import { TagFilter, TagFilterProps, TraitTag, TraitTagReference } from '@simulacrum/ruleset/tag'
import * as CharacterValues from '@simulacrum/ruleset/character-value'
import { buildReference, RulesetEntity, RulesetEntityProps, RulesetEntityReference, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'
import { Expression, Expressions } from '@bessemer/cornerstone/expression'
import { ProgressionFilter } from '@simulacrum/ruleset/character-option'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'

export type TraitReference = RulesetEntityReference<typeof RulesetEntityType.Trait>

export type TraitProps = RulesetEntityProps & {
  effects: Array<CharacterEffect>

  tags?: Array<TraitTag>
  prerequisites?: Array<Expression<boolean>>
  repeatable?: boolean
  universal?: boolean
}

export type Trait = RulesetEntity & {
  id: TraitReference
  effects: Array<CharacterEffect>

  tags: Array<TraitTagReference>
  prerequisites: Array<Expression<boolean>>
  repeatable: boolean
  universal: boolean
}

export const defineTrait = (reference: string, props: TraitProps): Trait => {
  return {
    ...props,
    id: buildReference(RulesetEntityType.Trait, reference),
    description: Objects.isNil(props.description) ? null : Tiptap.fromMarkdown(props.description),
    tags: (props.tags ?? []).map((it) => it.id),
    prerequisites: props.prerequisites ?? [],
    repeatable: props.repeatable ?? false,
    universal: props.universal ?? true,
  }
}

export const traitPrerequisite = (trait: TraitReference | Trait): Expression<boolean> => {
  Assertions.assertPresent(
    trait,
    () => 'traitPrerequisite received an undefined trait, usually a circular import referencing it before it is defined'
  )
  return Expressions.contains(CharacterValues.Traits, [typeof trait === 'string' ? trait : trait.id])
}

export type TraitFilterProps = {
  tags?: TagFilterProps<TraitTag>
  specificOptions?: Array<TraitReference | Trait>
  universal?: boolean
}

export type TraitFilter = {
  tags: TagFilter<TraitTagReference>
  specificOptions: Array<TraitReference>
  universal: boolean | null
}

export const filter = (props: TraitFilterProps): TraitFilter => {
  return {
    tags: Tags.filter(props.tags ?? []),
    specificOptions: (props.specificOptions ?? []).map((it) => (typeof it === 'string' ? it : it.id)),
    universal: props.universal ?? null,
  }
}

export type TraitProgressionFilter = ProgressionFilter<TraitFilter>

export const progressionFilter = (level: Expression<number>, filters: ProgressionTable<TraitFilterProps>): TraitProgressionFilter => {
  return { level, filters: Object.fromEntries(Object.entries(filters).map(([row, it]) => [row, it.map(filter)])) }
}
