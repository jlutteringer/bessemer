import { CharacterEffects, Traits, CharacterOptions, Attributes } from '@simulacrum/ruleset'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import * as AbilityScoreIncreases from '@simulacrum/ruleset-dnd5e/tag/ability-score-increase'
import * as ArtisansTools from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { Background } from '@simulacrum/ruleset-dnd5e/tag/background'
import * as Feats from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import * as Tools from '@simulacrum/ruleset-dnd5e/tag/tool'
import {
  AberrantDragonmark,
  MarkOfDetection,
  MarkOfFinding,
  MarkOfHandling,
  MarkOfHealing,
  MarkOfHospitality,
  MarkOfMaking,
  MarkOfPassage,
  MarkOfScribing,
  MarkOfSentinel,
  MarkOfShadow,
  MarkOfStorm,
  MarkOfWarding,
} from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/feat'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Patches } from '@bessemer/cornerstone'

export const AberrantHeirPlusTwoPlusOne = Traits.defineTrait('background/aberrant-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Constitution, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/aberrant-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/aberrant-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const AberrantHeirPlusOneToAll = Traits.defineTrait('background/aberrant-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Constitution, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectAberrantHeirAbilityScores = CharacterOptions.selectTraitOption('background/aberrant-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [AberrantHeirPlusTwoPlusOne, AberrantHeirPlusOneToAll],
  },
})

export const AberrantHeir = Traits.defineTrait('background/aberrant-heir', {
  name: 'Aberrant Heir',
  description:
    "You bear an aberrant dragonmark, which has brought you suspicion, fear, and perhaps the enmity of the dragonmarked houses.\n\n**Ability Scores:** Strength, Constitution, Charisma\n\n**Feat:** Aberrant Dragonmark\n\n**Skill Proficiencies:** History, Intimidation\n\n**Tool Proficiency:** Disguise Kit\n\n**Starting Equipment:** Dagger, Disguise Kit, Costume, Traveler's Clothes, and 16 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectAberrantHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.History),
    CharacterEffects.gainTrait(SkillProficiencies.Intimidation),
    CharacterEffects.gainTrait(AberrantDragonmark),
    CharacterEffects.gainTrait(Tools.DisguiseKit),
  ],
})

export const ArchaeologistPlusTwoPlusOne = Traits.defineTrait('background/archaeologist/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Intelligence, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/archaeologist/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/archaeologist/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const ArchaeologistPlusOneToAll = Traits.defineTrait('background/archaeologist/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Intelligence, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectArchaeologistAbilityScores = CharacterOptions.selectTraitOption('background/archaeologist/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [ArchaeologistPlusTwoPlusOne, ArchaeologistPlusOneToAll],
  },
})

export const Archaeologist = Traits.defineTrait('background/archaeologist', {
  name: 'Archaeologist',
  description:
    "You made a lifelong study of lost and fallen cultures, exploring their ruins and examining what they left behind.\n\n**Ability Scores:** Dexterity, Intelligence, Wisdom\n\n**Feat:** Skilled\n\n**Skill Proficiencies:** History, Survival\n\n**Tool Proficiency:** Cartographer's Tools\n\n**Starting Equipment:** Cartographer's Tools, Bullseye Lantern, Map, Map or Scroll Case, Shovel, Tent, Traveler's Clothes, and 17 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectArchaeologistAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.History),
    CharacterEffects.gainTrait(SkillProficiencies.Survival),
    CharacterEffects.gainTrait(Feats.Skilled),
    CharacterEffects.gainTrait(ArtisansTools.CartographersTools),
  ],
})

export const HouseAgentPlusTwoPlusOne = Traits.defineTrait('background/house-agent/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Intelligence, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-agent/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-agent/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HouseAgentPlusOneToAll = Traits.defineTrait('background/house-agent/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Intelligence, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseAgentAbilityScores = CharacterOptions.selectTraitOption('background/house-agent/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseAgentPlusTwoPlusOne, HouseAgentPlusOneToAll],
  },
})

