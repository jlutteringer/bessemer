import { RulesetExtension, RulesetExtensionReference, RulesetReference } from '@simulacrum/ruleset/ruleset'
import { Content } from '@simulacrum/ruleset'
import { FeatsSection, OriginFeatsSection } from '@simulacrum/ruleset-dnd5e/content/content-feats'
import {
  AllRavenloftSpeciesEntities,
  Dhampir,
  Hexblood,
  Lupin,
  Reborn,
  SpiderClimb,
  TraceOfUndeath,
  VampiricBite,
  EerieToken,
  HexMagic,
  FeralPounce,
  Howl,
  EscapedDeath,
  Everlasting,
  KnowledgeFromAPastLife,
  StrangeEnduranceCold,
  StrangeEnduranceNecrotic,
  StrangeEndurancePoison,
} from '@simulacrum/ruleset-dnd5e/ravenloft-the-horrors-within/species'
import {
  AllRavenloftBackgroundEntities,
  HauntedOne,
  Investigator,
  MistWanderer,
  SpiritMedium,
} from '@simulacrum/ruleset-dnd5e/ravenloft-the-horrors-within/background'
import {
  AllRavenloftFeatEntities,
  DarkGiftInsteadOfOriginFeat,
  EchoingSoul,
  GatheredWhispers,
  LivingShadow,
  MistWalker,
  SecondSkin,
  SymbioticBeing,
  Watchers,
  IntrusiveEchoes,
  SpiritWhispersAugury,
  UnearthlyScream,
  VoicesFromBeyond,
  LengthenedStrike,
  OminousWill,
  MistWalk,
  PoisonedRoots,
  AlternateForm,
  InvoluntaryChange,
  CatalystMoon,
  CatalystFlower,
  CatalystBells,
  CatalystMelody,
  CatalystSilver,
  CatalystPerson,
  SustainedSymbiosis,
  SymbioticAgenda,
  BorrowedEyesBeastSense,
  BorrowedEyesSpeakWithAnimals,
  IncessantWatchers,
} from '@simulacrum/ruleset-dnd5e/ravenloft-the-horrors-within/feat'
import {
  AllRavenloftMartialSubclassEntities,
  HollowWarden,
  Phantom,
  HollowWardenSpells,
  WrathOfTheWild,
  HungeringMight,
  HungeringStrike,
  RotAndViolence,
  AncientMight,
  WailsFromTheGrave,
  WhispersOfTheDead,
  Acrobatics,
  AnimalHandling,
  Arcana,
  Athletics,
  Deception,
  History,
  Insight,
  Intimidation,
  Investigation,
  Medicine,
  Nature,
  Perception,
  Performance,
  Persuasion,
  Religion,
  SleightOfHand,
  Stealth,
  Survival,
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
  TokensOfTheDeparted,
  UseSoulTrinkets,
  VoiceOfDeath,
  GhostWalk,
  DeathsFriend,
} from '@simulacrum/ruleset-dnd5e/ravenloft-the-horrors-within/subclass-martial'
import {
  AllRavenloftMagicSubclassEntities,
  CollegeOfSpirits,
  GraveDomain,
  ShadowSorcery,
  UndeadPatron,
  Channeler,
  SpiritsFromBeyond,
  PowerFromBeyond,
  SpiritualManifestation,
  SpiritualManifestationCover,
  MysticalConnection,
  CircleOfMortality,
  PathToTheGrave,
  GraveDomainSpells,
  SentinelAtDeathsDoor,
  EnhancedNecromancy,
  KeeperOfSouls,
  StrengthOfTheGrave,
  ShadowSpells,
  EyesOfTheDark,
  BeastsOfIllOmen,
  ShadowWalk,
  UmbralForm,
  FormOfDread,
  UndeadPatronSpells,
  GraveTouched,
  NecroticResilience,
  UnholyResuscitation,
  SuperiorDread,
} from '@simulacrum/ruleset-dnd5e/ravenloft-the-horrors-within/subclass-magic'
import { ClassesSection } from '@simulacrum/ruleset-dnd5e/content/content-classes'
import { Level1 } from '@simulacrum/ruleset-dnd5e/class/class-barbarian'
import { Trait } from '@simulacrum/ruleset/trait'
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

