import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import * as Eithers from '@bessemer/cornerstone/either'
import { Expression, ExpressionResult, ExpressionVariable, IExpression, ResolveExpression } from '@bessemer/cornerstone/expression'
import { Arrays } from '@bessemer/cornerstone'
import { list, VariableExpression } from '@bessemer/cornerstone/expression/core-expression'

export const ConcatenateExpression = ExpressionBuilders.expression({
  expressionKey: 'Array.Concatenate',
  builder: (operands: Array<Expression<Array<Expression<unknown>>>>) => {
    return { operands: list(operands) }
  },
  evaluate: ({ operands }) => Arrays.flatten(operands),
})

export const concatenate = ConcatenateExpression.builder

export const FirstExpression = ExpressionBuilders.expression({
  expressionKey: 'Array.First',
  builder: (operands: Array<Expression<Array<Expression<unknown>>>>) => {
    return { operands: list(operands) }
  },
  evaluate: ({ operands }) => Arrays.first(operands),
})

export const first = FirstExpression.builder

export type Lambda<ReturnType> = {
  variable: string
  body: Expression<ReturnType>
}

let lambdaDepth = 0

const lambda = <T, ReturnType>(body: (item: ExpressionVariable<T>) => Expression<ReturnType>): Lambda<ReturnType> => {
  const variable = `$item${lambdaDepth++}`
  try {
    return { variable, body: body(VariableExpression.builder(variable) as ExpressionVariable<T>) }
  } finally {
    lambdaDepth--
  }
}

const resolveEach = <ReturnType>(
  expression: IExpression<Array<unknown>> & { list: Expression<Array<unknown>> },
  { variable, body }: Lambda<ReturnType>,
  resolve: ResolveExpression,
  finish: (items: Array<unknown>, results: Array<ReturnType>) => Array<unknown>
): ExpressionResult<Array<unknown>> => {
  const items = resolve(expression.list)
  if (Eithers.isRight(items)) {
    return Eithers.right(ExpressionBuilders.copy(expression, { list: items.value }))
  }

  return ExpressionBuilders.combine(
    items.map((item) => resolve(body, { [variable]: item })),
    (results) => finish(items, results),
    () => ExpressionBuilders.copy(expression, { list: items })
  )
}

export const FilterExpression = ExpressionBuilders.expression({
  expressionKey: 'Array.Filter',
  builder: (list: Expression<Array<unknown>>, predicate: Lambda<boolean>) => {
    return { list, predicate }
  },
  resolver: (expression, resolve): ExpressionResult<Array<unknown>> =>
    resolveEach(expression, expression.predicate, resolve, (items, matches) => items.filter((_, index) => matches[index])),
})

export const filter = <T>(list: Expression<Array<T>>, predicate: (item: ExpressionVariable<T>) => Expression<boolean>): Expression<Array<T>> => {
  return FilterExpression.builder(list, lambda(predicate)) as Expression<Array<T>>
}

export const MapExpression = ExpressionBuilders.expression({
  expressionKey: 'Array.Map',
  builder: (list: Expression<Array<unknown>>, mapper: Lambda<unknown>) => {
    return { list, mapper }
  },
  resolver: (expression, resolve): ExpressionResult<Array<unknown>> => resolveEach(expression, expression.mapper, resolve, (_, results) => results),
})

export const map = <T, ReturnType>(
  list: Expression<Array<T>>,
  mapper: (item: ExpressionVariable<T>) => Expression<ReturnType>
): Expression<Array<ReturnType>> => {
  return MapExpression.builder(list, lambda(mapper)) as Expression<Array<ReturnType>>
}

export const LengthExpression = ExpressionBuilders.expression({
  expressionKey: 'Array.Length',
  builder: (list: Expression<Array<unknown>>) => {
    return { list }
  },
  evaluate: ({ list }) => list.length,
})

export const length = (list: Expression<Array<unknown>>): Expression<number> => {
  return LengthExpression.builder(list) as Expression<number>
}
