import { CharacterEffects, Traits, CharacterOptions, Attributes } from '@simulacrum/ruleset'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import * as FaerunFeats from '@simulacrum/ruleset-dnd5e/heroes-of-faerun/feat'
import * as AbilityScoreIncreases from '@simulacrum/ruleset-dnd5e/tag/ability-score-increase'
import * as ArtisansTools from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { Background } from '@simulacrum/ruleset-dnd5e/tag/background'
import * as Feats from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import * as Tools from '@simulacrum/ruleset-dnd5e/tag/tool'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Patches } from '@bessemer/cornerstone'

export const ChondathanFreebooterPlusTwoPlusOne = Traits.defineTrait('background/chondathan-freebooter/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Dexterity, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/chondathan-freebooter/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/chondathan-freebooter/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const ChondathanFreebooterPlusOneToAll = Traits.defineTrait('background/chondathan-freebooter/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Dexterity, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const ChondathanFreebooter = Traits.defineTrait('background/chondathan-freebooter', {
  name: 'Chondathan Freebooter',
  description:
    "You refused your homeland's compulsory military service and worked as a freebooter along the Vilhon Reach instead.\n\n**Ability Scores:** Strength, Dexterity, Wisdom\n\n**Feat:** Skilled\n\n**Skill Proficiencies:** Athletics, Sleight of Hand\n\n**Tool Proficiency:** Weaver's Tools\n\n**Starting Equipment:** Dagger, Weaver's Tools, Backpack, Ball Bearings, Basket, Bedroll, Bucket, Rations (3 days), Rope, Signal Whistle, Traveler's Clothes, and 38 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/chondathan-freebooter/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [ChondathanFreebooterPlusTwoPlusOne, ChondathanFreebooterPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Athletics),
    CharacterEffects.gainTrait(SkillProficiencies.SleightOfHand),
    CharacterEffects.gainTrait(Feats.Skilled),
    CharacterEffects.gainTrait(ArtisansTools.WeaversTools),
  ],
})

export const DeadMagicDwellerPlusTwoPlusOne = Traits.defineTrait('background/dead-magic-dweller/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Constitution, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/dead-magic-dweller/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/dead-magic-dweller/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const DeadMagicDwellerPlusOneToAll = Traits.defineTrait('background/dead-magic-dweller/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Constitution, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const DeadMagicDweller = Traits.defineTrait('background/dead-magic-dweller', {
  name: 'Dead Magic Dweller',
  description:
    "You made your home in the dead magic zones of Anauroch, where spellcasters and magical monsters fear to tread.\n\n**Ability Scores:** Strength, Constitution, Wisdom\n\n**Feat:** Healer\n\n**Skill Proficiencies:** Medicine, Survival\n\n**Tool Proficiency:** Leatherworker's Tools\n\n**Starting Equipment:** Greatclub, Leatherworker's Tools, Bedroll, Blanket, Healer's Kit, Pole, Rations (3 days), Tent, Tinderbox, 5 Torches, Traveler's Clothes, Waterskin, and 32 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/dead-magic-dweller/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [DeadMagicDwellerPlusTwoPlusOne, DeadMagicDwellerPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Medicine),
    CharacterEffects.gainTrait(SkillProficiencies.Survival),
    CharacterEffects.gainTrait(Feats.Healer),
    CharacterEffects.gainTrait(ArtisansTools.LeatherworkersTools),
  ],
})

