import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import {
  Expression,
  ExpressionContext,
  ExpressionDefinition,
  ExpressionDefinitions,
  ExpressionReference,
  ExpressionResult,
  ResolveExpression,
  ExpressionResolverContext,
} from '@bessemer/cornerstone/expression'
import { Assertions } from '@bessemer/cornerstone'
import * as Eithers from '@bessemer/cornerstone/either'
import { UnknownRecord } from 'type-fest'

export class ExpressionEvaluator {
  private readonly definitionsByKey: Map<string, ExpressionDefinitions[number]>

  constructor(protected readonly expressionDefinitions: ExpressionDefinitions, protected readonly context: ExpressionContext) {
    this.definitionsByKey = new Map(expressionDefinitions.map((it) => [it.expressionKey, it]))
  }

  resolve = <T>(expression: Expression<T>, variables?: UnknownRecord): ExpressionResult<T> => {
    return this.resolver({ ...this.context, evaluate: false })(expression, variables)
  }

  evaluate = <T>(expression: Expression<T>): T => {
    const result = this.resolver({ ...this.context, evaluate: true })(expression)
    if (!Eithers.isLeft(result)) {
      throw new Error(`Unable to fully evaluate expression: ${JSON.stringify(ExpressionBuilders.toExpression(result))}`)
    }

    return result
  }

  partial = <T>(expression: Expression<T>): Expression<T> => {
    return ExpressionBuilders.toExpression(this.resolve(expression))
  }

  private resolver = (context: ExpressionResolverContext): ResolveExpression => {
    const resolve = <T>(expression: Expression<T>, variables?: UnknownRecord): ExpressionResult<T> => {
      if (variables) {
        return this.resolver({ ...context, variables: { ...context.variables, ...variables } })(expression)
      }

      if (ExpressionBuilders.isRawValue(expression)) {
        return Eithers.left(expression)
      }

      return this.getDefinition<T>(expression.expressionKey).resolver(expression, resolve, context)
    }

    return resolve
  }

  private getDefinition = <T>(expressionKey: string): ExpressionDefinition<T, Array<any>, Expression<T>> => {
    const definition = this.definitionsByKey.get(expressionKey)
    Assertions.assertPresent(definition, () => `Unable to find Expression Definition for type: ${expressionKey}`)
    return definition as ExpressionDefinition<T, Array<any>, Expression<T>>
  }

  withDefinitions = (definitions: ExpressionDefinitions): ExpressionEvaluator => {
    return new ExpressionEvaluator([...this.expressionDefinitions, ...definitions], this.context)
  }

  dereference = <ReturnType, ArgumentType extends Array<unknown>>(
    reference: ExpressionReference<ReturnType, ArgumentType>,
    ...args: ArgumentType
  ): Expression<ReturnType> => {
    return this.getDefinition<ReturnType>(reference.expressionKey).builder(...args)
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
