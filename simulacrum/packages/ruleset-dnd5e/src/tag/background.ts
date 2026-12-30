import { Tags, CharacterEffects, Traits, Attributes } from '@simulacrum/ruleset'
import { CharacterOptions } from '@simulacrum/ruleset'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import * as ArtisansTools from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import * as Tools from '@simulacrum/ruleset-dnd5e/tag/tool'
import * as Feats from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as AbilityScoreIncreases from '@simulacrum/ruleset-dnd5e/tag/ability-score-increase'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Patches } from '@bessemer/cornerstone'

export const Background = Tags.defineTraitTag('background', { name: 'Background' })

export const SelectBackground = CharacterOptions.selectTraitOption('background/select', {
  name: 'Background',
  filter: { tags: [Background] },
})

export const AcolytePlusTwoPlusOne = Traits.defineTrait('background/acolyte/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Intelligence, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/acolyte/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/acolyte/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const AcolytePlusOneToAll = Traits.defineTrait('background/acolyte/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Intelligence, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectAcolyteAbilityScores = CharacterOptions.selectTraitOption('background/acolyte/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [AcolytePlusTwoPlusOne, AcolytePlusOneToAll],
  },
})

export const Acolyte = Traits.defineTrait('background/acolyte', {
  name: 'Acolyte',
  description:
    "You devoted yourself to service in a temple, learning sacred rites and channeling a sliver of divine power.\n\n**Ability Scores:** Intelligence, Wisdom, Charisma\n\n**Feat:** Magic Initiate (Cleric)\n\n**Skill Proficiencies:** Insight, Religion\n\n**Tool Proficiency:** Calligrapher's Supplies\n\n**Starting Equipment:** Calligrapher's Supplies, Book (prayers), Holy Symbol, Parchment (10 sheets), Robe, and 8 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectAcolyteAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Religion),
    CharacterEffects.gainTrait(Feats.MagicInitiateCleric),
    CharacterEffects.gainTrait(ArtisansTools.CalligraphersSupplies),
  ],
})

export const ArtisanPlusTwoPlusOne = Traits.defineTrait('background/artisan/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Dexterity, or Intelligence by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/artisan/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/artisan/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.IntelligencePlusOne],
        },
      })
    ),
  ],
})

export const ArtisanPlusOneToAll = Traits.defineTrait('background/artisan/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Dexterity, and Intelligence by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectArtisanAbilityScores = CharacterOptions.selectTraitOption('background/artisan/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [ArtisanPlusTwoPlusOne, ArtisanPlusOneToAll],
  },
})

export const Artisan = Traits.defineTrait('background/artisan', {
  name: 'Artisan',
  description:
    "You began as an apprentice to a crafter, learning to make fine goods and to deal with demanding customers.\n\n**Ability Scores:** Strength, Dexterity, Intelligence\n\n**Feat:** Crafter\n\n**Skill Proficiencies:** Investigation, Persuasion\n\n**Tool Proficiency:** one kind of Artisan's Tools\n\n**Starting Equipment:** Artisan's Tools (the kind chosen above), 2 Pouches, Traveler's Clothes, and 32 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectArtisanAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Investigation),
    CharacterEffects.gainTrait(SkillProficiencies.Persuasion),
    CharacterEffects.gainTrait(Feats.Crafter),
    CharacterEffects.gainCharacterOption(ArtisansTools.SelectArtisansTools),
  ],
})

export const CharlatanPlusTwoPlusOne = Traits.defineTrait('background/charlatan/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Constitution, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/charlatan/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/charlatan/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const CharlatanPlusOneToAll = Traits.defineTrait('background/charlatan/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Constitution, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectCharlatanAbilityScores = CharacterOptions.selectTraitOption('background/charlatan/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [CharlatanPlusTwoPlusOne, CharlatanPlusOneToAll],
  },
})

export const Charlatan = Traits.defineTrait('background/charlatan', {
  name: 'Charlatan',
  description:
    'You made your way in taverns and back alleys, selling forgeries, false remedies, and tall tales to the gullible.\n\n**Ability Scores:** Dexterity, Constitution, Charisma\n\n**Feat:** Skilled\n\n**Skill Proficiencies:** Deception, Sleight of Hand\n\n**Tool Proficiency:** Forgery Kit\n\n**Starting Equipment:** Forgery Kit, Costume, Fine Clothes, and 15 GP; or 50 GP',
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectCharlatanAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Deception),
    CharacterEffects.gainTrait(SkillProficiencies.SleightOfHand),
    CharacterEffects.gainTrait(Feats.Skilled),
    CharacterEffects.gainTrait(Tools.ForgeryKit),
  ],
})

