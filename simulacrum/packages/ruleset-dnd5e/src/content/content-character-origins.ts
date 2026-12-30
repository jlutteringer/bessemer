import { Content } from '@simulacrum/ruleset'
import { ContentSection } from '@simulacrum/ruleset/content'
import * as Backgrounds from '@simulacrum/ruleset-dnd5e/tag/background'
import * as Species from '@simulacrum/ruleset-dnd5e/tag/species'

export const CharacterOriginsSection = Content.defineSection('character-origins', {
  content: {
    name: 'Character Origins',
    description: 'Your background and species describe your life before you became an adventurer.',
  },
})

export const BackgroundsSection = Content.defineSection('character-origins/backgrounds', {
  parent: CharacterOriginsSection,
  content: {
    name: 'Backgrounds',
    description:
      "A background represents the place and occupation that shaped you most. Change the details of its story however you like. It gives you:\n\n- **Ability scores:** of the three listed, increase one by 2 and another by 1, or all three by 1. None can go above 20.\n- **Feat:** the listed [Origin feat](content:feats/origin-feats).\n- **Skill proficiencies:** two skills.\n- **Tool proficiency:** one tool, either a specific one or one you choose from [Artisan's Tools](content:equipment/artisans-tools).\n- **Equipment:** a package of gear or 50 GP.",
  },
})

export const SpeciesSection = Content.defineSection('character-origins/species', {
  parent: CharacterOriginsSection,
  content: {
    name: 'Species',
    description:
      "Your species is the set of traits you have from the kind of being you are. Most species live about 80 years, unless noted, and all reach physical maturity at about the same age. You can be any age within your species' normal life span.\n\n- **Creature type:** all of these species are Humanoid. See [Creature Types](content:glossary/creature-types).\n- **Size:** your species determines it. Some let you choose Small or Medium.\n- **Speed:** your species determines it.\n- **Special traits:** you gain all of the species' traits. Some ask you to choose an option.",
  },
})

export const LanguagesSection = Content.defineSection('character-origins/languages', {
  parent: CharacterOriginsSection,
  content: {
    name: 'Languages',
    description:
      "You know Common and two standard languages, which you choose or roll. Knowing a language means you can speak, read, and write it. Class and other features can teach you more, including rare ones.\n\n| 1d12 | Standard language | Origin |\n| :--- | :--- | :--- |\n| — | Common | Sigil |\n| 1 | Common Sign Language | Sigil |\n| 2 | Draconic | Dragons |\n| 3–4 | Dwarvish | Dwarves |\n| 5–6 | Elvish | Elves |\n| 7 | Giant | Giants |\n| 8 | Gnomish | Gnomes |\n| 9 | Goblin | Goblinoids |\n| 10–11 | Halfling | Halflings |\n| 12 | Orc | Orcs |\n\nRare languages are secret or come from other planes.\n\n| Rare language | Origin |\n| :--- | :--- |\n| Abyssal | Demons of the Abyss |\n| Celestial | Celestials |\n| Deep Speech | Aberrations |\n| Druidic | Druidic circles |\n| Infernal | Devils of the Nine Hells |\n| Primordial | Elementals |\n| Sylvan | The Feywild |\n| Thieves' Cant | Criminal guilds |\n| Undercommon | The Underdark |\n\nPrimordial includes the Aquan, Auran, Ignan, and Terran dialects. Creatures that know different ones can understand each other.",
  },
})

export const AasimarSection = Content.linkEntity(SpeciesSection, Species.Aasimar)

export const DragonbornSection = Content.linkEntity(SpeciesSection, Species.Dragonborn)

export const DwarfSection = Content.linkEntity(SpeciesSection, Species.Dwarf)

export const ElfSection = Content.linkEntity(SpeciesSection, Species.Elf)

export const GnomeSection = Content.linkEntity(SpeciesSection, Species.Gnome)

export const GoliathSection = Content.linkEntity(SpeciesSection, Species.Goliath)

export const HalflingSection = Content.linkEntity(SpeciesSection, Species.Halfling)

export const HumanSection = Content.linkEntity(SpeciesSection, Species.Human)

export const OrcSection = Content.linkEntity(SpeciesSection, Species.Orc)

export const TieflingSection = Content.linkEntity(SpeciesSection, Species.Tiefling)

