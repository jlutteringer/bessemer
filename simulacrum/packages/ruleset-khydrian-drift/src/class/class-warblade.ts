import { Attributes, CharacterEffects, Traits } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Class, WarbladeClass } from '@simulacrum/ruleset-khydrian-drift/tag'
import { BasicCombatTraining } from '@simulacrum/ruleset-khydrian-drift/archetype/archetype-combat'
import { KhydralSensitivity } from '@simulacrum/ruleset-khydrian-drift/archetype/archetype-khydral'
import { DefenseBonus, FortitudeDefense, SoakRating, WillDefense, Willpower } from '@simulacrum/ruleset-khydrian-drift/characteristic'

export const Stagger = Traits.defineTrait('warblade/stagger', {
  name: 'Stagger',
  tags: [WarbladeClass],
  effects: [
    CharacterEffects.descriptive(
      'You gain a delayed damage pool called the stagger pool that allows you to forestall the effects of many injuries. The pool begins at 0 with each encounter. When you take damage, instead of applying as normal it is stored in your stagger pool. During your [Sustain Phase](content:combat/sustain-phase), you take damage equal to the total stored in your stagger pool which then resets to 0. Any healing you receive can either increase your current hit point total as normal or reduce the total damage in your stagger pool.\n\nSpecial effects tied to an attack such as poison, stun and so forth still affect you as normal. Their effects are not delayed by this ability.'
    ),
  ],
})

export const Warblade = Traits.defineTrait('warblade', {
  name: 'Warblade',
  description:
    '*"From henceforth let no man trouble me: for I bear in my body the marks of the Lord."*\n\nWarblades are the tattooed warriors of the Sak Yant, an ancient mystic order whose masters ink their disciples with sacred script drawn in khydral-laced ink. Each mark is both a prayer and a binding, a channel through which the power of the Khydrian dimension pours into flesh. When battle is joined that power rises and takes hold: a warblade surges forward in a trance, shrugging off wounds that would drop anyone else and feeling none of them until the fight is over. In a city of chrome and code they are a relic of something older, and the sprawl\'s gangs have learned to give the tattooed ones a wide berth.',
  tags: [Class],
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(FortitudeDefense, Attributes.modifier(Patches.sum(DefenseBonus.Heavy))),
    CharacterEffects.modifyCharacteristic(WillDefense, Attributes.modifier(Patches.sum(DefenseBonus.Medium))),
    CharacterEffects.gainTrait(Stagger),
    CharacterEffects.gainTrait(KhydralSensitivity),
    CharacterEffects.gainTrait(BasicCombatTraining),
  ],
})

export const WillOfTheElements = Traits.defineTrait('warblade/will-of-the-elements', {
  name: 'Will of the Elements',
  tags: [WarbladeClass],
  prerequisites: [Traits.traitPrerequisite(Warblade), Traits.traitPrerequisite(BasicCombatTraining)],
  effects: [CharacterEffects.descriptive('Will of the Elements unlocks additional Warblade special abilities.')],
})

export const TitansGrip = Traits.defineTrait('warblade/titans-grip', {
  name: 'Titan’s Grip',
  tags: [WarbladeClass],
  prerequisites: [Traits.traitPrerequisite(Warblade), Traits.traitPrerequisite(BasicCombatTraining)],
  effects: [
    CharacterEffects.descriptive(
      'The Warblade may simultaneously wield both a two handed melee weapon in his main hand and a shield in his off hand, however while equipped in this manner his speed is reduced by 1 square.'
    ),
  ],
})

export const IronWill = Traits.defineTrait('warblade/iron-will', {
  name: 'Iron Will',
  tags: [WarbladeClass],
  prerequisites: [Traits.traitPrerequisite(Warblade)],
  effects: [
    CharacterEffects.modifyCharacteristic(SoakRating, Attributes.modifier(Patches.sum(Willpower.variable))),
    CharacterEffects.descriptive(
      'You may substitute your Brawn modifier for Willpower when making basic melee attack rolls. This bonus does not apply to damage rolls.'
    ),
  ],
})

export const AllWarbladeEntities = [Warblade, Stagger, WillOfTheElements, TitansGrip, IronWill]
