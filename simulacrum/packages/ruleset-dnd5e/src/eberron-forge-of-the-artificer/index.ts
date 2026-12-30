import { RulesetExtension, RulesetExtensionReference, RulesetReference } from '@simulacrum/ruleset/ruleset'
import { ClassesSection } from '@simulacrum/ruleset-dnd5e/content/content-classes'
import {
  AllEberronSpeciesEntities,
  Changeling,
  Kalashtar,
  Khoravar,
  Shifter,
  Warforged,
  ShapeShifter,
  DualMind,
  MentalDiscipline,
  MindLink,
  SeveredFromDreams,
  SeveredFromDreamsSkillProficiencyAcrobatics,
  SeveredFromDreamsSkillProficiencyAnimalHandling,
  SeveredFromDreamsSkillProficiencyArcana,
  SeveredFromDreamsSkillProficiencyAthletics,
  SeveredFromDreamsSkillProficiencyDeception,
  SeveredFromDreamsSkillProficiencyHistory,
  SeveredFromDreamsSkillProficiencyInsight,
  SeveredFromDreamsSkillProficiencyIntimidation,
  SeveredFromDreamsSkillProficiencyInvestigation,
  SeveredFromDreamsSkillProficiencyMedicine,
  SeveredFromDreamsSkillProficiencyNature,
  SeveredFromDreamsSkillProficiencyPerception,
  SeveredFromDreamsSkillProficiencyPerformance,
  SeveredFromDreamsSkillProficiencyPersuasion,
  SeveredFromDreamsSkillProficiencyReligion,
  SeveredFromDreamsSkillProficiencySleightOfHand,
  SeveredFromDreamsSkillProficiencyStealth,
  SeveredFromDreamsSkillProficiencySurvival,
  KhoravarFeyAncestry,
  FeyGift,
  LethargyResilience,
  SkillVersatilitySkillProficiencyAcrobatics,
  SkillVersatilitySkillProficiencyAnimalHandling,
  SkillVersatilitySkillProficiencyArcana,
  SkillVersatilitySkillProficiencyAthletics,
  SkillVersatilitySkillProficiencyDeception,
  SkillVersatilitySkillProficiencyHistory,
  SkillVersatilitySkillProficiencyInsight,
  SkillVersatilitySkillProficiencyIntimidation,
  SkillVersatilitySkillProficiencyInvestigation,
  SkillVersatilitySkillProficiencyMedicine,
  SkillVersatilitySkillProficiencyNature,
  SkillVersatilitySkillProficiencyPerception,
  SkillVersatilitySkillProficiencyPerformance,
  SkillVersatilitySkillProficiencyPersuasion,
  SkillVersatilitySkillProficiencyReligion,
  SkillVersatilitySkillProficiencySleightOfHand,
  SkillVersatilitySkillProficiencyStealth,
  SkillVersatilitySkillProficiencySurvival,
  AlchemistsSupplies,
  BrewersSupplies,
  CalligraphersSupplies,
  CarpentersTools,
  CartographersTools,
  CobblersTools,
  CooksUtensils,
  GlassblowersTools,
  JewelersTools,
  LeatherworkersTools,
  MasonsTools,
  PaintersSupplies,
  PottersTools,
  SmithsTools,
  TinkersTools,
  WeaversTools,
  WoodcarversTools,
  DisguiseKit,
  ForgeryKit,
  HerbalismKit,
  NavigatorsTools,
  PoisonersKit,
  ThievesTools,
  Dice,
  Dragonchess,
  PlayingCards,
  ThreeDragonAnte,
  Bagpipes,
  Drum,
  Dulcimer,
  Flute,
  Horn,
  Lute,
  Lyre,
  PanFlute,
  Shawm,
  Viol,
  Beasthide,
  BeasthideShifting,
  Longtooth,
  LongtoothShifting,
  Swiftstride,
  SwiftstrideShifting,
  Wildhunt,
  WildhuntShifting,
  ConstructResilience,
  IntegratedProtection,
  SentrysRest,
  Tireless,
} from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/species'
import {
  AllEberronBackgroundEntities,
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
} from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/background'
import {
  AllEberronFeatEntities,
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
  GreaterAberrantMark,
  GreaterMarkOfDetection,
  GreaterMarkOfFinding,
  GreaterMarkOfHandling,
  GreaterMarkOfHealing,
  GreaterMarkOfHospitality,
  GreaterMarkOfMaking,
  GreaterMarkOfPassage,
  GreaterMarkOfScribing,
  GreaterMarkOfSentinel,
  GreaterMarkOfShadow,
  GreaterMarkOfStorm,
  GreaterMarkOfWarding,
  PotentDragonmark,
  BoonOfSiberys,
  AberrantFortitude,
  AberrantMagic,
  AberrantSurge,
  DeductiveIntuition,
  DetectMagic,
  DetectPoisonAndDisease,
  SeeInvisibility,
  HuntersIntuition,
  HuntersMark,
  LocateObject,
  WildIntuition,
  AnimalFriendship,
  SpeakWithAnimals,
  MedicalIntuition,
  CureWounds,
  LesserRestoration,
  EverHospitable,
  PurifyFoodAndDrink,
  UnseenServant,
  CalmEmotions,
  ArtisansIntuition,
  MagicWeapon,
  IntuitiveMotion,
  MistyStep,
  GiftedScribe,
  ComprehendLanguages,
  MagicMouth,
  SentinelsIntuition,
  Shield,
  VigilantGuardian,
  CunningIntuition,
  Invisibility,
  WindwrightsIntuition,
  GustOfWind,
  WardersIntuition,
  Alarm,
  MageArmor,
  ArcaneLock,
  MarkOfInspiration,
  SubdueAnimal,
  InspiredHospitalityIntelligence,
  InspiredHospitalityWisdom,
  InspiredHospitalityCharisma,
  InspiredScribing,
  ImprovedWarding,
  SiberysMagic,
} from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/feat'
import {
  AllArtificerEntities,
  Level1,
  Alchemist,
  Armorer,
  Artillerist,
  BattleSmith,
  Cartographer,
  CoreTraits,
  Spellcasting,
  TinkersMagic,
  ReplicateMagicItem,
  ChargeMagicItem,
  DrainMagicItem,
  TransmuteMagicItem,
  FlashOfGenius,
  MagicItemAdept,
  SpellStoringItem,
  AdvancedArtifice,
  SoulOfArtifice,
  AlchemistToolsOfTheTrade,
  AlchemistSpells,
  ExperimentalElixir,
  AlchemicalSavant,
  RestorativeReagents,
  ChemicalMastery,
  ArcaneArmor,
  ArmorerToolsOfTheTrade,
  ArmorerSpells,
  ArmorModel,
  Dreadnaught,
  Guardian,
  Infiltrator,
  ArmorerExtraAttack,
  ImprovedArmorer,
  PerfectedArmor,
  PerfectedGuardian,
  PerfectedInfiltrator,
  ArtilleristToolsOfTheTrade,
  ArtilleristSpells,
  EldritchCannon,
  ArcaneFirearm,
  ExplosiveCannon,
  FortifiedPosition,
  BattleSmithToolsOfTheTrade,
  BattleSmithSpells,
  BattleReady,
  SteelDefender,
  BattleSmithExtraAttack,
  ArcaneJolt,
  ImprovedDefender,
  AdventurersAtlas,
  IlluminatedCartography,
  PortalJump,
  CartographerToolsOfTheTrade,
  CartographerSpells,
  GuidedPrecision,
  IngeniousMovement,
  SuperiorAtlas,
} from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/class-artificer'
import {
  AllMagicItemPlanEntities,
  ItemAlchemyJug,
  ItemBagOfHolding,
  ItemCapOfWaterBreathing,
  ItemCommonMagicItem,
  ItemGogglesOfNight,
  ItemManifoldTool,
  ItemRepeatingShot,
  ItemReturningWeapon,
  ItemRopeOfClimbing,
  ItemSendingStones,
  ItemShield1,
  ItemWandOfMagicDetection,
  ItemWandOfSecrets,
  ItemWandOfTheWarMage1,
  ItemWeapon1,
  ItemWrapsOfUnarmedPower1,
  ItemArmor1,
  ItemBootsOfElvenkind,
  ItemBootsOfTheWindingPath,
  ItemCloakOfElvenkind,
  ItemCloakOfTheMantaRay,
  ItemDazzlingWeapon,
  ItemEyesOfCharming,
  ItemEyesOfMinuteSeeing,
  ItemGlovesOfThievery,
  ItemHelmOfAwareness,
  ItemLanternOfRevealing,
  ItemMindSharpener,
  ItemNecklaceOfAdaptation,
  ItemPipesOfHaunting,
  ItemRepulsionShield,
  ItemRingOfSwimming,
  ItemRingOfWaterWalking,
  ItemSentinelShield,
  ItemSpellRefuelingRing,
  ItemWandOfMagicMissiles,
  ItemWandOfWeb,
  ItemWeaponOfWarning,
  ItemArmorOfResistance,
  ItemDaggerOfVenom,
  ItemElvenChain,
  ItemRingOfFeatherFalling,
  ItemRingOfJumping,
  ItemRingOfMindShielding,
  ItemShield2,
  ItemUncommonWondrousItem,
  ItemWandOfTheWarMage2,
  ItemWeapon2,
  ItemWrapsOfUnarmedPower2,
  ItemArmor2,
  ItemArrowCatchingShield,
  ItemFlameTongue,
  ItemRareWondrousItem,
  ItemRingOfFreeAction,
  ItemRingOfProtection,
  ItemRingOfTheRam,
} from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/magic-item-plan'
import { AllEberronSpellEntities, HomunculusServant } from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/spell'
import { Content } from '@simulacrum/ruleset'
import { Trait } from '@simulacrum/ruleset/trait'
import * as ClassBarbarian from '@simulacrum/ruleset-dnd5e/class/class-barbarian'
import * as ClassBard from '@simulacrum/ruleset-dnd5e/class/class-bard'
import * as ClassCleric from '@simulacrum/ruleset-dnd5e/class/class-cleric'
import * as ClassDruid from '@simulacrum/ruleset-dnd5e/class/class-druid'
import * as ClassFighter from '@simulacrum/ruleset-dnd5e/class/class-fighter'
import * as ClassMonk from '@simulacrum/ruleset-dnd5e/class/class-monk'
import * as ClassPaladin from '@simulacrum/ruleset-dnd5e/class/class-paladin'
import * as ClassRanger from '@simulacrum/ruleset-dnd5e/class/class-ranger'
import * as ClassRogue from '@simulacrum/ruleset-dnd5e/class/class-rogue'
import * as ClassSorcerer from '@simulacrum/ruleset-dnd5e/class/class-sorcerer'
import * as ClassWarlock from '@simulacrum/ruleset-dnd5e/class/class-warlock'
import * as ClassWizard from '@simulacrum/ruleset-dnd5e/class/class-wizard'
import { SpeciesSection, BackgroundsSection } from '@simulacrum/ruleset-dnd5e/content/content-character-origins'
import { GeneralFeatsSection, EpicBoonFeatsSection } from '@simulacrum/ruleset-dnd5e/content/content-feats'
import { Level2SpellsSection } from '@simulacrum/ruleset-dnd5e/content/content-spells'

