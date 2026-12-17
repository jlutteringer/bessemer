export * from '@simulacrum/ruleset/damage'
import { Potency } from '@simulacrum/ruleset/damage'
import { ExpressionContext, Expressions } from '@bessemer/cornerstone/expression'

export const buildPotencyContext = (context: ExpressionContext, potency: number): ExpressionContext => {
  return { variables: { ...context.variables, ...Expressions.buildVariable(Potency, potency) } }
}
