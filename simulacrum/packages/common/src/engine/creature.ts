import { AbilityAction, AbilityReference, ActionValue } from '@simulacrum/common/engine/ability'
import { CharacterEffect } from '@simulacrum/common/engine/character-effect'
import { CharacteristicReference, CharacteristicValue } from '@simulacrum/common/engine/characteristic'
import { ActionEffects, CharacterEffects, Characteristics } from '@simulacrum/common/engine/engine'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { CreatureTag, CreatureTagReference } from '@simulacrum/ruleset/tag'
import { Expression, ExpressionContext, Expressions } from '@bessemer/cornerstone/expression'
import { Misc, Objects } from '@bessemer/cornerstone'

/** A creature given by its stats rather than by choices: a conjuration, companion or monster. */
export type CreatureRecord = {
  name: string
  tags: Array<CreatureTagReference>
  /** Values that replace a characteristic's own base value (Hit Points, level). Unset characteristics keep the ruleset's. */
  characteristics: Record<CharacteristicReference, Expression<number>>
  actions: Array<AbilityAction>
  effects: Array<CharacterEffect>
}

export type CreatureRecordProps = {
  name: string
  tags?: Array<CreatureTag>
  characteristics?: Record<CharacteristicReference, Expression<number>>
  actions?: Array<AbilityAction>
  effects?: Array<CharacterEffect>
}

export const buildCreatureRecord = (props: CreatureRecordProps): CreatureRecord => {
  return {
    name: props.name,
    tags: (props.tags ?? []).map((it) => it.id),
    characteristics: props.characteristics ?? {},
    actions: props.actions ?? [],
    effects: props.effects ?? [],
  }
}

/** An action as the creature can use it: evaluated, and the ability it comes from (null for a creature's own actions). */
export type CreatureAction = ActionValue & { ability: AbilityReference | null }

/** Everything resolved about a creature. A character sheet is one of these plus its progression. */
export type CreatureSheet = {
  name: string
  tags: Array<CreatureTagReference>
  characteristics: Record<CharacteristicReference, CharacteristicValue>
  actions: Array<CreatureAction>
  effects: Array<CharacterEffect>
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
          }
        : { ...previous }

      const context = buildCreatureContext(sheet, ruleset)
      const evaluator = Expressions.createEvaluator(context)
      sheet.characteristics = Characteristics.evaluateCharacteristics(characteristics, {}, creature.effects, evaluator)
      sheet.actions = ActionEffects.evaluateActions(creature.actions, null, modifyActionEffects, sheet, context, evaluator, ruleset).map((it) => ({
        ...it,
        ability: null,
      }))
      return sheet
    },
    (first, second) => Object.values(first.characteristics).every((it) => second.characteristics[it.id]?.value === it.value)
  )
}

/** The expression context every creature has: its characteristics. Characters add their progression on top. */
export const buildCreatureContext = (creature: CreatureSheet, ruleset: Ruleset): ExpressionContext => {
  return { variables: Characteristics.getCharacteristicVariables(creature, ruleset) }
}
