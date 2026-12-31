import { CharacterRecord, CharacterSheet } from '@simulacrum/common/engine/character/character'
import {
  CharacterChoice,
  CharacterOptionValue,
  CharacterSelection,
  ReplacementCandidate,
  CharacterReplaceOption,
  CharacterSelectOption,
} from '@simulacrum/common/engine/character/character-option'
import {
  Abilities,
  Tags,
  Characteristics,
  CharacterEffects,
  ProgressionTables,
  Traits,
  CharacterOptions,
  Characters,
  Loadout,
  Rulesets,
} from '@simulacrum/common/engine/engine'
import { Trait, TraitReference, TraitState } from '@simulacrum/common/engine/trait'
import { SourceType } from '@simulacrum/common/engine/source'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { Characteristic, CharacteristicGroup } from '@simulacrum/common/engine/characteristic'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { Ability } from '@simulacrum/common/engine/ability'
import { LoadoutType, LoadoutTypeReference } from '@simulacrum/common/engine/loadout'
import { getActiveEffects } from '@simulacrum/ui/components/ruleset-entity-model'
import { EvaluateExpression } from '@bessemer/cornerstone/expression'
import { Arrays, Maps, ObjectPaths, Objects } from '@bessemer/cornerstone'

const DefaultInitialValue = 0

/**
 * The characteristics a player sets directly (e.g. ability scores), as opposed to ones derived from other values.
 */
export const getInitialValueCharacteristics = (ruleset: Ruleset): Array<Characteristic> => {
  return Characteristics.getCharacteristics(ruleset).filter((it) => Objects.isNil(it.baseValue))
}

export type CharacteristicSection = {
  group: CharacteristicGroup | null
  characteristics: Array<Characteristic>
}

/**
 * The character's characteristics, grouped in the order the ruleset lists its groups, followed by any that aren't in a group.
 */
export const getCharacteristicSections = (ruleset: Ruleset): Array<CharacteristicSection> => {
  const characteristicGroups = Characteristics.getCharacteristicGroups(ruleset)
  const characteristics = Characteristics.getCharacteristics(ruleset)

  const sections = [
    ...characteristicGroups.map((group) => ({ group, characteristics: characteristics.filter((it) => it.group === group.id) })),
    { group: null, characteristics: characteristics.filter((it) => !characteristicGroups.some((group) => group.id === it.group)) },
  ]

  return sections.filter((it) => !Arrays.isEmpty(it.characteristics))
}

/**
 * The form field name for a characteristic's initial value, e.g. "initialValues.strength".
 */
export const getInitialValueFieldName = (characteristic: Characteristic): `initialValues.${string}` => {
  return `initialValues.${characteristic.path.map((it) => (Array.isArray(it) ? it[0] : it)).join('.')}`
}

export const setInitialValue = (character: CharacterRecord, characteristic: Characteristic, value: number): CharacterRecord => {
  const initialValues = ObjectPaths.applyAnyValue(characteristic.path, character.initialValues, value) as CharacterRecord['initialValues']
  return { ...character, initialValues }
}

export const newCharacter = (ruleset: Ruleset): CharacterRecord => {
  const character: CharacterRecord = {
    name: '',
    level: 1,
    initialValues: {},
    selections: ProgressionTables.empty(1),
    selectedAbilities: [],
  }

  return getInitialValueCharacteristics(ruleset).reduce((it, characteristic) => setInitialValue(it, characteristic, DefaultInitialValue), character)
}

export const setLevel = (character: CharacterRecord, level: number, ruleset: Ruleset): CharacterRecord => {
  return Characters.normalizeCharacter({ ...character, level, selections: resizeSelections(character.selections, level) }, ruleset)
}

// Resizes a selections table to `level`, dropping any selections above it
const resizeSelections = (selections: ProgressionTable<CharacterSelection>, level: number): ProgressionTable<CharacterSelection> => {
  return ProgressionTables.capAtLevel(ProgressionTables.merge(ProgressionTables.empty<CharacterSelection>(level), selections), level)
}

