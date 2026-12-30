import { Trait, TraitReference } from '@simulacrum/common/engine/trait'
import { ConditionalEffect, CharacterEffect, ModifyAbilitiesEffect } from '@simulacrum/common/engine/character-effect'
import { Characteristic } from '@simulacrum/common/engine/characteristic'
import { CharacterChoice, CharacterOptionType, CharacterSelection } from '@simulacrum/common/engine/character/character-option'
import { CharacterOptions, CharacterProgression } from '@simulacrum/common/engine/engine'
import { CharacterProgress } from '@simulacrum/common/engine/character/character-progression'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { AbilityReference, AbilityState } from '@simulacrum/common/engine/ability'
import { LoadoutSlot } from '@simulacrum/common/engine/loadout'
import { CreatureSheet } from '@simulacrum/common/engine/creature'
import { ResourcePoolReference, ResourcePoolValue } from '@simulacrum/common/engine/resource-pool'
import { ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'
import { ExpressionContext, Expressions, ExpressionVariable } from '@bessemer/cornerstone/expression'
import { Abilities, Characteristics, CharacterEffects, ProgressionTables, Traits } from '@simulacrum/common/engine/engine'
import { Arrays, Misc, Objects } from '@bessemer/cornerstone'
import * as Rulesets from '@simulacrum/common/engine/ruleset'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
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

/** A creature whose stats come from its progression. */
export type CharacterSheet = CharacterRecord &
  CreatureSheet & {
    traits: ProgressionTable<TraitReference>
    choices: ProgressionTable<CharacterChoice>
    conditionalEffects: ProgressionTable<CharacterEffect>
    abilities: Array<AbilityState>
    loadout: Array<LoadoutSlot>
    resources: Record<ResourcePoolReference, ResourcePoolValue>
  }

export const selectOption = (character: CharacterRecord, selection: CharacterSelection, ruleset: Ruleset): CharacterSheet => {
  const characterDefinition = buildCharacterDefinition(character, ruleset)

  const level = CharacterOptions.validateSelection(characterDefinition.choices, selection)
  characterDefinition.selections[level]!.push(selection)

  return buildCharacterDefinition(characterDefinition, ruleset)
}

export const buildCharacterDefinition = (character: CharacterRecord, ruleset: Ruleset): CharacterSheet => {
  const { traits, choices, conditionalEffects } = evaluateCharacterOptions(character, ruleset)
  const characterState = buildCharacterState({ ...character, selections: getSelections(choices) }, { traits, choices, conditionalEffects }, ruleset)
  characterState.selectedAbilities = Arrays.fromNilable(characterState.loadout.map((it) => it.ability))
  return characterState
}

/** What the whole walk gives that a choice needs to know before the walk gets there: the traits it grants, and how it modifies abilities. */
type Reserved = {
  reservedTraits: ProgressionTable<TraitReference>
  abilityModifications: ProgressionTable<ModifyAbilitiesEffect>
}

type WalkProgress = CharacterProgress & {
  grantedTraits: ProgressionTable<TraitReference>
}

const evaluateCharacterOptions = (character: CharacterRecord, ruleset: Ruleset): WalkProgress => {
  type Walk = Reserved & { progress: WalkProgress }

  const { progress } = Misc.doUntilConsistent<Walk>((previous) => {
    const reserved = Objects.isNil(previous) ? guessReserved(character, ruleset) : getReserved(character.level, previous.progress, ruleset)

    if (Objects.isPresent(previous) && isSameReserved(previous, reserved)) {
      return previous
    }

    return { ...reserved, progress: walkCharacterOptions(character, reserved, ruleset) }
  }, isSameReserved)

  return progress
}

const getReserved = (level: number, progress: WalkProgress, ruleset: Ruleset): Reserved => {
  return {
    reservedTraits: progress.grantedTraits,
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

const walkCharacterOptions = (character: CharacterRecord, { reservedTraits, abilityModifications }: Reserved, ruleset: Ruleset): WalkProgress => {
  const choices = ProgressionTables.empty<CharacterChoice>(character.level)
  const traits = ProgressionTables.empty<TraitReference>(character.level)
  const grantedTraits = ProgressionTables.empty<TraitReference>(character.level)
  const conditionalEffects = ProgressionTables.empty<CharacterEffect>(character.level)

  const waitingTraits: Array<Trait> = []
  const waitingConditionals: Array<ConditionalEffect> = []

  const getEvaluatorSoFar = (level: number): ExpressionEvaluator => {
    const progressSoFar: CharacterProgress = {
      traits: ProgressionTables.map(traits, (it) => it),
      choices: ProgressionTables.map(choices, (it) => it),
      conditionalEffects: ProgressionTables.map(conditionalEffects, (it) => it),
    }
    const buildCharacterSoFar = () =>
      buildCharacterState({ ...character, level, selections: getSelections(progressSoFar.choices) }, progressSoFar, ruleset)
    const reservedSoFar = ProgressionTables.getValues(ProgressionTables.capAtLevel(reservedTraits, level))
    return Expressions.createEvaluator(
      buildLazyExpressionContext(
        level,
        [...ProgressionTables.getValues(progressSoFar.traits), ...reservedSoFar],
        (characteristic) => {
          const effects = ProgressionTables.getValues(CharacterProgression.buildEffectsTable(level, progressSoFar, ruleset))
          return Characteristics.evaluateCharacteristic(
            characteristic,
            character.initialValues,
            effects,
            Expressions.createEvaluator({ variables: {} })
          ).value
        },
        buildCharacterSoFar,
        ruleset
      )
    )
  }

  const visit = (effects: Array<CharacterEffect>, level: number, unmatchedSelections: Array<CharacterSelection>) => {
    const options = CharacterEffects.filter(effects, CharacterEffects.GainCharacterOption).flatMap((it) => Arrays.repeat(it.option, it.count))
    options.forEach((option) => {
      const evaluator = getEvaluatorSoFar(level)
      const universalAbilities = Abilities.getAbilities(ruleset).filter((it) => it.universal && it.prerequisites.every(evaluator.evaluate))
      const effectsSoFar = ProgressionTables.getValues(
        CharacterProgression.buildEffectsTable(level, { traits, choices, conditionalEffects }, ruleset)
      )
      const modifiersSoFar = CharacterEffects.filter(effectsSoFar, CharacterEffects.ModifyAbilities).map((it) => it.modifier)
      const comingModifications = ProgressionTables.getValues(ProgressionTables.capAtLevel(abilityModifications, level)).filter(
        (it) => !modifiersSoFar.includes(it.modifier)
      )
      const abilities = Abilities.evaluateAbilities([...effectsSoFar, ...comingModifications], evaluator, ruleset).map((it) => it.value)
      const held = {
        traits: [...ProgressionTables.getValues(traits), ...ProgressionTables.getValues(reservedTraits)],
        abilities: [
          ...CharacterEffects.getGainedAbilities(effectsSoFar, abilities).map((it) => it.ability),
          ...universalAbilities.map((it) => it.id),
        ],
        selectedAbilities: CharacterOptions.getSelectedAbilities(choices),
      }
      const choice = CharacterOptions.evaluateChoice(option, held, abilities, evaluator.evaluate, ruleset)

      const match = Arrays.findWithIndex(unmatchedSelections, (it) => CharacterOptions.isAllowedSelection(choice, it))
      const selection = Objects.isNil(match) ? null : unmatchedSelections.splice(match[1], 1)[0]!
      choices[level]!.push({ ...choice, selection })

      if (Objects.isPresent(selection) && option.type === CharacterOptionType.SelectTrait) {
        gain(Traits.getTraitById(selection.selection as TraitReference, ruleset), level, unmatchedSelections)
      }
    })

    CharacterEffects.filter(effects, CharacterEffects.GainTrait).forEach(({ trait }) => {
      waitingTraits.push(Traits.getTraitById(trait, ruleset))
      applyWaiting(level, unmatchedSelections)
    })

    CharacterEffects.getConditionals(effects).forEach((conditional) => {
      waitingConditionals.push(conditional)
      applyWaiting(level, unmatchedSelections)
    })
  }

  const gain = (trait: Trait, level: number, unmatchedSelections: Array<CharacterSelection>) => {
    traits[level]!.push(trait.id)
    visit(trait.effects, level, unmatchedSelections)
    applyWaiting(level, unmatchedSelections)
  }

  const applyWaiting = (level: number, unmatchedSelections: Array<CharacterSelection>) => {
    const { evaluate } = getEvaluatorSoFar(level)
    const traitMatch = Arrays.findWithIndex(waitingTraits, (it) => it.prerequisites.every(evaluate))
    if (Objects.isPresent(traitMatch)) {
      const [trait, index] = traitMatch
      waitingTraits.splice(index, 1)
      grantedTraits[level]!.push(trait.id)
      gain(trait, level, unmatchedSelections)
      return
    }

    const conditionalMatch = Arrays.findWithIndex(waitingConditionals, (it) => evaluate(it.condition))
    if (Objects.isPresent(conditionalMatch)) {
      const [conditional, index] = conditionalMatch
      waitingConditionals.splice(index, 1)
      conditionalEffects[level]!.push(...conditional.effects)
      visit(conditional.effects, level, unmatchedSelections)
      applyWaiting(level, unmatchedSelections)
    }
  }

  Arrays.range([1, character.level]).forEach((level) => {
    const unmatchedSelections = [...(character.selections[level] ?? [])]
    applyWaiting(level, unmatchedSelections)
    visit(ruleset.progressionTable[level] ?? [], level, unmatchedSelections)
  })

  return { choices, traits, grantedTraits, conditionalEffects }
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

const getSelections = (choices: ProgressionTable<CharacterChoice>): ProgressionTable<CharacterSelection> => {
  return ProgressionTables.flatMap(choices, (it) => Arrays.fromNilable([it.selection]))
}

export const normalizeCharacter = <T extends CharacterRecord>(character: T, ruleset: Ruleset): T => {
  const sheet = buildCharacterDefinition(character, ruleset)
  return { ...character, selections: sheet.selections, selectedAbilities: sheet.selectedAbilities }
}