export const ArtificerSection = Content.linkEntity(ClassesSection, Level1 as Trait)

export const ArtificerLevelsSection = Content.defineSection('classes/artificer/levels', {
  parent: ArtificerSection,
  content: {
    name: 'Artificer Levels',
    description:
      "| Level | Features and choices |\n| :--- | :--- |\n| 1 | [Artificer Core Traits](trait:artificer/core-traits), [Artificer Spellcasting](trait:artificer/spellcasting), [Tinker's Magic](ability:artificer/tinkers-magic), Skill Proficiency |\n| 2 | [Replicate Magic Item](ability:artificer/replicate-magic-item), Plans Known (4) |\n| 3 | Artificer Subclass |\n| 4 | Feat |\n| 5 | — |\n| 6 | [Charge Magic Item](ability:artificer/charge-magic-item), [Drain Magic Item](ability:artificer/drain-magic-item), [Transmute Magic Item](ability:artificer/transmute-magic-item), Plans Known |\n| 7 | [Flash of Genius](ability:artificer/flash-of-genius) |\n| 8 | Feat |\n| 9 | — |\n| 10 | [Magic Item Adept](ability:artificer/magic-item-adept), Plans Known |\n| 11 | [Spell-Storing Item](ability:artificer/spell-storing-item) |\n| 12 | Feat |\n| 13 | — |\n| 14 | [Advanced Artifice](trait:artificer/advanced-artifice), Plans Known |\n| 15 | — |\n| 16 | Feat |\n| 17 | — |\n| 18 | Plans Known |\n| 19 | Epic Boon |\n| 20 | [Soul of Artifice](ability:artificer/soul-of-artifice) |",
  },
})

