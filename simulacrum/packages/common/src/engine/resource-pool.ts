import { ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'
export * from '@simulacrum/ruleset/resource-pool'
import { ResourcePool, ResourcePoolDefinition, ResourcePoolReference } from '@simulacrum/ruleset/resource-pool'
import { Valued } from '@simulacrum/ruleset/attribute'
import { Expression, ExpressionBuilders, ExpressionResult, Expressions } from '@bessemer/cornerstone/expression'
import { Eithers, Maths } from '@bessemer/cornerstone'
import { NumberOrInfinity } from '@bessemer/cornerstone/math'
import * as Attributes from '@simulacrum/common/engine/attribute'
import { Modifier, ModifierValue } from '@simulacrum/common/engine/attribute'
import * as Rulesets from '@simulacrum/common/engine/ruleset'
import { Ruleset } from '@simulacrum/common/engine/ruleset'

export interface ResourcePoolValue extends ResourcePoolDefinition, Valued<number> {
  activeModifiers: Array<ModifierValue<ResourcePool>>
  inactiveModifiers: Array<Modifier<ResourcePool>>
}

export const LargestResourcePoolExpression = ExpressionBuilders.expression({
  expressionKey: 'ResourcePool.Largest',
  builder: (operands: Array<Expression<ResourcePool>>) => {
    return { operands }
  },
  resolver: (expression, resolve): ExpressionResult<ResourcePool> => {
    const pools = expression.operands.map((it) => resolve(it))
    if (!pools.every(Eithers.isLeft)) {
      return Eithers.right(ExpressionBuilders.copy(expression, { operands: pools.map(ExpressionBuilders.toExpression) }))
    }

    return ExpressionBuilders.combine<NumberOrInfinity, ResourcePool>(
      pools.map((it) => resolve(it.size)),
      (sizes) => pools[sizes.map(Maths.toNumber).reduce((best, it, index, all) => (it > all[best]! ? index : best), 0)]!,
      () => expression
    )
  },
})

export const getResourcePoolById = (resourcePool: ResourcePoolReference, ruleset: Ruleset): ResourcePoolDefinition => {
  return Rulesets.getEntityById(resourcePool, ruleset)
}

export const evaluateResourcePool = (
  resourcePool: ResourcePoolDefinition,
  modifiers: Array<Modifier<ResourcePool>>,
  evaluator: ExpressionEvaluator
): ResourcePoolValue => {
  const attribute = Attributes.attribute<ResourcePool>(resourcePool, Expressions.reference(LargestResourcePoolExpression))
  const { value, activeModifiers, inactiveModifiers } = Attributes.evaluateAttribute(attribute, modifiers, evaluator, {
    optimizer: evaluator.withDefinitions([LargestResourcePoolExpression]),
  })

  return { ...resourcePool, ...value, value: Maths.toNumber(evaluator.evaluate(value.size)), activeModifiers, inactiveModifiers }
}

export const buildInitialState = (
  reference: ResourcePoolReference,
  modifiers: Array<Modifier<ResourcePool>>,
  evaluator: ExpressionEvaluator,
  ruleset: Ruleset
): ResourcePoolValue => {
  return evaluateResourcePool(getResourcePoolById(reference, ruleset), modifiers, evaluator)
}
