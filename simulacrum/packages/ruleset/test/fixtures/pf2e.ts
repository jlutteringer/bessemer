import { Ruleset, RulesetReference } from '@simulacrum/ruleset/ruleset'
import { ResourcePools } from '@simulacrum/ruleset'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { characteristic, economyPool } from './fixture'

// Copies of the Pathfinder 2e pieces the examples use, with the ruleset's references and names

export const Arcana = characteristic('skill/arcana', 'Arcana', 'arcana')
export const ArmorClass = characteristic('armor-class', 'Armor Class', 'armorClass')
export const ClassDC = characteristic('class-dc', 'Class DC', 'classDC')
export const Fortitude = characteristic('fortitude', 'Fortitude', 'fortitude')
export const HitPoints = characteristic('hit-points', 'Hit Points', 'hitPoints')
export const Medicine = characteristic('skill/medicine', 'Medicine', 'medicine')
export const Performance = characteristic('skill/performance', 'Performance', 'performance')
export const Reflex = characteristic('reflex', 'Reflex', 'reflex')
export const Speed = characteristic('speed', 'Speed', 'speed')
export const SpellAttack = characteristic('spell-attack', 'Spell Attack', 'spellAttack')
export const SpellDC = characteristic('spell-dc', 'Spell DC', 'spellDC')
export const Will = characteristic('will', 'Will', 'will')

export const Actions = economyPool('actions', 'Actions', 3)
export const Reactions = economyPool('reactions', 'Reactions')

export const FocusPoints = ResourcePools.defineResourcePool('focus-points', {
  name: 'Focus Points',
  size: 1,
  refresh: [
    { period: GameTimeUnit.ShortRest, amount: 1 },
    { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
  ],
})

/** A ruleset with only what describing needs: its vocabulary. */
export const TestRuleset: Ruleset = {
  id: 'test-pf2e' as RulesetReference,
  name: 'Pathfinder 2e',
  vocabulary: {
    distanceUnit: { singular: 'foot', plural: 'feet' },
    outcomes: [
      { outcome: 'criticalSuccess', label: 'Critical Success', opposite: 'criticalFailure' },
      { outcome: 'criticalFailure', label: 'Critical Failure', opposite: 'criticalSuccess' },
    ],
  },
  entities: [],
  progressionTable: {},
  content: [],
}
