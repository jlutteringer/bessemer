import { Objects } from '@bessemer/cornerstone'
import { Expression, ExpressionBuilders } from '@bessemer/cornerstone/expression'
import { VariableExpression } from '@bessemer/cornerstone/expression/core-expression'

export const variableName = (expression: Expression<unknown>): string | null => {
  return ExpressionBuilders.isType(expression, VariableExpression) ? expression.name : null
}

export const isVariable = (expression: Expression<unknown>, variable: Expression<unknown>): boolean => {
  return Objects.isPresent(variableName(expression)) && variableName(expression) === variableName(variable)
}

/** Whether any part of the expression matches. */
export const contains = (expression: unknown, matches: (it: Expression<unknown>) => boolean): boolean => {
  if (Array.isArray(expression)) {
    return expression.some((it) => contains(it, matches))
  }

  if (!Objects.isObject(expression)) {
    return false
  }

  return matches(expression as Expression<unknown>) || Object.values(expression).some((it) => contains(it, matches))
}

/** Whether the variable appears anywhere in the expression. */
export const mentions = (expression: unknown, variable: Expression<unknown>): boolean => {
  return contains(expression, (it) => isVariable(it, variable))
}
