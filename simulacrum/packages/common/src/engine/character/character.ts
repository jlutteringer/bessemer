import { Trait, TraitReference } from '@simulacrum/common/engine/trait'
import { CharacterEffect, ConditionalEffect, ModifyAbilitiesEffect } from '@simulacrum/common/engine/character-effect'
import { Characteristic } from '@simulacrum/common/engine/characteristic'
import {
  CharacterChoice,
  CharacterOptionType,
  CharacterOptionValue,
  CharacterOptionValueReference,
  CharacterReplacement,
  CharacterReplaceOption,
  CharacterSelection,
  CharacterSelectOption,
  ReplacementCandidate,
} from '@simulacrum/common/engine/character/character-option'
import {
  Abilities,
  CharacterEffects,
  Characteristics,
  CharacterOptions,
  CharacterProgression,
  Loadout,
  ProgressionTables,
  Traits,
} from '@simulacrum/common/engine/engine'
import { CharacterProgress } from '@simulacrum/common/engine/character/character-progression'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { Ability, AbilityReference, AbilityState } from '@simulacrum/common/engine/ability'
import { LoadoutSlot } from '@simulacrum/common/engine/loadout'
import { CreatureSheet } from '@simulacrum/common/engine/creature'
import { ResourcePoolReference, ResourcePoolValue } from '@simulacrum/common/engine/resource-pool'
import { ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'
import { ExpressionContext, Expressions, ExpressionVariable } from '@bessemer/cornerstone/expression'
import { Arrays, Assertions, Misc, Objects } from '@bessemer/cornerstone'
import * as Rulesets from '@simulacrum/common/engine/ruleset'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { Source, SourceType } from '@simulacrum/common/engine/source'
import { UnknownRecord } from 'type-fest'
import { CharacterValues, RulesetEntities } from '@simulacrum/ruleset'

import { buildCharacterState, buildExpressionContext } from '@simulacrum/common/engine/character/character-sheet'

export { buildExpressionContext }

export type CharacterInitialValues = UnknownRecord

export type CharacterRecord = {
  name: string
  level: number
  initialValues: CharacterInitialValues
  selections: ProgressionTable<CharacterSelection>
  selectedAbilities: Array<AbilityReference>
}

export type CharacterSheet = CharacterRecord &
  CreatureSheet &
  CharacterProgress & {
    abilities: Array<AbilityState>
    loadout: Array<LoadoutSlot>
    resources: Record<ResourcePoolReference, ResourcePoolValue>
  }

export const selectOption = (character: CharacterRecord, selection: CharacterSelection, ruleset: Ruleset): CharacterSheet => {
  const characterDefinition = buildCharacterDefinition(character, ruleset)

  const choice = ProgressionTables.getEntries(characterDefinition.choices).find(
    ([_, it]) => Objects.isNil(it.selection) && CharacterOptions.isAllowedSelection(it, selection)
  )
  const replacement = ProgressionTables.getEntries(characterDefinition.replacements).find(
    ([level, it]) =>
      Objects.isNil(it.selection) &&
      it.option.id === selection.option &&
      getReplacementValues(characterDefinition, level, it.option, ruleset).some((it) => isAllowedReplacement(it, selection))
  )
  const entry = choice ?? replacement
  Assertions.assertPresent(entry)

  const [level] = entry
  characterDefinition.selections[level]!.push(selection)

  return buildCharacterDefinition(characterDefinition, ruleset)
}

/** Looks up what a choice offers, with the character's modifiers applied to any abilities. */
export const getOptionValues = (
  character: CharacterSheet,
  values: Array<CharacterOptionValueReference>,
  ruleset: Ruleset
): Array<CharacterOptionValue> => {
  const evaluator = Expressions.createEvaluator(buildExpressionContext(character, ruleset))
  const abilities = new Map<string, Ability>(Abilities.evaluateAbilities(character.effects, evaluator, ruleset).map(({ value }) => [value.id, value]))
  return values.map((it) => abilities.get(it) ?? Traits.getTraitById(it as TraitReference, ruleset))
}

export type ReplacementValues = {
  candidate: ReplacementCandidate
  values: Array<CharacterOptionValue>
}

export const getReplacementValues = (
  character: CharacterSheet,
  level: number,
  option: CharacterReplaceOption,
  ruleset: Ruleset
): Array<ReplacementValues> => {
  const found: Array<ReplacementValues> = []
  walkCharacterOptions({ ...character, level }, getReserved(character.level, character, ruleset), ruleset, (visited, visitedLevel, getValues) => {
    if (visitedLevel === level && visited.option.id === option.id) {
      found.push(...visited.candidates.map((candidate) => ({ candidate, values: getValues(candidate) })))
    }
  })
  return found
}

const isAllowedReplacement = ({ candidate, values }: ReplacementValues, { selection, replaces, copy }: CharacterSelection): boolean => {
  return candidate.value === replaces && candidate.copy === copy && values.some((it) => it.id === selection)
}

export const buildCharacterDefinition = (character: CharacterRecord, ruleset: Ruleset): CharacterSheet => {
  const progress = evaluateCharacterOptions(character, ruleset)
  const characterState = buildCharacterState({ ...character, selections: getSelections(progress) }, progress, ruleset)
  characterState.selectedAbilities = Arrays.fromNilable(characterState.loadout.map((it) => it.ability))
  return characterState
}

/** What the whole walk gives that a choice needs to know before the walk gets there: the traits it grants, and how it modifies abilities. */
type Reserved = {
  reservedTraits: ProgressionTable<TraitReference>
  abilityModifications: ProgressionTable<ModifyAbilitiesEffect>
}

const evaluateCharacterOptions = (character: CharacterRecord, ruleset: Ruleset): CharacterProgress => {
  type Walk = Reserved & { progress: CharacterProgress }

  const { progress } = Misc.doUntilConsistent<Walk>((previous) => {
    const reserved = Objects.isNil(previous) ? guessReserved(character, ruleset) : getReserved(character.level, previous.progress, ruleset)

    if (Objects.isPresent(previous) && isSameReserved(previous, reserved)) {
      return previous
    }

    return { ...reserved, progress: walkCharacterOptions(character, reserved, ruleset) }
  }, isSameReserved)

  return progress
}

const getReserved = (level: number, progress: CharacterProgress, ruleset: Ruleset): Reserved => {
  return {
    reservedTraits: ProgressionTables.flatMap(progress.traits, (it) => (it.source.type === SourceType.Option ? [] : [it.trait])),
    abilityModifications: ProgressionTables.mapRows(CharacterProgression.buildEffectsTable(level, progress, ruleset), (it) =>
      CharacterEffects.filter(it, CharacterEffects.ModifyAbilities)
    ),
  }
}

const isSameReserved = (first: Reserved, second: Reserved): boolean => {
  return isSameTraits(first.reservedTraits, second.reservedTraits) && isSameModifications(first.abilityModifications, second.abilityModifications)
}

const isSameModifications = (first: ProgressionTable<ModifyAbilitiesEffect>, second: ProgressionTable<ModifyAbilitiesEffect>): boolean => {
  const firstEntries = ProgressionTables.getEntries(first)
  const secondEntries = ProgressionTables.getEntries(second)
  return (
    firstEntries.length === secondEntries.length &&
    firstEntries.every(([level, effect]) => secondEntries.some(([otherLevel, other]) => level === otherLevel && effect.modifier === other.modifier))
  )
}

const isSameTraits = (first: ProgressionTable<TraitReference>, second: ProgressionTable<TraitReference>): boolean => {
  const firstEntries = ProgressionTables.getEntries(first).map(([level, trait]) => `${level}/${trait}`)
  const secondEntries = ProgressionTables.getEntries(second).map(([level, trait]) => `${level}/${trait}`)
  return Arrays.containsAll(firstEntries, secondEntries) && Arrays.containsAll(secondEntries, firstEntries)
}

const getSelectedTraits = (character: CharacterRecord, ruleset: Ruleset): Array<[number, Trait]> => {
  return ProgressionTables.getEntries(character.selections).flatMap<[number, Trait]>(([level, selection]) => {
    const entity = Rulesets.findEntityById(selection.selection, ruleset)
    return Objects.isPresent(entity) && Rulesets.isEntityType(entity, RulesetEntities.RulesetEntityType.Trait) ? [[level, entity]] : []
  })
}

const guessReserved = (character: CharacterRecord, ruleset: Ruleset): Reserved => {
  const reservedTraits = guessGrantedTraits(character, ruleset)
  const traits = ProgressionTables.map(reservedTraits, (it) => Traits.getTraitById(it, ruleset))
  getSelectedTraits(character, ruleset).forEach(([level, trait]) => traits[level]!.push(trait))
  return {
    reservedTraits,
    abilityModifications: ProgressionTables.flatMap(traits, (it) =>
      CharacterEffects.filter(CharacterEffects.flatten(it.effects), CharacterEffects.ModifyAbilities)
    ),
  }
}

const guessGrantedTraits = (character: CharacterRecord, ruleset: Ruleset): ProgressionTable<TraitReference> => {
  const getGranted = (effects: Array<CharacterEffect>): Array<TraitReference> => {
    return CharacterEffects.filter(effects, CharacterEffects.GainTrait).flatMap((it) => [
      it.trait,
      ...getGranted(Traits.getTraitById(it.trait, ruleset).effects),
    ])
  }

  const rulesetEffects = ProgressionTables.getEntries(ProgressionTables.capAtLevel(ruleset.progressionTable, character.level))

  const granted = [
    ...rulesetEffects.flatMap(([level, effect]) => getGranted([effect]).map<[number, TraitReference]>((trait) => [level, trait])),
    ...getSelectedTraits(character, ruleset).flatMap(([level, trait]) =>
      getGranted(trait.effects).map<[number, TraitReference]>((it) => [level, it])
    ),
  ]
  const table = ProgressionTables.empty<TraitReference>(character.level)
  granted.forEach(([level, trait]) => table[level]!.push(trait))
  return table
}

type VisitReplacement = (
  replacement: CharacterReplacement,
  level: number,
  getValues: (candidate: ReplacementCandidate) => Array<CharacterOptionValue>
) => void

const walkCharacterOptions = (
  character: CharacterRecord,
  { reservedTraits, abilityModifications }: Reserved,
  ruleset: Ruleset,
  visitReplacement?: VisitReplacement
): CharacterProgress => {
  let progress: CharacterProgress = {
    choices: ProgressionTables.empty(character.level),
    replacements: ProgressionTables.empty(character.level),
    traits: ProgressionTables.empty(character.level),
    gainedEffects: ProgressionTables.empty(character.level),
  }

  // How many times each trait has been gained, including those lost since
  const copies = new Map<TraitReference, number>()
  let waitingTraits: Array<{ trait: Trait; source: Source }> = []
  let waitingConditionals: Array<{ conditional: ConditionalEffect; source: Source }> = []

  const getTraits = (progress: CharacterProgress, reserved: ProgressionTable<TraitReference>): Array<TraitReference> => {
    const coming = ProgressionTables.getValues(reserved).filter((it) => !copies.has(it))
    return [...ProgressionTables.getValues(progress.traits).map((it) => it.trait), ...coming]
  }

  const getEvaluator = (level: number, progress: CharacterProgress): ExpressionEvaluator => {
    return Expressions.createEvaluator(
      buildLazyExpressionContext(
        level,
        getTraits(progress, ProgressionTables.capAtLevel(reservedTraits, level)),
        (characteristic) => {
          const effects = ProgressionTables.getValues(CharacterProgression.buildEffectsTable(level, progress, ruleset))
          return Characteristics.evaluateCharacteristic(
            characteristic,
            character.initialValues,
            effects,
            Expressions.createEvaluator({ variables: {} })
          ).value
        },
        () => buildCharacterState({ ...character, level }, progress, ruleset),
        ruleset
      )
    )
  }

  const getValues = (option: CharacterSelectOption, level: number, progress: CharacterProgress): Array<CharacterOptionValue> => {
    const evaluator = getEvaluator(level, progress)
    if (option.type === CharacterOptionType.SelectTrait) {
      return CharacterOptions.getTraitValues(option, getTraits(progress, reservedTraits), evaluator.evaluate, ruleset)
    }

    const universalAbilities = Abilities.getAbilities(ruleset).filter((it) => it.universal && it.prerequisites.every(evaluator.evaluate))
    const effectsSoFar = ProgressionTables.getValues(CharacterProgression.buildEffectsTable(level, progress, ruleset))
    const modifiersSoFar = CharacterEffects.filter(effectsSoFar, CharacterEffects.ModifyAbilities).map((it) => it.modifier)
    const comingModifications = ProgressionTables.getValues(ProgressionTables.capAtLevel(abilityModifications, level)).filter(
      (it) => !modifiersSoFar.includes(it.modifier)
    )
    const abilities = Abilities.evaluateAbilities([...effectsSoFar, ...comingModifications], evaluator, ruleset).map((it) => it.value)
    const held = [...CharacterEffects.getGainedAbilities(effectsSoFar, abilities).map((it) => it.ability), ...universalAbilities.map((it) => it.id)]
    return CharacterOptions.getAbilityValues(option, held, abilities, evaluator.evaluate)
  }

  const getCandidates = (option: CharacterSelectOption): Array<ReplacementCandidate> => {
    const traits = ProgressionTables.getValues(progress.traits)
      .filter((it) => CharacterOptions.isPickedThrough(it.source, option))
      .map((it) => ({ value: it.trait, copy: it.copy }))
    const abilities = CharacterEffects.filter(ProgressionTables.getValues(progress.gainedEffects), CharacterEffects.GainAbility)
      .filter((it) => CharacterOptions.isPickedThrough(it.source, option))
      .map((it) => ({ value: it.ability, copy: 1 }))
    return [...traits, ...abilities]
  }

  const getReplacements = (option: CharacterSelectOption, { value, copy }: ReplacementCandidate, level: number): Array<CharacterOptionValue> => {
    if (option.type === CharacterOptionType.SelectAbility) {
      return getValues(option, level, progress)
    }

    const without = CharacterProgression.loseTrait(progress, value as TraitReference, copy)
    const { evaluate } = getEvaluator(level, progress)
    const { evaluate: evaluateWithout } = getEvaluator(level, without)
    const isNeeded = ProgressionTables.getValues(without.traits)
      .flatMap((it) => Traits.getTraitById(it.trait, ruleset).prerequisites)
      .some((it) => !evaluateWithout(it) && evaluate(it))
    return isNeeded ? [] : getValues(option, level, without).filter((it) => it.id !== value || (it as Trait).repeatable)
  }

  const visit = (effects: Array<CharacterEffect>, source: Source, level: number, unmatchedSelections: Array<CharacterSelection>) => {
    const takeSelection = (isAllowed: (selection: CharacterSelection) => boolean): CharacterSelection | null => {
      const match = Arrays.findWithIndex(unmatchedSelections, isAllowed)
      return Objects.isNil(match) ? null : unmatchedSelections.splice(match[1], 1)[0]!
    }

    const options = CharacterEffects.filter(effects, CharacterEffects.GainCharacterOption).flatMap((it) => Arrays.repeat(it.option, it.count))
    options.forEach((option) => {
      if (option.type === CharacterOptionType.Replace) {
        const replacement: CharacterReplacement = { option, source, selection: null, candidates: getCandidates(option.option) }
        const getReplacementsOf = (candidate: ReplacementCandidate) => getReplacements(option.option, candidate, level)
        visitReplacement?.(replacement, level, getReplacementsOf)

        const selection = takeSelection((it) => {
          const candidate = replacement.candidates.find(({ value, copy }) => value === it.replaces && copy === it.copy)
          return it.option === option.id && Objects.isPresent(candidate) && getReplacementsOf(candidate).some((value) => value.id === it.selection)
        })
        progress.replacements[level]!.push({ ...replacement, selection })

        if (Objects.isPresent(selection)) {
          lose(option.option, selection)
          gainSelected(option.option, selection, source, level, unmatchedSelections)
        }
      } else {
        const choice: CharacterChoice = { option, source, selection: null, values: getValues(option, level, progress).map((it) => it.id) }
        const selection = takeSelection((it) => CharacterOptions.isAllowedSelection(choice, it))
        progress.choices[level]!.push({ ...choice, selection })

        if (Objects.isPresent(selection)) {
          gainSelected(option, selection, source, level, unmatchedSelections)
        }
      }
    })

    CharacterEffects.filter(effects, CharacterEffects.GainTrait).forEach(({ trait }) => {
      waitingTraits.push({ trait: Traits.getTraitById(trait, ruleset), source })
      applyWaiting(level, unmatchedSelections)
    })

    CharacterEffects.getConditionals(effects).forEach((conditional) => {
      waitingConditionals.push({ conditional, source })
      applyWaiting(level, unmatchedSelections)
    })
  }

  const gainSelected = (
    option: CharacterSelectOption,
    { selection }: CharacterSelection,
    optionSource: Source,
    level: number,
    unmatchedSelections: Array<CharacterSelection>
  ) => {
    const source: Source = { type: SourceType.Option, option: option.id, source: optionSource }
    if (option.type === CharacterOptionType.SelectTrait) {
      gain(Traits.getTraitById(selection as TraitReference, ruleset), source, level, unmatchedSelections)
    } else {
      const loadout = Objects.isNil(option.loadout) ? option.loadout : Loadout.getLoadoutTypeById(option.loadout, ruleset)
      const effect = CharacterEffects.gainAbility(Abilities.getAbilityById(selection as AbilityReference, ruleset), loadout)
      progress.gainedEffects[level]!.push({ ...effect, source })
    }
  }

  const lose = (option: CharacterSelectOption, { replaces, copy }: CharacterSelection) => {
    if (option.type === CharacterOptionType.SelectAbility) {
      progress = CharacterProgression.loseAbility(progress, option, replaces as AbilityReference)
      return
    }

    progress = CharacterProgression.loseTrait(progress, replaces as TraitReference, copy!)
    const traits = ProgressionTables.getValues(progress.traits)
    waitingTraits = waitingTraits.filter((it) => CharacterProgression.hasSource(it.source, traits))
    waitingConditionals = waitingConditionals.filter((it) => CharacterProgression.hasSource(it.source, traits))
  }

  const gain = (trait: Trait, source: Source, level: number, unmatchedSelections: Array<CharacterSelection>) => {
    const copy = (copies.get(trait.id) ?? 0) + 1
    copies.set(trait.id, copy)
    progress.traits[level]!.push({ trait: trait.id, copy, source })

    visit(trait.effects, { type: SourceType.Trait, trait: trait.id, copy }, level, unmatchedSelections)
    applyWaiting(level, unmatchedSelections)
  }

  const applyWaiting = (level: number, unmatchedSelections: Array<CharacterSelection>) => {
    const { evaluate } = getEvaluator(level, progress)
    const traitMatch = Arrays.findWithIndex(waitingTraits, (it) => it.trait.prerequisites.every(evaluate))
    if (Objects.isPresent(traitMatch)) {
      const [{ trait, source }, index] = traitMatch
      waitingTraits.splice(index, 1)
      gain(trait, source, level, unmatchedSelections)
      return
    }

    const conditionalMatch = Arrays.findWithIndex(waitingConditionals, (it) => evaluate(it.conditional.condition))
    if (Objects.isPresent(conditionalMatch)) {
      const [{ conditional, source }, index] = conditionalMatch
      waitingConditionals.splice(index, 1)
      progress.gainedEffects[level]!.push(...CharacterEffects.sourceEffects(conditional.effects, source))
      visit(conditional.effects, source, level, unmatchedSelections)
      applyWaiting(level, unmatchedSelections)
    }
  }

  Arrays.range([1, character.level]).forEach((level) => {
    const unmatchedSelections = [...(character.selections[level] ?? [])]
    applyWaiting(level, unmatchedSelections)
    visit(ruleset.progressionTable[level] ?? [], { type: SourceType.Ruleset }, level, unmatchedSelections)
  })

  return progress
}

const buildLazyExpressionContext = (
  level: number,
  traits: Array<TraitReference>,
  evaluateIndependent: (characteristic: Characteristic) => number,
  buildCharacter: () => CharacterSheet,
  ruleset: Ruleset
): ExpressionContext => {
  let fullContext: ExpressionContext | null = null
  const readFromSheet = (name: string): unknown => {
    fullContext ??= buildExpressionContext(buildCharacter(), ruleset)
    return fullContext.variables[name]
  }

  const variables: UnknownRecord = {
    ...Expressions.buildVariable(CharacterValues.Level, level),
    ...Expressions.buildVariable(CharacterValues.Traits, traits),
  }
  const defineLazily = ({ name }: ExpressionVariable<unknown>, get: () => unknown) => {
    Object.defineProperty(variables, name, { enumerable: true, get })
  }

  const independent = Characteristics.getIndependentCharacteristics(ruleset)
  defineLazily(CharacterValues.Abilities, () => readFromSheet(CharacterValues.Abilities.name))
  Characteristics.getCharacteristics(ruleset).forEach((it) => {
    defineLazily(it.variable, () => (independent.has(it) ? evaluateIndependent(it) : readFromSheet(it.variable.name)))
  })

  return { variables }
}

const getSelections = ({ choices, replacements }: CharacterProgress): ProgressionTable<CharacterSelection> => {
  return ProgressionTables.flatMap(ProgressionTables.merge<CharacterChoice | CharacterReplacement>(choices, replacements), (it) =>
    Arrays.fromNilable([it.selection])
  )
}

export const normalizeCharacter = <T extends CharacterRecord>(character: T, ruleset: Ruleset): T => {
  const sheet = buildCharacterDefinition(character, ruleset)
  return { ...character, selections: sheet.selections, selectedAbilities: sheet.selectedAbilities }
}
