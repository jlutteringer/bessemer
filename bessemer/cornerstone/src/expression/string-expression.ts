import * as ExpressionBuilders from '@bessemer/cornerstone/expression/expression-builder'
import { Expression } from '@bessemer/cornerstone/expression'
import { list } from '@bessemer/cornerstone/expression/core-expression'

export const JoinExpression = ExpressionBuilders.expression({
  expressionKey: 'Join',
  builder: (operands: Array<Expression<string>>, separator: Expression<string> = '') => {
    return { operands: list(operands), separator }
  },
  evaluate: ({ operands, separator }) => operands.join(separator),
})

export const join = JoinExpression.builder

export const UppercaseExpression = ExpressionBuilders.expression({
  expressionKey: 'Uppercase',
  builder: (value: Expression<string>) => {
    return { value }
  },
  evaluate: ({ value }) => value.toUpperCase(),
})

export const uppercase = UppercaseExpression.builder

export const SubstringExpression = ExpressionBuilders.expression({
  expressionKey: 'Substring',
  builder: (string: Expression<string>, substring: Expression<string>) => {
    return { string, substring }
  },
  evaluate: ({ string, substring }) => string.includes(substring),
})

export const substring = SubstringExpression.builder
