import {
  Expression,
  ExpressionContext,
  ExpressionDefinition,
  ExpressionKey,
  ExpressionResult,
  IExpression,
  ResolveExpression,
  ExpressionResolverContext,
} from '@bessemer/cornerstone/expression'
import { UnknownRecord } from 'type-fest'
import * as Objects from '@bessemer/cornerstone/object'
import * as Eithers from '@bessemer/cornerstone/either'
import { Left } from '@bessemer/cornerstone/either'

type ExpressionValue<T> = T extends IExpression<infer R> ? R : T

export type ResolvedPayload<PayloadType> = { [K in keyof PayloadType]: ExpressionValue<PayloadType[K]> }

type ResolverOptions<ReturnType, ArgumentType extends Array<unknown>, PayloadType extends UnknownRecord> = {
  expressionKey: ExpressionKey<ReturnType, ArgumentType>
  builder: (...parameters: ArgumentType) => PayloadType
  resolver: (
    expression: IExpression<NoInfer<ReturnType>> & PayloadType,
    resolve: ResolveExpression,
    context: ExpressionResolverContext
  ) => ExpressionResult<ReturnType>
}

type EvaluateOptions<ReturnType, ArgumentType extends Array<unknown>, PayloadType extends UnknownRecord> = {
  expressionKey: ExpressionKey<ReturnType, ArgumentType>
  builder: (...parameters: ArgumentType) => PayloadType
  evaluate: (values: ResolvedPayload<PayloadType>, context: ExpressionContext) => ReturnType
}

export function expression<ReturnType, ArgumentType extends Array<unknown>, PayloadType extends UnknownRecord>(
  options: ResolverOptions<ReturnType, ArgumentType, PayloadType>
): ExpressionDefinition<ReturnType, ArgumentType, IExpression<ReturnType> & PayloadType>
export function expression<ReturnType, ArgumentType extends Array<unknown>, PayloadType extends UnknownRecord>(
  options: EvaluateOptions<ReturnType, ArgumentType, PayloadType>
): ExpressionDefinition<ReturnType, ArgumentType, IExpression<ReturnType> & PayloadType>
export function expression(
  options: ResolverOptions<unknown, Array<unknown>, UnknownRecord> | EvaluateOptions<unknown, Array<unknown>, any>
): ExpressionDefinition<unknown, Array<unknown>, Expression<unknown>> {
  const resolver = 'resolver' in options ? options.resolver : evaluateFields(options.evaluate)

  return {
    expressionKey: options.expressionKey,
    builder: (...parameters) => {
      return { expressionKey: options.expressionKey, ...options.builder(...parameters) }
    },
    resolver: (expression, resolve, context) => {
      return resolver(expression as any, resolve, context)
    },
  }
}

const evaluateFields = (
  evaluate: (values: any, context: ExpressionContext) => unknown
): ResolverOptions<unknown, Array<unknown>, UnknownRecord>['resolver'] => {
  return ({ expressionKey, ...fields }, resolve, context) => {
    let resolved = true
    const field = (value: unknown) => {
      const result = resolve(value)
      if (Eithers.isRight(result)) {
        resolved = false
      }

      return toExpression(result)
    }

    const values = Objects.mapValues(fields, field)
    return resolved ? Eithers.left(evaluate(values, context)) : Eithers.right({ expressionKey, ...values })
  }
}

type OperandsExpression<T> = IExpression<T> & { operands: Array<Expression<T>> }

export const reducingExpression = <T>(options: {
  expressionKey: ExpressionKey<T, [Array<Expression<T>>]>
  identity: T
  absorbing?: T
  reduce: (left: T, right: T) => T
}): ExpressionDefinition<T, [Array<Expression<T>>], OperandsExpression<T>> => {
  const flatten = (operands: Array<Expression<T>>): Array<Expression<T>> =>
    operands.flatMap((it) => (isExpression(it) && it.expressionKey === options.expressionKey ? (it as OperandsExpression<T>).operands : [it]))

  return expression({
    expressionKey: options.expressionKey,
    builder: (operands: Array<Expression<T>>) => ({ operands: flatten(operands) }),
    resolver: (expression, resolve): ExpressionResult<T> => {
      const terms = flatten(expression.operands.map((it) => toExpression(resolve(it))))
      const constant = terms.filter((it) => isRawValue(it)).reduce((left, right) => options.reduce(left, right), options.identity)
      const remaining = terms.filter((it) => !isRawValue(it))
      if (remaining.length === 0 || constant === options.absorbing) {
        return Eithers.left(constant)
      }

      const operands = constant === options.identity ? remaining : [...remaining, constant]
      return Eithers.right(operands.length === 1 ? operands[0]! : copy(expression, { operands }))
    },
  })
}

export const toExpression = <T>(result: ExpressionResult<T>): Expression<T> => {
  return Eithers.isRight(result) ? result.value : result
}

export const combine = <T, ReturnType>(
  results: Array<ExpressionResult<T>>,
  resolve: (values: Array<T>) => ReturnType,
  rebuild: (expressions: Array<Expression<T>>) => Expression<NoInfer<ReturnType>>
): ExpressionResult<ReturnType> => {
  return results.every((it): it is Left<T> => Eithers.isLeft(it)) ? Eithers.left(resolve(results)) : Eithers.right(rebuild(results.map(toExpression)))
}

export const copy = <ExpressionType extends IExpression<unknown>>(expression: ExpressionType, changes: Partial<ExpressionType>): ExpressionType => {
  return { ...expression, ...changes }
}

export const isType = <ReturnValue, ArgumentType extends Array<any>, ExpressionType extends Expression<ReturnValue>>(
  expression: Expression<ReturnValue>,
  expressionDefinition: ExpressionDefinition<ReturnValue, ArgumentType, ExpressionType>
): expression is ReturnType<(typeof expressionDefinition)['builder']> => {
  if (!isExpression(expression)) {
    return false
  }

  return expression.expressionKey === expressionDefinition.expressionKey
}

export const isExpression = <T>(expression: Expression<any>): expression is IExpression<T> => {
  return Objects.isObject(expression) && Objects.isPresent((expression as unknown as IExpression<T>).expressionKey)
}

export const isRawValue = <T>(expression: Expression<T>): expression is T => {
  if (!Objects.isObject(expression)) {
    return true
  }

  const result = (expression as unknown as IExpression<T>).expressionKey === undefined
  return result
}