/**
 * Fills a group of choices for the same option at the same level (e.g. the three weapon mastery choices) with `values`, replacing the
 * group's current selections. Values beyond the number of choices are ignored.
 */
export const selectChoiceValues = (
  character: CharacterRecord,
  { level, option, choices }: ChoiceGroup,
  values: Array<CharacterOptionValue>,
  ruleset: Ruleset
): CharacterRecord => {
  const row = [...(character.selections[level] ?? [])]

  choices.forEach((choice) => {
    const index = Objects.isNil(choice.selection)
      ? -1
      : row.findIndex((it) => it.option === option.id && it.selection === choice.selection!.selection)
    if (index !== -1) {
      row.splice(index, 1)
    }
  })

  row.push(...values.slice(0, choices.length).map((value) => CharacterOptions.buildSelection(option, value)))
  return Characters.normalizeCharacter({ ...character, selections: { ...character.selections, [level]: row } }, ruleset)
}

/** Swaps `replaces` for `value`, or undoes the swap when there is no `value`. */
export const selectReplacement = (
  character: CharacterRecord,
  { level, option }: ReplacementGroup,
  replaces: ReplacementCandidate | null,
  value: CharacterOptionValue | null,
  ruleset: Ruleset
): CharacterRecord => {
  const others = (character.selections[level] ?? []).filter((it) => it.option !== option.id)
  const swap = Objects.isNil(replaces) || Objects.isNil(value) ? [] : [CharacterOptions.buildSelection(option, value, replaces)]
  return Characters.normalizeCharacter({ ...character, selections: { ...character.selections, [level]: [...others, ...swap] } }, ruleset)
}

/**
 * The abilities the character could put in its slots of `loadoutType`, e.g. the cantrips a Wizard knows.
 */
export const getLoadoutAbilities = (sheet: CharacterSheet, loadoutType: LoadoutTypeReference): Array<Ability> => {
  return sheet.abilities.filter((it) => it.loadout === loadoutType).map((it) => it.ability)
}

/**
 * Puts `abilities` in the character's slots of `loadoutType`, replacing what's there. Abilities beyond the number of slots are left out.
 */
export const selectLoadoutAbilities = (
  character: CharacterRecord,
  loadoutType: LoadoutTypeReference,
  abilities: Array<Ability>,
  ruleset: Ruleset
): CharacterRecord => {
  const loadoutAbilities = getLoadoutAbilities(Characters.buildCharacterDefinition(character, ruleset), loadoutType).map((it) => it.id)
  const otherAbilities = Arrays.difference(character.selectedAbilities, loadoutAbilities)
  return Characters.normalizeCharacter({ ...character, selectedAbilities: [...otherAbilities, ...abilities.map((it) => it.id)] }, ruleset)
}

// Whether an option's value is a trait, as opposed to an ability (which has actions)
export const isTrait = (value: CharacterOptionValue): value is Trait => {
  return !('actions' in value)
}

export const getPassiveTraits = (sheet: CharacterSheet, evaluate: EvaluateExpression | null, ruleset: Ruleset): Array<Trait> => {
  return Traits.getTraitsByIds(Arrays.dedupe(ProgressionTables.getValues(sheet.traits).map((it) => it.trait)), ruleset).filter((it) => {
    const effects = Objects.isNil(evaluate) ? it.effects : getActiveEffects(it.effects, evaluate)
    return (
      !Arrays.isEmpty(CharacterEffects.filter(effects, CharacterEffects.Descriptive)) ||
      !Arrays.isEmpty(CharacterEffects.filter(effects, CharacterEffects.ModifyActionEffect))
    )
  })
}

/**
 * Labels an option's value (a trait or an ability) by the tags it belongs to, e.g. "Rank 2 / Evocation" or "Class".
 */