export const ArtificerFeaturesSection = Content.defineSection('classes/artificer/features', {
  parent: ArtificerSection,
  content: {
    name: 'Artificer Features',
  },
})

export const ArtificerSubclassesSection = Content.defineSection('classes/artificer/subclasses', {
  parent: ArtificerSection,
  content: {
    name: 'Artificer Subclasses',
  },
})

export const MagicItemPlansSection = Content.defineSection('classes/artificer/magic-item-plans', {
  parent: ArtificerSection,
  content: {
    name: 'Magic Item Plans',
  },
})

export const AlchemistSection = Content.linkEntity(ArtificerSubclassesSection, Alchemist)

export const ArmorerSection = Content.linkEntity(ArtificerSubclassesSection, Armorer)

export const ArtilleristSection = Content.linkEntity(ArtificerSubclassesSection, Artillerist)

export const BattleSmithSection = Content.linkEntity(ArtificerSubclassesSection, BattleSmith)

export const CartographerSection = Content.linkEntity(ArtificerSubclassesSection, Cartographer)

export const BarbarianSubclassesSection = Content.defineSection('classes/barbarian/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassBarbarian.Level1 as Trait),
  content: {
    name: 'Barbarian Subclasses',
  },
})

export const BardSubclassesSection = Content.defineSection('classes/bard/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassBard.Level1 as Trait),
  content: {
    name: 'Bard Subclasses',
  },
})

export const ClericSubclassesSection = Content.defineSection('classes/cleric/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassCleric.Level1 as Trait),
  content: {
    name: 'Cleric Subclasses',
  },
})

export const DruidSubclassesSection = Content.defineSection('classes/druid/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassDruid.Level1 as Trait),
  content: {
    name: 'Druid Subclasses',
  },
})