export const CharacterOriginsContent: Array<ContentSection> = [
  CharacterOriginsSection,
  BackgroundsSection,
  Content.linkEntity(BackgroundsSection, Backgrounds.Acolyte),
  Content.linkEntity(BackgroundsSection, Backgrounds.Artisan),
  Content.linkEntity(BackgroundsSection, Backgrounds.Charlatan),
  Content.linkEntity(BackgroundsSection, Backgrounds.Criminal),
  Content.linkEntity(BackgroundsSection, Backgrounds.Entertainer),
  Content.linkEntity(BackgroundsSection, Backgrounds.Farmer),
  Content.linkEntity(BackgroundsSection, Backgrounds.Guard),
  Content.linkEntity(BackgroundsSection, Backgrounds.Guide),
  Content.linkEntity(BackgroundsSection, Backgrounds.Hermit),
  Content.linkEntity(BackgroundsSection, Backgrounds.Merchant),
  Content.linkEntity(BackgroundsSection, Backgrounds.Noble),
  Content.linkEntity(BackgroundsSection, Backgrounds.Sage),
  Content.linkEntity(BackgroundsSection, Backgrounds.Sailor),
  Content.linkEntity(BackgroundsSection, Backgrounds.Scribe),
  Content.linkEntity(BackgroundsSection, Backgrounds.Soldier),
  Content.linkEntity(BackgroundsSection, Backgrounds.Wayfarer),
  SpeciesSection,
  AasimarSection,
  Content.linkEntity(AasimarSection, Species.CelestialResistance),
  Content.linkEntity(AasimarSection, Species.HealingHands),
  Content.linkEntity(AasimarSection, Species.LightBearer),
  Content.linkEntity(AasimarSection, Species.CelestialRevelation),
  DragonbornSection,
  Content.linkEntity(DragonbornSection, Species.BlackAncestry),
  Content.linkEntity(DragonbornSection, Species.BlueAncestry),
  Content.linkEntity(DragonbornSection, Species.BrassAncestry),
  Content.linkEntity(DragonbornSection, Species.BronzeAncestry),
  Content.linkEntity(DragonbornSection, Species.CopperAncestry),
  Content.linkEntity(DragonbornSection, Species.GoldAncestry),
  Content.linkEntity(DragonbornSection, Species.GreenAncestry),
  Content.linkEntity(DragonbornSection, Species.RedAncestry),
  Content.linkEntity(DragonbornSection, Species.SilverAncestry),
  Content.linkEntity(DragonbornSection, Species.WhiteAncestry),
  Content.linkEntity(DragonbornSection, Species.AcidBreathWeapon),
  Content.linkEntity(DragonbornSection, Species.ColdBreathWeapon),
  Content.linkEntity(DragonbornSection, Species.FireBreathWeapon),
  Content.linkEntity(DragonbornSection, Species.LightningBreathWeapon),
  Content.linkEntity(DragonbornSection, Species.PoisonBreathWeapon),
  Content.linkEntity(DragonbornSection, Species.DraconicFlight),
  DwarfSection,
  Content.linkEntity(DwarfSection, Species.DwarvenResilience),
  Content.linkEntity(DwarfSection, Species.DwarvenToughness),
  Content.linkEntity(DwarfSection, Species.Stonecunning),
  ElfSection,
  Content.linkEntity(ElfSection, Species.Drow),
  Content.linkEntity(ElfSection, Species.HighElf),
  Content.linkEntity(ElfSection, Species.WoodElf),
  Content.linkEntity(ElfSection, Species.FeyAncestry),
  Content.linkEntity(ElfSection, Species.Trance),
  GnomeSection,
  Content.linkEntity(GnomeSection, Species.GnomishCunning),
  Content.linkEntity(GnomeSection, Species.ForestGnome),
  Content.linkEntity(GnomeSection, Species.RockGnome),
  Content.linkEntity(GnomeSection, Species.ClockworkDevice),
  GoliathSection,
  Content.linkEntity(GoliathSection, Species.CloudGiantAncestry),
  Content.linkEntity(GoliathSection, Species.FireGiantAncestry),
  Content.linkEntity(GoliathSection, Species.FrostGiantAncestry),
  Content.linkEntity(GoliathSection, Species.HillGiantAncestry),
  Content.linkEntity(GoliathSection, Species.StoneGiantAncestry),
  Content.linkEntity(GoliathSection, Species.StormGiantAncestry),
  Content.linkEntity(GoliathSection, Species.CloudsJaunt),
  Content.linkEntity(GoliathSection, Species.FiresBurn),
  Content.linkEntity(GoliathSection, Species.FrostsChill),
  Content.linkEntity(GoliathSection, Species.HillsTumble),
  Content.linkEntity(GoliathSection, Species.StonesEndurance),
  Content.linkEntity(GoliathSection, Species.StormsThunder),
  Content.linkEntity(GoliathSection, Species.LargeForm),
  Content.linkEntity(GoliathSection, Species.PowerfulBuild),
  HalflingSection,
  Content.linkEntity(HalflingSection, Species.Brave),
  Content.linkEntity(HalflingSection, Species.HalflingNimbleness),
  Content.linkEntity(HalflingSection, Species.Luck),
  Content.linkEntity(HalflingSection, Species.NaturallyStealthy),
  HumanSection,
  Content.linkEntity(HumanSection, Species.Resourceful),
  OrcSection,
  Content.linkEntity(OrcSection, Species.AdrenalineRush),
  Content.linkEntity(OrcSection, Species.RelentlessEndurance),
  TieflingSection,
  Content.linkEntity(TieflingSection, Species.Abyssal),
  Content.linkEntity(TieflingSection, Species.Chthonic),
  Content.linkEntity(TieflingSection, Species.Infernal),
  Content.linkEntity(TieflingSection, Species.OtherworldlyPresence),
  LanguagesSection,
]
