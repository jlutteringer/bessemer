import { Maths } from '@bessemer/cornerstone'
import { ResourcePools } from '@simulacrum/ruleset'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { Presence, StaminaPool, VitalityPool } from '@simulacrum/ruleset-khydrian-drift/characteristic'
import { NumericExpressions } from '@bessemer/cornerstone/expression'

export const TacticPoints = ResourcePools.defineResourcePool('tactic-points', {
  name: 'Tactic Points',
  size: NumericExpressions.max([Presence.variable, 1]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: NumericExpressions.max([Presence.variable, 1]),
    },
  ],
})

/** Current vitality, up to the Vitality Pool; what healing restores. */
export const VitalityPoints = ResourcePools.defineResourcePool('vitality-points', {
  name: 'Vitality Points',
  size: VitalityPool.variable,
  refresh: [],
})

export const DeferredDamage = ResourcePools.defineResourcePool('deferred-damage', {
  name: 'Deferred Damage',
  description: 'Damage held back by [Time Dilation](ability:khydral/time-dilation), to be taken later.',
  size: Maths.Infinity,
  initial: 0,
  refresh: [],
})

export const Stamina = ResourcePools.defineResourcePool('stamina', {
  name: 'Stamina',
  size: StaminaPool.variable,
  refresh: [],
})
