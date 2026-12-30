export * from '@simulacrum/ruleset/character-option'
import {
  CharacterChoice,
  CharacterOption,
  CharacterOptionType,
  CharacterOptionValue,
  CharacterSelection,
  isProgressionFilter,
  ProgressionFilter,
  SelectAbilityOption,
} from '@simulacrum/ruleset/character-option'
import { Trait, TraitReference } from '@simulacrum/common/engine/trait'
import { Abilities, ProgressionTables, Traits } from '@simulacrum/common/engine/engine'
import { Ability, AbilityReference } from '@simulacrum/common/engine/ability'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { Arrays, Assertions, Eithers, Objects } from '@bessemer/cornerstone'
import { EvaluateExpression } from '@bessemer/cornerstone/expression'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import * as Rulesets from '@simulacrum/common/engine/ruleset'

export type SelectedAbility = {
  level: number
  option: SelectAbilityOption
  ability: AbilityReference
}

/** The abilities chosen through options, without those replaced since. */
export const getSelectedAbilities = (choices: ProgressionTable<CharacterChoice>): Array<SelectedAbility> => {
  return ProgressionTables.getEntries(choices).reduce<Array<SelectedAbility>>((selected, [level, { option, selection }]) => {
    if (Objects.isNil(selection) || option.type === CharacterOptionType.SelectTrait) {
      return selected
    }

    const ability = selection.selection as AbilityReference
    if (option.type === CharacterOptionType.SelectAbility) {
      return [...selected, { level, option, ability }]
    }

    const kept = selected.filter((it) => it.option.id !== option.option.id || it.ability !== selection.replaces)
    return [...kept, { level, option: option.option, ability }]
  }, [])
}

export const evaluateChoice = (
  option: CharacterOption,
  held: { traits: Array<TraitReference>; abilities: Array<AbilityReference>; selectedAbilities: Array<SelectedAbility> },
  abilities: Array<Ability>,
  evaluate: EvaluateExpression,
  ruleset: Ruleset
): CharacterChoice => {
  const available = getOptionValues(option, abilities, evaluate, ruleset).filter((value) => {
    return option.type === CharacterOptionType.SelectTrait
      ? (value as Trait).repeatable || !Arrays.contains(held.traits, value.id)
      : !Arrays.contains(held.abilities, value.id)
  })

  const [values, inactiveValues] = Arrays.bisect(available, (value) => {
    const prerequisitesSatisfied = value.prerequisites.every(evaluate)
    return prerequisitesSatisfied ? Eithers.left(value) : Eithers.right(value)
  })

  const [valuesWithoutPrerequisites, valuesWithPrerequisites] = Arrays.partition(values, (it) => !Arrays.isEmpty(it.prerequisites))

  return {
    option,
    selection: null,
    values: [...valuesWithPrerequisites, ...valuesWithoutPrerequisites],
    inactiveValues,
    replaceableValues:
      option.type === CharacterOptionType.Replace
        ? held.selectedAbilities.filter((it) => it.option.id === option.option.id).map((it) => Abilities.getAbilityById(it.ability, ruleset))
        : [],
  }
}

export const getSelectedValue = (choice: CharacterChoice): CharacterOptionValue | null => {
  return Objects.isNil(choice.selection) ? null : choice.values.find((it) => it.id === choice.selection!.selection) ?? null
}

export const buildSelection = (option: CharacterOption, selection: CharacterOptionValue, replaces?: CharacterOptionValue): CharacterSelection => {
  return {
    option: option.id,
    selection: selection.id,
    ...(Objects.isNil(replaces) ? {} : { replaces: replaces.id }),
  }
}

export const isSelected = (selections: ProgressionTable<CharacterSelection>, option: CharacterOption, selection: CharacterOptionValue): boolean => {
  return ProgressionTables.getValues(selections).some((it) => it.option === option.id && it.selection === selection.id)
}

export const isAllowedSelection = (choice: CharacterChoice, { option, selection, replaces }: CharacterSelection): boolean => {
  return (
    choice.option.id === option &&
    choice.values.some((it) => it.id === selection) &&
    (choice.option.type !== CharacterOptionType.Replace || choice.replaceableValues.some((it) => it.id === replaces))
  )
}

export const validateSelection = (choices: ProgressionTable<CharacterChoice>, selection: CharacterSelection): number => {
  const entry = ProgressionTables.getEntries(choices).find(([_, choice]) => Objects.isNil(choice.selection) && isAllowedSelection(choice, selection))
  Assertions.assertPresent(entry)

  const [level] = entry
  return level
}

const getOptionValues = (
  option: CharacterOption,
  abilities: Array<Ability>,
  evaluate: EvaluateExpression,
  ruleset: Ruleset
): Array<CharacterOptionValue> => {
  switch (option.type) {
    case CharacterOptionType.SelectTrait: {
      const filters = getActiveFilters(option.filter, evaluate)
      return Traits.getTraits(ruleset).filter((trait) => filters.some((it) => Traits.matchesFilter(trait, it)))
    }
    case CharacterOptionType.SelectAbility: {
      const filters = getActiveFilters(option.filter, evaluate)
      return abilities.filter((ability) => filters.some((it) => Abilities.matchesFilter(ability, it)))
    }
    case CharacterOptionType.Replace:
      return getOptionValues(option.option, abilities, evaluate, ruleset)
  }
}

const getActiveFilters = <Filter extends object>(filter: Filter | ProgressionFilter<Filter>, evaluate: EvaluateExpression): Array<Filter> => {
  if (isProgressionFilter(filter)) {
    const level = evaluate(filter.level)
    return ProgressionTables.getRows(filter.filters).flatMap(([row, filters]) => (row <= level ? filters : []))
  }

  return [filter]
}
