import { ActionDurations, CharacterValues, Tags } from '@simulacrum/ruleset'
import { Expression, NumericExpressions } from '@bessemer/cornerstone/expression'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { ActionRelation } from '@simulacrum/ruleset/action'
import { ActionDurationPart } from '@simulacrum/ruleset/action-duration'

export const Spell = Tags.defineAbilityTag('spell', { name: 'Spell' })

export const Cantrip = Tags.defineAbilityTag('spell/cantrip', { name: 'Cantrip' })

export const Rank1 = Tags.defineAbilityTag('spell/rank-1', { name: 'Level 1' })

export const Rank2 = Tags.defineAbilityTag('spell/rank-2', { name: 'Level 2' })

export const Rank3 = Tags.defineAbilityTag('spell/rank-3', { name: 'Level 3' })

export const Rank4 = Tags.defineAbilityTag('spell/rank-4', { name: 'Level 4' })

export const Rank5 = Tags.defineAbilityTag('spell/rank-5', { name: 'Level 5' })

export const Rank6 = Tags.defineAbilityTag('spell/rank-6', { name: 'Level 6' })

export const Rank7 = Tags.defineAbilityTag('spell/rank-7', { name: 'Level 7' })

export const Rank8 = Tags.defineAbilityTag('spell/rank-8', { name: 'Level 8' })

export const Rank9 = Tags.defineAbilityTag('spell/rank-9', { name: 'Level 9' })

/** In order: AllRanks.slice(0, n) is every level up to n. */
export const AllRanks = [Rank1, Rank2, Rank3, Rank4, Rank5, Rank6, Rank7, Rank8, Rank9]

export const Abjuration = Tags.defineAbilityTag('spell/abjuration', { name: 'Abjuration' })

export const Conjuration = Tags.defineAbilityTag('spell/conjuration', { name: 'Conjuration' })

export const Divination = Tags.defineAbilityTag('spell/divination', { name: 'Divination' })

export const Enchantment = Tags.defineAbilityTag('spell/enchantment', { name: 'Enchantment' })

export const Evocation = Tags.defineAbilityTag('spell/evocation', { name: 'Evocation' })

export const Illusion = Tags.defineAbilityTag('spell/illusion', { name: 'Illusion' })

export const Necromancy = Tags.defineAbilityTag('spell/necromancy', { name: 'Necromancy' })

export const Transmutation = Tags.defineAbilityTag('spell/transmutation', { name: 'Transmutation' })

export const Concentration = Tags.defineAbilityTag('spell/concentration', {
  name: 'Concentration',
  description:
    'The spell ends early if you start another spell or effect that needs Concentration, are Incapacitated, or fail a Constitution saving throw after taking damage (DC 10 or half the damage taken, whichever is higher, up to 30).',
})

export const Ritual = Tags.defineAbilityTag('spell/ritual', {
  name: 'Ritual',
  description: 'If you have this spell prepared, you can cast it without a spell slot by taking 10 minutes longer.',
})

export const AllSpellTags = [
  Spell,
  Cantrip,
  ...AllRanks,
  Abjuration,
  Conjuration,
  Divination,
  Enchantment,
  Evocation,
  Illusion,
  Necromancy,
  Transmutation,
  Concentration,
  Ritual,
]

// ---------------------------------------------------------------------------------------------------------------------
// Effects most spells share

/** For a selection that can include you. The default is your allies and enemies. */
export const AnyCreature: Array<ActionRelation> = [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy]

/** 1 die, then 2, 3 and 4 at character levels 5, 11 and 17. */
export const CantripDice: Expression<number> = NumericExpressions.round(
  NumericExpressions.multiply([NumericExpressions.sum([CharacterValues.Level, 7]), 1 / 6]),
  0,
  RoundingMode.Floor
)

export const untilStartOfYourNextTurn: ActionDurationPart = ActionDurations.rounds(1, { boundary: 'TurnStart' })

export const untilEndOfYourNextTurn: ActionDurationPart = ActionDurations.rounds(1, { boundary: 'TurnEnd' })