export const HouseAgent = Traits.defineTrait('background/house-agent', {
  name: 'House Agent',
  description:
    "You served as the hands, feet, and eyes of a dragonmarked house, without having manifested a dragonmark yourself.\n\n**Ability Scores:** Strength, Intelligence, Charisma\n\n**Feat:** Lucky\n\n**Skill Proficiencies:** Investigation, Persuasion\n\n**Tool Proficiency:** one kind of Artisan's Tools\n\n**Starting Equipment:** Artisan's Tools (the kind chosen above), Fine Clothes, and 20 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseAgentAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Investigation),
    CharacterEffects.gainTrait(SkillProficiencies.Persuasion),
    CharacterEffects.gainTrait(Feats.Lucky),
    CharacterEffects.gainCharacterOption(ArtisansTools.SelectArtisansTools),
  ],
})

export const HouseCannithHeirPlusTwoPlusOne = Traits.defineTrait('background/house-cannith-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Dexterity, or Intelligence by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-cannith-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-cannith-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.IntelligencePlusOne],
        },
      })
    ),
  ],
})

export const HouseCannithHeirPlusOneToAll = Traits.defineTrait('background/house-cannith-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Dexterity, and Intelligence by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseCannithHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-cannith-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseCannithHeirPlusTwoPlusOne, HouseCannithHeirPlusOneToAll],
  },
})

export const HouseCannithHeir = Traits.defineTrait('background/house-cannith-heir', {
  name: 'House Cannith Heir',
  description:
    "You are a scion of the house that builds the wonders of the modern world, now divided between three rival barons.\n\n**Ability Scores:** Strength, Dexterity, Intelligence\n\n**Feat:** Mark of Making\n\n**Skill Proficiencies:** Investigation, Sleight of Hand\n\n**Tool Proficiency:** one kind of Artisan's Tools\n\n**Starting Equipment:** Artisan's Tools (the kind chosen above), Crowbar, Fine Clothes, 2 Pouches, and 17 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseCannithHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Investigation),
    CharacterEffects.gainTrait(SkillProficiencies.SleightOfHand),
    CharacterEffects.gainTrait(MarkOfMaking),
    CharacterEffects.gainCharacterOption(ArtisansTools.SelectArtisansTools),
  ],
})

export const HouseDeneithHeirPlusTwoPlusOne = Traits.defineTrait('background/house-deneith-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Constitution, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-deneith-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-deneith-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const HouseDeneithHeirPlusOneToAll = Traits.defineTrait('background/house-deneith-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Constitution, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseDeneithHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-deneith-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseDeneithHeirPlusTwoPlusOne, HouseDeneithHeirPlusOneToAll],
  },
})

export const HouseDeneithHeir = Traits.defineTrait('background/house-deneith-heir', {
  name: 'House Deneith Heir',
  description:
    "You were trained for combat, duty, and the law in a house of bodyguards, mercenaries, and marshals.\n\n**Ability Scores:** Strength, Constitution, Wisdom\n\n**Feat:** Mark of Sentinel\n\n**Skill Proficiencies:** Insight, Perception\n\n**Tool Proficiency:** one kind of Gaming Set\n\n**Starting Equipment:** Spear, Shortbow, 20 Arrows, Gaming Set (the kind chosen above), Fine Clothes, Healer's Kit, Quiver, and 1 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseDeneithHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(MarkOfSentinel),
    CharacterEffects.gainCharacterOption(Tools.SelectGamingSet),
  ],
})

export const HouseGhallandaHeirPlusTwoPlusOne = Traits.defineTrait('background/house-ghallanda-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-ghallanda-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-ghallanda-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HouseGhallandaHeirPlusOneToAll = Traits.defineTrait('background/house-ghallanda-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseGhallandaHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-ghallanda-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseGhallandaHeirPlusTwoPlusOne, HouseGhallandaHeirPlusOneToAll],
  },
})

export const HouseGhallandaHeir = Traits.defineTrait('background/house-ghallanda-heir', {
  name: 'House Ghallanda Heir',
  description:
    "You grew up among the comforts, conversation, and fine food of a house of innkeepers.\n\n**Ability Scores:** Dexterity, Wisdom, Charisma\n\n**Feat:** Mark of Hospitality\n\n**Skill Proficiencies:** Insight, Persuasion\n\n**Tool Proficiency:** Cook's Utensils\n\n**Starting Equipment:** Cook's Utensils, Fine Clothes, Iron Pot, Lamp, Oil (5 flasks), Perfume, and 26 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseGhallandaHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Persuasion),
    CharacterEffects.gainTrait(MarkOfHospitality),
    CharacterEffects.gainTrait(ArtisansTools.CooksUtensils),
  ],
})

