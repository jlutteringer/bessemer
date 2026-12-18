import { Expressions, NumericExpressions } from '@bessemer/cornerstone/expression'
import { TestDie } from '@simulacrum/ruleset/action'

export const Advantage = Expressions.descriptive('advantage', NumericExpressions.max([TestDie, TestDie]))

export const Disadvantage = Expressions.descriptive('disadvantage', NumericExpressions.min([TestDie, TestDie]))
