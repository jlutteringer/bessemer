export * from '@simulacrum/ruleset/action'
import {
  Action,
  ActionEffect,
  ActionEffectFilter,
  ActionEffectType,
  ConditionDefinitionReference,
  ConditionDefinitions,
  isConditionDefinition,
  TestDamage,
} from '@simulacrum/ruleset/action'
import { Ruleset } from '@simulacrum/ruleset/ruleset'
import { ModifyActionEffectCharacterEffect } from '@simulacrum/ruleset/character-effect'
import { Ability } from '@simulacrum/common/engine/ability'
import * as Attributes from '@simulacrum/common/engine/attribute'
import * as Rulesets from '@simulacrum/common/engine/ruleset'
import * as Tags from '@simulacrum/common/engine/tag'
import { CharacterEffects } from '@simulacrum/common/engine/engine'
import { Expressions } from '@bessemer/cornerstone/expression'
import { ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'
import { Arrays, Objects } from '@bessemer/cornerstone'

const ModifiableTypes = new Set<unknown>([ActionEffectType.Damage, ActionEffectType.Condition])

/** The condition tags an effect gives: an inline condition's tag, or every tag of a referenced definition. */
const conditionTags = (effect: ActionEffect, ruleset: Ruleset): Array<string> => {
  if (effect.type !== ActionEffectType.Condition || typeof effect.condition === 'string') {
    return []
  }

  return isConditionDefinition(effect.condition)
    ? Rulesets.getEntityById(effect.condition.id, ruleset).tags.map((it) => it.id)
    : [effect.condition.id]
}

/** ability is null for a creature's own actions, which no ability filter matches. */
export const matchesFilter = (filter: ActionEffectFilter, effect: ActionEffect, ability: Ability | null, ruleset: Ruleset): boolean => {
  if (!filter.effectTypes.includes(effect.type)) {
    return false
  }

  if (!Arrays.isEmpty(filter.abilities) && (Objects.isNil(ability) || !filter.abilities.includes(ability.id))) {
    return false
  }

  if (!Tags.matchesFilter(filter.abilityTags, ability?.tags ?? [])) {
    return false
  }

  // TestDamage is a roll that already has its modifiers
  if (effect.type === ActionEffectType.Damage && Expressions.mentions(effect.amount, TestDamage)) {
    return false
  }

  if (effect.type === ActionEffectType.Damage && !Arrays.isEmpty(filter.damageTypes)) {
    const damageType = effect.damageType as { id?: string } | null
    if (Objects.isNil(damageType?.id) || !filter.damageTypes.includes(damageType.id as (typeof filter.damageTypes)[number])) {
      return false
    }
  }

  if (!Arrays.isEmpty(filter.conditions)) {
    return conditionTags(effect, ruleset).some((it) => filter.conditions.includes(it as (typeof filter.conditions)[number]))
  }

  return true
}

const isModifiable = (value: { type?: unknown }): value is ActionEffect => {
  return ModifiableTypes.has(value.type)
}

/** Applies the modifiers to every damage and condition effect in the value, however deeply it nests. */
const modifyEffects = <T>(
  value: T,
  ability: Ability | null,
  modifiers: Array<ModifyActionEffectCharacterEffect>,
  evaluator: ExpressionEvaluator,
  ruleset: Ruleset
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

    const matching = modifiers.filter((it) => matchesFilter(it.filter, mapped, ability, ruleset)).map(CharacterEffects.sourceModifier)
    return Arrays.isEmpty(matching) ? mapped : Attributes.evaluateAttribute(Attributes.attribute<ActionEffect>(mapped), matching, evaluator).value
  }

  return visit(value) as T
}

export const evaluateActions = (
  actions: Array<Action>,
  ability: Ability | null,
  modifiers: Array<ModifyActionEffectCharacterEffect>,
  evaluator: ExpressionEvaluator,
  ruleset: Ruleset
): Array<Action> => {
  return Arrays.isEmpty(modifiers) ? actions : modifyEffects(actions, ability, modifiers, evaluator, ruleset)
}

const referencedConditions = (value: unknown): Array<ConditionDefinitionReference> => {
  if (Array.isArray(value)) {
    return value.flatMap(referencedConditions)
  }

  if (!Objects.isObject(value)) {
    return []
  }

  const nested = Object.values(value).flatMap(referencedConditions)
  return isConditionDefinition(value) ? [value, ...nested] : nested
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
  ruleset: Ruleset,
  found: ConditionDefinitions = {}
): ConditionDefinitions => {
  referencedConditions(value).forEach((reference) => {
    if (Objects.isPresent(found[reference.id])) {
      return
    }

    const evaluated = modifyEffects(Rulesets.getEntityById(reference.id, ruleset), ability, modifiers, evaluator, ruleset)
    found[reference.id] = evaluated
    evaluateConditions(evaluated, ability, modifiers, evaluator, ruleset, found)
  })

  return found
}
