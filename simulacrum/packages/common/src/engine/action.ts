export * from '@simulacrum/ruleset/action'
import {
  Action,
  ActionConditionReference,
  ActionEffect,
  ActionEffectFilter,
  ActionEffectType,
  ConditionDefinitionReference,
  ConditionDefinitions,
  getConditionDefinition,
} from '@simulacrum/ruleset/action'
import { ModifyActionEffectCharacterEffect } from '@simulacrum/ruleset/character-effect'
import { Ability } from '@simulacrum/common/engine/ability'
import * as Attributes from '@simulacrum/common/engine/attribute'
import * as Tags from '@simulacrum/common/engine/tag'
import { CharacterEffects } from '@simulacrum/common/engine/engine'
import { ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'
import { Arrays, Objects } from '@bessemer/cornerstone'

const ModifiableTypes = new Set<string>([ActionEffectType.Damage, ActionEffectType.Condition, ActionEffectType.ConditionReference])

/** The condition tags an effect gives: an inline condition's tag, or every tag of a referenced definition. */
const conditionTags = (effect: ActionEffect): Array<string> => {
  if (effect.type === ActionEffectType.Condition) {
    return typeof effect.condition === 'string' ? [] : [effect.condition.id]
  }

  if (effect.type === ActionEffectType.ConditionReference) {
    return getConditionDefinition(effect.condition).tags.map((it) => it.id)
  }

  return []
}

/** ability is null for a creature's own actions, which no ability filter matches. */
export const matchesFilter = (filter: ActionEffectFilter, effect: ActionEffect, ability: Ability | null): boolean => {
  if (!filter.effectTypes.includes(effect.type)) {
    return false
  }

  if (!Arrays.isEmpty(filter.abilities) && (Objects.isNil(ability) || !filter.abilities.includes(ability.id))) {
    return false
  }

  if (!Tags.matchesFilter(filter.abilityTags, ability?.tags ?? [])) {
    return false
  }

  if (effect.type === ActionEffectType.Damage && !Arrays.isEmpty(filter.damageTypes)) {
    const damageType = effect.damageType as { id?: string } | null
    if (Objects.isNil(damageType?.id) || !filter.damageTypes.includes(damageType.id as (typeof filter.damageTypes)[number])) {
      return false
    }
  }

  if (!Arrays.isEmpty(filter.conditions)) {
    return conditionTags(effect).some((it) => filter.conditions.includes(it as (typeof filter.conditions)[number]))
  }

  return true
}

const isModifiable = (value: Record<string, unknown>): value is ActionEffect => {
  return typeof value['type'] === 'string' && ModifiableTypes.has(value['type'])
}

/** Applies the modifiers to every damage and condition effect in the value, however deeply it nests. */
const modifyEffects = <T>(
  value: T,
  ability: Ability | null,
  modifiers: Array<ModifyActionEffectCharacterEffect>,
  evaluator: ExpressionEvaluator
): T => {
  const visit = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      return value.map(visit)
    }

    if (!Objects.isObject(value)) {
      return value
    }

    const mapped = Object.fromEntries(Object.entries(value).map(([key, it]) => [key, visit(it)]))
    if (!isModifiable(mapped)) {
      return mapped
    }

    const matching = modifiers.filter((it) => matchesFilter(it.filter, mapped, ability)).map(CharacterEffects.sourceModifier)
    return Arrays.isEmpty(matching) ? mapped : Attributes.evaluateAttribute(Attributes.attribute<ActionEffect>(mapped), matching, evaluator).value
  }

  return visit(value) as T
}

export const evaluateActions = (
  actions: Array<Action>,
  ability: Ability | null,
  modifiers: Array<ModifyActionEffectCharacterEffect>,
  evaluator: ExpressionEvaluator
): Array<Action> => {
  return Arrays.isEmpty(modifiers) ? actions : modifyEffects(actions, ability, modifiers, evaluator)
}

const isConditionReference = (value: object): value is ActionConditionReference => {
  return (value as { type?: unknown }).type === ActionEffectType.ConditionReference
}

const referencedConditions = (value: unknown): Array<ConditionDefinitionReference> => {
  if (Array.isArray(value)) {
    return value.flatMap(referencedConditions)
  }

  if (!Objects.isObject(value)) {
    return []
  }

  const own = isConditionReference(value) ? [value.condition] : []
  return [...own, ...Object.values(value).flatMap(referencedConditions)]
}

/**
 * Every condition definition the value refers to, however deeply (including through other definitions), evaluated with the modifiers in the
 * context of the ability that refers to it. Definitions already in found are kept, so the first ability to refer to one decides its modifiers.
 */
export const evaluateConditions = (
  value: unknown,
  ability: Ability | null,
  modifiers: Array<ModifyActionEffectCharacterEffect>,
  evaluator: ExpressionEvaluator,
  found: ConditionDefinitions = {}
): ConditionDefinitions => {
  referencedConditions(value).forEach((reference) => {
    if (Objects.isPresent(found[reference.id])) {
      return
    }

    const evaluated = modifyEffects(getConditionDefinition(reference), ability, modifiers, evaluator)
    found[reference.id] = evaluated
    evaluateConditions(evaluated, ability, modifiers, evaluator, found)
  })

  return found
}
