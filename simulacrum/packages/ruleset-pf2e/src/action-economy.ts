import { ResourcePools } from '@simulacrum/ruleset'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'

const perTurn = [{ period: GameTimeUnit.Turn, amount: RelativeAmount.All }]

export const Actions = ResourcePools.defineResourcePool('actions', {
  name: 'Actions',
  description: 'You get three actions at the start of each of your turns.',
  size: 3,
  refresh: perTurn,
})

export const Reactions = ResourcePools.defineResourcePool('reactions', {
  name: 'Reactions',
  description: 'You get one reaction at the start of each of your turns.',
  size: 1,
  refresh: perTurn,
})

export const AllActionPools = [Actions, Reactions]
