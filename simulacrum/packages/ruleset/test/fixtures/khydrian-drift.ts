import { Ruleset, RulesetReference } from '@simulacrum/ruleset/ruleset'
import { Actions, ActionDurations, Damage, ResourcePools, Tags } from '@simulacrum/ruleset'
import { Maths } from '@bessemer/cornerstone'
import { ActionRelation, TestDamage } from '@simulacrum/ruleset/action'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { RandomExpressions } from '@bessemer/cornerstone/expression'
import { characteristic, economyPool } from './fixture'

// Copies of the Khydrian Drift pieces the examples use, with the ruleset's references and names

export const AgilityAttackRating = characteristic('agility-attack-rating', 'Agility', 'agilityAttackRating')
export const AgilityPotency = characteristic('agility-potency', 'Agility', 'agilityPotency')
export const ArmorClass = characteristic('armor-class', 'Armor Class', 'armorClass')
export const BrawnAttackRating = characteristic('brawn-attack-rating', 'Brawn', 'brawnAttackRating')
export const BrawnPotency = characteristic('brawn-potency', 'Brawn', 'brawnPotency')
export const FortitudeDefense = characteristic('fortitude', 'Fortitude', 'fortitude')
export const IntelligenceAttackRating = characteristic('intelligence-attack-rating', 'Intelligence', 'intelligenceAttackRating')
export const IntelligencePotency = characteristic('intelligence-potency', 'Intelligence', 'intelligencePotency')
export const ReflexDefense = characteristic('reflex', 'Reflex', 'reflex')

export const RangeBand = { Touch: 1, Short: 4, Medium: 8, Long: 12, Extreme: 24 } as const

export const MajorActions = economyPool('major-action', 'Major Actions')
export const MinorActions = economyPool('minor-action', 'Minor Actions')

export const DeferredDamage = ResourcePools.defineResourcePool('deferred-damage', {
  name: 'Deferred Damage',
  size: Maths.Infinity,
  initial: 0,
  refresh: [],
})

export const Acid = Damage.defineDamageType('acid', { name: 'Acid' })
export const Electric = Damage.defineDamageType('electric', { name: 'Electric' })
export const Fire = Damage.defineDamageType('fire', { name: 'Fire' })
export const Physical = Damage.defineDamageType('physical', { name: 'Physical' })

export const Blinded = Tags.defineConditionTag('blinded', { name: 'Blinded' })
export const Burning = Tags.defineConditionTag('burning', { name: 'Burning' })
export const Deafened = Tags.defineConditionTag('deafened', { name: 'Deafened' })
export const Poisoned = Tags.defineConditionTag('poisoned', { name: 'Poisoned' })
export const Primed = Tags.defineConditionTag('primed', { name: 'Primed' })
export const Prone = Tags.defineConditionTag('prone', { name: 'Prone' })
export const Stunned = Tags.defineConditionTag('stunned', { name: 'Stunned' })
export const Unconscious = Tags.defineConditionTag('unconscious', { name: 'Unconscious' })

/** KD's damage bands, as amounts scaled by potency. */
export const Band = {
  Low: Actions.amount({ dice: RandomExpressions.dice(1, 6), potencyMultiplier: 1 }),
  Medium: Actions.amount({ dice: RandomExpressions.dice(2, 6), potencyMultiplier: 2 }),
  High: Actions.amount({ dice: RandomExpressions.dice(3, 6), potencyMultiplier: 3 }),
}

export const LivingBomb = Actions.defineCondition('test/living-bomb', (self) => ({
  name: 'Living Bomb',
  tags: [Burning],
  duration: ActionDurations.rounds(2),
  ongoingEffects: [Actions.damage(Band.Low, Fire)],
  endEffects: [
    Actions.when(Actions.hasCondition(Primed), [
      Actions.end({ filter: [Primed] }),
      Actions.select({
        area: { type: AreaShape.Sphere, radius: 3 },
        targets: [ActionRelation.Ally, ActionRelation.Enemy],
        effects: [
          Actions.test({
            offense: IntelligenceAttackRating,
            defense: ReflexDefense,
            outcomes: {
              success: [Actions.damage(Band.High, Fire), Actions.condition(self)],
              failure: [Actions.damage(Actions.half(TestDamage), Fire)],
            },
          }),
        ],
      }),
    ]),
  ],
}))

/** A ruleset with only what describing needs: its vocabulary and condition definitions. */
export const TestRuleset: Ruleset = {
  id: 'test-khydrian-drift' as RulesetReference,
  name: 'Khydrian Drift',
  vocabulary: { distanceUnit: { singular: 'square', plural: 'squares' }, outcomes: [] },
  entities: [LivingBomb],
  progressionTable: {},
  content: [],
}
