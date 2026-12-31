export * from '@simulacrum/ruleset/character-option'
import {
  CharacterChoice,
  CharacterOption,
  CharacterOptionValue,
  CharacterSelection,
  isProgressionFilter,
  ProgressionFilter,
  ReplacementCandidate,
  SelectAbilityOption,
  CharacterSelectOption,
  SelectTraitOption,
} from '@simulacrum/ruleset/character-option'
import { TraitReference } from '@simulacrum/common/engine/trait'
import { Abilities, ProgressionTables, Traits } from '@simulacrum/common/engine/engine'
import { Ability, AbilityReference } from '@simulacrum/common/engine/ability'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { Arrays, Objects } from '@bessemer/cornerstone'
import { EvaluateExpression } from '@bessemer/cornerstone/expression'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { Source, SourceType } from '@simulacrum/common/engine/source'

export const getTraitValues = (
  option: SelectTraitOption,
  held: Array<TraitReference>,
  evaluate: EvaluateExpression,
  ruleset: Ruleset
): Array<CharacterOptionValue> => {
  const filters = getActiveFilters(option.filter, evaluate)
  const traits = Traits.getTraits(ruleset).filter(
    (trait) => filters.some((it) => Traits.matchesFilter(trait, it)) && (trait.repeatable || !Arrays.contains(held, trait.id))
  )
  return applyPrerequisites(traits, evaluate)
}

export const getAbilityValues = (
  option: SelectAbilityOption,
  held: Array<AbilityReference>,
  abilities: Array<Ability>,
  evaluate: EvaluateExpression
): Array<CharacterOptionValue> => {
  const filters = getActiveFilters(option.filter, evaluate)
  const available = abilities.filter((ability) => filters.some((it) => Abilities.matchesFilter(ability, it)) && !Arrays.contains(held, ability.id))
  return applyPrerequisites(available, evaluate)
}

const applyPrerequisites = (available: Array<CharacterOptionValue>, evaluate: EvaluateExpression): Array<CharacterOptionValue> => {
  const values = available.filter((it) => it.prerequisites.every(evaluate))
  const [valuesWithoutPrerequisites, valuesWithPrerequisites] = Arrays.partition(values, (it) => !Arrays.isEmpty(it.prerequisites))
  return [...valuesWithPrerequisites, ...valuesWithoutPrerequisites]
}

export const buildSelection = (option: CharacterOption, selection: CharacterOptionValue, replaces?: ReplacementCandidate): CharacterSelection => {
  return {
    option: option.id,
    selection: selection.id,
    ...(Objects.isNil(replaces) ? {} : { replaces: replaces.value, copy: replaces.copy }),
  }
}

export const isSelected = (selections: ProgressionTable<CharacterSelection>, option: CharacterOption, selection: CharacterOptionValue): boolean => {
  return ProgressionTables.getValues(selections).some((it) => it.option === option.id && it.selection === selection.id)
}

export const isPickedThrough = (source: Source | undefined, option: CharacterSelectOption): boolean => {
  return source?.type === SourceType.Option && source.option === option.id
}

export const isAllowedSelection = (choice: CharacterChoice, { option, selection }: CharacterSelection): boolean => {
  return choice.option.id === option && Arrays.contains(choice.values, selection)
}

const getActiveFilters = <Filter extends object>(filter: Filter | ProgressionFilter<Filter>, evaluate: EvaluateExpression): Array<Filter> => {
  if (isProgressionFilter(filter)) {
    const level = evaluate(filter.level)
    return ProgressionTables.getRows(filter.filters).flatMap(([row, filters]) => (row <= level ? filters : []))
  }

  return [filter]
}