export const HouseJorascoHeirPlusTwoPlusOne = Traits.defineTrait('background/house-jorasco-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Constitution, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-jorasco-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-jorasco-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const HouseJorascoHeirPlusOneToAll = Traits.defineTrait('background/house-jorasco-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Constitution, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseJorascoHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-jorasco-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseJorascoHeirPlusTwoPlusOne, HouseJorascoHeirPlusOneToAll],
  },
})

export const HouseJorascoHeir = Traits.defineTrait('background/house-jorasco-heir', {
  name: 'House Jorasco Heir',
  description:
    "You learned to fight illness and injury, by magic and by medicine, in a house that is always paid for its healing.\n\n**Ability Scores:** Dexterity, Constitution, Wisdom\n\n**Feat:** Mark of Healing\n\n**Skill Proficiencies:** Medicine, Stealth\n\n**Tool Proficiency:** Herbalism Kit\n\n**Starting Equipment:** Herbalism Kit, Fine Clothes, Healer's Kit, and 25 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseJorascoHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Medicine),
    CharacterEffects.gainTrait(SkillProficiencies.Stealth),
    CharacterEffects.gainTrait(MarkOfHealing),
    CharacterEffects.gainTrait(Tools.HerbalismKit),
  ],
})

export const HouseKundarakHeirPlusTwoPlusOne = Traits.defineTrait('background/house-kundarak-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Constitution, or Intelligence by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-kundarak-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.StrengthPlusTwo,
            AbilityScoreIncreases.ConstitutionPlusTwo,
            AbilityScoreIncreases.IntelligencePlusTwo,
          ],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-kundarak-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.StrengthPlusOne,
            AbilityScoreIncreases.ConstitutionPlusOne,
            AbilityScoreIncreases.IntelligencePlusOne,
          ],
        },
      })
    ),
  ],
})

export const HouseKundarakHeirPlusOneToAll = Traits.defineTrait('background/house-kundarak-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Constitution, and Intelligence by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseKundarakHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-kundarak-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseKundarakHeirPlusTwoPlusOne, HouseKundarakHeirPlusOneToAll],
  },
})

export const HouseKundarakHeir = Traits.defineTrait('background/house-kundarak-heir', {
  name: 'House Kundarak Heir',
  description:
    "You belong to a proud Mror Holds family that safeguards the valuables of Khorvaire.\n\n**Ability Scores:** Strength, Constitution, Intelligence\n\n**Feat:** Mark of Warding\n\n**Skill Proficiencies:** Arcana, Investigation\n\n**Tool Proficiency:** Thieves' Tools\n\n**Starting Equipment:** Thieves' Tools, Fine Clothes, and 10 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseKundarakHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Arcana),
    CharacterEffects.gainTrait(SkillProficiencies.Investigation),
    CharacterEffects.gainTrait(MarkOfWarding),
    CharacterEffects.gainTrait(Tools.ThievesTools),
  ],
})

export const HouseLyrandarHeirPlusTwoPlusOne = Traits.defineTrait('background/house-lyrandar-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Dexterity, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-lyrandar-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-lyrandar-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HouseLyrandarHeirPlusOneToAll = Traits.defineTrait('background/house-lyrandar-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Dexterity, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseLyrandarHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-lyrandar-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseLyrandarHeirPlusTwoPlusOne, HouseLyrandarHeirPlusOneToAll],
  },
})

export const HouseLyrandarHeir = Traits.defineTrait('background/house-lyrandar-heir', {
  name: 'House Lyrandar Heir',
  description:
    "Sea and sky are the dominion of your house, whose heirs sail ships, call rain, and crew the new airships.\n\n**Ability Scores:** Strength, Dexterity, Charisma\n\n**Feat:** Mark of Storm\n\n**Skill Proficiencies:** Acrobatics, Nature\n\n**Tool Proficiency:** Navigator's Tools\n\n**Starting Equipment:** Navigator's Tools, Fine Clothes, and 10 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseLyrandarHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Acrobatics),
    CharacterEffects.gainTrait(SkillProficiencies.Nature),
    CharacterEffects.gainTrait(MarkOfStorm),
    CharacterEffects.gainTrait(Tools.NavigatorsTools),
  ],
})

export const HouseMedaniHeirPlusTwoPlusOne = Traits.defineTrait('background/house-medani-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Intelligence, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-medani-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-medani-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const HouseMedaniHeirPlusOneToAll = Traits.defineTrait('background/house-medani-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Intelligence, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseMedaniHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-medani-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseMedaniHeirPlusTwoPlusOne, HouseMedaniHeirPlusOneToAll],
  },
})

