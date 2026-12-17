import { ResourcePools } from '@simulacrum/ruleset'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'

const perTurn = [{ period: GameTimeUnit.Turn, amount: RelativeAmount.All }]
const perRound = [{ period: GameTimeUnit.Round, amount: RelativeAmount.All }]

export const StandardActions = ResourcePools.defineResourcePool('standard-action', {
  name: 'Standard Actions',
  description: 'The main action of your turn, usually an attack. You get one standard action on each of your turns.',
  size: 1,
  refresh: perTurn,
})

export const MoveActions = ResourcePools.defineResourcePool('move-action', {
  name: 'Move Actions',
  description: 'An action that involves movement from one place to another. You get one move action on each of your turns.',
  size: 1,
  refresh: perTurn,
})

export const MinorActions = ResourcePools.defineResourcePool('minor-action', {
  name: 'Minor Actions',
  description: 'A simple action, such as drawing a weapon or opening a door. You get one minor action on each of your turns.',
  size: 1,
  refresh: perTurn,
})

export const ImmediateActions = ResourcePools.defineResourcePool('immediate-action', {
  name: 'Immediate Actions',
  description: 'Spent by an immediate interrupt or immediate reaction. You can take one immediate action per round.',
  size: 1,
  refresh: perRound,
})

export const OpportunityActions = ResourcePools.defineResourcePool('opportunity-action', {
  name: 'Opportunity Actions',
  description: 'Spent by an opportunity action. You can take one per turn.',
  size: 1,
  refresh: perTurn,
})

export const AllActionPools = [StandardActions, MoveActions, MinorActions, ImmediateActions, OpportunityActions]
