import {
  ArrayExpressions,
  Expression,
  ExpressionBuilders,
  Expressions,
  NumericExpressions,
  RandomExpressions,
  StringExpressions,
} from '@bessemer/cornerstone/expression'
import { Ranges } from '@bessemer/cornerstone'

test('TODO', () => {
  NumericExpressions.sum([Expressions.variable('VitalityPoints'), 10])

  Expressions.equals([NumericExpressions.sum([Expressions.variable('VitalityPoints'), 10]), 5])

  Expressions.and([
    Expressions.lessThan(NumericExpressions.sum([Expressions.variable('VitalityPoints'), 10]), 15),
    StringExpressions.substring('one', 'two'),
  ])

  Expressions.equals([5, null])
})

test('filter keeps the items that match the predicate', () => {
  const expression = ArrayExpressions.filter(Expressions.variable<Array<number>>('values'), (it) => Expressions.greaterThan(it, 2))
  expect(Expressions.evaluate(expression, { variables: { values: [1, 2, 3, 4] } })).toEqual([3, 4])
})

test('map transforms each item', () => {
  const expression = ArrayExpressions.map(Expressions.variable<Array<number>>('values'), (it) => NumericExpressions.sum([it, 1]))
  expect(Expressions.evaluate(expression, { variables: { values: [1, 2, 3] } })).toEqual([2, 3, 4])
})

test('nested lambdas can refer to the outer item', () => {
  const expression = ArrayExpressions.map(Expressions.variable<Array<number>>('thresholds'), (threshold) =>
    ArrayExpressions.filter(Expressions.variable<Array<number>>('values'), (value) => Expressions.greaterThan(value, threshold))
  )
  expect(Expressions.evaluate(expression, { variables: { thresholds: [1, 3], values: [1, 2, 3, 4] } })).toEqual([[2, 3, 4], [4]])
})

test('lambda variables are named deterministically', () => {
  const build = () => ArrayExpressions.map(Expressions.variable<Array<number>>('values'), (it) => NumericExpressions.sum([it, 1]))
  expect(build()).toEqual(build())
})

test('a lambda built separately keeps its own item when reused inside another lambda', () => {
  const large = ArrayExpressions.filter(Expressions.variable<Array<number>>('values'), (it) => Expressions.greaterThan(it, 2))
  const expression = ArrayExpressions.map(Expressions.variable<Array<number>>('thresholds'), () => large)
  expect(Expressions.evaluate(expression, { variables: { thresholds: [0, 1], values: [1, 2, 3] } })).toEqual([[3], [3]])
})

test('length returns the number of items, including after a filter', () => {
  const values = Expressions.variable<Array<number>>('values')
  const context = { variables: { values: [1, 2, 3, 4] } }
  expect(Expressions.evaluate(ArrayExpressions.length(values), context)).toEqual(4)
  expect(Expressions.evaluate(ArrayExpressions.length(ArrayExpressions.filter(values, (it) => Expressions.greaterThan(it, 2))), context)).toEqual(2)
})

test('partial evaluates known variables and keeps unknown ones', () => {
  const expression = NumericExpressions.sum([Expressions.variable('level'), Expressions.variable('bonus'), 2])
  expect(Expressions.partial(expression, { variables: { level: 3 } })).toEqual(NumericExpressions.sum([Expressions.variable('bonus'), 5]))
})

test('partial fully evaluates when everything is known', () => {
  const expression = NumericExpressions.max([NumericExpressions.multiply([Expressions.variable('level'), 2]), 5])
  expect(Expressions.partial(expression, { variables: { level: 3 } })).toEqual(6)
})

test('partial maps and filters known lists', () => {
  const values = Expressions.variable<Array<number>>('values')
  const context = { variables: { values: [1, 2, 3], bonus: 1 } }
  expect(
    Expressions.partial(
      ArrayExpressions.map(values, (it) => NumericExpressions.sum([it, Expressions.variable('bonus')])),
      context
    )
  ).toEqual([2, 3, 4])
  expect(
    Expressions.partial(
      ArrayExpressions.filter(values, (it) => Expressions.greaterThan(it, 1)),
      context
    )
  ).toEqual([2, 3])
  expect(Expressions.partial(ArrayExpressions.length(values), context)).toEqual(3)
})

