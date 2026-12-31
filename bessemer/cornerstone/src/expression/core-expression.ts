import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import * as Eithers from '@bessemer/cornerstone/either'
import { Expression, ExpressionResult } from '@bessemer/cornerstone/expression'
import { BasicType, NilableBasicType } from '@bessemer/cornerstone/types'
import { Arrays, Assertions, Objects, Signatures } from '@bessemer/cornerstone'
import * as Results from '@bessemer/cornerstone/result'
import { Result } from '@bessemer/cornerstone/result'

export const ValueExpression = ExpressionBuilders.expression({
  expressionKey: 'Value',
  builder: (value: unknown) => {
    return { value }
  },
  resolver: ({ value }): ExpressionResult<unknown> => {
    return Eithers.left(value)
  },
})

export const isValue = <T>(expression: Expression<T>): boolean => {
  return ExpressionBuilders.isRawValue(expression) || ExpressionBuilders.isType(expression, ValueExpression)
}

export const getValue = <T>(expression: Expression<T>): Result<T> => {
  if (ExpressionBuilders.isType(expression, ValueExpression)) {
    return Results.success(expression.value as T)
  } else if (ExpressionBuilders.isRawValue(expression)) {
    return Results.success(expression)
  } else {
    return Results.failure()
  }
}

export const VariableExpression = ExpressionBuilders.expression({
  expressionKey: 'Variable',
  builder: (name: string) => {
    return { name }
  },
  resolver: (expression, resolve, context): ExpressionResult<unknown> => {
    const value = context.variables[expression.name]
    return Objects.isPresent(value) ? resolve(value) : Eithers.right(expression)
  },
})

export const ListExpression = ExpressionBuilders.expression({
  expressionKey: 'List',
  builder: (items: Array<Expression<unknown>>) => {
    return { items }
  },
  resolver: (expression, resolve): ExpressionResult<Array<unknown>> => {
    return ExpressionBuilders.combine(
      expression.items.map((it) => resolve(it)),
      (values) => values,
      (items) => ExpressionBuilders.copy(expression, { items })
    )
  },
})

export const list = <T>(items: Array<Expression<T>>): Expression<Array<T>> => {
  return ListExpression.builder(items) as Expression<Array<T>>
}

export const getItems = <T>(expression: Expression<Array<T>>): Result<Array<Expression<T>>> => {
  if (ExpressionBuilders.isType(expression, ListExpression)) {
    return Results.success(expression.items as Array<Expression<T>>)
  }

  return getValue(expression)
}

export const NotExpression = ExpressionBuilders.expression({
  expressionKey: 'Not',
  builder: (value: Expression<boolean>) => {
    return { value }
  },
  evaluate: ({ value }) => !value,
})

export const AndExpression = ExpressionBuilders.reducingExpression<boolean>({
  expressionKey: 'And',
  identity: true,
  absorbing: false,
  reduce: (x, y) => x && y,
})

export const OrExpression = ExpressionBuilders.reducingExpression<boolean>({
  expressionKey: 'Or',
  identity: false,
  absorbing: true,
  reduce: (x, y) => x || y,
})

const allEqual = (values: Array<NilableBasicType>): boolean => {
  const signed = values.map(Signatures.sign)
  return signed.every((it) => it === signed[0])
}

export const EqualsExpression = ExpressionBuilders.expression({
  expressionKey: 'Equals',
  builder: (operands: Array<Expression<NilableBasicType>>) => {
    return { operands: list(operands) }
  },
  evaluate: ({ operands }) => allEqual(operands),
})

export const ContainsExpression = ExpressionBuilders.expression({
  expressionKey: 'Contains',
  builder: (collection: Expression<Array<NilableBasicType>>, operands: Array<Expression<NilableBasicType>>) => {
    return { collection, operands: list(operands) }
  },
  evaluate: ({ collection, operands }) => Arrays.containsAll(collection, operands),
})

export const LessThanExpression = ExpressionBuilders.expression({
  expressionKey: 'Basic.LessThan',
  builder: (left: Expression<BasicType>, right: Expression<BasicType>) => {
    return { left, right }
  },
  evaluate: ({ left, right }) => left < right,
})

export const LessThanOrEqualExpression = ExpressionBuilders.expression({
  expressionKey: 'Basic.LessThanOrEqual',
  builder: (left: Expression<BasicType>, right: Expression<BasicType>) => {
    return { left, right }
  },
  evaluate: ({ left, right }) => left <= right,
})

export const GreaterThanExpression = ExpressionBuilders.expression({
  expressionKey: 'Basic.GreaterThan',
  builder: (left: Expression<BasicType>, right: Expression<BasicType>) => {
    return { left, right }
  },
  evaluate: ({ left, right }) => left > right,
})

export const GreaterThanOrEqualExpression = ExpressionBuilders.expression({
  expressionKey: 'Basic.GreaterThanOrEqual',
  builder: (left: Expression<BasicType>, right: Expression<BasicType>) => {
    return { left, right }
  },
  evaluate: ({ left, right }) => left >= right,
})

export const ConditionalExpression = ExpressionBuilders.expression({
  expressionKey: 'Conditional',
  builder: (predicate: Expression<boolean>, ifTrue: Expression<unknown>, ifFalse: Expression<unknown>) => {
    return { predicate, ifTrue, ifFalse }
  },
  resolver: (expression, resolve): ExpressionResult<unknown> => {
    const predicate = resolve(expression.predicate)
    if (Eithers.isLeft(predicate)) {
      return resolve(predicate ? expression.ifTrue : expression.ifFalse)
    }

    return Eithers.right(ExpressionBuilders.copy(expression, { predicate: predicate.value }))
  },
})

export const StepsExpression = ExpressionBuilders.expression({
  expressionKey: 'Steps',
  builder: (value: Expression<number>, steps: Record<number, Expression<unknown>>) => {
    return { value, steps }
  },
  resolver: (expression, resolve): ExpressionResult<unknown> => {
    const value = resolve(expression.value)
    if (Eithers.isRight(value)) {
      return Eithers.right(ExpressionBuilders.copy(expression, { value: value.value }))
    }

    const reached = Object.keys(expression.steps)
      .map(Number)
      .filter((it) => it <= value)
    Assertions.assert(!Arrays.isEmpty(reached), () => `No step covers ${value}: the first is at ${Object.keys(expression.steps)[0]}`)
    return resolve(expression.steps[Math.max(...reached)]!)
  },
})

export const DescriptiveExpression = ExpressionBuilders.expression({
  expressionKey: 'Descriptive',
  builder: (description: string, expression: Expression<unknown>) => {
    return { description, expression }
  },
  resolver: (expression, resolve): ExpressionResult<unknown> => {
    const result = resolve(expression.expression)
    return Eithers.isLeft(result) ? result : Eithers.right(ExpressionBuilders.copy(expression, { expression: result.value }))
  },
})
