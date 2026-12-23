import * as NumericExpressions from '@bessemer/cornerstone/expression/numeric-expression'
import * as StringExpressions from '@bessemer/cornerstone/expression/string-expression'
import * as ArrayExpressions from '@bessemer/cornerstone/expression/array-expression'
import * as RandomExpressions from '@bessemer/cornerstone/expression/random-expression'
import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import * as Expressions from '@bessemer/cornerstone/expression/expression'
import { WeakBrand } from '@bessemer/cornerstone/brand'
import { UnknownRecord } from 'type-fest'
import { Either } from '@bessemer/cornerstone/either'

export {
  /**
   * @since 2.0.0
   */
  Expressions,
  /**
   * @since 2.0.0
   */
  NumericExpressions,
  /**
   * @since 2.0.0
   */
  StringExpressions,
  /**
   * @since 2.0.0
   */
  ArrayExpressions,
  /**
   * @since 2.0.0
   */
  RandomExpressions,
  /**
   * @since 2.0.0
   */
  ExpressionBuilders,
}

export type ExpressionKey<ReturnType, ArgumentType extends Array<unknown>> = string & WeakBrand<'ExpressionKey', [ReturnType, ArgumentType]>

export type Expression<ReturnType> = ReturnType | IExpression<ReturnType>

export interface IExpression<ReturnType> {
  expressionKey: ExpressionKey<ReturnType, Array<unknown>>
}

export interface ExpressionReference<ReturnType, ArgumentType extends Array<unknown>> {
  expressionKey: ExpressionKey<ReturnType, ArgumentType>
}

export interface ReducingExpression<ReturnType, ArgumentType> extends ExpressionReference<ReturnType, [Array<Expression<ArgumentType>>]> {}

export type EvaluateExpression = <T>(expression: Expression<T>) => T

export type ExpressionResult<T> = Either<T, Expression<T>>

export type ResolveExpression = <T>(expression: Expression<T>, variables?: UnknownRecord) => ExpressionResult<T>

export type ExpressionDefinition<
  ReturnType,
  ArgumentType extends Array<unknown>,
  ExpressionType extends Expression<ReturnType>
> = ExpressionReference<ReturnType, ArgumentType> & {
  expressionKey: ExpressionKey<ReturnType, ArgumentType>
  builder: (...parameters: ArgumentType) => ExpressionType
  resolver: (expression: ExpressionType, resolve: ResolveExpression, context: ExpressionResolverContext) => ExpressionResult<ReturnType>
}

export type ExpressionDefinitions = Array<ExpressionDefinition<unknown, Array<any>, Expression<any>>>

export interface ExpressionVariable<T> extends IExpression<T> {
  expressionKey: 'Variable'
  name: string
}

export type ExpressionContext = {
  variables: UnknownRecord
}

export type ExpressionResolverContext = ExpressionContext & {
  evaluate: boolean
}
