export * from '@simulacrum/ruleset/action-effect'
import { ActionAmount, ActionDamage, ActionEffect, ActionEffectFilter, ActionEffectType } from '@simulacrum/ruleset/action-effect'
import { AbilityAction } from '@simulacrum/ruleset/ability'
import { Duration } from '@simulacrum/ruleset/duration'
import { ModifyActionEffectCharacterEffect } from '@simulacrum/ruleset/character-effect'
import { Arrays, Objects } from '@bessemer/cornerstone'
import { Ability, AbilityValue } from '@simulacrum/common/engine/ability'
import * as Attributes from '@simulacrum/common/engine/attribute'
import { Attribute, AttributeValue, Modifier } from '@simulacrum/common/engine/attribute'
import * as Tags from '@simulacrum/common/engine/tag'
import { CharacterSheet } from '@simulacrum/common/engine/character/character'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { Abilities, CharacterEffects, Characteristics, Characters, Damage, Rulesets } from '@simulacrum/common/engine/engine'
import { Expression, ExpressionBuilders, ExpressionContext, Expressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'

export type ActionEffectValue = AttributeValue<ActionEffect>

export const getDamage = (effect: ActionEffect): ActionDamage | null => {
  return effect.type === ActionEffectType.Damage || effect.type === ActionEffectType.Condition ? effect.damage : null
}

export const getDuration = (effect: ActionEffect): Duration | null => {
  return effect.type === ActionEffectType.Descriptive || effect.type === ActionEffectType.Condition ? effect.duration : null
}

const getAmount = (effect: ActionEffect): ActionAmount | null => {
  return effect.type === ActionEffectType.Healing ? effect.healing : getDamage(effect)
}

export const matchesFilter = (filter: ActionEffectFilter, effect: ActionEffect, ability: Ability): boolean => {
  if (!filter.effectTypes.includes(effect.type)) {
    return false
  }

  if (!Arrays.isEmpty(filter.abilities) && !filter.abilities.includes(ability.id)) {
    return false
  }

  if (!Tags.matchesFilter(filter.abilityTags, ability.tags)) {
    return false
  }

  const damage = getDamage(effect)
  if (!Arrays.isEmpty(filter.damageTypes) && (Objects.isNil(damage) || !filter.damageTypes.includes(damage.type))) {
    return false
  }

  return Arrays.isEmpty(filter.conditions) || (effect.type === ActionEffectType.Condition && filter.conditions.includes(effect.condition))
}

const getScore = (effect: ActionEffect, context: ExpressionContext): [number, number] => {
  const amount = getAmount(effect)
  const duration = getDuration(effect)

  return [
    Objects.isNil(amount) ? 0 : RandomExpressions.average(Damage.evaluateDamage(amount, context)),
    Objects.isNil(duration) ? 0 : Expressions.evaluate(duration.rounds, context),
  ]
}

const compareScores = (first: [number, number], second: [number, number]): number => {
  return first[0] !== second[0] ? first[0] - second[0] : first[1] - second[1]
}

export const StrongestActionEffectExpression = ExpressionBuilders.expression({
  expressionKey: 'ActionEffect.Strongest',
  builder: (operands: Array<Expression<ActionEffect>>) => {
    return { operands: Expressions.list(operands) }
  },
  evaluate: ({ operands }, context) => {
    const scores = operands.map((it) => getScore(it, context))
    return operands[scores.reduce((best, it, index) => (compareScores(it, scores[best]!) > 0 ? index : best), 0)]!
  },
})

const getPotency = (action: AbilityAction, character: CharacterSheet, ruleset: Ruleset): number => {
  return Objects.isNil(action.potency) ? 0 : Characteristics.getCharacteristicValue(character, Rulesets.getEntityById(action.potency, ruleset)).value
}

const buildAttribute = (effect: ActionEffect): Attribute<ActionEffect> => {
  return Attributes.attribute(effect, Expressions.reference(StrongestActionEffectExpression))
}

export const buildSimpleValue = (effect: ActionEffect): ActionEffectValue => {
  return Attributes.simpleAttributeValue(effect, buildAttribute(effect))
}

export const evaluateActionEffect = (
  effect: ActionEffect,
  modifiers: Array<Modifier<ActionEffect>>,
  evaluator: ExpressionEvaluator,
  optimizer: ExpressionEvaluator
): ActionEffectValue => {
  return Attributes.evaluateAttribute(buildAttribute(effect), modifiers, evaluator, {
    resolver: Expressions.createDeferredEvaluator(),
    optimizer,
  })
}

export const evaluateAbility = (
  ability: AttributeValue<Ability>,
  effects: Array<ModifyActionEffectCharacterEffect>,
  character: CharacterSheet,
  evaluator: ExpressionEvaluator,
  ruleset: Ruleset
): AbilityValue => {
  const context = Characters.buildExpressionContext(character, ruleset)
  const potencies = new Map(ability.value.actions.map((action) => [action, getPotency(action, character, ruleset)]))
  const optimizers = new Map(
    ability.value.actions.map((action) => [
      action,
      Expressions.createEvaluator(Damage.buildPotencyContext(context, potencies.get(action)!), [StrongestActionEffectExpression]),
    ])
  )

  return Abilities.mapActionEffects(
    ability,
    (effect, action) => {
      const modifiers = effects.filter((it) => matchesFilter(it.filter, effect, ability.value)).map(CharacterEffects.sourceModifier)
      return evaluateActionEffect(effect, modifiers, evaluator, optimizers.get(action)!)
    },
    (action) => potencies.get(action)!
  )
}
