import { CharacterEffects, CharacterOptions } from '@simulacrum/ruleset'
import { Ruleset, RulesetReference } from '@simulacrum/ruleset/ruleset'
import { AllActionPools } from '@simulacrum/ruleset-dnd5e/action-economy'
import { AllActionTags } from '@simulacrum/ruleset-dnd5e/action-tag'
import { AllArmorEntities } from '@simulacrum/ruleset-dnd5e/armor'
import { CharacteristicGroups, PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { AllBarbarianEntities } from '@simulacrum/ruleset-dnd5e/class/class-barbarian'
import { AllBardEntities } from '@simulacrum/ruleset-dnd5e/class/class-bard'
import { AllClericEntities } from '@simulacrum/ruleset-dnd5e/class/class-cleric'
import { AllDruidEntities } from '@simulacrum/ruleset-dnd5e/class/class-druid'
import { AllFighterEntities } from '@simulacrum/ruleset-dnd5e/class/class-fighter'
import { AllMonkEntities } from '@simulacrum/ruleset-dnd5e/class/class-monk'
import { AllPaladinEntities } from '@simulacrum/ruleset-dnd5e/class/class-paladin'
import { AllRangerEntities } from '@simulacrum/ruleset-dnd5e/class/class-ranger'
import { AllRogueEntities } from '@simulacrum/ruleset-dnd5e/class/class-rogue'
import { AllSorcererEntities } from '@simulacrum/ruleset-dnd5e/class/class-sorcerer'
import { AllWarlockEntities } from '@simulacrum/ruleset-dnd5e/class/class-warlock'
import { AllWizardEntities } from '@simulacrum/ruleset-dnd5e/class/class-wizard'
import { AllCommonAbilities } from '@simulacrum/ruleset-dnd5e/common'
import { AllConditions } from '@simulacrum/ruleset-dnd5e/condition'
import { AllContent } from '@simulacrum/ruleset-dnd5e/content/content'
import { AllCreatureTypes } from '@simulacrum/ruleset-dnd5e/creature-type'
import { AllDamageTypes } from '@simulacrum/ruleset-dnd5e/damage-type'
import { AllLoadouts, ArmorLoadout, ShieldLoadout, WeaponLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import { AllProficiencies, Proficiency } from '@simulacrum/ruleset-dnd5e/proficiency'
import { HitPointResourcePool, TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import { AllSpellEntities } from '@simulacrum/ruleset-dnd5e/spell/spell'
import { AllSpellcastingEntities } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { AllSpellListTags, Class } from '@simulacrum/ruleset-dnd5e/tag'
import { AbilityScoreIncrease, AbilityScoreTraits } from '@simulacrum/ruleset-dnd5e/tag/ability-score-increase'
import { AllArtisansToolEntities } from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { AllBackgroundEntities, SelectBackground } from '@simulacrum/ruleset-dnd5e/tag/background'
import { AllFeatEntities } from '@simulacrum/ruleset-dnd5e/tag/feat'
import { AllFightingStyleEntities } from '@simulacrum/ruleset-dnd5e/tag/fighting-style'
import { AllManeuverEntities } from '@simulacrum/ruleset-dnd5e/tag/maneuver'
import { AllSavingThrowProficiencyEntities } from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import { AllSkillExpertiseEntities } from '@simulacrum/ruleset-dnd5e/tag/skill-expertise'
import { AllSkillProficiencyEntities } from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { AllSpeciesEntities, SelectSpecies } from '@simulacrum/ruleset-dnd5e/tag/species'
import { AllToolEntities } from '@simulacrum/ruleset-dnd5e/tag/tool'
import { AllWeaponMasteryEntities } from '@simulacrum/ruleset-dnd5e/tag/weapon-mastery'
import { AllTestTags } from '@simulacrum/ruleset-dnd5e/test-tag'
import { AllWeaponEntities } from '@simulacrum/ruleset-dnd5e/weapon'

export const SelectClassLevel = CharacterOptions.selectTraitOption('select-class-level', {
  name: 'Class',
  filter: { tags: [Class] },
})

export const Dnd5e: Ruleset = {
  id: 'dnd-5e' as RulesetReference,
  name: 'Dungeons and Dragons 5e',
  vocabulary: {
    distanceUnit: {
      singular: 'foot',
      plural: 'feet',
    },
    outcomes: [],
  },
  entities: [
    ...Object.values(PlayerCharacteristics),
    ...Object.values(CharacteristicGroups),
    ...AllDamageTypes,
    ...AllConditions,
    ...AllCreatureTypes,
    ...AllTestTags,
    ...AllActionTags,
    ...AllActionPools,
    HitPointResourcePool,
    TemporaryHitPointResourcePool,
    ...AllLoadouts,
    Class,
    ...AllSpellListTags,
    AbilityScoreIncrease,
    ...AbilityScoreTraits,
    Proficiency,
    ...AllProficiencies,
    ...AllSavingThrowProficiencyEntities,
    ...AllSkillProficiencyEntities,
    ...AllSkillExpertiseEntities,
    ...AllArtisansToolEntities,
    ...AllToolEntities,
    ...AllBarbarianEntities,
    ...AllBardEntities,
    ...AllClericEntities,
    ...AllDruidEntities,
    ...AllFighterEntities,
    ...AllMonkEntities,
    ...AllPaladinEntities,
    ...AllRangerEntities,
    ...AllRogueEntities,
    ...AllSorcererEntities,
    ...AllWarlockEntities,
    ...AllWizardEntities,
    ...AllManeuverEntities,
    ...AllBackgroundEntities,
    ...AllSpeciesEntities,
    ...AllFeatEntities,
    ...AllFightingStyleEntities,
    ...AllSpellcastingEntities,
    ...AllSpellEntities,
    ...AllWeaponEntities,
    ...AllWeaponMasteryEntities,
    ...AllArmorEntities,
    ...AllCommonAbilities,
  ],
  progressionTable: {
    1: [
      CharacterEffects.gainResourcePool(HitPointResourcePool),
      CharacterEffects.gainResourcePool(TemporaryHitPointResourcePool),
      CharacterEffects.gainCharacterOption(SelectClassLevel),
      CharacterEffects.gainCharacterOption(SelectBackground),
      CharacterEffects.gainCharacterOption(SelectSpecies),
      CharacterEffects.gainLoadoutSlot(WeaponLoadout),
      CharacterEffects.gainLoadoutSlot(WeaponLoadout),
      CharacterEffects.gainLoadoutSlot(WeaponLoadout),
      CharacterEffects.gainLoadoutSlot(ArmorLoadout),
      CharacterEffects.gainLoadoutSlot(ShieldLoadout),
    ],
    2: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    3: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    4: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    5: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    6: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    7: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    8: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    9: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    10: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    11: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    12: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    13: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    14: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    15: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    16: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    17: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    18: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    19: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
    20: [CharacterEffects.gainCharacterOption(SelectClassLevel)],
  },
  content: AllContent,
}