export const HouseMedaniHeir = Traits.defineTrait('background/house-medani-heir', {
  name: 'House Medani Heir',
  description:
    'You learned to see through schemes and plots, and to stop threats to your clients before they become dangers.\n\n**Ability Scores:** Dexterity, Intelligence, Wisdom\n\n**Feat:** Mark of Detection\n\n**Skill Proficiencies:** Insight, Investigation\n\n**Tool Proficiency:** Disguise Kit\n\n**Starting Equipment:** Disguise Kit, Fine Clothes, and 10 GP; or 50 GP',
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseMedaniHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Investigation),
    CharacterEffects.gainTrait(MarkOfDetection),
    CharacterEffects.gainTrait(Tools.DisguiseKit),
  ],
})

export const HouseOrienHeirPlusTwoPlusOne = Traits.defineTrait('background/house-orien-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Constitution, or Intelligence by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-orien-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.DexterityPlusTwo,
            AbilityScoreIncreases.ConstitutionPlusTwo,
            AbilityScoreIncreases.IntelligencePlusTwo,
          ],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-orien-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.DexterityPlusOne,
            AbilityScoreIncreases.ConstitutionPlusOne,
            AbilityScoreIncreases.IntelligencePlusOne,
          ],
        },
      })
    ),
  ],
})

export const HouseOrienHeirPlusOneToAll = Traits.defineTrait('background/house-orien-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Constitution, and Intelligence by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseOrienHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-orien-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseOrienHeirPlusTwoPlusOne, HouseOrienHeirPlusOneToAll],
  },
})

export const HouseOrienHeir = Traits.defineTrait('background/house-orien-heir', {
  name: 'House Orien Heir',
  description:
    "Your house runs the couriers, trade roads, and lightning rails of Khorvaire, and works to mend the routes the war cut.\n\n**Ability Scores:** Dexterity, Constitution, Intelligence\n\n**Feat:** Mark of Passage\n\n**Skill Proficiencies:** Acrobatics, Athletics\n\n**Tool Proficiency:** Cartographer's Tools\n\n**Starting Equipment:** Cartographer's Tools, Fine Clothes, Map, Map or Scroll Case, and 18 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseOrienHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Acrobatics),
    CharacterEffects.gainTrait(SkillProficiencies.Athletics),
    CharacterEffects.gainTrait(MarkOfPassage),
    CharacterEffects.gainTrait(ArtisansTools.CartographersTools),
  ],
})

export const HousePhiarlanHeirPlusTwoPlusOne = Traits.defineTrait('background/house-phiarlan-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-phiarlan-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-phiarlan-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HousePhiarlanHeirPlusOneToAll = Traits.defineTrait('background/house-phiarlan-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHousePhiarlanHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-phiarlan-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HousePhiarlanHeirPlusTwoPlusOne, HousePhiarlanHeirPlusOneToAll],
  },
})

export const HousePhiarlanHeir = Traits.defineTrait('background/house-phiarlan-heir', {
  name: 'House Phiarlan Heir',
  description:
    'You grew up among artists and spies who hold knowledge to be the greatest treasure.\n\n**Ability Scores:** Dexterity, Wisdom, Charisma\n\n**Feat:** Mark of Shadow\n\n**Skill Proficiencies:** Deception, Stealth\n\n**Tool Proficiency:** Disguise Kit\n\n**Starting Equipment:** Disguise Kit, Fine Clothes, and 10 GP; or 50 GP',
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHousePhiarlanHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Deception),
    CharacterEffects.gainTrait(SkillProficiencies.Stealth),
    CharacterEffects.gainTrait(MarkOfShadow),
    CharacterEffects.gainTrait(Tools.DisguiseKit),
  ],
})

export const HouseSivisHeirPlusTwoPlusOne = Traits.defineTrait('background/house-sivis-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Intelligence, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-sivis-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-sivis-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HouseSivisHeirPlusOneToAll = Traits.defineTrait('background/house-sivis-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Intelligence, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseSivisHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-sivis-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseSivisHeirPlusTwoPlusOne, HouseSivisHeirPlusOneToAll],
  },
})