export const DragonCultistPlusTwoPlusOne = Traits.defineTrait('background/dragon-cultist/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Constitution, or Intelligence by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/dragon-cultist/ability-scores/select-plus-two', {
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
      CharacterOptions.selectTraitOption('background/dragon-cultist/ability-scores/select-plus-one', {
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

export const DragonCultistPlusOneToAll = Traits.defineTrait('background/dragon-cultist/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Constitution, and Intelligence by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
  ],
})

export const DragonCultist = Traits.defineTrait('background/dragon-cultist', {
  name: 'Dragon Cultist',
  description:
    "You swore yourself to a cell of the Cult of the Dragon, in exchange for company and access to its occult lore.\n\n**Ability Scores:** Dexterity, Constitution, Intelligence\n\n**Feat:** Cult of the Dragon Initiate\n\n**Skill Proficiencies:** Deception, Stealth\n\n**Tool Proficiency:** Calligrapher's Supplies\n\n**Starting Equipment:** Calligrapher's Supplies, Dagger, Glass Bottle, Lamp, Manacles, Oil (5 flasks), 2 Pouches, Robe, Rope, and 30 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/dragon-cultist/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [DragonCultistPlusTwoPlusOne, DragonCultistPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Deception),
    CharacterEffects.gainTrait(SkillProficiencies.Stealth),
    CharacterEffects.gainTrait(FaerunFeats.CultOfTheDragonInitiate),
    CharacterEffects.gainTrait(ArtisansTools.CalligraphersSupplies),
  ],
})

export const EmeraldEnclaveCaretakerPlusTwoPlusOne = Traits.defineTrait('background/emerald-enclave-caretaker/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Intelligence, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/emerald-enclave-caretaker/ability-scores/select-plus-two', {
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
      CharacterOptions.selectTraitOption('background/emerald-enclave-caretaker/ability-scores/select-plus-one', {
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

export const EmeraldEnclaveCaretakerPlusOneToAll = Traits.defineTrait('background/emerald-enclave-caretaker/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Intelligence, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const EmeraldEnclaveCaretaker = Traits.defineTrait('background/emerald-enclave-caretaker', {
  name: 'Emerald Enclave Caretaker',
  description:
    "You learned to live with the land among the Emerald Enclave, guarding the balance between civilization and the wilds.\n\n**Ability Scores:** Constitution, Intelligence, Wisdom\n\n**Feat:** Emerald Enclave Fledgling\n\n**Skill Proficiencies:** Nature, Survival\n\n**Tool Proficiency:** Herbalism Kit\n\n**Starting Equipment:** Shortbow, 20 Arrows, Herbalism Kit, Bedroll, Blanket, Pouch, Tent, Traveler's Clothes, and 13 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/emerald-enclave-caretaker/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [EmeraldEnclaveCaretakerPlusTwoPlusOne, EmeraldEnclaveCaretakerPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Nature),
    CharacterEffects.gainTrait(SkillProficiencies.Survival),
    CharacterEffects.gainTrait(FaerunFeats.EmeraldEnclaveFledgling),
    CharacterEffects.gainTrait(Tools.HerbalismKit),
  ],
})

export const FlamingFistMercenaryPlusTwoPlusOne = Traits.defineTrait('background/flaming-fist-mercenary/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Constitution, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/flaming-fist-mercenary/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/flaming-fist-mercenary/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const FlamingFistMercenaryPlusOneToAll = Traits.defineTrait('background/flaming-fist-mercenary/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Constitution, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const FlamingFistMercenary = Traits.defineTrait('background/flaming-fist-mercenary', {
  name: 'Flaming Fist Mercenary',
  description:
    "You kept order in Baldur's Gate with the Flaming Fist, whose mercenaries are famed for their toughness.\n\n**Ability Scores:** Strength, Constitution, Charisma\n\n**Feat:** Tough\n\n**Skill Proficiencies:** Intimidation, Perception\n\n**Tool Proficiency:** Smith's Tools\n\n**Starting Equipment:** Mace, Smith's Tools, Fine Clothes, Manacles, Portable Ram, and 4 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/flaming-fist-mercenary/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [FlamingFistMercenaryPlusTwoPlusOne, FlamingFistMercenaryPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Intimidation),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(Feats.Tough),
    CharacterEffects.gainTrait(ArtisansTools.SmithsTools),
  ],
})

export const GenieTouchedPlusTwoPlusOne = Traits.defineTrait('background/genie-touched/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/genie-touched/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/genie-touched/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const GenieTouchedPlusOneToAll = Traits.defineTrait('background/genie-touched/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const GenieTouched = Traits.defineTrait('background/genie-touched', {
  name: 'Genie Touched',
  description:
    "A brush with a genie of Calimshan left you with a keen eye, a silver tongue, and a touch of magic.\n\n**Ability Scores:** Dexterity, Wisdom, Charisma\n\n**Feat:** Magic Initiate (Wizard)\n\n**Skill Proficiencies:** Perception, Persuasion\n\n**Tool Proficiency:** Glassblower's Tools\n\n**Starting Equipment:** Light Hammer, Glassblower's Tools, Fine Clothes, Lamp, Oil (3 flasks), Waterskin, and 2 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/genie-touched/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [GenieTouchedPlusTwoPlusOne, GenieTouchedPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(SkillProficiencies.Persuasion),
    CharacterEffects.gainTrait(Feats.MagicInitiateWizard),
    CharacterEffects.gainTrait(ArtisansTools.GlassblowersTools),
  ],
})

export const HarperPlusTwoPlusOne = Traits.defineTrait('background/harper/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Intelligence, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/harper/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/harper/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const HarperPlusOneToAll = Traits.defineTrait('background/harper/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Intelligence, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const Harper = Traits.defineTrait('background/harper', {
  name: 'Harper',
  description:
    "You swore to uphold the Harpers' code, and its veterans taught you their melodies, watchwords, and sleights.\n\n**Ability Scores:** Dexterity, Intelligence, Charisma\n\n**Feat:** Harper Agent\n\n**Skill Proficiencies:** Performance, Sleight of Hand\n\n**Tool Proficiency:** Disguise Kit\n\n**Starting Equipment:** Disguise Kit, Bedroll, Costume, Grappling Hook, Rope, Traveler's Clothes, and 14 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/harper/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [HarperPlusTwoPlusOne, HarperPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Performance),
    CharacterEffects.gainTrait(SkillProficiencies.SleightOfHand),
    CharacterEffects.gainTrait(FaerunFeats.HarperAgent),
    CharacterEffects.gainTrait(Tools.DisguiseKit),
  ],
})

export const IceFisherPlusTwoPlusOne = Traits.defineTrait('background/ice-fisher/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Dexterity, or Constitution by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/ice-fisher/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/ice-fisher/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.ConstitutionPlusOne],
        },
      })
    ),
  ],
})

