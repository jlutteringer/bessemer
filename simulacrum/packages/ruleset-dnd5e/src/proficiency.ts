import { Tags, Traits } from '@simulacrum/ruleset'

export const Proficiency = Tags.defineTraitTag('proficiency', { name: 'Proficiency' })

export const SimpleWeapons = Traits.defineTrait('proficiency/simple-weapons', {
  name: 'Simple Weapons',
  description: 'You add your Proficiency Bonus to attack rolls with Simple weapons.',
  tags: [Proficiency],
  universal: false,
  effects: [],
})

export const MartialWeapons = Traits.defineTrait('proficiency/martial-weapons', {
  name: 'Martial Weapons',
  description: 'You add your Proficiency Bonus to attack rolls with Martial weapons.',
  tags: [Proficiency],
  universal: false,
  effects: [],
})

export const LightMartialWeapons = Traits.defineTrait('proficiency/light-martial-weapons', {
  name: 'Light Martial Weapons',
  description: 'You add your Proficiency Bonus to attack rolls with Martial weapons that have the Light property.',
  tags: [Proficiency],
  universal: false,
  effects: [],
})

export const FinesseMartialWeapons = Traits.defineTrait('proficiency/finesse-martial-weapons', {
  name: 'Finesse Martial Weapons',
  description: 'You add your Proficiency Bonus to attack rolls with Martial weapons that have the Finesse property.',
  tags: [Proficiency],
  universal: false,
  effects: [],
})

export const OneHandedMartialMeleeWeapons = Traits.defineTrait('proficiency/one-handed-martial-melee-weapons', {
  name: 'One-Handed Martial Melee Weapons',
  description: 'You add your Proficiency Bonus to attack rolls with Martial Melee weapons that have neither the Two-Handed nor the Heavy property.',
  tags: [Proficiency],
  universal: false,
  effects: [],
})

export const MartialRangedWeapons = Traits.defineTrait('proficiency/martial-ranged-weapons', {
  name: 'Martial Ranged Weapons',
  description: 'You add your Proficiency Bonus to attack rolls with Martial Ranged weapons.',
  tags: [Proficiency],
  universal: false,
  effects: [],
})

const ArmorPenalty =
  "Without this training, wearing it gives you Disadvantage on D20 Tests that involve Strength or Dexterity, and you can't cast spells."

export const LightArmor = Traits.defineTrait('proficiency/light-armor', {
  name: 'Light Armor Training',
  description: `You can use Light armor effectively. ${ArmorPenalty}`,
  tags: [Proficiency],
  universal: false,
  effects: [],
})

export const MediumArmor = Traits.defineTrait('proficiency/medium-armor', {
  name: 'Medium Armor Training',
  description: `You can use Medium armor effectively. ${ArmorPenalty}`,
  tags: [Proficiency],
  universal: false,
  effects: [],
})

export const HeavyArmor = Traits.defineTrait('proficiency/heavy-armor', {
  name: 'Heavy Armor Training',
  description: `You can use Heavy armor effectively. ${ArmorPenalty}`,
  tags: [Proficiency],
  universal: false,
  effects: [],
})

export const Shields = Traits.defineTrait('proficiency/shields', {
  name: 'Shield Training',
  description: "You gain a Shield's Armor Class bonus.",
  tags: [Proficiency],
  universal: false,
  effects: [],
})

export const AllProficiencies = [
  SimpleWeapons,
  MartialWeapons,
  LightMartialWeapons,
  FinesseMartialWeapons,
  OneHandedMartialMeleeWeapons,
  MartialRangedWeapons,
  LightArmor,
  MediumArmor,
  HeavyArmor,
  Shields,
]