export const HouseSivisHeir = Traits.defineTrait('background/house-sivis-heir', {
  name: 'House Sivis Heir',
  description:
    "Your family keeps the lines of communication that bind civilization, and wields subtle influence behind the scenes.\n\n**Ability Scores:** Intelligence, Wisdom, Charisma\n\n**Feat:** Mark of Scribing\n\n**Skill Proficiencies:** History, Perception\n\n**Tool Proficiency:** Calligrapher's Supplies\n\n**Starting Equipment:** Calligrapher's Supplies, Fine Clothes, Ink, 5 Ink Pens, Paper (30 sheets), Parchment (9 sheets), and 8 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseSivisHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.History),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(MarkOfScribing),
    CharacterEffects.gainTrait(ArtisansTools.CalligraphersSupplies),
  ],
})

export const HouseTharashkHeirPlusTwoPlusOne = Traits.defineTrait('background/house-tharashk-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Intelligence, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-tharashk-heir/ability-scores/select-plus-two', {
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
      CharacterOptions.selectTraitOption('background/house-tharashk-heir/ability-scores/select-plus-one', {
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

export const HouseTharashkHeirPlusOneToAll = Traits.defineTrait('background/house-tharashk-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Intelligence, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseTharashkHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-tharashk-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseTharashkHeirPlusTwoPlusOne, HouseTharashkHeirPlusOneToAll],
  },
})

export const HouseTharashkHeir = Traits.defineTrait('background/house-tharashk-heir', {
  name: 'House Tharashk Heir',
  description:
    "You learned self-reliance early in a young house of hunters, who study their quarry and exploit its weaknesses.\n\n**Ability Scores:** Constitution, Intelligence, Wisdom\n\n**Feat:** Mark of Finding\n\n**Skill Proficiencies:** Perception, Survival\n\n**Tool Proficiency:** one kind of Gaming Set\n\n**Starting Equipment:** Gaming Set (the kind chosen above), Climber's Kit, Fine Clothes, Hunting Trap, Manacles, and 2 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseTharashkHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(SkillProficiencies.Survival),
    CharacterEffects.gainTrait(MarkOfFinding),
    CharacterEffects.gainCharacterOption(Tools.SelectGamingSet),
  ],
})

export const HouseThuranniHeirPlusTwoPlusOne = Traits.defineTrait('background/house-thuranni-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Intelligence, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-thuranni-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-thuranni-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HouseThuranniHeirPlusOneToAll = Traits.defineTrait('background/house-thuranni-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Intelligence, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseThuranniHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-thuranni-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseThuranniHeirPlusTwoPlusOne, HouseThuranniHeirPlusOneToAll],
  },
})

export const HouseThuranniHeir = Traits.defineTrait('background/house-thuranni-heir', {
  name: 'House Thuranni Heir',
  description:
    'You belong to a young house of artists and spies that watches its members closely.\n\n**Ability Scores:** Dexterity, Intelligence, Charisma\n\n**Feat:** Mark of Shadow\n\n**Skill Proficiencies:** Performance, Stealth\n\n**Tool Proficiency:** one kind of Musical Instrument\n\n**Starting Equipment:** Musical Instrument (the kind chosen above), Costume, Fine Clothes, and 13 GP; or 50 GP',
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseThuranniHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Performance),
    CharacterEffects.gainTrait(SkillProficiencies.Stealth),
    CharacterEffects.gainTrait(MarkOfShadow),
    CharacterEffects.gainCharacterOption(Tools.SelectMusicalInstrument),
  ],
})

export const HouseVadalisHeirPlusTwoPlusOne = Traits.defineTrait('background/house-vadalis-heir/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-vadalis-heir/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/house-vadalis-heir/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HouseVadalisHeirPlusOneToAll = Traits.defineTrait('background/house-vadalis-heir/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHouseVadalisHeirAbilityScores = CharacterOptions.selectTraitOption('background/house-vadalis-heir/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HouseVadalisHeirPlusTwoPlusOne, HouseVadalisHeirPlusOneToAll],
  },
})

export const HouseVadalisHeir = Traits.defineTrait('background/house-vadalis-heir', {
  name: 'House Vadalis Heir',
  description:
    'You were raised to respect family and nature, and your insight into beasts helps you see through people.\n\n**Ability Scores:** Constitution, Wisdom, Charisma\n\n**Feat:** Mark of Handling\n\n**Skill Proficiencies:** Animal Handling, Nature\n\n**Tool Proficiency:** Herbalism Kit\n\n**Starting Equipment:** Herbalism Kit, Fine Clothes, Net, and 29 GP; or 50 GP',
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHouseVadalisHeirAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.AnimalHandling),
    CharacterEffects.gainTrait(SkillProficiencies.Nature),
    CharacterEffects.gainTrait(MarkOfHandling),
    CharacterEffects.gainTrait(Tools.HerbalismKit),
  ],
})