test('partial keeps an array expression whose items stay partial, with its list filled in', () => {
  const expression = ArrayExpressions.map(Expressions.variable<Array<number>>('values'), (it) =>
    NumericExpressions.sum([it, Expressions.variable('bonus')])
  )
  const result = Expressions.partial(expression, { variables: { values: [1, 2] } })
  expect(result).toEqual({ ...expression, list: [1, 2] })
  expect(Expressions.evaluate(result, { variables: { bonus: 1 } })).toEqual([2, 3])
})

test('partial keeps an array expression whose list is unknown', () => {
  const expression = ArrayExpressions.length(Expressions.variable<Array<number>>('values'))
  expect(Expressions.partial(expression, { variables: {} })).toEqual(expression)
})

test('partial simplifies boolean expressions around unknowns', () => {
  const level = Expressions.variable<number>('level')
  const bonus = Expressions.variable<number>('bonus')
  expect(
    Expressions.partial(Expressions.and([Expressions.greaterThan(level, 2), Expressions.lessThan(bonus, 5)]), { variables: { level: 3 } })
  ).toEqual(Expressions.lessThan(bonus, 5))
  expect(
    Expressions.partial(Expressions.and([Expressions.greaterThan(level, 5), Expressions.lessThan(bonus, 5)]), { variables: { level: 3 } })
  ).toEqual(false)
})

test('evaluate fails when something stays unresolved', () => {
  expect(() => Expressions.evaluate(NumericExpressions.sum([Expressions.variable('level'), 2]), { variables: {} })).toThrow(
    'Unable to fully evaluate'
  )
})

test('string expressions resolve once their inputs are known', () => {
  const name = Expressions.variable<string>('name')
  expect(Expressions.partial(StringExpressions.uppercase(name), { variables: {} })).toEqual(StringExpressions.uppercase(name))
  expect(Expressions.evaluate(StringExpressions.uppercase(name), { variables: { name: 'level' } })).toEqual('LEVEL')
  expect(Expressions.evaluate(StringExpressions.join(['a', name, 'c']), { variables: { name: 'b' } })).toEqual('abc')
  expect(Expressions.evaluate(StringExpressions.join(['a', name, 'c'], ', '), { variables: { name: 'b' } })).toEqual('a, b, c')
  expect(Expressions.partial(StringExpressions.join(['a', name], '-'), { variables: {} })).toEqual(StringExpressions.join(['a', name], '-'))
})

test('partial keeps dice and folds the constants around them', () => {
  const expression = NumericExpressions.sum([RandomExpressions.dice(Expressions.variable('count'), 6), Expressions.variable('bonus'), 1])
  const result = Expressions.partial(expression, { variables: { count: 2, bonus: 3 } })
  expect(result).toEqual(NumericExpressions.sum([RandomExpressions.dice(2, 6), 4]))
  expect(RandomExpressions.format(result)).toEqual('2d6 + 4')
  expect(RandomExpressions.average(result)).toEqual(11)
})

test('a variable bound to dice stays partial', () => {
  const expression = NumericExpressions.multiply([Expressions.variable('damage'), 0.5])
  const damage = NumericExpressions.sum([RandomExpressions.dice(2, 6), 3])
  const result = Expressions.partial(expression, { variables: { damage } })
  expect(RandomExpressions.format(result)).toEqual('(2d6 + 3) / 2')
})

test('evaluating dice rolls them', () => {
  const result = Expressions.evaluate(NumericExpressions.sum([RandomExpressions.dice(Expressions.variable('count'), 6), 4]), {
    variables: { count: 2 },
  })
  expect(result).toBeGreaterThanOrEqual(6)
  expect(result).toBeLessThanOrEqual(16)
})