export const IceFisherPlusOneToAll = Traits.defineTrait('background/ice-fisher/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Dexterity, and Constitution by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
  ],
})

export const IceFisher = Traits.defineTrait('background/ice-fisher', {
  name: 'Ice Fisher',
  description:
    "You come from a line of Icewind Dale ice fishers, hardened by cold lakes and stubborn knucklehead trout.\n\n**Ability Scores:** Strength, Dexterity, Constitution\n\n**Feat:** Alert\n\n**Skill Proficiencies:** Animal Handling, Athletics\n\n**Tool Proficiency:** Woodcarver's Tools\n\n**Starting Equipment:** Woodcarver's Tools, Basket, Block and Tackle, Bucket, Chain, Hunting Trap, Net, Pole, Rations (3 days), Rope, Traveler's Clothes, and 32 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/ice-fisher/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [IceFisherPlusTwoPlusOne, IceFisherPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.AnimalHandling),
    CharacterEffects.gainTrait(SkillProficiencies.Athletics),
    CharacterEffects.gainTrait(Feats.Alert),
    CharacterEffects.gainTrait(ArtisansTools.WoodcarversTools),
  ],
})

export const KnightOfTheGauntletPlusTwoPlusOne = Traits.defineTrait('background/knight-of-the-gauntlet/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Intelligence, or Wisdom by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/knight-of-the-gauntlet/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.WisdomPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/knight-of-the-gauntlet/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.WisdomPlusOne],
        },
      })
    ),
  ],
})

export const KnightOfTheGauntletPlusOneToAll = Traits.defineTrait('background/knight-of-the-gauntlet/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Intelligence, and Wisdom by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
  ],
})