export const InquisitivePlusTwoPlusOne = Traits.defineTrait('background/inquisitive/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Intelligence, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/inquisitive/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.ConstitutionPlusTwo,
            AbilityScoreIncreases.IntelligencePlusTwo,
            AbilityScoreIncreases.CharismaPlusTwo,
          ],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/inquisitive/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.ConstitutionPlusOne,
            AbilityScoreIncreases.IntelligencePlusOne,
            AbilityScoreIncreases.CharismaPlusOne,
          ],
        },
      })
    ),
  ],
})

export const InquisitivePlusOneToAll = Traits.defineTrait('background/inquisitive/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Intelligence, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectInquisitiveAbilityScores = CharacterOptions.selectTraitOption('background/inquisitive/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [InquisitivePlusTwoPlusOne, InquisitivePlusOneToAll],
  },
})

export const Inquisitive = Traits.defineTrait('background/inquisitive', {
  name: 'Inquisitive',
  description:
    "You honed your talent for deduction by solving crimes, finding the missing, and unearthing conspiracies.\n\n**Ability Scores:** Constitution, Intelligence, Charisma\n\n**Feat:** Alert\n\n**Skill Proficiencies:** Insight, Investigation\n\n**Tool Proficiency:** Thieves' Tools\n\n**Starting Equipment:** Thieves' Tools, Bullseye Lantern, Crowbar, Oil (10 flasks), Traveler's Clothes, and 10 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectInquisitiveAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Investigation),
    CharacterEffects.gainTrait(Feats.Alert),
    CharacterEffects.gainTrait(Tools.ThievesTools),
  ],
})

const AbilityScoreIncreaseTraits = [
  AberrantHeirPlusTwoPlusOne,
  AberrantHeirPlusOneToAll,
  ArchaeologistPlusTwoPlusOne,
  ArchaeologistPlusOneToAll,
  HouseAgentPlusTwoPlusOne,
  HouseAgentPlusOneToAll,
  HouseCannithHeirPlusTwoPlusOne,
  HouseCannithHeirPlusOneToAll,
  HouseDeneithHeirPlusTwoPlusOne,
  HouseDeneithHeirPlusOneToAll,
  HouseGhallandaHeirPlusTwoPlusOne,
  HouseGhallandaHeirPlusOneToAll,
  HouseJorascoHeirPlusTwoPlusOne,
  HouseJorascoHeirPlusOneToAll,
  HouseKundarakHeirPlusTwoPlusOne,
  HouseKundarakHeirPlusOneToAll,
  HouseLyrandarHeirPlusTwoPlusOne,
  HouseLyrandarHeirPlusOneToAll,
  HouseMedaniHeirPlusTwoPlusOne,
  HouseMedaniHeirPlusOneToAll,
  HouseOrienHeirPlusTwoPlusOne,
  HouseOrienHeirPlusOneToAll,
  HousePhiarlanHeirPlusTwoPlusOne,
  HousePhiarlanHeirPlusOneToAll,
  HouseSivisHeirPlusTwoPlusOne,
  HouseSivisHeirPlusOneToAll,
  HouseTharashkHeirPlusTwoPlusOne,
  HouseTharashkHeirPlusOneToAll,
  HouseThuranniHeirPlusTwoPlusOne,
  HouseThuranniHeirPlusOneToAll,
  HouseVadalisHeirPlusTwoPlusOne,
  HouseVadalisHeirPlusOneToAll,
  InquisitivePlusTwoPlusOne,
  InquisitivePlusOneToAll,
]

export const AllEberronBackgroundEntities: Array<RulesetEntity> = [
  AberrantHeir,
  Archaeologist,
  HouseAgent,
  HouseCannithHeir,
  HouseDeneithHeir,
  HouseGhallandaHeir,
  HouseJorascoHeir,
  HouseKundarakHeir,
  HouseLyrandarHeir,
  HouseMedaniHeir,
  HouseOrienHeir,
  HousePhiarlanHeir,
  HouseSivisHeir,
  HouseTharashkHeir,
  HouseThuranniHeir,
  HouseVadalisHeir,
  Inquisitive,
  ...AbilityScoreIncreaseTraits,
]
