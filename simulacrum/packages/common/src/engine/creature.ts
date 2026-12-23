import { AbilityReference } from '@simulacrum/common/engine/ability'
import { Action, ConditionDefinitions } from '@simulacrum/common/engine/action'
import { CreatureRecord } from '@simulacrum/ruleset/creature'
import { CharacterEffect } from '@simulacrum/common/engine/character-effect'
import { CharacteristicReference, CharacteristicValue } from '@simulacrum/common/engine/characteristic'
import { Actions, CharacterEffects, Characteristics } from '@simulacrum/common/engine/engine'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { CreatureTagReference } from '@simulacrum/ruleset/tag'
import { ExpressionContext, Expressions } from '@bessemer/cornerstone/expression'
import { Misc, Objects } from '@bessemer/cornerstone'

export * from '@simulacrum/ruleset/creature'

/** An action as the creature can use it: evaluated, and the ability it comes from (null for a creature's own actions). */
export type CreatureAction = Action & { ability: AbilityReference | null }

/** Everything resolved about a creature. A character sheet is one of these plus its progression. */
export type CreatureSheet = {
  name: string
  tags: Array<CreatureTagReference>
  characteristics: Record<CharacteristicReference, CharacteristicValue>
  actions: Array<CreatureAction>
  effects: Array<CharacterEffect>
  /** The condition definitions its actions refer to, with its modifiers applied. */
  conditions: ConditionDefinitions
}

export const buildCreatureSheet = (creature: CreatureRecord, ruleset: Ruleset): CreatureSheet => {
  const characteristics = Characteristics.getCharacteristics(ruleset).map((it) => ({
    ...it,
    baseValue: creature.characteristics[it.id] ?? it.baseValue ?? 0,
  }))
  const modifyActionEffects = CharacterEffects.filter(creature.effects, CharacterEffects.ModifyActionEffect)

  return Misc.doUntilConsistent<CreatureSheet>(
    (previous) => {
      const sheet: CreatureSheet = Objects.isNil(previous)
        ? {
            ...creature,
            characteristics: Object.fromEntries(characteristics.map((it) => [it.id, Characteristics.simpleValue(0, it, {})])),
            actions: [],
            conditions: {},
          }
        : { ...previous }

      const context = buildCreatureContext(sheet, ruleset)
      const evaluator = Expressions.createEvaluator(context)
      sheet.characteristics = Characteristics.evaluateCharacteristics(characteristics, {}, creature.effects, evaluator)
      sheet.actions = Actions.evaluateActions(creature.actions, null, modifyActionEffects, evaluator, ruleset).map((it) => ({
        ...it,
        ability: null,
      }))
      sheet.conditions = Actions.evaluateConditions(sheet.actions, null, modifyActionEffects, evaluator, ruleset)
      return sheet
    },
    (first, second) => Object.values(first.characteristics).every((it) => second.characteristics[it.id]?.value === it.value)
  )
}

/** The expression context every creature has: its characteristics. Characters add their progression on top. */
export const buildCreatureContext = (creature: CreatureSheet, ruleset: Ruleset): ExpressionContext => {
  return { variables: Characteristics.getCharacteristicVariables(creature, ruleset) }
}