export const KnightOfTheGauntlet = Traits.defineTrait('background/knight-of-the-gauntlet', {
  name: 'Knight of the Gauntlet',
  description:
    "You took up the holy warrior's path with the Order of the Gauntlet, sworn to stand against evil and tend to its victims.\n\n**Ability Scores:** Strength, Intelligence, Wisdom\n\n**Feat:** Tyro of the Gauntlet\n\n**Skill Proficiencies:** Athletics, Medicine\n\n**Tool Proficiency:** Smith's Tools\n\n**Starting Equipment:** Spear, Smith's Tools, Bullseye Lantern, Holy Symbol, Manacles, Oil (5 flasks), Tinderbox, Traveler's Clothes, and 9 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/knight-of-the-gauntlet/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [KnightOfTheGauntletPlusTwoPlusOne, KnightOfTheGauntletPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Athletics),
    CharacterEffects.gainTrait(SkillProficiencies.Medicine),
    CharacterEffects.gainTrait(FaerunFeats.TyroOfTheGauntlet),
    CharacterEffects.gainTrait(ArtisansTools.SmithsTools),
  ],
})

export const LordsAllianceVassalPlusTwoPlusOne = Traits.defineTrait('background/lords-alliance-vassal/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Intelligence, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/lords-alliance-vassal/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/lords-alliance-vassal/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const LordsAllianceVassalPlusOneToAll = Traits.defineTrait('background/lords-alliance-vassal/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Intelligence, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const LordsAllianceVassal = Traits.defineTrait('background/lords-alliance-vassal', {
  name: "Lords' Alliance Vassal",
  description:
    "You serve a member city of the Lords' Alliance, trained in both swordplay and statecraft.\n\n**Ability Scores:** Strength, Intelligence, Charisma\n\n**Feat:** Lords' Alliance Agent\n\n**Skill Proficiencies:** Insight, Persuasion\n\n**Tool Proficiency:** Calligrapher's Supplies\n\n**Starting Equipment:** 2 Javelins, Calligrapher's Supplies, Fine Clothes, Ink, 5 Ink Pens, Parchment (9 sheets), and 13 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/lords-alliance-vassal/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [LordsAllianceVassalPlusTwoPlusOne, LordsAllianceVassalPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Persuasion),
    CharacterEffects.gainTrait(FaerunFeats.LordsAllianceAgent),
    CharacterEffects.gainTrait(ArtisansTools.CalligraphersSupplies),
  ],
})

export const MoonwellPilgrimPlusTwoPlusOne = Traits.defineTrait('background/moonwell-pilgrim/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/moonwell-pilgrim/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/moonwell-pilgrim/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const MoonwellPilgrimPlusOneToAll = Traits.defineTrait('background/moonwell-pilgrim/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const MoonwellPilgrim = Traits.defineTrait('background/moonwell-pilgrim', {
  name: 'Moonwell Pilgrim',
  description:
    "You traveled the Moonshae Isles from moonwell to moonwell, collecting folk songs, landscapes, and a bit of primal magic.\n\n**Ability Scores:** Constitution, Wisdom, Charisma\n\n**Feat:** Magic Initiate (Druid)\n\n**Skill Proficiencies:** Nature, Performance\n\n**Tool Proficiency:** Painter's Supplies\n\n**Starting Equipment:** Quarterstaff, Painter's Supplies, Bedroll, Bell, Pouch, Robe, String, Traveler's Clothes, Waterskin, and 34 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/moonwell-pilgrim/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [MoonwellPilgrimPlusTwoPlusOne, MoonwellPilgrimPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Nature),
    CharacterEffects.gainTrait(SkillProficiencies.Performance),
    CharacterEffects.gainTrait(Feats.MagicInitiateDruid),
    CharacterEffects.gainTrait(ArtisansTools.PaintersSupplies),
  ],
})

