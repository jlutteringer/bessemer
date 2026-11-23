import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import { Expression, ExpressionDefinition } from '@bessemer/cornerstone/expression'
import { Dictionary } from '@bessemer/cornerstone/types'
import { Assertions } from '@bessemer/cornerstone'
import { ValueExpression } from '@bessemer/cornerstone/expression/core-expression'

export type ExpressionResolver<ExpressionType, MappingType, ContextType, ValueType = unknown> = (
  expression: ExpressionType,
  map: (expression: Expression<ValueType>) => MappingType,
  context: ContextType
) => MappingType

export type ValueResolver<MappingType, ContextType, ValueType = unknown> = (
  value: ValueType,
  map: (expression: Expression<ValueType>) => MappingType,
  context: ContextType
) => MappingType

export class ExpressionMapper<MappingType, ContextType, ValueType = unknown> {
  private readonly resolverMap: Dictionary<ExpressionResolver<any, MappingType, ContextType, ValueType>> = {}

  constructor(private readonly valueResolver: ValueResolver<MappingType, ContextType, ValueType>) {}

  map(expression: Expression<ValueType>, context: ContextType): MappingType {
    const map = (expression: Expression<ValueType>) => this.map(expression, context)

    if (ExpressionBuilders.isType(expression, ValueExpression)) {
      return this.valueResolver(expression.value as ValueType, map, context)
    }

    if (!ExpressionBuilders.isExpression(expression)) {
      return this.valueResolver(expression, map, context)
    }

    const resolver = this.resolverMap[expression.expressionKey]
    Assertions.assertPresent(
      resolver,
      () =>
        `Illegal Argument - Attempted to map unknown expression: ${expression.expressionKey}. You must register(...) a handler for this expression type.`
    )

    return resolver(expression, map, context)
  }

  register<ExpressionType>(
    definition: ExpressionDefinition<any, any, ExpressionType>,
    resolver: ExpressionResolver<ExpressionType, MappingType, ContextType, ValueType>
  ): void {
    this.resolverMap[definition.expressionKey] = resolver
  }
}