export const FighterSubclassesSection = Content.defineSection('classes/fighter/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassFighter.Level1 as Trait),
  content: {
    name: 'Fighter Subclasses',
  },
})

export const MonkSubclassesSection = Content.defineSection('classes/monk/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassMonk.Level1 as Trait),
  content: {
    name: 'Monk Subclasses',
  },
})

export const PaladinSubclassesSection = Content.defineSection('classes/paladin/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassPaladin.Level1 as Trait),
  content: {
    name: 'Paladin Subclasses',
  },
})

export const RangerSubclassesSection = Content.defineSection('classes/ranger/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassRanger.Level1 as Trait),
  content: {
    name: 'Ranger Subclasses',
  },
})

export const RogueSubclassesSection = Content.defineSection('classes/rogue/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassRogue.Level1 as Trait),
  content: {
    name: 'Rogue Subclasses',
  },
})

export const SorcererSubclassesSection = Content.defineSection('classes/sorcerer/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassSorcerer.Level1 as Trait),
  content: {
    name: 'Sorcerer Subclasses',
  },
})

export const WarlockSubclassesSection = Content.defineSection('classes/warlock/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassWarlock.Level1 as Trait),
  content: {
    name: 'Warlock Subclasses',
  },
})

export const WizardSubclassesSection = Content.defineSection('classes/wizard/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassWizard.Level1 as Trait),
  content: {
    name: 'Wizard Subclasses',
  },
})

export const ChangelingSection = Content.linkEntity(SpeciesSection, Changeling)

export const KalashtarSection = Content.linkEntity(SpeciesSection, Kalashtar)

export const KhoravarSection = Content.linkEntity(SpeciesSection, Khoravar)

export const ShifterSection = Content.linkEntity(SpeciesSection, Shifter)

export const WarforgedSection = Content.linkEntity(SpeciesSection, Warforged)

export const AberrantDragonmarkSection = Content.linkEntity(GeneralFeatsSection, AberrantDragonmark)

export const MarkOfDetectionSection = Content.linkEntity(GeneralFeatsSection, MarkOfDetection)

export const MarkOfFindingSection = Content.linkEntity(GeneralFeatsSection, MarkOfFinding)

export const MarkOfHandlingSection = Content.linkEntity(GeneralFeatsSection, MarkOfHandling)

export const MarkOfHealingSection = Content.linkEntity(GeneralFeatsSection, MarkOfHealing)

export const MarkOfHospitalitySection = Content.linkEntity(GeneralFeatsSection, MarkOfHospitality)

export const MarkOfMakingSection = Content.linkEntity(GeneralFeatsSection, MarkOfMaking)

export const MarkOfPassageSection = Content.linkEntity(GeneralFeatsSection, MarkOfPassage)

export const MarkOfScribingSection = Content.linkEntity(GeneralFeatsSection, MarkOfScribing)

export const MarkOfSentinelSection = Content.linkEntity(GeneralFeatsSection, MarkOfSentinel)

export const MarkOfShadowSection = Content.linkEntity(GeneralFeatsSection, MarkOfShadow)

export const MarkOfStormSection = Content.linkEntity(GeneralFeatsSection, MarkOfStorm)

export const MarkOfWardingSection = Content.linkEntity(GeneralFeatsSection, MarkOfWarding)

export const GreaterAberrantMarkSection = Content.linkEntity(GeneralFeatsSection, GreaterAberrantMark)

export const GreaterMarkOfDetectionSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfDetection)

export const GreaterMarkOfFindingSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfFinding)

export const GreaterMarkOfHandlingSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfHandling)

export const GreaterMarkOfHealingSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfHealing)

export const GreaterMarkOfHospitalitySection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfHospitality)

export const GreaterMarkOfMakingSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfMaking)

export const GreaterMarkOfPassageSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfPassage)

export const GreaterMarkOfScribingSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfScribing)

export const GreaterMarkOfSentinelSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfSentinel)

export const GreaterMarkOfShadowSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfShadow)

export const GreaterMarkOfStormSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfStorm)

export const GreaterMarkOfWardingSection = Content.linkEntity(GeneralFeatsSection, GreaterMarkOfWarding)

export const PotentDragonmarkSection = Content.linkEntity(GeneralFeatsSection, PotentDragonmark)

export const BoonOfSiberysSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfSiberys)