export const MulhorandiTombRaiderPlusTwoPlusOne = Traits.defineTrait('background/mulhorandi-tomb-raider/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Constitution, or Intelligence by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/mulhorandi-tomb-raider/ability-scores/select-plus-two', {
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
      CharacterOptions.selectTraitOption('background/mulhorandi-tomb-raider/ability-scores/select-plus-one', {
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

export const MulhorandiTombRaiderPlusOneToAll = Traits.defineTrait('background/mulhorandi-tomb-raider/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Constitution, and Intelligence by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
  ],
})

export const MulhorandiTombRaider = Traits.defineTrait('background/mulhorandi-tomb-raider', {
  name: 'Mulhorandi Tomb Raider',
  description:
    "Raised on tales of buried cities, you explore Mulhorand's crypts and pyramids to reclaim your people's relics.\n\n**Ability Scores:** Dexterity, Constitution, Intelligence\n\n**Feat:** Lucky\n\n**Skill Proficiencies:** Investigation, Religion\n\n**Tool Proficiency:** Mason's Tools\n\n**Starting Equipment:** Dagger, Light Hammer, Mason's Tools, Backpack, Bedroll, Crowbar, Ladder, Pole, 2 Pouches, Rope, String, Tinderbox, 5 Torches, Traveler's Clothes, Waterskin, and 26 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/mulhorandi-tomb-raider/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [MulhorandiTombRaiderPlusTwoPlusOne, MulhorandiTombRaiderPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Investigation),
    CharacterEffects.gainTrait(SkillProficiencies.Religion),
    CharacterEffects.gainTrait(Feats.Lucky),
    CharacterEffects.gainTrait(ArtisansTools.MasonsTools),
  ],
})

export const MythalkeeperPlusTwoPlusOne = Traits.defineTrait('background/mythalkeeper/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Intelligence, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/mythalkeeper/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/mythalkeeper/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const MythalkeeperPlusOneToAll = Traits.defineTrait('background/mythalkeeper/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Intelligence, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const Mythalkeeper = Traits.defineTrait('background/mythalkeeper', {
  name: 'Mythalkeeper',
  description:
    "You roam Faerûn's ruined places of power, studying the ancient mythals and hoping to mend them.\n\n**Ability Scores:** Intelligence, Wisdom, Charisma\n\n**Feat:** Crafter\n\n**Skill Proficiencies:** Arcana, History\n\n**Tool Proficiency:** Jeweler's Tools\n\n**Starting Equipment:** Quarterstaff, Jeweler's Tools, Perfume, Pouch, Robe, Shovel, String, Waterskin, and 16 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/mythalkeeper/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [MythalkeeperPlusTwoPlusOne, MythalkeeperPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Arcana),
    CharacterEffects.gainTrait(SkillProficiencies.History),
    CharacterEffects.gainTrait(Feats.Crafter),
    CharacterEffects.gainTrait(ArtisansTools.JewelersTools),
  ],
})

export const PurpleDragonSquirePlusTwoPlusOne = Traits.defineTrait('background/purple-dragon-squire/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Wisdom, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/purple-dragon-squire/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.WisdomPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/purple-dragon-squire/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.WisdomPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const PurpleDragonSquirePlusOneToAll = Traits.defineTrait('background/purple-dragon-squire/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Wisdom, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const PurpleDragonSquire = Traits.defineTrait('background/purple-dragon-squire', {
  name: 'Purple Dragon Squire',
  description:
    "You serve a knight of Cormyr as a squire, hoping to earn a place among the Purple Dragon Knights.\n\n**Ability Scores:** Strength, Wisdom, Charisma\n\n**Feat:** Purple Dragon Rook\n\n**Skill Proficiencies:** Animal Handling, Insight\n\n**Tool Proficiency:** Navigator's Tools\n\n**Starting Equipment:** Spear, Navigator's Tools, Fine Clothes, and 9 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/purple-dragon-squire/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [PurpleDragonSquirePlusTwoPlusOne, PurpleDragonSquirePlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.AnimalHandling),
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(FaerunFeats.PurpleDragonRook),
    CharacterEffects.gainTrait(Tools.NavigatorsTools),
  ],
})

export const RashemiWandererPlusTwoPlusOne = Traits.defineTrait('background/rashemi-wanderer/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Constitution, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/rashemi-wanderer/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.ConstitutionPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/rashemi-wanderer/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.ConstitutionPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const RashemiWandererPlusOneToAll = Traits.defineTrait('background/rashemi-wanderer/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Constitution, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const RashemiWanderer = Traits.defineTrait('background/rashemi-wanderer', {
  name: 'Rashemi Wanderer',
  description:
    "You spent years in the windswept, monster-haunted highlands of Rashemen and learned to keep strangers at a distance.\n\n**Ability Scores:** Strength, Constitution, Charisma\n\n**Feat:** Tough\n\n**Skill Proficiencies:** Intimidation, Perception\n\n**Tool Proficiency:** Cartographer's Tools\n\n**Starting Equipment:** Cartographer's Tools, Backpack, Bedroll, Hooded Lantern, Oil (3 flasks), Rope, Tinderbox, Traveler's Clothes, Waterskin, and 23 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/rashemi-wanderer/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [RashemiWandererPlusTwoPlusOne, RashemiWandererPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Intimidation),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(Feats.Tough),
    CharacterEffects.gainTrait(ArtisansTools.CartographersTools),
  ],
})

export const ShadowmastersExilePlusTwoPlusOne = Traits.defineTrait('background/shadowmasters-exile/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Dexterity, Intelligence, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/shadowmasters-exile/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.IntelligencePlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/shadowmasters-exile/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.IntelligencePlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const ShadowmastersExilePlusOneToAll = Traits.defineTrait('background/shadowmasters-exile/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Dexterity, Intelligence, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const ShadowmastersExile = Traits.defineTrait('background/shadowmasters-exile', {
  name: 'Shadowmasters Exile',
  description:
    "You trained with the Shadowmasters, the thieves' guild that secretly rules Thesk, until one wrong move cost you your place.\n\n**Ability Scores:** Dexterity, Intelligence, Charisma\n\n**Feat:** Savage Attacker\n\n**Skill Proficiencies:** Acrobatics, Stealth\n\n**Tool Proficiency:** Thieves' Tools\n\n**Starting Equipment:** 2 Daggers, Thieves' Tools, Caltrops, Costume, Grappling Hook, Iron Spikes, Mirror, 2 Pouches, Rope, Traveler's Clothes, and 3 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/shadowmasters-exile/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [ShadowmastersExilePlusTwoPlusOne, ShadowmastersExilePlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Acrobatics),
    CharacterEffects.gainTrait(SkillProficiencies.Stealth),
    CharacterEffects.gainTrait(Feats.SavageAttacker),
    CharacterEffects.gainTrait(Tools.ThievesTools),
  ],
})

export const SpellfireInitiatePlusTwoPlusOne = Traits.defineTrait('background/spellfire-initiate/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Constitution, Intelligence, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/spellfire-initiate/ability-scores/select-plus-two', {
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
      CharacterOptions.selectTraitOption('background/spellfire-initiate/ability-scores/select-plus-one', {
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

export const SpellfireInitiatePlusOneToAll = Traits.defineTrait('background/spellfire-initiate/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Constitution, Intelligence, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const SpellfireInitiate = Traits.defineTrait('background/spellfire-initiate', {
  name: 'Spellfire Initiate',
  description:
    "You were born with the rare gift of spellfire, and trained mind and body to bear the raw power of the Weave.\n\n**Ability Scores:** Constitution, Intelligence, Charisma\n\n**Feat:** Spellfire Spark\n\n**Skill Proficiencies:** Arcana, Perception\n\n**Tool Proficiency:** one kind of Gaming Set\n\n**Starting Equipment:** Gaming Set (the kind chosen above), Arcane Focus (Crystal or Wand), 2 Pouches, Traveler's Clothes, and 36 GP; or 50 GP",
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/spellfire-initiate/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [SpellfireInitiatePlusTwoPlusOne, SpellfireInitiatePlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Arcana),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(FaerunFeats.SpellfireSpark),
    CharacterEffects.gainCharacterOption(Tools.SelectGamingSet),
  ],
})

export const ZhentarimMercenaryPlusTwoPlusOne = Traits.defineTrait('background/zhentarim-mercenary/ability-scores/plus-two-plus-one', {
  name: '+2 and +1',
  description: 'Increase one of Strength, Dexterity, or Charisma by 2 and another by 1.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/zhentarim-mercenary/ability-scores/select-plus-two', {
        name: 'Ability Score +2',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusTwo, AbilityScoreIncreases.DexterityPlusTwo, AbilityScoreIncreases.CharismaPlusTwo],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/zhentarim-mercenary/ability-scores/select-plus-one', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.StrengthPlusOne, AbilityScoreIncreases.DexterityPlusOne, AbilityScoreIncreases.CharismaPlusOne],
        },
      })
    ),
  ],
})

