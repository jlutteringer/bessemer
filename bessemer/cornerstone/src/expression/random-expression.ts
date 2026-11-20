import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import * as Maths from '@bessemer/cornerstone/math'
import * as Eithers from '@bessemer/cornerstone/either'
import * as NumericExpressions from '@bessemer/cornerstone/expression/numeric-expression'
import { Expression, ExpressionResult } from '@bessemer/cornerstone/expression'

export const DiceExpression = ExpressionBuilders.expression({
  expressionKey: 'Random.Dice',
  builder: (count: Expression<number>, sides: number) => {
    return { count, sides }
  },
  resolver: (expression, resolve): ExpressionResult<number> => {
    const count = resolve(expression.count)
    return count === 0 ? Eithers.left(0) : Eithers.right(ExpressionBuilders.copy(expression, { count: ExpressionBuilders.toExpression(count) }))
  },
})

export const dice = DiceExpression.builder

type Distribution = Map<number, number>

const combine = (left: Distribution, right: Distribution, operator: (left: number, right: number) => number): Distribution => {
  const result: Distribution = new Map()
  left.forEach((leftChance, leftValue) =>
    right.forEach((rightChance, rightValue) => {
      const value = operator(leftValue, rightValue)
      result.set(value, (result.get(value) ?? 0) + leftChance * rightChance)
    })
  )
  return result
}

const extreme = (terms: Array<Distribution>, order: (left: number, right: number) => number): Distribution => {
  const values = Array.from(new Set(terms.flatMap((it) => Array.from(it.keys())))).sort(order)
  const reached = terms.map(() => 0)
  let previous = 0
  const result: Distribution = new Map()
  values.forEach((value) => {
    terms.forEach((it, index) => (reached[index]! += it.get(value) ?? 0))
    const all = reached.reduce((product, it) => product * it, 1)
    result.set(value, all - previous)
    previous = all
  })
  return result
}

const distribution = (expression: Expression<number>): Distribution => {
  if (Maths.isNumber(expression)) {
    return new Map([[expression, 1]])
  }

  if (ExpressionBuilders.isType(expression, DiceExpression)) {
    const die: Distribution = new Map(Array.from({ length: expression.sides }, (_, index) => [index + 1, 1 / expression.sides]))
    return Array.from({ length: expression.count as number }).reduce<Distribution>(
      (total) => combine(total, die, (left, right) => left + right),
      new Map([[0, 1]])
    )
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.SumExpression)) {
    return expression.operands.map(distribution).reduce((total, it) => combine(total, it, (left, right) => left + right), new Map([[0, 1]]))
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MultiplyExpression)) {
    return expression.operands.map(distribution).reduce((total, it) => combine(total, it, (left, right) => left * right), new Map([[1, 1]]))
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MaxExpression)) {
    return extreme(expression.operands.map(distribution), (left, right) => left - right)
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MinExpression)) {
    return extreme(expression.operands.map(distribution), (left, right) => right - left)
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.RoundExpression)) {
    const { scale, roundingMode } = expression
    return combine(distribution(expression.value), new Map([[0, 1]]), (value) => Maths.round(value, scale, roundingMode))
  }

  throw new Error(`Unable to determine the distribution of an unresolved expression: ${(expression as { expressionKey: string }).expressionKey}`)
}

export const average = (expression: Expression<number>): number => {
  if (Maths.isNumber(expression)) {
    return expression
  }

  if (ExpressionBuilders.isType(expression, DiceExpression)) {
    return ((expression.count as number) * (expression.sides + 1)) / 2
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.SumExpression)) {
    return expression.operands.reduce<number>((total, it) => total + average(it), 0)
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MultiplyExpression)) {
    return expression.operands.reduce<number>((product, it) => product * average(it), 1)
  }

  return Array.from(distribution(expression)).reduce((total, [value, chance]) => total + value * chance, 0)
}

export const roll = (expression: Expression<number>): number => {
  if (Maths.isNumber(expression)) {
    return expression
  }

  if (ExpressionBuilders.isType(expression, DiceExpression)) {
    return Array.from({ length: roll(expression.count) }).reduce<number>((total) => total + Math.floor(Math.random() * expression.sides) + 1, 0)
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.SumExpression)) {
    return expression.operands.reduce<number>((total, it) => total + roll(it), 0)
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MultiplyExpression)) {
    return expression.operands.reduce<number>((product, it) => product * roll(it), 1)
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MaxExpression)) {
    return Math.max(...expression.operands.map(roll))
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MinExpression)) {
    return Math.min(...expression.operands.map(roll))
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.RoundExpression)) {
    return Maths.round(roll(expression.value), expression.scale, expression.roundingMode)
  }

  throw new Error(`Unable to roll an unresolved expression: ${(expression as { expressionKey: string }).expressionKey}`)
}

export const formatFactor = (label: string, factor: number, isCompound: boolean): string => {
  const operand = isCompound ? `(${label})` : label
  const divisor = 1 / factor
  return Number.isInteger(divisor) ? `${operand} / ${divisor}` : `${operand} × ${factor}`
}

export const format = (expression: Expression<number>): string => {
  if (Maths.isNumber(expression)) {
    return String(expression)
  }

  if (ExpressionBuilders.isType(expression, DiceExpression)) {
    return `${format(expression.count)}d${expression.sides}`
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.SumExpression)) {
    return expression.operands
      .map((it, index) => (index === 0 ? format(it) : Maths.isNumber(it) && it < 0 ? ` − ${Math.abs(it)}` : ` + ${format(it)}`))
      .join('')
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MultiplyExpression)) {
    const factor = expression.operands.filter(Maths.isNumber).reduce((product, it) => product * it, 1)
    const random = expression.operands.filter((it) => !Maths.isNumber(it))
    const label = random.map(format).join(' × ')
    return random.length === 0
      ? String(factor)
      : factor === 1
      ? label
      : formatFactor(label, factor, random.length > 1 || ExpressionBuilders.isType(random[0]!, NumericExpressions.SumExpression))
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MaxExpression)) {
    return `max(${expression.operands.map(format).join(', ')})`
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.MinExpression)) {
    return `min(${expression.operands.map(format).join(', ')})`
  }

  if (ExpressionBuilders.isType(expression, NumericExpressions.RoundExpression)) {
    return `round(${format(expression.value)})`
  }

  throw new Error(`Unable to format an unresolved expression: ${(expression as { expressionKey: string }).expressionKey}`)
}
