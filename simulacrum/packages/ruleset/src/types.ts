import { Expression } from '@bessemer/cornerstone/expression'
import { ValueOf } from 'type-fest'

export const GameTimeUnit = {
  Day: 'Day',
  LongRest: 'LongRest',
  ShortRest: 'ShortRest',
  Encounter: 'Encounter',
  Round: 'Round',
  Turn: 'Turn',
} as const
export type GameTimeUnit = ValueOf<typeof GameTimeUnit>

export const RelativeAmount = {
  All: 'All',
  Half: 'Half',
} as const
export type RelativeAmount = ValueOf<typeof RelativeAmount>

export type CooldownRateMutation = {
  period?: GameTimeUnit
  amount?: Expression<number>
}