export const CriminalPlusTwoPlusOne = Traits.defineTrait('background/criminal/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Constitution, or Intelligence by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/criminal/ability-scores/select-plus-two', {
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
      CharacterOptions.selectTraitOption('background/criminal/ability-scores/select-plus-one', {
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

export const CriminalPlusOneToAll = Traits.defineTrait('background/criminal/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Constitution, and Intelligence by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectCriminalAbilityScores = CharacterOptions.selectTraitOption('background/criminal/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [CriminalPlusTwoPlusOne, CriminalPlusOneToAll],
  },
})

export const Criminal = Traits.defineTrait('background/criminal', {
  name: 'Criminal',
  description:
    "You earned your coin in dark alleys, cutting purses and burgling shops, perhaps as part of a thieves' guild.\n\n**Ability Scores:** Dexterity, Constitution, Intelligence\n\n**Feat:** Alert\n\n**Skill Proficiencies:** Sleight of Hand, Stealth\n\n**Tool Proficiency:** Thieves' Tools\n\n**Starting Equipment:** 2 Daggers, Thieves' Tools, Crowbar, 2 Pouches, Traveler's Clothes, and 16 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectCriminalAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.SleightOfHand),
    CharacterEffects.gainTrait(SkillProficiencies.Stealth),
    CharacterEffects.gainTrait(Feats.Alert),
    CharacterEffects.gainTrait(Tools.ThievesTools),
  ],
})

export const EntertainerPlusTwoPlusOne = Traits.defineTrait('background/entertainer/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Dexterity, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/entertainer/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/entertainer/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const EntertainerPlusOneToAll = Traits.defineTrait('background/entertainer/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Dexterity, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectEntertainerAbilityScores = CharacterOptions.selectTraitOption('background/entertainer/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [EntertainerPlusTwoPlusOne, EntertainerPlusOneToAll],
  },
})

export const Entertainer = Traits.defineTrait('background/entertainer', {
  name: 'Entertainer',
  description:
    "You spent your youth with traveling fairs and carnivals, learning to perform and to hold a crowd.\n\n**Ability Scores:** Strength, Dexterity, Charisma\n\n**Feat:** Musician\n\n**Skill Proficiencies:** Acrobatics, Performance\n\n**Tool Proficiency:** one kind of Musical Instrument\n\n**Starting Equipment:** Musical Instrument (the kind chosen above), 2 Costumes, Mirror, Perfume, Traveler's Clothes, and 11 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectEntertainerAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Acrobatics),
    CharacterEffects.gainTrait(SkillProficiencies.Performance),
    CharacterEffects.gainTrait(Feats.Musician),
    CharacterEffects.gainCharacterOption(Tools.SelectMusicalInstrument),
  ],
})

export const FarmerPlusTwoPlusOne = Traits.defineTrait('background/farmer/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Constitution, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/farmer/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/farmer/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const FarmerPlusOneToAll = Traits.defineTrait('background/farmer/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Constitution, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectFarmerAbilityScores = CharacterOptions.selectTraitOption('background/farmer/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [FarmerPlusTwoPlusOne, FarmerPlusOneToAll],
  },
})

export const Farmer = Traits.defineTrait('background/farmer', {
  name: 'Farmer',
  description:
    "You grew up close to the land, tending crops and animals and learning patience and hardiness.\n\n**Ability Scores:** Strength, Constitution, Wisdom\n\n**Feat:** Tough\n\n**Skill Proficiencies:** Animal Handling, Nature\n\n**Tool Proficiency:** Carpenter's Tools\n\n**Starting Equipment:** Sickle, Carpenter's Tools, Healer's Kit, Iron Pot, Shovel, Traveler's Clothes, and 30 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectFarmerAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.AnimalHandling),
    CharacterEffects.gainTrait(SkillProficiencies.Nature),
    CharacterEffects.gainTrait(Feats.Tough),
    CharacterEffects.gainTrait(ArtisansTools.CarpentersTools),
  ],
})

export const GuardPlusTwoPlusOne = Traits.defineTrait('background/guard/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Intelligence, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/guard/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/guard/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const GuardPlusOneToAll = Traits.defineTrait('background/guard/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Intelligence, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectGuardAbilityScores = CharacterOptions.selectTraitOption('background/guard/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [GuardPlusTwoPlusOne, GuardPlusOneToAll],
  },
})