export const getValueCaption = (value: CharacterOptionValue, ruleset: Ruleset): string => {
  return value.tags.map((it) => Tags.getTagById(it, ruleset).name).join(' / ')
}

/** The choices for the same option at the same level, e.g. the three weapon masteries a Fighter picks at level 1. */
export type ChoiceGroup = {
  key: string
  level: number
  option: CharacterSelectOption
  choices: Array<CharacterChoice>
  selected: Array<CharacterOptionValue>
  /** How many are still to be made, leaving out any that nothing qualifies for. */
  remaining: number
}

export const getChoiceGroups = (sheet: CharacterSheet, ruleset: Ruleset): Array<ChoiceGroup> => {
  const selections = Arrays.fromNilable(ProgressionTables.getValues(sheet.choices).map((it) => it.selection))
  const selected = getSelectedValues(sheet, selections, ruleset)
  const groups = Maps.groupBy(ProgressionTables.getEntries(sheet.choices), ([level, { option }]) => `${level}/${option.id}`)
  return [...groups.entries()].map(([key, entries]) => {
    const [level, { option }] = entries[0]!
    const choices = entries.map(([_, choice]) => choice)
    return {
      key,
      level,
      option,
      choices,
      selected: Arrays.fromNilable(choices.map((it) => it.selection)).map((it) => selected.get(it.selection)!),
      remaining: choices.filter((it) => Objects.isNil(it.selection) && !Arrays.isEmpty(it.values)).length,
    }
  })
}

const getSelectedValues = (sheet: CharacterSheet, selections: Array<CharacterSelection>, ruleset: Ruleset): Map<string, CharacterOptionValue> => {
  const values = Characters.getOptionValues(sheet, Arrays.dedupe(selections.map((it) => it.selection)), ruleset)
  return new Map(values.map((it) => [it.id, it]))
}

export const getChoiceValues = (sheet: CharacterSheet, { choices }: ChoiceGroup, ruleset: Ruleset): Array<CharacterOptionValue> => {
  return Characters.getOptionValues(sheet, Arrays.dedupe(choices.flatMap((it) => it.values)), ruleset)
}

export type ReplacementGroup = {
  key: string
  level: number
  option: CharacterReplaceOption
  replaced: CharacterOptionValue | null
  selected: CharacterOptionValue | null
}

export const getReplacementGroups = (sheet: CharacterSheet, ruleset: Ruleset): Array<ReplacementGroup> => {
  const selections = Arrays.fromNilable(ProgressionTables.getValues(sheet.replacements).map((it) => it.selection))
  const selected = getSelectedValues(sheet, selections, ruleset)
  return ProgressionTables.getEntries(sheet.replacements)
    .filter(([_, it]) => !Arrays.isEmpty(it.candidates))
    .map(([level, { option, selection, candidates }]) => {
      const replaced = candidates.find((it) => it.value === selection?.replaces && it.copy === selection.copy)
      return {
        key: `${level}/${option.id}`,
        level,
        option,
        replaced: Objects.isNil(replaced) ? null : getCandidateValue(replaced, sheet, ruleset),
        selected: Objects.isNil(selection) ? null : selected.get(selection.selection)!,
      }
    })
}

export type ReplacementChoice = {
  candidate: ReplacementCandidate
  value: CharacterOptionValue
  replacements: Array<CharacterOptionValue>
}

export const getReplacementChoices = (sheet: CharacterSheet, { level, option }: ReplacementGroup, ruleset: Ruleset): Array<ReplacementChoice> => {
  return Characters.getReplacementValues(sheet, level, option, ruleset)
    .filter((it) => !Arrays.isEmpty(it.values))
    .map(({ candidate, values }) => ({ candidate, value: getCandidateValue(candidate, sheet, ruleset), replacements: values }))
}

