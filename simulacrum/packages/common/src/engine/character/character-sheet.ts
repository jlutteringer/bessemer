import * as Creatures from '@simulacrum/common/engine/creature'
import { CharacterEffect } from '@simulacrum/common/engine/character-effect'
import { CharacterProgression } from '@simulacrum/common/engine/engine'
import { CharacterProgress } from '@simulacrum/common/engine/character/character-progression'
import { Ability, AbilityReference, AbilityState, AbilityValue } from '@simulacrum/common/engine/ability'
import { Modifier } from '@simulacrum/common/engine/attribute'
import { LoadoutSlot } from '@simulacrum/common/engine/loadout'
import { CharacteristicReference, CharacteristicValue } from '@simulacrum/common/engine/characteristic'
import { ResourcePool, ResourcePoolReference, ResourcePoolValue } from '@simulacrum/common/engine/resource-pool'
import { ExpressionContext, Expressions } from '@bessemer/cornerstone/expression'
import { ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'
import {
  Abilities,
  Actions,
  Characteristics,
  CharacterEffects,
  Loadout,
  ProgressionTables,
  ResourcePools,
  Traits,
} from '@simulacrum/common/engine/engine'
import { Arrays, Misc, Objects } from '@bessemer/cornerstone'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { SourceType } from '@simulacrum/common/engine/source'
import { UnknownRecord } from 'type-fest'
import { CharacterValues } from '@simulacrum/ruleset'

import { CharacterRecord, CharacterSheet } from '@simulacrum/common/engine/character/character'

const getProgressionEffects = (character: CharacterSheet, ruleset: Ruleset): Array<CharacterEffect> => {
  return ProgressionTables.getValues(CharacterProgression.buildEffectsTable(character.level, character, ruleset))
}

const getLoadoutEffects = (character: CharacterSheet, ruleset: Ruleset): Array<CharacterEffect> => {
  return Arrays.fromNilable(character.loadout.map((it) => it.ability)).flatMap((reference) =>
    CharacterEffects.sourceEffects(Abilities.getAbilityById(reference, ruleset).effects, {
      type: SourceType.Ability,
      ability: reference,
    })
  )
}

const getAllEffects = (character: CharacterSheet, ruleset: Ruleset): Array<CharacterEffect> => {
  return [...getProgressionEffects(character, ruleset), ...getLoadoutEffects(character, ruleset)]
}

const evaluateLoadout = (character: CharacterSheet, ruleset: Ruleset): Array<LoadoutSlot> => {
  const slots: Array<LoadoutSlot> = CharacterEffects.filter(getAllEffects(character, ruleset), CharacterEffects.GainLoadoutSlot).flatMap((it) =>
    Arrays.makeBy(it.count, () => ({ type: it.loadoutType, filter: it.filter, ability: null, source: it.source ?? { type: SourceType.Ruleset } }))
  )

  character.selectedAbilities.forEach((reference) => {
    const ability = character.abilities.find((it) => it.ability.id === reference)
    const isSlotted = slots.some((it) => it.ability === reference)
    const slot = Objects.isNil(ability) || isSlotted ? null : Loadout.findOpenSlot(slots, ability)
    if (Objects.isPresent(slot)) {
      slot.ability = reference
    }
  })

  return slots
}

export const buildCharacterState = (character: CharacterRecord, progress: CharacterProgress, ruleset: Ruleset): CharacterSheet => {
  return Misc.doUntilConsistent<CharacterSheet>(
    (previous) => {
      const characterState = Objects.isNil(previous) ? buildInitialCharacterState(character, progress, ruleset) : { ...previous }

      const evaluator = Expressions.createEvaluator(buildExpressionContext(characterState, ruleset))
      characterState.characteristics = Characteristics.evaluateCharacteristics(
        Characteristics.getCharacteristics(ruleset),
        characterState.initialValues,
        getAllEffects(characterState, ruleset),
        evaluator
      )
      characterState.abilities = evaluateCharacterAbilities(characterState, evaluator, ruleset)
      characterState.loadout = evaluateLoadout(characterState, ruleset)
      characterState.resources = evaluateResourcePools(characterState, evaluator, ruleset)
      characterState.effects = getAllEffects(characterState, ruleset)
      const usable = characterState.abilities.filter((it) => isUsable(it, characterState))
      const modifyActionEffects = CharacterEffects.filter(characterState.effects, CharacterEffects.ModifyActionEffect)
      characterState.actions = usable.flatMap((it) => it.ability.actions.map((action) => ({ ...action, ability: it.ability.id })))
      characterState.conditions = usable.reduce(
        (found, it) => Actions.evaluateConditions(it.ability.actions, it.ability, modifyActionEffects, evaluator, ruleset, found),
        {}
      )
      return characterState
    },
    (first, second) => {
      if (!Arrays.equalWith(getUsableAbilities(first), getUsableAbilities(second), (first, second) => first === second)) {
        return false
      }

      if (first.loadout.length !== second.loadout.length) {
        return false
      }

      return Arrays.equalWith(Object.values(first.characteristics), Object.values(second.characteristics), (first, second) => {
        if (first.id !== second.id) {
          return false
        }

        return first.value === second.value
      })
    }
  )
}

const buildInitialCharacterState = (character: CharacterRecord, progress: CharacterProgress, ruleset: Ruleset): CharacterSheet => {
  return {
    ...character,
    ...progress,
    characteristics: buildInitialCharacteristics(character, ruleset),
    tags: [],
    actions: [],
    conditions: {},
    effects: [],
    abilities: [],
    loadout: [],
    resources: {},
  }
}

const buildInitialCharacteristics = (character: CharacterRecord, ruleset: Ruleset): Record<CharacteristicReference, CharacteristicValue> => {
  return Object.fromEntries(
    Characteristics.getCharacteristics(ruleset).map((characteristic) => [
      characteristic.id,
      Characteristics.simpleValue(0, characteristic, character.initialValues),
    ])
  )
}

const evaluateCharacterAbilities = (character: CharacterSheet, evaluator: ExpressionEvaluator, ruleset: Ruleset): Array<AbilityState> => {
  const effects = getProgressionEffects(character, ruleset)
  const evaluatedAbilities = Abilities.evaluateAbilities(effects, evaluator, ruleset)
  const gainedAbilities = CharacterEffects.getGainedAbilities(
    effects,
    evaluatedAbilities.map((it) => it.value)
  )
  const modifyActionEffects = CharacterEffects.filter(getAllEffects(character, ruleset), CharacterEffects.ModifyActionEffect)
  const universalAbilities = Abilities.getAbilities(ruleset)
    .filter((it) => it.universal)
    .map((it) => it.id)
  const evaluatedById = new Map(evaluatedAbilities.map((it) => [it.value.id, it]))
  const abilities = Arrays.dedupe([...gainedAbilities.map((it) => it.ability), ...universalAbilities])
    .map((it) => evaluatedById.get(it)!)
    .filter((it) => it.value.prerequisites.every(evaluator.evaluate))

  return abilities.map(({ value: ability, activeModifiers, inactiveModifiers }) => {
    const gained = gainedAbilities.filter((it) => it.ability === ability.id)
    const loadouts = gained.map((it) => it.loadout)
    const loadout = Arrays.isEmpty(loadouts) ? ability.loadout : loadouts.includes(null) ? null : loadouts[0]!
    const value: AbilityValue = {
      ...ability,
      actions: Actions.evaluateActions(ability.actions, ability, modifyActionEffects, evaluator, ruleset),
      activeModifiers,
      inactiveModifiers,
    }
    const sources = [...Arrays.fromNilable(gained.map((it) => it.source)), ...(ability.universal ? [{ type: SourceType.Ruleset }] : [])]
    return { ability: value, loadout, sources }
  })
}

const isUsable = (ability: AbilityState, character: CharacterSheet): boolean => {
  return Objects.isNil(ability.loadout) || character.loadout.some((it) => it.ability === ability.ability.id)
}

const getUsableAbilities = (character: CharacterSheet): Array<AbilityReference> => {
  return character.abilities.filter((it) => isUsable(it, character)).map((it) => it.ability.id)
}

const evaluateResourcePools = (
  character: CharacterSheet,
  evaluator: ExpressionEvaluator,
  ruleset: Ruleset
): Record<ResourcePoolReference, ResourcePoolValue> => {
  const effects = getProgressionEffects(character, ruleset)

  const resourcePools = Arrays.dedupe([
    ...CharacterEffects.filter(effects, CharacterEffects.GainResourcePool).map((it) => it.resourcePool),
    ...Arrays.filterMap(
      character.abilities.filter((it) => isUsable(it, character)),
      (it) => it.ability.resource?.id
    ),
  ])

  const states = resourcePools.map((resourcePool) => {
    const modifiers = CharacterEffects.getModifiers(effects, CharacterEffects.ModifyResourcePool, (it) => it.resourcePool === resourcePool) as Array<
      Modifier<ResourcePool>
    >
    return ResourcePools.buildInitialState(resourcePool, modifiers, evaluator, ruleset)
  })

  return Object.fromEntries(states.map((it) => [it.id, it]))
}

export const buildExpressionContext = (character: CharacterSheet, ruleset: Ruleset): ExpressionContext => {
  const variables: UnknownRecord = {
    ...Creatures.buildCreatureContext(character, ruleset).variables,
    ...Expressions.buildVariable(CharacterValues.Level, character.level),
    ...Expressions.buildVariable(
      CharacterValues.Traits,
      ProgressionTables.getValues(character.traits).map((it) => it.trait)
    ),
    ...Expressions.buildVariable(CharacterValues.Abilities, getUsableAbilities(character)),
  }

  return { variables }
}
