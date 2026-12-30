import { Tags, Attributes, CharacterEffects, Traits } from '@simulacrum/ruleset'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Expressions } from '@bessemer/cornerstone/expression'
import { Patches } from '@bessemer/cornerstone'

export const AbilityScoreIncrease = Tags.defineTraitTag('ability-score-increase', { name: 'Ability Score Increase' })

/** The highest an increase can take an ability score. */
const FeatMaximum = 20

const BoonMaximum = 30

export const StrengthPlusTwo = Traits.defineTrait('ability-score-increase/strength-plus-two', {
  name: 'Strength +2',
  tags: [AbilityScoreIncrease],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(2)))],
})

export const StrengthPlusOne = Traits.defineTrait('ability-score-increase/strength-plus-one', {
  name: 'Strength +1',
  tags: [AbilityScoreIncrease],
  prerequisites: [Expressions.not(Traits.traitPrerequisite(StrengthPlusTwo))],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1)))],
})

export const FeatStrengthPlusOne = Traits.defineTrait('ability-score-increase/feat/strength-plus-one', {
  name: 'Strength +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Strength.variable, FeatMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1)))],
})

export const EpicBoonStrengthPlusOne = Traits.defineTrait('ability-score-increase/epic-boon/strength-plus-one', {
  name: 'Strength +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Strength.variable, BoonMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1)))],
})

export const DexterityPlusTwo = Traits.defineTrait('ability-score-increase/dexterity-plus-two', {
  name: 'Dexterity +2',
  tags: [AbilityScoreIncrease],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(2)))],
})

export const DexterityPlusOne = Traits.defineTrait('ability-score-increase/dexterity-plus-one', {
  name: 'Dexterity +1',
  tags: [AbilityScoreIncrease],
  prerequisites: [Expressions.not(Traits.traitPrerequisite(DexterityPlusTwo))],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1)))],
})

export const FeatDexterityPlusOne = Traits.defineTrait('ability-score-increase/feat/dexterity-plus-one', {
  name: 'Dexterity +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Dexterity.variable, FeatMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1)))],
})

export const EpicBoonDexterityPlusOne = Traits.defineTrait('ability-score-increase/epic-boon/dexterity-plus-one', {
  name: 'Dexterity +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Dexterity.variable, BoonMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1)))],
})

export const ConstitutionPlusTwo = Traits.defineTrait('ability-score-increase/constitution-plus-two', {
  name: 'Constitution +2',
  tags: [AbilityScoreIncrease],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(2)))],
})

export const ConstitutionPlusOne = Traits.defineTrait('ability-score-increase/constitution-plus-one', {
  name: 'Constitution +1',
  tags: [AbilityScoreIncrease],
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ConstitutionPlusTwo))],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1)))],
})

export const FeatConstitutionPlusOne = Traits.defineTrait('ability-score-increase/feat/constitution-plus-one', {
  name: 'Constitution +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Constitution.variable, FeatMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1)))],
})

export const EpicBoonConstitutionPlusOne = Traits.defineTrait('ability-score-increase/epic-boon/constitution-plus-one', {
  name: 'Constitution +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Constitution.variable, BoonMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1)))],
})

export const IntelligencePlusTwo = Traits.defineTrait('ability-score-increase/intelligence-plus-two', {
  name: 'Intelligence +2',
  tags: [AbilityScoreIncrease],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(2)))],
})

export const IntelligencePlusOne = Traits.defineTrait('ability-score-increase/intelligence-plus-one', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncrease],
  prerequisites: [Expressions.not(Traits.traitPrerequisite(IntelligencePlusTwo))],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1)))],
})

export const FeatIntelligencePlusOne = Traits.defineTrait('ability-score-increase/feat/intelligence-plus-one', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, FeatMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1)))],
})

export const EpicBoonIntelligencePlusOne = Traits.defineTrait('ability-score-increase/epic-boon/intelligence-plus-one', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, BoonMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1)))],
})

export const WisdomPlusTwo = Traits.defineTrait('ability-score-increase/wisdom-plus-two', {
  name: 'Wisdom +2',
  tags: [AbilityScoreIncrease],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(2)))],
})

export const WisdomPlusOne = Traits.defineTrait('ability-score-increase/wisdom-plus-one', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncrease],
  prerequisites: [Expressions.not(Traits.traitPrerequisite(WisdomPlusTwo))],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1)))],
})

export const FeatWisdomPlusOne = Traits.defineTrait('ability-score-increase/feat/wisdom-plus-one', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, FeatMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1)))],
})

export const EpicBoonWisdomPlusOne = Traits.defineTrait('ability-score-increase/epic-boon/wisdom-plus-one', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, BoonMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1)))],
})

export const CharismaPlusTwo = Traits.defineTrait('ability-score-increase/charisma-plus-two', {
  name: 'Charisma +2',
  tags: [AbilityScoreIncrease],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(2)))],
})

export const CharismaPlusOne = Traits.defineTrait('ability-score-increase/charisma-plus-one', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncrease],
  prerequisites: [Expressions.not(Traits.traitPrerequisite(CharismaPlusTwo))],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1)))],
})

export const FeatCharismaPlusOne = Traits.defineTrait('ability-score-increase/feat/charisma-plus-one', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, FeatMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1)))],
})

export const EpicBoonCharismaPlusOne = Traits.defineTrait('ability-score-increase/epic-boon/charisma-plus-one', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncrease],
  repeatable: true,
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, BoonMaximum)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1)))],
})

export const AbilityScoreTraits = [
  StrengthPlusTwo,
  StrengthPlusOne,
  FeatStrengthPlusOne,
  EpicBoonStrengthPlusOne,
  DexterityPlusTwo,
  DexterityPlusOne,
  FeatDexterityPlusOne,
  EpicBoonDexterityPlusOne,
  ConstitutionPlusTwo,
  ConstitutionPlusOne,
  FeatConstitutionPlusOne,
  EpicBoonConstitutionPlusOne,
  IntelligencePlusTwo,
  IntelligencePlusOne,
  FeatIntelligencePlusOne,
  EpicBoonIntelligencePlusOne,
  WisdomPlusTwo,
  WisdomPlusOne,
  FeatWisdomPlusOne,
  EpicBoonWisdomPlusOne,
  CharismaPlusTwo,
  CharismaPlusOne,
  FeatCharismaPlusOne,
  EpicBoonCharismaPlusOne,
]