const DarkGiftsSection = Content.defineSection('feats/dark-gifts', {
  parent: FeatsSection,
  content: {
    name: 'Dark Gift Feats',
    description:
      "Supernatural powers that come with a price. A background from this book offers one, and with the DM's permission you can take one in place of an Origin feat.",
  },
})

export const BarbarianSubclassesSection = Content.defineSection('classes/barbarian/subclasses', {
  parent: Content.linkEntity(ClassesSection, Level1 as Trait),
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

export const CollegeOfSpiritsSection = Content.linkEntity(BardSubclassesSection, CollegeOfSpirits)

export const ClericSubclassesSection = Content.defineSection('classes/cleric/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassCleric.Level1 as Trait),
  content: {
    name: 'Cleric Subclasses',
  },
})

export const GraveDomainSection = Content.linkEntity(ClericSubclassesSection, GraveDomain)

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

export const HollowWardenSection = Content.linkEntity(RangerSubclassesSection, HollowWarden)

export const RogueSubclassesSection = Content.defineSection('classes/rogue/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassRogue.Level1 as Trait),
  content: {
    name: 'Rogue Subclasses',
  },
})

export const PhantomSection = Content.linkEntity(RogueSubclassesSection, Phantom)

export const SorcererSubclassesSection = Content.defineSection('classes/sorcerer/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassSorcerer.Level1 as Trait),
  content: {
    name: 'Sorcerer Subclasses',
  },
})

export const ShadowSorcerySection = Content.linkEntity(SorcererSubclassesSection, ShadowSorcery)

export const WarlockSubclassesSection = Content.defineSection('classes/warlock/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassWarlock.Level1 as Trait),
  content: {
    name: 'Warlock Subclasses',
  },
})

export const UndeadPatronSection = Content.linkEntity(WarlockSubclassesSection, UndeadPatron)

export const WizardSubclassesSection = Content.defineSection('classes/wizard/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassWizard.Level1 as Trait),
  content: {
    name: 'Wizard Subclasses',
  },
})

export const DhampirSection = Content.linkEntity(SpeciesSection, Dhampir)

export const HexbloodSection = Content.linkEntity(SpeciesSection, Hexblood)

export const LupinSection = Content.linkEntity(SpeciesSection, Lupin)

export const RebornSection = Content.linkEntity(SpeciesSection, Reborn)

export const DarkGiftInsteadOfOriginFeatSection = Content.linkEntity(OriginFeatsSection, DarkGiftInsteadOfOriginFeat)

export const EchoingSoulSection = Content.linkEntity(DarkGiftsSection, EchoingSoul)

export const GatheredWhispersSection = Content.linkEntity(DarkGiftsSection, GatheredWhispers)

export const LivingShadowSection = Content.linkEntity(DarkGiftsSection, LivingShadow)

export const MistWalkerSection = Content.linkEntity(DarkGiftsSection, MistWalker)

export const SecondSkinSection = Content.linkEntity(DarkGiftsSection, SecondSkin)

export const SymbioticBeingSection = Content.linkEntity(DarkGiftsSection, SymbioticBeing)

export const WatchersSection = Content.linkEntity(DarkGiftsSection, Watchers)