export const ZhentarimMercenaryPlusOneToAll = Traits.defineTrait('background/zhentarim-mercenary/ability-scores/plus-one-to-all', {
  name: '+1 to All Three',
  description: 'Increase Strength, Dexterity, and Charisma by 1 each.',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
  ],
})

export const ZhentarimMercenary = Traits.defineTrait('background/zhentarim-mercenary', {
  name: 'Zhentarim Mercenary',
  description:
    'For money or for belonging, you signed on with the Zhentarim and climbed its ranks with cunning and a quick blade.\n\n**Ability Scores:** Strength, Dexterity, Charisma\n\n**Feat:** Zhentarim Ruffian\n\n**Skill Proficiencies:** Intimidation, Perception\n\n**Tool Proficiency:** Forgery Kit\n\n**Starting Equipment:** Club, Dagger, Forgery Kit, Fine Clothes, Hooded Lantern, Oil (3 flasks), 2 Pouches, String, Tinderbox, and 11 GP; or 50 GP',
  tags: [Background],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('background/zhentarim-mercenary/ability-scores/select', {
        name: 'Ability Scores',
        filter: {
          specificOptions: [ZhentarimMercenaryPlusTwoPlusOne, ZhentarimMercenaryPlusOneToAll],
        },
      })
    ),
    CharacterEffects.gainTrait(SkillProficiencies.Intimidation),
    CharacterEffects.gainTrait(SkillProficiencies.Perception),
    CharacterEffects.gainTrait(FaerunFeats.ZhentarimRuffian),
    CharacterEffects.gainTrait(Tools.ForgeryKit),
  ],
})

