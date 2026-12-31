import { DeferredExpressionEvaluator, ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'
import {
  ArrayExpressions,
  EvaluateExpression,
  Expression,
  ExpressionContext,
  ExpressionDefinition,
  ExpressionDefinitions,
  ExpressionReference,
  ExpressionVariable,
  NumericExpressions,
  RandomExpressions,
  StringExpressions,
} from '@bessemer/cornerstone/expression'
import { UnknownRecord } from 'type-fest'
import {
  AndExpression,
  ConditionalExpression,
  ContainsExpression,
  DescriptiveExpression,
  EqualsExpression,
  GreaterThanExpression,
  GreaterThanOrEqualExpression,
  LessThanExpression,
  LessThanOrEqualExpression,
  list as listBuilder,
  ListExpression,
  NotExpression,
  OrExpression,
  StepsExpression,
  ValueExpression,
  VariableExpression,
} from '@bessemer/cornerstone/expression/core-expression'
import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import { Objects } from '@bessemer/cornerstone'
import { ExpressionMapper } from '@bessemer/cornerstone/expression/expression-mapper'

export const evaluate = <T>(expression: Expression<T>, context: ExpressionContext, definitions: ExpressionDefinitions = []): T => {
  return createEvaluator(context, definitions).evaluate(expression)
}

/**
 * Evaluates as much of an expression as the context allows. Unknown variables, and expressions whose
 * definitions keep themselves partial (such as dice), stay as expressions. Only expressions whose definitions provide a
 * partial hook are simplified; any other expression is left as it is.
 *
 * **Example**
 *
 * ```ts
 * import { Expressions, NumericExpressions } from "@bessemer/cornerstone/expression"
 *
 * const expression = NumericExpressions.sum([Expressions.variable('level'), Expressions.variable('bonus'), 2])
 * console.log(Expressions.partial(expression, { variables: { level: 3 } })) // { expressionKey: 'Numeric.Sum', operands: [{ expressionKey: 'Variable', name: 'bonus' }, 5] }
 * ```
 *
 * @category evaluation
 */
export const partial = <T>(expression: Expression<T>, context: ExpressionContext, definitions: ExpressionDefinitions = []): Expression<T> => {
  return createEvaluator(context, definitions).partial(expression)
}

/**
 * Creates an ExpressionEvaluator bound to the given context. The evaluator knows the default
 * expression definitions plus any additional definitions provided, and can both evaluate
 * expressions and dereference expression references (such as the reducer of an apply patch).
 *
 * **Example**
 *
 * ```ts
 * import { Expressions, NumericExpressions } from "@bessemer/cornerstone/expression"
 *
 * const evaluator = Expressions.createEvaluator({ variables: { level: 3 } })
 * console.log(evaluator.evaluate(NumericExpressions.sum([1, Expressions.variable('level')]))) // 4
 * ```
 *
 * @category evaluation
 */
export const createEvaluator = (context: ExpressionContext, definitions: ExpressionDefinitions = []): ExpressionEvaluator => {
  return new ExpressionEvaluator([...DEFAULT_EXPRESSION_DEFINITIONS, ...definitions], context)
}

/**
 * Creates an ExpressionEvaluator that builds expressions without evaluating them. Dereferencing
 * works exactly as it does for `createEvaluator`, but `evaluate` returns its input unchanged,
 * which makes it useful for resolving patches symbolically and evaluating the result later.
 *
 * **Example**
 *
 * ```ts
 * import { Expressions } from "@bessemer/cornerstone/expression"
 * import { Patches } from "@bessemer/cornerstone"
 *
 * const level = Expressions.variable<number>('level')
 * const result = Patches.resolve<Expression<number>>(level, [Patches.sum(2)], Expressions.createDeferredEvaluator())
 * console.log(result) // { expressionKey: 'Numeric.Sum', operands: [{ expressionKey: 'Variable', name: 'level' }, 2] }
 * ```
 *
 * @category evaluation
 */
export const createDeferredEvaluator = (definitions: ExpressionDefinitions = []): ExpressionEvaluator => {
  return new DeferredExpressionEvaluator([...DEFAULT_EXPRESSION_DEFINITIONS, ...definitions], defaultContext())
}

export const evaluateDefault = <T>(expression: Expression<T>): T => {
  return evaluate(expression, defaultContext())
}

export const map = <MappingType, ContextType>(
  expression: Expression<unknown>,
  mapper: ExpressionMapper<MappingType, ContextType>,
  context: ContextType
): MappingType => {
  return mapper.map(expression, context)
}

export const evaluator = (context: ExpressionContext, definitions: ExpressionDefinitions = []): EvaluateExpression => {
  return (it) => evaluate(it, context, definitions)
}

export const defaultEvaluator = (): EvaluateExpression => {
  return evaluator(defaultContext())
}

export const defaultContext = (): ExpressionContext => {
  return { variables: {} }
}

export const dereference = <ReturnType, ArgumentType extends Array<unknown>>(
  reference: ExpressionReference<ReturnType, ArgumentType>,
  ...args: ArgumentType
): Expression<ReturnType> => {
  return createEvaluator(defaultContext()).dereference(reference, ...args)
}

export const buildVariable = <T>(variable: ExpressionVariable<T>, value: T): UnknownRecord => {
  return { [variable.name]: value }
}

export const reference = <ReturnType, ArgumentType extends Array<unknown>, ExpressionType extends Expression<ReturnType>>(
  expressionDefinition: ExpressionDefinition<ReturnType, ArgumentType, ExpressionType>
): ExpressionReference<ReturnType, ArgumentType> => {
  return { expressionKey: expressionDefinition.expressionKey }
}

export const value = <T>(value: T): Expression<T> => {
  return ValueExpression.builder(value) as Expression<T>
}

export const variable = <T>(name: string): ExpressionVariable<T> => {
  return VariableExpression.builder(name) as ExpressionVariable<T>
}

export const getVariableName = (expression: Expression<unknown>): string | null => {
  return ExpressionBuilders.isType(expression, VariableExpression) ? expression.name : null
}

export const isVariable = (expression: Expression<unknown>, variable: Expression<unknown>): boolean => {
  const name = getVariableName(expression)
  return Objects.isPresent(name) && name === getVariableName(variable)
}

export const some = (expression: Expression<unknown>, matches: (it: Expression<unknown>) => boolean): boolean => {
  if (Array.isArray(expression)) {
    return expression.some((it) => some(it, matches))
  }

  if (!Objects.isObject(expression)) {
    return false
  }

  return matches(expression) || Object.values(expression).some((it) => some(it, matches))
}

export const mentions = (expression: Expression<unknown>, variable: Expression<unknown>): boolean => {
  return some(expression, (it) => isVariable(it, variable))
}

export const hasVariables = (expression: Expression<unknown>): boolean => {
  return some(expression, (it) => ExpressionBuilders.isType(it, VariableExpression))
}

export const list = listBuilder

export const not = NotExpression.builder

export const and = AndExpression.builder

export const or = OrExpression.builder

export const equals = EqualsExpression.builder

export const contains = ContainsExpression.builder

export const lessThan = LessThanExpression.builder

export const lessThanOrEqual = LessThanOrEqualExpression.builder

export const greaterThan = GreaterThanExpression.builder

export const greaterThanOrEqual = GreaterThanOrEqualExpression.builder

/** Evaluates as the expression and reads as the description. */
export const descriptive = <T>(description: string, expression: Expression<T>): Expression<T> => {
  return DescriptiveExpression.builder(description, expression) as Expression<T>
}

export const conditional = <T>(predicate: Expression<boolean>, ifTrue: Expression<T>, ifFalse: Expression<T>): Expression<T> => {
  return ConditionalExpression.builder(predicate, ifTrue, ifFalse) as Expression<T>
}

/**
 * Picks the entry with the highest key that `value` has reached. A value below every key is an error.
 *
 * **Example**
 *
 * ```ts
 * import { Expressions } from "@bessemer/cornerstone/expression"
 *
 * const dice = Expressions.steps(Expressions.variable('level'), { 1: 1, 5: 2, 11: 3 })
 * console.log(Expressions.evaluate(dice, { variables: { level: 7 } })) // 2
 * ```
 *
 * @category builders
 */
export const steps = <T>(value: Expression<number>, steps: Record<number, Expression<T>>): Expression<T> => {
  return StepsExpression.builder(value, steps) as Expression<T>
}

const DEFAULT_EXPRESSION_DEFINITIONS: ExpressionDefinitions = [
  ValueExpression,
  VariableExpression,
  ListExpression,
  NotExpression,
  AndExpression,
  OrExpression,
  ContainsExpression,
  EqualsExpression,
  LessThanExpression,
  LessThanOrEqualExpression,
  GreaterThanExpression,
  GreaterThanOrEqualExpression,
  ConditionalExpression,
  StepsExpression,
  DescriptiveExpression,
  NumericExpressions.SumExpression,
  NumericExpressions.MultiplyExpression,
  NumericExpressions.BoundExpression,
  NumericExpressions.RoundExpression,
  NumericExpressions.MaxExpression,
  NumericExpressions.MinExpression,
  StringExpressions.JoinExpression,
  StringExpressions.SubstringExpression,
  StringExpressions.UppercaseExpression,
  ArrayExpressions.ConcatenateExpression,
  ArrayExpressions.FirstExpression,
  ArrayExpressions.FilterExpression,
  ArrayExpressions.MapExpression,
  ArrayExpressions.LengthExpression,
  RandomExpressions.DiceExpression,
]
