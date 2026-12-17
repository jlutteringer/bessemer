export * from '@simulacrum/ruleset/action'
import { Action, ActionEffect, ActionEffectFilter, ActionEffectType } from '@simulacrum/ruleset/action'
import { ModifyActionEffectCharacterEffect } from '@simulacrum/ruleset/character-effect'
import { Ability } from '@simulacrum/common/engine/ability'
import * as Attributes from '@simulacrum/common/engine/attribute'
import * as Tags from '@simulacrum/common/engine/tag'
import { CharacterEffects } from '@simulacrum/common/engine/engine'
import { ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'
import { Arrays, Objects } from '@bessemer/cornerstone'

const ModifiableTypes = new Set<string>([ActionEffectType.Damage, ActionEffectType.Condition])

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
    const condition = effect.type === ActionEffectType.Condition ? effect.condition : null
    return Objects.isPresent(condition) && typeof condition !== 'string' && filter.conditions.includes(condition.id)
  }

  return true
}

const isModifiable = (value: Record<string, unknown>): value is ActionEffect => {
  return typeof value['type'] === 'string' && ModifiableTypes.has(value['type'])
}

/** Applies the character's ModifyActionEffect modifiers to every damage and condition effect, however deeply it nests in the actions. */
export const evaluateActions = (
  actions: Array<Action>,
  ability: Ability | null,
  modifiers: Array<ModifyActionEffectCharacterEffect>,
  evaluator: ExpressionEvaluator
): Array<Action> => {
  if (Arrays.isEmpty(modifiers)) {
    return actions
  }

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

  return actions.map((it) => visit(it) as Action)
}
