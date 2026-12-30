import { Maths } from '@bessemer/cornerstone'
import { ResourcePools } from '@simulacrum/ruleset'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'

export const HitPointResourcePool = ResourcePools.defineResourcePool('hit-point', {
  name: 'Hit Points',
  size: PlayerCharacteristics.HitPoints.variable,
  refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }],
})

export const TemporaryHitPointResourcePool = ResourcePools.defineResourcePool('temporary-hit-point', {
  name: 'Temporary Hit Points',
  description: "A buffer against losing Hit Points. Temporary Hit Points don't stack: if you gain more, you choose which amount to keep.",
  size: Maths.Infinity,
  initial: 0,
  refresh: [],
})