export const Guard = Traits.defineTrait('background/guard', {
  name: 'Guard',
  description:
    "You stood watch on walls and gates, trained to spot trouble and to keep an eye on the crowd.\n\n**Ability Scores:** Strength, Intelligence, Wisdom\n\n**Feat:** Alert\n\n**Skill Proficiencies:** Athletics, Perception\n\n**Tool Proficiency:** one kind of Gaming Set\n\n**Starting Equipment:** Spear, Light Crossbow, 20 Bolts, Gaming Set (the kind chosen above), Hooded Lantern, Manacles, Quiver, Traveler's Clothes, and 12 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectGuardAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Athletics),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(Feats.Alert),
    CharacterEffects.gainCharacterOption(Tools.SelectGamingSet),
  ],
})

export const GuidePlusTwoPlusOne = Traits.defineTrait('background/guide/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Constitution, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/guide/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/guide/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const GuidePlusOneToAll = Traits.defineTrait('background/guide/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Constitution, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectGuideAbilityScores = CharacterOptions.selectTraitOption('background/guide/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [GuidePlusTwoPlusOne, GuidePlusOneToAll],
  },
})

export const Guide = Traits.defineTrait('background/guide', {
  name: 'Guide',
  description:
    "You came of age outdoors, far from settled lands, leading others through the wilds and learning nature's magic.\n\n**Ability Scores:** Dexterity, Constitution, Wisdom\n\n**Feat:** Magic Initiate (Druid)\n\n**Skill Proficiencies:** Stealth, Survival\n\n**Tool Proficiency:** Cartographer's Tools\n\n**Starting Equipment:** Shortbow, 20 Arrows, Cartographer's Tools, Bedroll, Quiver, Tent, Traveler's Clothes, and 3 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectGuideAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Stealth),
    CharacterEffects.gainTrait(SkillProficiencies.Survival),
    CharacterEffects.gainTrait(Feats.MagicInitiateDruid),
    CharacterEffects.gainTrait(ArtisansTools.CartographersTools),
  ],
})

export const HermitPlusTwoPlusOne = Traits.defineTrait('background/hermit/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/hermit/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/hermit/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HermitPlusOneToAll = Traits.defineTrait('background/hermit/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectHermitAbilityScores = CharacterOptions.selectTraitOption('background/hermit/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [HermitPlusTwoPlusOne, HermitPlusOneToAll],
  },
})

export const Hermit = Traits.defineTrait('background/hermit', {
  name: 'Hermit',
  description:
    "You spent your early years in seclusion, tending to others with herbal remedies and pondering the mysteries of creation.\n\n**Ability Scores:** Constitution, Wisdom, Charisma\n\n**Feat:** Healer\n\n**Skill Proficiencies:** Medicine, Religion\n\n**Tool Proficiency:** Herbalism Kit\n\n**Starting Equipment:** Quarterstaff, Herbalism Kit, Bedroll, Book (philosophy), Lamp, Oil (3 flasks), Traveler's Clothes, and 16 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHermitAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Medicine),
    CharacterEffects.gainTrait(SkillProficiencies.Religion),
    CharacterEffects.gainTrait(Feats.Healer),
    CharacterEffects.gainTrait(Tools.HerbalismKit),
  ],
})

export const MerchantPlusTwoPlusOne = Traits.defineTrait('background/merchant/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Intelligence, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/merchant/ability-scores/select-plus-two', {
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
      CharacterOptions.selectTraitOption('background/merchant/ability-scores/select-plus-one', {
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

export const MerchantPlusOneToAll = Traits.defineTrait('background/merchant/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Intelligence, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectMerchantAbilityScores = CharacterOptions.selectTraitOption('background/merchant/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [MerchantPlusTwoPlusOne, MerchantPlusOneToAll],
  },
})

export const Merchant = Traits.defineTrait('background/merchant', {
  name: 'Merchant',
  description:
    "You were apprenticed to a trader or caravan master, learning to haggle, move goods, and find the next opportunity.\n\n**Ability Scores:** Constitution, Intelligence, Charisma\n\n**Feat:** Lucky\n\n**Skill Proficiencies:** Animal Handling, Persuasion\n\n**Tool Proficiency:** Navigator's Tools\n\n**Starting Equipment:** Navigator's Tools, 2 Pouches, Traveler's Clothes, and 22 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectMerchantAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.AnimalHandling),
    CharacterEffects.gainTrait(SkillProficiencies.Persuasion),
    CharacterEffects.gainTrait(Feats.Lucky),
    CharacterEffects.gainTrait(Tools.NavigatorsTools),
  ],
})

export const NoblePlusTwoPlusOne = Traits.defineTrait('background/noble/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Intelligence, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/noble/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/noble/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const NoblePlusOneToAll = Traits.defineTrait('background/noble/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Intelligence, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectNobleAbilityScores = CharacterOptions.selectTraitOption('background/noble/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [NoblePlusTwoPlusOne, NoblePlusOneToAll],
  },
})