export const AllFaerunBackgroundEntities: Array<RulesetEntity> = [
  ChondathanFreebooterPlusTwoPlusOne,
  ChondathanFreebooterPlusOneToAll,
  ChondathanFreebooter,
  DeadMagicDwellerPlusTwoPlusOne,
  DeadMagicDwellerPlusOneToAll,
  DeadMagicDweller,
  DragonCultistPlusTwoPlusOne,
  DragonCultistPlusOneToAll,
  DragonCultist,
  EmeraldEnclaveCaretakerPlusTwoPlusOne,
  EmeraldEnclaveCaretakerPlusOneToAll,
  EmeraldEnclaveCaretaker,
  FlamingFistMercenaryPlusTwoPlusOne,
  FlamingFistMercenaryPlusOneToAll,
  FlamingFistMercenary,
  GenieTouchedPlusTwoPlusOne,
  GenieTouchedPlusOneToAll,
  GenieTouched,
  HarperPlusTwoPlusOne,
  HarperPlusOneToAll,
  Harper,
  IceFisherPlusTwoPlusOne,
  IceFisherPlusOneToAll,
  IceFisher,
  KnightOfTheGauntletPlusTwoPlusOne,
  KnightOfTheGauntletPlusOneToAll,
  KnightOfTheGauntlet,
  LordsAllianceVassalPlusTwoPlusOne,
  LordsAllianceVassalPlusOneToAll,
  LordsAllianceVassal,
  MoonwellPilgrimPlusTwoPlusOne,
  MoonwellPilgrimPlusOneToAll,
  MoonwellPilgrim,
  MulhorandiTombRaiderPlusTwoPlusOne,
  MulhorandiTombRaiderPlusOneToAll,
  MulhorandiTombRaider,
  MythalkeeperPlusTwoPlusOne,
  MythalkeeperPlusOneToAll,
  Mythalkeeper,
  PurpleDragonSquirePlusTwoPlusOne,
  PurpleDragonSquirePlusOneToAll,
  PurpleDragonSquire,
  RashemiWandererPlusTwoPlusOne,
  RashemiWandererPlusOneToAll,
  RashemiWanderer,
  ShadowmastersExilePlusTwoPlusOne,
  ShadowmastersExilePlusOneToAll,
  ShadowmastersExile,
  SpellfireInitiatePlusTwoPlusOne,
  SpellfireInitiatePlusOneToAll,
  SpellfireInitiate,
  ZhentarimMercenaryPlusTwoPlusOne,
  ZhentarimMercenaryPlusOneToAll,
  ZhentarimMercenary,
]
