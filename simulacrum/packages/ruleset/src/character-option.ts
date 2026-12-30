import { Objects, Tiptap } from '@bessemer/cornerstone'
import { Trait, TraitFilter, TraitFilterProps, TraitProgressionFilter, TraitReference } from '@simulacrum/ruleset/trait'
import { Abilities, Traits } from '@simulacrum/ruleset'
import { Ability, AbilityFilter, AbilityFilterProps, AbilityProgressionFilter, AbilityReference } from '@simulacrum/ruleset/ability'
import { LoadoutType, LoadoutTypeReference } from '@simulacrum/ruleset/loadout'
import { buildReference, RulesetEntity, RulesetEntityProps, RulesetEntityReference, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { Expression } from '@bessemer/cornerstone/expression'
import { Ruleset } from '@simulacrum/ruleset/ruleset'
import { ValueOf } from 'type-fest'

export const CharacterOptionType = {
  SelectTrait: 'SelectTrait',
  SelectAbility: 'SelectAbility',
  Replace: 'Replace',
} as const
export type CharacterOptionType = ValueOf<typeof CharacterOptionType>

export type CharacterOptionReference = RulesetEntityReference<typeof RulesetEntityType.CharacterOption>

export type CharacterOptionValueReference = TraitReference | AbilityReference

export type CharacterOptionValue = Trait | Ability

export type ProgressionFilter<Filter> = {
  level: Expression<number>
  filters: ProgressionTable<Filter>
}

export const isProgressionFilter = (filter: object): filter is ProgressionFilter<unknown> => {
  return 'level' in filter
}

type CharacterOptionBase = RulesetEntity & {
  id: CharacterOptionReference
}

export type SelectTraitOption = CharacterOptionBase & {
  type: typeof CharacterOptionType.SelectTrait
  filter: TraitFilter | TraitProgressionFilter
}

export type SelectAbilityOption = CharacterOptionBase & {
  type: typeof CharacterOptionType.SelectAbility
  filter: AbilityFilter | AbilityProgressionFilter
  loadout?: LoadoutTypeReference | null
}

/** Optionally swaps something chosen through `option` for something else it offers. */
export type ReplaceOption = CharacterOptionBase & {
  type: typeof CharacterOptionType.Replace
  option: SelectAbilityOption
}

export type CharacterOption = SelectTraitOption | SelectAbilityOption | ReplaceOption

export type CharacterChoice = {
  option: CharacterOption
  selection: CharacterSelection | null
  values: Array<CharacterOptionValue>
  inactiveValues: Array<CharacterOptionValue>
  replaceableValues: Array<CharacterOptionValue>
}

export type CharacterSelection = {
  option: CharacterOptionReference
  selection: CharacterOptionValueReference
  replaces?: CharacterOptionValueReference
}

export type SelectTraitOptionProps = RulesetEntityProps & {
  filter: TraitFilterProps | TraitProgressionFilter
}

export const selectTraitOption = (reference: string, props: SelectTraitOptionProps): SelectTraitOption => {
  return {
    id: buildReference(RulesetEntityType.CharacterOption, reference),
    name: props.name,
    description: Objects.isNil(props.description) ? null : Tiptap.fromMarkdown(props.description),
    type: CharacterOptionType.SelectTrait,
    filter: isProgressionFilter(props.filter) ? props.filter : Traits.filter(props.filter),
  }
}

export type SelectAbilityOptionProps = RulesetEntityProps & {
  filter: AbilityFilterProps | AbilityProgressionFilter
  loadout?: LoadoutType | null
}

export const selectAbilityOption = (reference: string, props: SelectAbilityOptionProps): SelectAbilityOption => {
  return {
    id: buildReference(RulesetEntityType.CharacterOption, reference),
    name: props.name,
    description: Objects.isNil(props.description) ? null : Tiptap.fromMarkdown(props.description),
    type: CharacterOptionType.SelectAbility,
    filter: isProgressionFilter(props.filter) ? props.filter : Abilities.filter(props.filter),
    ...(props.loadout === undefined ? {} : { loadout: props.loadout?.id ?? null }),
  }
}

export type ReplaceOptionProps = RulesetEntityProps & {
  option: SelectAbilityOption
}

export const replaceOption = (reference: string, props: ReplaceOptionProps): ReplaceOption => {
  return {
    id: buildReference(RulesetEntityType.CharacterOption, reference),
    name: props.name,
    description: Objects.isNil(props.description) ? null : Tiptap.fromMarkdown(props.description),
    type: CharacterOptionType.Replace,
    option: props.option,
  }
}
