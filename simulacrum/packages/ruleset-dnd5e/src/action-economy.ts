import { ResourcePools } from '@simulacrum/ruleset'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'

const perTurn = [{ period: GameTimeUnit.Turn, amount: RelativeAmount.All }]

export const Actions = ResourcePools.defineResourcePool('action', { name: 'Actions', size: 1, refresh: perTurn })

export const BonusActions = ResourcePools.defineResourcePool('bonus-action', { name: 'Bonus Actions', size: 1, refresh: perTurn })

export const Reactions = ResourcePools.defineResourcePool('reaction', { name: 'Reactions', size: 1, refresh: perTurn })

export const AllActionPools = [Actions, BonusActions, Reactions]
