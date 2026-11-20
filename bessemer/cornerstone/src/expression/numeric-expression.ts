import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import { Expression } from '@bessemer/cornerstone/expression'
import { Maths, Objects } from '@bessemer/cornerstone'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { Bounds } from '@bessemer/cornerstone/range'

export const SumExpression = ExpressionBuilders.reducingExpression<number>({
  expressionKey: 'Numeric.Sum',
  identity: 0,
  reduce: (x, y) => x + y,
})

export const sum = SumExpression.builder

export const MultiplyExpression = ExpressionBuilders.reducingExpression<number>({
  expressionKey: 'Numeric.Multiply',
  identity: 1,
  absorbing: 0,
  reduce: (x, y) => x * y,
})

export const multiply = MultiplyExpression.builder

export const BoundExpression = ExpressionBuilders.expression({
  expressionKey: 'Numeric.Bound',
  builder: (value: Expression<number>, [minimum, maximum]: Bounds<Expression<number>>) => {
    return { value, minimum, maximum }
  },
  evaluate: ({ value, minimum, maximum }) => {
    if (Objects.isPresent(minimum) && value < minimum) {
      return minimum
    }

    return Objects.isPresent(maximum) && value > maximum ? maximum : value
  },
})

export const bound = BoundExpression.builder

export const RoundExpression = ExpressionBuilders.expression({
  expressionKey: 'Numeric.Round',
  builder: (value: Expression<number>, scale: number, roundingMode: RoundingMode) => {
    return { value, scale, roundingMode }
  },
  evaluate: ({ value, scale, roundingMode }) => Maths.round(value, scale, roundingMode),
})

export const round = RoundExpression.builder

export const MinExpression = ExpressionBuilders.reducingExpression<number>({
  expressionKey: 'Numeric.Min',
  identity: Infinity,
  reduce: (x, y) => Math.min(x, y),
})

export const min = MinExpression.builder

export const MaxExpression = ExpressionBuilders.reducingExpression<number>({
  expressionKey: 'Numeric.Max',
  identity: -Infinity,
  reduce: (x, y) => Math.max(x, y),
})

export const max = MaxExpression.builder
