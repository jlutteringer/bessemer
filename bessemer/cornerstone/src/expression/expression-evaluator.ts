import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import {
  Expression,
  ExpressionContext,
  ExpressionDefinition,
  ExpressionDefinitions,
  ExpressionReference,
  IExpression,
  ExpressionResult,
} from '@bessemer/cornerstone/expression'
import { Assertions } from '@bessemer/cornerstone'
import * as Eithers from '@bessemer/cornerstone/either'
import { UnknownRecord } from 'type-fest'

export class ExpressionEvaluator {
  constructor(protected readonly expressionDefinitions: ExpressionDefinitions, protected readonly context: ExpressionContext) {}

  resolve = <T>(expression: Expression<T>, variables?: UnknownRecord): ExpressionResult<T> => {
    if (variables) {
      const context = { ...this.context, variables: { ...this.context.variables, ...variables } }
      return new ExpressionEvaluator(this.expressionDefinitions, context).resolve(expression)
    }

    if (ExpressionBuilders.isRawValue(expression)) {
      return Eithers.left(expression)
    }

    return this.getDefinition(expression).resolver(expression, this.resolve, this.context)
  }

  evaluate = <T>(expression: Expression<T>): T => {
    const result = this.resolve(expression)
    if (!Eithers.isLeft(result)) {
      throw new Error(`Unable to fully evaluate expression: ${JSON.stringify(ExpressionBuilders.toExpression(result))}`)
    }

    return result
  }

  partial = <T>(expression: Expression<T>): Expression<T> => {
    return ExpressionBuilders.toExpression(this.resolve(expression))
  }

  private getDefinition = <T>(expression: IExpression<T>): ExpressionDefinition<T, Array<any>, Expression<T>> => {
    const matchingExpressionDefinition = this.expressionDefinitions.find((it) => it.expressionKey === expression.expressionKey)
    Assertions.assertPresent(matchingExpressionDefinition, () => `Unable to find Expression Definition for type: ${expression.expressionKey}`)
    return matchingExpressionDefinition as ExpressionDefinition<T, Array<any>, Expression<T>>
  }

  withDefinitions = (definitions: ExpressionDefinitions): ExpressionEvaluator => {
    return new ExpressionEvaluator([...this.expressionDefinitions, ...definitions], this.context)
  }

  dereference = <ReturnType, ArgumentType extends Array<unknown>>(
    reference: ExpressionReference<ReturnType, ArgumentType>,
    ...args: ArgumentType
  ): Expression<ReturnType> => {
    const matchingExpressionDefinition = this.expressionDefinitions.find((it) => it.expressionKey === reference.expressionKey)
    Assertions.assertPresent(matchingExpressionDefinition, () => `Unable to find Expression Definition for type: ${reference.expressionKey}`)
    return matchingExpressionDefinition.builder(...args)
  }
}

export class DeferredExpressionEvaluator extends ExpressionEvaluator {
  override evaluate = <T>(expression: Expression<T>): T => {
    return expression as T
  }

  override withDefinitions = (definitions: ExpressionDefinitions): ExpressionEvaluator => {
    return new DeferredExpressionEvaluator([...this.expressionDefinitions, ...definitions], this.context)
  }
}