export const RavenloftTheHorrorsWithin: RulesetExtension = {
  id: 'dnd-5e/ravenloft-the-horrors-within' as RulesetExtensionReference,
  ruleset: 'dnd-5e' as RulesetReference,
  name: 'Ravenloft: The Horrors Within',
  entities: [
    ...AllRavenloftSpeciesEntities,
    ...AllRavenloftBackgroundEntities,
    ...AllRavenloftFeatEntities,
    ...AllRavenloftMartialSubclassEntities,
    ...AllRavenloftMagicSubclassEntities,
  ],
  progressionTable: {},
  content: [
    CollegeOfSpiritsSection,
    Content.linkEntity(CollegeOfSpiritsSection, Channeler),
    Content.linkEntity(CollegeOfSpiritsSection, SpiritsFromBeyond),
    Content.linkEntity(CollegeOfSpiritsSection, PowerFromBeyond),
    Content.linkEntity(CollegeOfSpiritsSection, SpiritualManifestation),
    Content.linkEntity(CollegeOfSpiritsSection, SpiritualManifestationCover),
    Content.linkEntity(CollegeOfSpiritsSection, MysticalConnection),
    GraveDomainSection,
    Content.linkEntity(GraveDomainSection, CircleOfMortality),
    Content.linkEntity(GraveDomainSection, PathToTheGrave),
    Content.linkEntity(GraveDomainSection, GraveDomainSpells),
    Content.linkEntity(GraveDomainSection, SentinelAtDeathsDoor),
    Content.linkEntity(GraveDomainSection, EnhancedNecromancy),
    Content.linkEntity(GraveDomainSection, KeeperOfSouls),
    HollowWardenSection,
    Content.linkEntity(HollowWardenSection, HollowWardenSpells),
    Content.linkEntity(HollowWardenSection, WrathOfTheWild),
    Content.linkEntity(HollowWardenSection, HungeringMight),
    Content.linkEntity(HollowWardenSection, HungeringStrike),
    Content.linkEntity(HollowWardenSection, RotAndViolence),
    Content.linkEntity(HollowWardenSection, AncientMight),
    PhantomSection,
    Content.linkEntity(PhantomSection, WailsFromTheGrave),
    Content.linkEntity(PhantomSection, WhispersOfTheDead),
    Content.linkEntity(PhantomSection, Acrobatics),
    Content.linkEntity(PhantomSection, AnimalHandling),
    Content.linkEntity(PhantomSection, Arcana),
    Content.linkEntity(PhantomSection, Athletics),
    Content.linkEntity(PhantomSection, Deception),
    Content.linkEntity(PhantomSection, History),
    Content.linkEntity(PhantomSection, Insight),
    Content.linkEntity(PhantomSection, Intimidation),
    Content.linkEntity(PhantomSection, Investigation),
    Content.linkEntity(PhantomSection, Medicine),
    Content.linkEntity(PhantomSection, Nature),
    Content.linkEntity(PhantomSection, Perception),
    Content.linkEntity(PhantomSection, Performance),
    Content.linkEntity(PhantomSection, Persuasion),
    Content.linkEntity(PhantomSection, Religion),
    Content.linkEntity(PhantomSection, SleightOfHand),
    Content.linkEntity(PhantomSection, Stealth),
    Content.linkEntity(PhantomSection, Survival),
    Content.linkEntity(PhantomSection, AlchemistsSupplies),
    Content.linkEntity(PhantomSection, BrewersSupplies),
    Content.linkEntity(PhantomSection, CalligraphersSupplies),
    Content.linkEntity(PhantomSection, CarpentersTools),
    Content.linkEntity(PhantomSection, CartographersTools),
    Content.linkEntity(PhantomSection, CobblersTools),
    Content.linkEntity(PhantomSection, CooksUtensils),
    Content.linkEntity(PhantomSection, GlassblowersTools),
    Content.linkEntity(PhantomSection, JewelersTools),
    Content.linkEntity(PhantomSection, LeatherworkersTools),
    Content.linkEntity(PhantomSection, MasonsTools),
    Content.linkEntity(PhantomSection, PaintersSupplies),
    Content.linkEntity(PhantomSection, PottersTools),
    Content.linkEntity(PhantomSection, SmithsTools),
    Content.linkEntity(PhantomSection, TinkersTools),
    Content.linkEntity(PhantomSection, WeaversTools),
    Content.linkEntity(PhantomSection, WoodcarversTools),
    Content.linkEntity(PhantomSection, DisguiseKit),
    Content.linkEntity(PhantomSection, ForgeryKit),
    Content.linkEntity(PhantomSection, HerbalismKit),
    Content.linkEntity(PhantomSection, NavigatorsTools),
    Content.linkEntity(PhantomSection, PoisonersKit),
    Content.linkEntity(PhantomSection, ThievesTools),
    Content.linkEntity(PhantomSection, Dice),
    Content.linkEntity(PhantomSection, Dragonchess),
    Content.linkEntity(PhantomSection, PlayingCards),
    Content.linkEntity(PhantomSection, ThreeDragonAnte),
    Content.linkEntity(PhantomSection, Bagpipes),
    Content.linkEntity(PhantomSection, Drum),
    Content.linkEntity(PhantomSection, Dulcimer),
    Content.linkEntity(PhantomSection, Flute),
    Content.linkEntity(PhantomSection, Horn),
    Content.linkEntity(PhantomSection, Lute),
    Content.linkEntity(PhantomSection, Lyre),
    Content.linkEntity(PhantomSection, PanFlute),
    Content.linkEntity(PhantomSection, Shawm),
    Content.linkEntity(PhantomSection, Viol),
    Content.linkEntity(PhantomSection, TokensOfTheDeparted),
    Content.linkEntity(PhantomSection, UseSoulTrinkets),
    Content.linkEntity(PhantomSection, VoiceOfDeath),
    Content.linkEntity(PhantomSection, GhostWalk),
    Content.linkEntity(PhantomSection, DeathsFriend),
    ShadowSorcerySection,
    Content.linkEntity(ShadowSorcerySection, StrengthOfTheGrave),
    Content.linkEntity(ShadowSorcerySection, ShadowSpells),
    Content.linkEntity(ShadowSorcerySection, EyesOfTheDark),
    Content.linkEntity(ShadowSorcerySection, BeastsOfIllOmen),
    Content.linkEntity(ShadowSorcerySection, ShadowWalk),
    Content.linkEntity(ShadowSorcerySection, UmbralForm),
    UndeadPatronSection,
    Content.linkEntity(UndeadPatronSection, FormOfDread),
    Content.linkEntity(UndeadPatronSection, UndeadPatronSpells),
    Content.linkEntity(UndeadPatronSection, GraveTouched),
    Content.linkEntity(UndeadPatronSection, NecroticResilience),
    Content.linkEntity(UndeadPatronSection, UnholyResuscitation),
    Content.linkEntity(UndeadPatronSection, SuperiorDread),
    Content.linkEntity(BackgroundsSection, HauntedOne),
    Content.linkEntity(BackgroundsSection, Investigator),
    Content.linkEntity(BackgroundsSection, MistWanderer),
    Content.linkEntity(BackgroundsSection, SpiritMedium),
    DhampirSection,
    Content.linkEntity(DhampirSection, SpiderClimb),
    Content.linkEntity(DhampirSection, TraceOfUndeath),
    Content.linkEntity(DhampirSection, VampiricBite),
    HexbloodSection,
    Content.linkEntity(HexbloodSection, EerieToken),
    Content.linkEntity(HexbloodSection, HexMagic),
    LupinSection,
    Content.linkEntity(LupinSection, FeralPounce),
    Content.linkEntity(LupinSection, Howl),
    RebornSection,
    Content.linkEntity(RebornSection, EscapedDeath),
    Content.linkEntity(RebornSection, Everlasting),
    Content.linkEntity(RebornSection, KnowledgeFromAPastLife),
    Content.linkEntity(RebornSection, StrangeEnduranceCold),
    Content.linkEntity(RebornSection, StrangeEnduranceNecrotic),
    Content.linkEntity(RebornSection, StrangeEndurancePoison),
    DarkGiftInsteadOfOriginFeatSection,
    DarkGiftsSection,
    EchoingSoulSection,
    Content.linkEntity(EchoingSoulSection, IntrusiveEchoes),
    GatheredWhispersSection,
    Content.linkEntity(GatheredWhispersSection, SpiritWhispersAugury),
    Content.linkEntity(GatheredWhispersSection, UnearthlyScream),
    Content.linkEntity(GatheredWhispersSection, VoicesFromBeyond),
    LivingShadowSection,
    Content.linkEntity(LivingShadowSection, LengthenedStrike),
    Content.linkEntity(LivingShadowSection, OminousWill),
    MistWalkerSection,
    Content.linkEntity(MistWalkerSection, MistWalk),
    Content.linkEntity(MistWalkerSection, PoisonedRoots),
    SecondSkinSection,
    Content.linkEntity(SecondSkinSection, AlternateForm),
    Content.linkEntity(SecondSkinSection, InvoluntaryChange),
    Content.linkEntity(SecondSkinSection, CatalystMoon),
    Content.linkEntity(SecondSkinSection, CatalystFlower),
    Content.linkEntity(SecondSkinSection, CatalystBells),
    Content.linkEntity(SecondSkinSection, CatalystMelody),
    Content.linkEntity(SecondSkinSection, CatalystSilver),
    Content.linkEntity(SecondSkinSection, CatalystPerson),
    SymbioticBeingSection,
    Content.linkEntity(SymbioticBeingSection, SustainedSymbiosis),
    Content.linkEntity(SymbioticBeingSection, SymbioticAgenda),
    WatchersSection,
    Content.linkEntity(WatchersSection, BorrowedEyesBeastSense),
    Content.linkEntity(WatchersSection, BorrowedEyesSpeakWithAnimals),
    Content.linkEntity(WatchersSection, IncessantWatchers),
  ],
}