// Names a copy of a repeatable trait by what was picked for it, e.g. "Agonizing Blast (Fire Bolt)", and gives it an id of its own
const getCandidateValue = ({ value: reference, copy }: ReplacementCandidate, sheet: CharacterSheet, ruleset: Ruleset): CharacterOptionValue => {
  const value: CharacterOptionValue = Rulesets.getEntityById(reference, ruleset)
  if (!isTrait(value) || !value.repeatable) {
    return value
  }

  const picks = ProgressionTables.getValues(sheet.choices)
    .filter(({ source }) => source.type === SourceType.Trait && source.trait === value.id && source.copy === copy)
    .map((it) => it.selection)
  const names = Arrays.fromNilable(picks).map((it) => Rulesets.getEntityById(it.selection, ruleset).name)
  return {
    ...value,
    id: `${value.id}/${copy}` as TraitReference,
    name: Arrays.isEmpty(names) ? value.name : `${value.name} (${names.join(', ')})`,
  }
}

export const countRemaining = (groups: Array<{ remaining: number }>): number => {
  return groups.reduce((total, it) => total + it.remaining, 0)
}

export type LoadoutGroup = {
  type: LoadoutType
  slots: number
  abilities: Array<Ability>
  selected: Array<Ability>
  /** The abilities not chosen yet that fit an open slot. */
  available: Array<Ability>
  /** How many slots are open that the character has an ability for. */
  remaining: number
}

export const getLoadoutGroups = (sheet: CharacterSheet, ruleset: Ruleset): Array<LoadoutGroup> => {
  return Arrays.dedupe(sheet.loadout.map((it) => it.type)).map((type) => {
    const slots = sheet.loadout.filter((it) => it.type === type)
    const abilities = getLoadoutAbilities(sheet, type)
    const selected = Arrays.fromNilable(slots.map((it) => it.ability)).map((it) => Abilities.getAbilityById(it, ruleset))
    return {
      type: Loadout.getLoadoutTypeById(type, ruleset),
      slots: slots.length,
      abilities,
      selected,
      available: sheet.abilities
        .filter((it) => !selected.some((other) => other.id === it.ability.id) && Objects.isPresent(Loadout.findOpenSlot(slots, it)))
        .map((it) => it.ability),
      remaining: Math.min(slots.length, abilities.length) - selected.length,
    }
  })
}

/** What choosing `trait` brings with it: the traits it grants, and the abilities it and they give that don't take a slot. */
export const getGrants = (
  trait: Trait,
  level: number,
  heldTraits: ProgressionTable<TraitState>,
  ruleset: Ruleset
): Array<{ entity: Trait | Ability; level: number }> => {
  const traits = getGrantedTraits(trait, heldTraits, ruleset)
  const abilities = [{ trait, level }, ...traits].flatMap((granted) =>
    CharacterEffects.getGainedAbilities(granted.trait.effects, Abilities.getAbilities(ruleset))
      .filter((it) => Objects.isNil(it.loadout))
      .map((it) => ({ entity: Abilities.getAbilityById(it.ability, ruleset), level: granted.level }))
  )
  return [...traits.map((it) => ({ entity: it.trait, level: it.level })), ...abilities]
}

/**
 * The traits `trait` grants outright that the character has, e.g. a Background's skill proficiencies, along with any those grant in
 * turn, and the level each one applied at. A granted trait with prerequisites may apply at a later level than the trait granting it.
 */
export const getGrantedTraits = (
  trait: Trait,
  heldTraits: ProgressionTable<TraitState>,
  ruleset: Ruleset
): Array<{ trait: Trait; level: number }> => {
  return CharacterEffects.filter(trait.effects, CharacterEffects.GainTrait).flatMap((it) => {
    const entry = ProgressionTables.getEntries(heldTraits).find(([_, held]) => held.trait === it.trait)
    if (Objects.isNil(entry)) {
      return []
    }

    const grantedTrait = Traits.getTraitById(it.trait, ruleset)
    return [{ trait: grantedTrait, level: entry[0] }, ...getGrantedTraits(grantedTrait, heldTraits, ruleset)]
  })
}