test('bound clamps once its inputs are known', () => {
  const level = Expressions.variable<number>('level')
  const expression = NumericExpressions.bound(level, Ranges.of([1, 5]))
  expect(Expressions.evaluate(expression, { variables: { level: 9 } })).toEqual(5)
  expect(Expressions.evaluate(expression, { variables: { level: -2 } })).toEqual(1)
  expect(Expressions.evaluate(NumericExpressions.bound(level, Ranges.of([null, 5])), { variables: { level: 3 } })).toEqual(3)
  expect(Expressions.partial(expression, { variables: {} })).toEqual(expression)
})

test('later definitions override earlier ones', () => {
  const fixedDice = ExpressionBuilders.expression({
    expressionKey: RandomExpressions.DiceExpression.expressionKey,
    builder: (count: Expression<number>, sides: number) => ({ count, sides }),
    evaluate: ({ count, sides }) => count * sides,
  })

  expect(Expressions.evaluate(RandomExpressions.dice(2, 6), Expressions.defaultContext(), [fixedDice])).toEqual(12)
})

test('conditional evaluates the branch the predicate picks', () => {
  const expression = Expressions.conditional(Expressions.greaterThan(Expressions.variable('level'), 5), 'high', 'low')
  expect(Expressions.evaluate(expression, { variables: { level: 8 } })).toEqual('high')
  expect(Expressions.evaluate(expression, { variables: { level: 2 } })).toEqual('low')
})

test('conditional partially evaluates only the chosen branch', () => {
  const expression = Expressions.conditional(Expressions.variable('flag'), Expressions.variable('known'), Expressions.variable('unknown'))
  expect(Expressions.partial(expression, { variables: { flag: true, known: 3 } })).toEqual(3)
  expect(Expressions.partial(expression, { variables: { known: 3 } })).toEqual(
    Expressions.conditional(Expressions.variable('flag'), Expressions.variable('known'), Expressions.variable('unknown'))
  )
})

test('steps picks the last step the value has reached', () => {
  const expression = Expressions.steps(Expressions.variable('level'), { 1: 'low', 5: 'middle', 11: 'high' })
  const evaluateAt = (level: number) => Expressions.evaluate(expression, { variables: { level } })
  expect([1, 4, 5, 10, 11, 20].map(evaluateAt)).toEqual(['low', 'low', 'middle', 'middle', 'high', 'high'])
  expect(() => evaluateAt(0)).toThrow()
})

test('steps partially evaluates only the step it picks', () => {
  const expression = Expressions.steps(Expressions.variable('level'), { 1: RandomExpressions.dice(1, 6), 5: RandomExpressions.dice(1, 8) })
  expect(Expressions.partial(expression, { variables: {} })).toEqual(expression)
  expect(Expressions.partial(expression, { variables: { level: 5 } })).toEqual(RandomExpressions.dice(1, 8))
})

test('descriptive evaluates as its expression', () => {
  const expression = Expressions.descriptive('twice the level', NumericExpressions.multiply([Expressions.variable('level'), 2]))
  expect(Expressions.evaluate(expression, { variables: { level: 3 } })).toEqual(6)
})

test('descriptive keeps its description through partial evaluation', () => {
  const expression = Expressions.descriptive('the bonus', NumericExpressions.sum([Expressions.variable('bonus'), Expressions.variable('level')]))
  expect(Expressions.partial(expression, { variables: { level: 3 } })).toEqual(
    Expressions.descriptive('the bonus', NumericExpressions.sum([Expressions.variable('bonus'), 3]))
  )
})

test('mentions finds a variable however deeply it nests', () => {
  const x = Expressions.variable<number>('x')
  const expression = NumericExpressions.sum([1, NumericExpressions.multiply([x, 2])])
  expect(Expressions.mentions(expression, x)).toBe(true)
  expect(Expressions.mentions(expression, Expressions.variable('y'))).toBe(false)
})
