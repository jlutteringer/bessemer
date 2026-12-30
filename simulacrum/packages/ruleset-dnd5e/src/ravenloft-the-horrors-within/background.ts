import { CharacterEffects, Traits, CharacterOptions, Attributes } from '@simulacrum/ruleset'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { SelectDarkGift } from '@simulacrum/ruleset-dnd5e/ravenloft-the-horrors-within/feat'
import * as AbilityScoreIncreases from '@simulacrum/ruleset-dnd5e/tag/ability-score-increase'
import * as ArtisansTools from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { Background } from '@simulacrum/ruleset-dnd5e/tag/background'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import * as Tools from '@simulacrum/ruleset-dnd5e/tag/tool'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Patches } from '@bessemer/cornerstone'

export const HauntedOnePlusTwoPlusOne = Traits.defineTrait('background/haunted-one/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/haunted-one/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/haunted-one/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HauntedOnePlusOneToAll = Traits.defineTrait('background/haunted-one/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHauntedOneAbilityScores = CharacterOptions.selectTraitOption('background/haunted-one/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HauntedOnePlusTwoPlusOne, HauntedOnePlusOneToAll],
  },
})

export const HauntedOne = Traits.defineTrait('background/haunted-one', {
  name: 'Haunted One',
  description:
    "A horror from your past still haunts you.\n\n**Ability Scores:** Constitution, Wisdom, Charisma\n\n**Feat:** Survivor or a Dark Gift feat of your choice\n\n**Skill Proficiencies:** Arcana, Survival\n\n**Tool Proficiency:** One kind of Gaming Set\n\n**Starting Equipment:** Gaming Set (same as above), Crowbar, Holy Water (1 flask), Mirror, Oil (2 flasks), Signal Whistle, Tinderbox, Traveler's Clothes, 5 Torches, Waterskin, and 14 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHauntedOneAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Arcana),
    CharacterEffects.gainTrait(SkillProficiencies.Survival),
    CharacterEffects.gainCharacterOption(SelectDarkGift),
    CharacterEffects.gainCharacterOption(Tools.SelectGamingSet),
  ],
})

export const InvestigatorPlusTwoPlusOne = Traits.defineTrait('background/investigator/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Intelligence, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/investigator/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/investigator/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const InvestigatorPlusOneToAll = Traits.defineTrait('background/investigator/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Intelligence, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectInvestigatorAbilityScores = CharacterOptions.selectTraitOption('background/investigator/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [InvestigatorPlusTwoPlusOne, InvestigatorPlusOneToAll],
  },
})

export const Investigator = Traits.defineTrait('background/investigator', {
  name: 'Investigator',
  description:
    "You sought out the truth behind crimes, mysteries, and stranger things.\n\n**Ability Scores:** Intelligence, Wisdom, Charisma\n\n**Feat:** Sharp Eye or a Dark Gift feat of your choice\n\n**Skill Proficiencies:** Insight, Investigation\n\n**Tool Proficiency:** Disguise Kit\n\n**Starting Equipment:** Disguise Kit, Manacles, Shovel, Traveler's Clothes, 3 Vials, and 16 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectInvestigatorAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Investigation),
    CharacterEffects.gainCharacterOption(SelectDarkGift),
    CharacterEffects.gainTrait(Tools.DisguiseKit),
  ],
})

export const MistWandererPlusTwoPlusOne = Traits.defineTrait('background/mist-wanderer/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Constitution, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/mist-wanderer/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/mist-wanderer/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const MistWandererPlusOneToAll = Traits.defineTrait('background/mist-wanderer/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Constitution, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectMistWandererAbilityScores = CharacterOptions.selectTraitOption('background/mist-wanderer/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [MistWandererPlusTwoPlusOne, MistWandererPlusOneToAll],
  },
})

export const MistWanderer = Traits.defineTrait('background/mist-wanderer', {
  name: 'Mist Wanderer',
  description:
    "You traveled the Mists between the Domains of Dread.\n\n**Ability Scores:** Dexterity, Constitution, Wisdom\n\n**Feat:** A Dark Gift feat of your choice (Mist Walker is recommended)\n\n**Skill Proficiencies:** Stealth, Survival\n\n**Tool Proficiency:** One kind of Artisan's Tools\n\n**Starting Equipment:** Artisan's Tools (same as above), Lamp, Oil (5 flasks), Pouch, Rope, Tinderbox, Traveler's Clothes, and 30 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectMistWandererAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Stealth),
    CharacterEffects.gainTrait(SkillProficiencies.Survival),
    CharacterEffects.gainCharacterOption(SelectDarkGift),
    CharacterEffects.gainCharacterOption(ArtisansTools.SelectArtisansTools),
  ],
})

export const SpiritMediumPlusTwoPlusOne = Traits.defineTrait('background/spirit-medium/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Intelligence, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/spirit-medium/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.ConstitutionPlusTwo,
            AbilityScoreIncreases.IntelligencePlusTwo,
            AbilityScoreIncreases.WisdomPlusTwo,
          ],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/spirit-medium/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.ConstitutionPlusOne,
            AbilityScoreIncreases.IntelligencePlusOne,
            AbilityScoreIncreases.WisdomPlusOne,
          ],
        },
      })
    ),
  ],
})

export const SpiritMediumPlusOneToAll = Traits.defineTrait('background/spirit-medium/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Intelligence, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectSpiritMediumAbilityScores = CharacterOptions.selectTraitOption('background/spirit-medium/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [SpiritMediumPlusTwoPlusOne, SpiritMediumPlusOneToAll],
  },
})

export const SpiritMedium = Traits.defineTrait('background/spirit-medium', {
  name: 'Spirit Medium',
  description:
    "You spoke with the dead, or with something that answered in their place.\n\n**Ability Scores:** Constitution, Intelligence, Wisdom\n\n**Feat:** A Dark Gift feat of your choice (Gathered Whispers is recommended)\n\n**Skill Proficiencies:** Insight, Religion\n\n**Tool Proficiency:** One kind of Gaming Set\n\n**Starting Equipment:** Dagger, Gaming Set (same as above), Basket, Bell, 8 Candles, Ink, Ink Pen, Paper (5 sheets), Tinderbox, Traveler's Clothes, and 32 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSpiritMediumAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Religion),
    CharacterEffects.gainCharacterOption(SelectDarkGift),
    CharacterEffects.gainCharacterOption(Tools.SelectGamingSet),
  ],
})

export const AllRavenloftBackgroundEntities: Array<RulesetEntity> = [
  HauntedOne,
  Investigator,
  MistWanderer,
  SpiritMedium,
  HauntedOnePlusTwoPlusOne,
  HauntedOnePlusOneToAll,
  InvestigatorPlusTwoPlusOne,
  InvestigatorPlusOneToAll,
  MistWandererPlusTwoPlusOne,
  MistWandererPlusOneToAll,
  SpiritMediumPlusTwoPlusOne,
  SpiritMediumPlusOneToAll,
]