export const Noble = Traits.defineTrait('background/noble', {
  name: 'Noble',
  description:
    'You were raised in a castle among wealth, power, and privilege, taught to lead and to carry your family name.\n\n**Ability Scores:** Strength, Intelligence, Charisma\n\n**Feat:** Skilled\n\n**Skill Proficiencies:** History, Persuasion\n\n**Tool Proficiency:** one kind of Gaming Set\n\n**Starting Equipment:** Gaming Set (the kind chosen above), Fine Clothes, Perfume, and 29 GP; or 50 GP',
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectNobleAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.History),
    CharacterEffects.gainTrait(SkillProficiencies.Persuasion),
    CharacterEffects.gainTrait(Feats.Skilled),
    CharacterEffects.gainCharacterOption(Tools.SelectGamingSet),
  ],
})

export const SagePlusTwoPlusOne = Traits.defineTrait('background/sage/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Intelligence, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/sage/ability-scores/select-plus-two', {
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
      CharacterOptions.selectTraitOption('background/sage/ability-scores/select-plus-one', {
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

export const SagePlusOneToAll = Traits.defineTrait('background/sage/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Intelligence, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectSageAbilityScores = CharacterOptions.selectTraitOption('background/sage/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [SagePlusTwoPlusOne, SagePlusOneToAll],
  },
})

export const Sage = Traits.defineTrait('background/sage', {
  name: 'Sage',
  description:
    "You spent your formative years among manuscripts and libraries, studying lore and the rudiments of magic.\n\n**Ability Scores:** Constitution, Intelligence, Wisdom\n\n**Feat:** Magic Initiate (Wizard)\n\n**Skill Proficiencies:** Arcana, History\n\n**Tool Proficiency:** Calligrapher's Supplies\n\n**Starting Equipment:** Quarterstaff, Calligrapher's Supplies, Book (history), Parchment (8 sheets), Robe, and 8 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSageAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Arcana),
    CharacterEffects.gainTrait(SkillProficiencies.History),
    CharacterEffects.gainTrait(Feats.MagicInitiateWizard),
    CharacterEffects.gainTrait(ArtisansTools.CalligraphersSupplies),
  ],
})

export const SailorPlusTwoPlusOne = Traits.defineTrait('background/sailor/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Dexterity, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/sailor/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/sailor/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const SailorPlusOneToAll = Traits.defineTrait('background/sailor/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Dexterity, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectSailorAbilityScores = CharacterOptions.selectTraitOption('background/sailor/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [SailorPlusTwoPlusOne, SailorPlusOneToAll],
  },
})

export const Sailor = Traits.defineTrait('background/sailor', {
  name: 'Sailor',
  description:
    "You lived as a seafarer, weathering storms and brawling in port taverns.\n\n**Ability Scores:** Strength, Dexterity, Wisdom\n\n**Feat:** Tavern Brawler\n\n**Skill Proficiencies:** Acrobatics, Perception\n\n**Tool Proficiency:** Navigator's Tools\n\n**Starting Equipment:** Dagger, Navigator's Tools, Rope, Traveler's Clothes, and 20 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSailorAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Acrobatics),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(Feats.TavernBrawler),
    CharacterEffects.gainTrait(Tools.NavigatorsTools),
  ],
})

export const ScribePlusTwoPlusOne = Traits.defineTrait('background/scribe/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Intelligence, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/scribe/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/scribe/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const ScribePlusOneToAll = Traits.defineTrait('background/scribe/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Intelligence, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectScribeAbilityScores = CharacterOptions.selectTraitOption('background/scribe/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [ScribePlusTwoPlusOne, ScribePlusOneToAll],
  },
})

export const Scribe = Traits.defineTrait('background/scribe', {
  name: 'Scribe',
  description:
    "You spent years copying texts in a scriptorium or government office, with an eye for detail and error.\n\n**Ability Scores:** Dexterity, Intelligence, Wisdom\n\n**Feat:** Skilled\n\n**Skill Proficiencies:** Investigation, Perception\n\n**Tool Proficiency:** Calligrapher's Supplies\n\n**Starting Equipment:** Calligrapher's Supplies, Fine Clothes, Lamp, Oil (3 flasks), Parchment (12 sheets), and 23 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectScribeAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Investigation),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(Feats.Skilled),
    CharacterEffects.gainTrait(ArtisansTools.CalligraphersSupplies),
  ],
})