export const ForgeOfTheArtificer: RulesetExtension = {
  id: 'dnd-5e/eberron-forge-of-the-artificer' as RulesetExtensionReference,
  ruleset: 'dnd-5e' as RulesetReference,
  name: 'Eberron: Forge of the Artificer',
  entities: [
    ...AllEberronSpeciesEntities,
    ...AllEberronBackgroundEntities,
    ...AllEberronFeatEntities,
    ...AllArtificerEntities,
    ...AllMagicItemPlanEntities,
    ...AllEberronSpellEntities,
  ],
  progressionTable: {},
  content: [
    ArtificerSection,
    ArtificerLevelsSection,
    ArtificerFeaturesSection,
    Content.linkEntity(ArtificerFeaturesSection, CoreTraits),
    Content.linkEntity(ArtificerFeaturesSection, Spellcasting),
    Content.linkEntity(ArtificerFeaturesSection, TinkersMagic),
    Content.linkEntity(ArtificerFeaturesSection, ReplicateMagicItem),
    Content.linkEntity(ArtificerFeaturesSection, ChargeMagicItem),
    Content.linkEntity(ArtificerFeaturesSection, DrainMagicItem),
    Content.linkEntity(ArtificerFeaturesSection, TransmuteMagicItem),
    Content.linkEntity(ArtificerFeaturesSection, FlashOfGenius),
    Content.linkEntity(ArtificerFeaturesSection, MagicItemAdept),
    Content.linkEntity(ArtificerFeaturesSection, SpellStoringItem),
    Content.linkEntity(ArtificerFeaturesSection, AdvancedArtifice),
    Content.linkEntity(ArtificerFeaturesSection, SoulOfArtifice),
    MagicItemPlansSection,
    Content.linkEntity(MagicItemPlansSection, ItemAlchemyJug),
    Content.linkEntity(MagicItemPlansSection, ItemBagOfHolding),
    Content.linkEntity(MagicItemPlansSection, ItemCapOfWaterBreathing),
    Content.linkEntity(MagicItemPlansSection, ItemCommonMagicItem),
    Content.linkEntity(MagicItemPlansSection, ItemGogglesOfNight),
    Content.linkEntity(MagicItemPlansSection, ItemManifoldTool),
    Content.linkEntity(MagicItemPlansSection, ItemRepeatingShot),
    Content.linkEntity(MagicItemPlansSection, ItemReturningWeapon),
    Content.linkEntity(MagicItemPlansSection, ItemRopeOfClimbing),
    Content.linkEntity(MagicItemPlansSection, ItemSendingStones),
    Content.linkEntity(MagicItemPlansSection, ItemShield1),
    Content.linkEntity(MagicItemPlansSection, ItemWandOfMagicDetection),
    Content.linkEntity(MagicItemPlansSection, ItemWandOfSecrets),
    Content.linkEntity(MagicItemPlansSection, ItemWandOfTheWarMage1),
    Content.linkEntity(MagicItemPlansSection, ItemWeapon1),
    Content.linkEntity(MagicItemPlansSection, ItemWrapsOfUnarmedPower1),
    Content.linkEntity(MagicItemPlansSection, ItemArmor1),
    Content.linkEntity(MagicItemPlansSection, ItemBootsOfElvenkind),
    Content.linkEntity(MagicItemPlansSection, ItemBootsOfTheWindingPath),
    Content.linkEntity(MagicItemPlansSection, ItemCloakOfElvenkind),
    Content.linkEntity(MagicItemPlansSection, ItemCloakOfTheMantaRay),
    Content.linkEntity(MagicItemPlansSection, ItemDazzlingWeapon),
    Content.linkEntity(MagicItemPlansSection, ItemEyesOfCharming),
    Content.linkEntity(MagicItemPlansSection, ItemEyesOfMinuteSeeing),
    Content.linkEntity(MagicItemPlansSection, ItemGlovesOfThievery),
    Content.linkEntity(MagicItemPlansSection, ItemHelmOfAwareness),
    Content.linkEntity(MagicItemPlansSection, ItemLanternOfRevealing),
    Content.linkEntity(MagicItemPlansSection, ItemMindSharpener),
    Content.linkEntity(MagicItemPlansSection, ItemNecklaceOfAdaptation),
    Content.linkEntity(MagicItemPlansSection, ItemPipesOfHaunting),
    Content.linkEntity(MagicItemPlansSection, ItemRepulsionShield),
    Content.linkEntity(MagicItemPlansSection, ItemRingOfSwimming),
    Content.linkEntity(MagicItemPlansSection, ItemRingOfWaterWalking),
    Content.linkEntity(MagicItemPlansSection, ItemSentinelShield),
    Content.linkEntity(MagicItemPlansSection, ItemSpellRefuelingRing),
    Content.linkEntity(MagicItemPlansSection, ItemWandOfMagicMissiles),
    Content.linkEntity(MagicItemPlansSection, ItemWandOfWeb),
    Content.linkEntity(MagicItemPlansSection, ItemWeaponOfWarning),
    Content.linkEntity(MagicItemPlansSection, ItemArmorOfResistance),
    Content.linkEntity(MagicItemPlansSection, ItemDaggerOfVenom),
    Content.linkEntity(MagicItemPlansSection, ItemElvenChain),
    Content.linkEntity(MagicItemPlansSection, ItemRingOfFeatherFalling),
    Content.linkEntity(MagicItemPlansSection, ItemRingOfJumping),
    Content.linkEntity(MagicItemPlansSection, ItemRingOfMindShielding),
    Content.linkEntity(MagicItemPlansSection, ItemShield2),
    Content.linkEntity(MagicItemPlansSection, ItemUncommonWondrousItem),
    Content.linkEntity(MagicItemPlansSection, ItemWandOfTheWarMage2),
    Content.linkEntity(MagicItemPlansSection, ItemWeapon2),
    Content.linkEntity(MagicItemPlansSection, ItemWrapsOfUnarmedPower2),
    Content.linkEntity(MagicItemPlansSection, ItemArmor2),
    Content.linkEntity(MagicItemPlansSection, ItemArrowCatchingShield),
    Content.linkEntity(MagicItemPlansSection, ItemFlameTongue),
    Content.linkEntity(MagicItemPlansSection, ItemRareWondrousItem),
    Content.linkEntity(MagicItemPlansSection, ItemRingOfFreeAction),
    Content.linkEntity(MagicItemPlansSection, ItemRingOfProtection),
    Content.linkEntity(MagicItemPlansSection, ItemRingOfTheRam),
    ArtificerSubclassesSection,
    AlchemistSection,
    Content.linkEntity(AlchemistSection, AlchemistToolsOfTheTrade),
    Content.linkEntity(AlchemistSection, AlchemistSpells),
    Content.linkEntity(AlchemistSection, ExperimentalElixir),
    Content.linkEntity(AlchemistSection, AlchemicalSavant),
    Content.linkEntity(AlchemistSection, RestorativeReagents),
    Content.linkEntity(AlchemistSection, ChemicalMastery),
    ArmorerSection,
    Content.linkEntity(ArmorerSection, ArcaneArmor),
    Content.linkEntity(ArmorerSection, ArmorerToolsOfTheTrade),
    Content.linkEntity(ArmorerSection, ArmorerSpells),
    Content.linkEntity(ArmorerSection, ArmorModel),
    Content.linkEntity(ArmorerSection, Dreadnaught),
    Content.linkEntity(ArmorerSection, Guardian),
    Content.linkEntity(ArmorerSection, Infiltrator),
    Content.linkEntity(ArmorerSection, ArmorerExtraAttack),
    Content.linkEntity(ArmorerSection, ImprovedArmorer),
    Content.linkEntity(ArmorerSection, PerfectedArmor),
    Content.linkEntity(ArmorerSection, PerfectedGuardian),
    Content.linkEntity(ArmorerSection, PerfectedInfiltrator),
    ArtilleristSection,
    Content.linkEntity(ArtilleristSection, ArtilleristToolsOfTheTrade),
    Content.linkEntity(ArtilleristSection, ArtilleristSpells),
    Content.linkEntity(ArtilleristSection, EldritchCannon),
    Content.linkEntity(ArtilleristSection, ArcaneFirearm),
    Content.linkEntity(ArtilleristSection, ExplosiveCannon),
    Content.linkEntity(ArtilleristSection, FortifiedPosition),
    BattleSmithSection,
    Content.linkEntity(BattleSmithSection, BattleSmithToolsOfTheTrade),
    Content.linkEntity(BattleSmithSection, BattleSmithSpells),
    Content.linkEntity(BattleSmithSection, BattleReady),
    Content.linkEntity(BattleSmithSection, SteelDefender),
    Content.linkEntity(BattleSmithSection, BattleSmithExtraAttack),
    Content.linkEntity(BattleSmithSection, ArcaneJolt),
    Content.linkEntity(BattleSmithSection, ImprovedDefender),
    CartographerSection,
    Content.linkEntity(CartographerSection, AdventurersAtlas),
    Content.linkEntity(CartographerSection, IlluminatedCartography),
    Content.linkEntity(CartographerSection, PortalJump),
    Content.linkEntity(CartographerSection, CartographerToolsOfTheTrade),
    Content.linkEntity(CartographerSection, CartographerSpells),
    Content.linkEntity(CartographerSection, GuidedPrecision),
    Content.linkEntity(CartographerSection, IngeniousMovement),
    Content.linkEntity(CartographerSection, SuperiorAtlas),
    Content.linkEntity(BackgroundsSection, AberrantHeir),
    Content.linkEntity(BackgroundsSection, Archaeologist),
    Content.linkEntity(BackgroundsSection, HouseAgent),
    Content.linkEntity(BackgroundsSection, HouseCannithHeir),
    Content.linkEntity(BackgroundsSection, HouseDeneithHeir),
    Content.linkEntity(BackgroundsSection, HouseGhallandaHeir),
    Content.linkEntity(BackgroundsSection, HouseJorascoHeir),
    Content.linkEntity(BackgroundsSection, HouseKundarakHeir),
    Content.linkEntity(BackgroundsSection, HouseLyrandarHeir),
    Content.linkEntity(BackgroundsSection, HouseMedaniHeir),
    Content.linkEntity(BackgroundsSection, HouseOrienHeir),
    Content.linkEntity(BackgroundsSection, HousePhiarlanHeir),
    Content.linkEntity(BackgroundsSection, HouseSivisHeir),
    Content.linkEntity(BackgroundsSection, HouseTharashkHeir),
    Content.linkEntity(BackgroundsSection, HouseThuranniHeir),
    Content.linkEntity(BackgroundsSection, HouseVadalisHeir),
    Content.linkEntity(BackgroundsSection, Inquisitive),
    ChangelingSection,
    Content.linkEntity(ChangelingSection, ShapeShifter),
    KalashtarSection,
    Content.linkEntity(KalashtarSection, DualMind),
    Content.linkEntity(KalashtarSection, MentalDiscipline),
    Content.linkEntity(KalashtarSection, MindLink),
    Content.linkEntity(KalashtarSection, SeveredFromDreams),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyAcrobatics),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyAnimalHandling),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyArcana),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyAthletics),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyDeception),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyHistory),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyInsight),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyIntimidation),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyInvestigation),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyMedicine),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyNature),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyPerception),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyPerformance),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyPersuasion),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyReligion),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencySleightOfHand),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencyStealth),
    Content.linkEntity(KalashtarSection, SeveredFromDreamsSkillProficiencySurvival),
    KhoravarSection,
    Content.linkEntity(KhoravarSection, KhoravarFeyAncestry),
    Content.linkEntity(KhoravarSection, FeyGift),
    Content.linkEntity(KhoravarSection, LethargyResilience),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyAcrobatics),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyAnimalHandling),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyArcana),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyAthletics),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyDeception),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyHistory),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyInsight),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyIntimidation),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyInvestigation),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyMedicine),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyNature),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyPerception),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyPerformance),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyPersuasion),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyReligion),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencySleightOfHand),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencyStealth),
    Content.linkEntity(KhoravarSection, SkillVersatilitySkillProficiencySurvival),
    Content.linkEntity(KhoravarSection, AlchemistsSupplies),
    Content.linkEntity(KhoravarSection, BrewersSupplies),
    Content.linkEntity(KhoravarSection, CalligraphersSupplies),
    Content.linkEntity(KhoravarSection, CarpentersTools),
    Content.linkEntity(KhoravarSection, CartographersTools),
    Content.linkEntity(KhoravarSection, CobblersTools),
    Content.linkEntity(KhoravarSection, CooksUtensils),
    Content.linkEntity(KhoravarSection, GlassblowersTools),
    Content.linkEntity(KhoravarSection, JewelersTools),
    Content.linkEntity(KhoravarSection, LeatherworkersTools),
    Content.linkEntity(KhoravarSection, MasonsTools),
    Content.linkEntity(KhoravarSection, PaintersSupplies),
    Content.linkEntity(KhoravarSection, PottersTools),
    Content.linkEntity(KhoravarSection, SmithsTools),
    Content.linkEntity(KhoravarSection, TinkersTools),
    Content.linkEntity(KhoravarSection, WeaversTools),
    Content.linkEntity(KhoravarSection, WoodcarversTools),
    Content.linkEntity(KhoravarSection, DisguiseKit),
    Content.linkEntity(KhoravarSection, ForgeryKit),
    Content.linkEntity(KhoravarSection, HerbalismKit),
    Content.linkEntity(KhoravarSection, NavigatorsTools),
    Content.linkEntity(KhoravarSection, PoisonersKit),
    Content.linkEntity(KhoravarSection, ThievesTools),
    Content.linkEntity(KhoravarSection, Dice),
    Content.linkEntity(KhoravarSection, Dragonchess),
    Content.linkEntity(KhoravarSection, PlayingCards),
    Content.linkEntity(KhoravarSection, ThreeDragonAnte),
    Content.linkEntity(KhoravarSection, Bagpipes),
    Content.linkEntity(KhoravarSection, Drum),
    Content.linkEntity(KhoravarSection, Dulcimer),
    Content.linkEntity(KhoravarSection, Flute),
    Content.linkEntity(KhoravarSection, Horn),
    Content.linkEntity(KhoravarSection, Lute),
    Content.linkEntity(KhoravarSection, Lyre),
    Content.linkEntity(KhoravarSection, PanFlute),
    Content.linkEntity(KhoravarSection, Shawm),
    Content.linkEntity(KhoravarSection, Viol),
    ShifterSection,
    Content.linkEntity(ShifterSection, Beasthide),
    Content.linkEntity(ShifterSection, BeasthideShifting),
    Content.linkEntity(ShifterSection, Longtooth),
    Content.linkEntity(ShifterSection, LongtoothShifting),
    Content.linkEntity(ShifterSection, Swiftstride),
    Content.linkEntity(ShifterSection, SwiftstrideShifting),
    Content.linkEntity(ShifterSection, Wildhunt),
    Content.linkEntity(ShifterSection, WildhuntShifting),
    WarforgedSection,
    Content.linkEntity(WarforgedSection, ConstructResilience),
    Content.linkEntity(WarforgedSection, IntegratedProtection),
    Content.linkEntity(WarforgedSection, SentrysRest),
    Content.linkEntity(WarforgedSection, Tireless),
    AberrantDragonmarkSection,
    Content.linkEntity(AberrantDragonmarkSection, AberrantFortitude),
    Content.linkEntity(AberrantDragonmarkSection, AberrantMagic),
    Content.linkEntity(AberrantDragonmarkSection, AberrantSurge),
    MarkOfDetectionSection,
    Content.linkEntity(MarkOfDetectionSection, DeductiveIntuition),
    Content.linkEntity(MarkOfDetectionSection, DetectMagic),
    Content.linkEntity(MarkOfDetectionSection, DetectPoisonAndDisease),
    Content.linkEntity(MarkOfDetectionSection, SeeInvisibility),
    MarkOfFindingSection,
    Content.linkEntity(MarkOfFindingSection, HuntersIntuition),
    Content.linkEntity(MarkOfFindingSection, HuntersMark),
    Content.linkEntity(MarkOfFindingSection, LocateObject),
    MarkOfHandlingSection,
    Content.linkEntity(MarkOfHandlingSection, WildIntuition),
    Content.linkEntity(MarkOfHandlingSection, AnimalFriendship),
    Content.linkEntity(MarkOfHandlingSection, SpeakWithAnimals),
    MarkOfHealingSection,
    Content.linkEntity(MarkOfHealingSection, MedicalIntuition),
    Content.linkEntity(MarkOfHealingSection, CureWounds),
    Content.linkEntity(MarkOfHealingSection, LesserRestoration),
    MarkOfHospitalitySection,
    Content.linkEntity(MarkOfHospitalitySection, EverHospitable),
    Content.linkEntity(MarkOfHospitalitySection, PurifyFoodAndDrink),
    Content.linkEntity(MarkOfHospitalitySection, UnseenServant),
    Content.linkEntity(MarkOfHospitalitySection, CalmEmotions),
    MarkOfMakingSection,
    Content.linkEntity(MarkOfMakingSection, ArtisansIntuition),
    Content.linkEntity(MarkOfMakingSection, MagicWeapon),
    MarkOfPassageSection,
    Content.linkEntity(MarkOfPassageSection, IntuitiveMotion),
    Content.linkEntity(MarkOfPassageSection, MistyStep),
    MarkOfScribingSection,
    Content.linkEntity(MarkOfScribingSection, GiftedScribe),
    Content.linkEntity(MarkOfScribingSection, ComprehendLanguages),
    Content.linkEntity(MarkOfScribingSection, MagicMouth),
    MarkOfSentinelSection,
    Content.linkEntity(MarkOfSentinelSection, SentinelsIntuition),
    Content.linkEntity(MarkOfSentinelSection, Shield),
    Content.linkEntity(MarkOfSentinelSection, VigilantGuardian),
    MarkOfShadowSection,
    Content.linkEntity(MarkOfShadowSection, CunningIntuition),
    Content.linkEntity(MarkOfShadowSection, Invisibility),
    MarkOfStormSection,
    Content.linkEntity(MarkOfStormSection, WindwrightsIntuition),
    Content.linkEntity(MarkOfStormSection, GustOfWind),
    MarkOfWardingSection,
    Content.linkEntity(MarkOfWardingSection, WardersIntuition),
    Content.linkEntity(MarkOfWardingSection, Alarm),
    Content.linkEntity(MarkOfWardingSection, MageArmor),
    Content.linkEntity(MarkOfWardingSection, ArcaneLock),
    GreaterAberrantMarkSection,
    Content.linkEntity(GreaterAberrantMarkSection, MarkOfInspiration),
    GreaterMarkOfDetectionSection,
    GreaterMarkOfFindingSection,
    GreaterMarkOfHandlingSection,
    Content.linkEntity(GreaterMarkOfHandlingSection, SubdueAnimal),
    GreaterMarkOfHealingSection,
    GreaterMarkOfHospitalitySection,
    Content.linkEntity(GreaterMarkOfHospitalitySection, InspiredHospitalityIntelligence),
    Content.linkEntity(GreaterMarkOfHospitalitySection, InspiredHospitalityWisdom),
    Content.linkEntity(GreaterMarkOfHospitalitySection, InspiredHospitalityCharisma),
    GreaterMarkOfMakingSection,
    GreaterMarkOfPassageSection,
    GreaterMarkOfScribingSection,
    Content.linkEntity(GreaterMarkOfScribingSection, InspiredScribing),
    GreaterMarkOfSentinelSection,
    GreaterMarkOfShadowSection,
    GreaterMarkOfStormSection,
    GreaterMarkOfWardingSection,
    Content.linkEntity(GreaterMarkOfWardingSection, ImprovedWarding),
    PotentDragonmarkSection,
    BoonOfSiberysSection,
    Content.linkEntity(BoonOfSiberysSection, SiberysMagic),
    Content.linkEntity(Level2SpellsSection, HomunculusServant),
  ],
}
