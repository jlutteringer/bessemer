import { Tags, Attributes, CharacterEffects, Traits } from '@simulacrum/ruleset'
import { Agility, Brawn, Intelligence, Presence, ProficiencyBonus, Willpower } from '@simulacrum/ruleset-khydrian-drift/characteristic'
import { Expressions } from '@bessemer/cornerstone/expression'
import { Patches } from '@bessemer/cornerstone'

export const AttributeIncrease = Tags.defineTraitTag('attribute-increase', { name: 'Attribute Increase' })

export const BrawnIncrease = Traits.defineTrait('attribute-increase/brawn', {
  name: 'Brawn +1',
  tags: [AttributeIncrease],
  universal: false,
  repeatable: true,
  prerequisites: [Expressions.lessThan(Brawn.variable, ProficiencyBonus.variable)],
  effects: [CharacterEffects.modifyCharacteristic(Brawn, Attributes.modifier(Patches.sum(1)))],
})

export const AgilityIncrease = Traits.defineTrait('attribute-increase/agility', {
  name: 'Agility +1',
  tags: [AttributeIncrease],
  universal: false,
  repeatable: true,
  prerequisites: [Expressions.lessThan(Agility.variable, ProficiencyBonus.variable)],
  effects: [CharacterEffects.modifyCharacteristic(Agility, Attributes.modifier(Patches.sum(1)))],
})

export const WillpowerIncrease = Traits.defineTrait('attribute-increase/willpower', {
  name: 'Willpower +1',
  tags: [AttributeIncrease],
  universal: false,
  repeatable: true,
  prerequisites: [Expressions.lessThan(Willpower.variable, ProficiencyBonus.variable)],
  effects: [CharacterEffects.modifyCharacteristic(Willpower, Attributes.modifier(Patches.sum(1)))],
})

export const IntelligenceIncrease = Traits.defineTrait('attribute-increase/intelligence', {
  name: 'Intelligence +1',
  tags: [AttributeIncrease],
  universal: false,
  repeatable: true,
  prerequisites: [Expressions.lessThan(Intelligence.variable, ProficiencyBonus.variable)],
  effects: [CharacterEffects.modifyCharacteristic(Intelligence, Attributes.modifier(Patches.sum(1)))],
})

export const PresenceIncrease = Traits.defineTrait('attribute-increase/presence', {
  name: 'Presence +1',
  tags: [AttributeIncrease],
  universal: false,
  repeatable: true,
  prerequisites: [Expressions.lessThan(Presence.variable, ProficiencyBonus.variable)],
  effects: [CharacterEffects.modifyCharacteristic(Presence, Attributes.modifier(Patches.sum(1)))],
})

export const AllAttributeIncreases = [BrawnIncrease, AgilityIncrease, WillpowerIncrease, IntelligenceIncrease, PresenceIncrease]