export const SoldierPlusTwoPlusOne = Traits.defineTrait('background/soldier/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Dexterity, or Constitution by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/soldier/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/soldier/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.ConstitutionPlusOne],
        },
      })
    ),
  ],
})

export const SoldierPlusOneToAll = Traits.defineTrait('background/soldier/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Dexterity, and Constitution by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectSoldierAbilityScores = CharacterOptions.selectTraitOption('background/soldier/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [SoldierPlusTwoPlusOne, SoldierPlusOneToAll],
  },
})

export const Soldier = Traits.defineTrait('background/soldier', {
  name: 'Soldier',
  description:
    "You trained for war from a young age, learning to survive on the battlefield and to strike hard.\n\n**Ability Scores:** Strength, Dexterity, Constitution\n\n**Feat:** Savage Attacker\n\n**Skill Proficiencies:** Athletics, Intimidation\n\n**Tool Proficiency:** one kind of Gaming Set\n\n**Starting Equipment:** Spear, Shortbow, 20 Arrows, Gaming Set (the kind chosen above), Healer's Kit, Quiver, Traveler's Clothes, and 14 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSoldierAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Athletics),
    CharacterEffects.gainTrait(SkillProficiencies.Intimidation),
    CharacterEffects.gainTrait(Feats.SavageAttacker),
    CharacterEffects.gainCharacterOption(Tools.SelectGamingSet),
  ],
})

export const WayfarerPlusTwoPlusOne = Traits.defineTrait('background/wayfarer/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/wayfarer/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/wayfarer/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const WayfarerPlusOneToAll = Traits.defineTrait('background/wayfarer/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SelectWayfarerAbilityScores = CharacterOptions.selectTraitOption('background/wayfarer/ability-scores/select', {
  name: 'Ability Scores',
  filter: {
    specificOptions: [WayfarerPlusTwoPlusOne, WayfarerPlusOneToAll],
  },
})

export const Wayfarer = Traits.defineTrait('background/wayfarer', {
  name: 'Wayfarer',
  description:
    "You grew up on the streets among other castoffs, surviving on your wits and a little luck.\n\n**Ability Scores:** Dexterity, Wisdom, Charisma\n\n**Feat:** Lucky\n\n**Skill Proficiencies:** Insight, Stealth\n\n**Tool Proficiency:** Thieves' Tools\n\n**Starting Equipment:** 2 Daggers, Thieves' Tools, Gaming Set (any), Bedroll, 2 Pouches, Traveler's Clothes, and 16 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(SelectWayfarerAbilityScores),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Stealth),
    CharacterEffects.gainTrait(Feats.Lucky),
    CharacterEffects.gainTrait(Tools.ThievesTools),
  ],
})

// The traits the Backgrounds' ability score choices can lead to, for the ruleset to register
export const AbilityScoreIncreaseTraits = [
  AcolytePlusTwoPlusOne,
  AcolytePlusOneToAll,
  ArtisanPlusTwoPlusOne,
  ArtisanPlusOneToAll,
  CharlatanPlusTwoPlusOne,
  CharlatanPlusOneToAll,
  CriminalPlusTwoPlusOne,
  CriminalPlusOneToAll,
  EntertainerPlusTwoPlusOne,
  EntertainerPlusOneToAll,
  FarmerPlusTwoPlusOne,
  FarmerPlusOneToAll,
  GuardPlusTwoPlusOne,
  GuardPlusOneToAll,
  GuidePlusTwoPlusOne,
  GuidePlusOneToAll,
  HermitPlusTwoPlusOne,
  HermitPlusOneToAll,
  MerchantPlusTwoPlusOne,
  MerchantPlusOneToAll,
  NoblePlusTwoPlusOne,
  NoblePlusOneToAll,
  SagePlusTwoPlusOne,
  SagePlusOneToAll,
  SailorPlusTwoPlusOne,
  SailorPlusOneToAll,
  ScribePlusTwoPlusOne,
  ScribePlusOneToAll,
  SoldierPlusTwoPlusOne,
  SoldierPlusOneToAll,
  WayfarerPlusTwoPlusOne,
  WayfarerPlusOneToAll,
]

export const AllBackgroundEntities = [
  Background,
  Acolyte,
  Artisan,
  Charlatan,
  Criminal,
  Entertainer,
  Farmer,
  Guard,
  Guide,
  Hermit,
  Merchant,
  Noble,
  Sage,
  Sailor,
  Scribe,
  Soldier,
  Wayfarer,
  ...AbilityScoreIncreaseTraits,
]
