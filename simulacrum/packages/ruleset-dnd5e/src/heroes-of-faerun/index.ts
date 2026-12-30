import { CharacterEffects, Content, Traits } from '@simulacrum/ruleset'
import { RulesetExtension, RulesetExtensionReference, RulesetReference } from '@simulacrum/ruleset/ruleset'
import {
  SpellSlotsSection,
  Level1SpellsSection,
  Level2SpellsSection,
  Level3SpellsSection,
  Level4SpellsSection,
  Level5SpellsSection,
  Level6SpellsSection,
  Level7SpellsSection,
  Level8SpellsSection,
  Level9SpellsSection,
} from '@simulacrum/ruleset-dnd5e/content/content-spells'
import { AdventuringGearSection } from '@simulacrum/ruleset-dnd5e/content/content-equipment'
import {
  AllFaerunBackgroundEntities,
  ChondathanFreebooter,
  DeadMagicDweller,
  DragonCultist,
  EmeraldEnclaveCaretaker,
  FlamingFistMercenary,
  GenieTouched,
  Harper,
  IceFisher,
  KnightOfTheGauntlet,
  LordsAllianceVassal,
  MoonwellPilgrim,
  MulhorandiTombRaider,
  Mythalkeeper,
  PurpleDragonSquire,
  RashemiWanderer,
  ShadowmastersExile,
  SpellfireInitiate,
  ZhentarimMercenary,
} from '@simulacrum/ruleset-dnd5e/heroes-of-faerun/background'
import {
  AllFaerunFeatEntities,
  CultOfTheDragonInitiate,
  EmeraldEnclaveFledgling,
  HarperAgent,
  LordsAllianceAgent,
  PurpleDragonRook,
  SpellfireSpark,
  TyroOfTheGauntlet,
  ZhentarimRuffian,
  ColdCaster,
  Dragonscarred,
  EnclaveMagic,
  FairyTrickster,
  GenieMagic,
  HarperTeamwork,
  LordlyResolve,
  MythalTouched,
  OrdersResilience,
  PurpleDragonCommandant,
  SpellfireAdept,
  StreetJustice,
  ZhentarimTactics,
  BoonOfBloodshed,
  BoonOfBountifulHealth,
  BoonOfCommunication,
  BoonOfDesperateResilience,
  BoonOfExquisiteRadiance,
  BoonOfFluidForms,
  BoonOfFortunesFavor,
  BoonOfPoisonMastery,
  BoonOfRevelry,
  BoonOfTerror,
  BoonOfTheBrightSun,
  BoonOfTheFuriousStorm,
  BoonOfTheSoulDrinker,
  DragonsTerror,
  InspiredByFear,
  RallyingCry,
  MagicAbsorption,
  SpellfireFlame,
  StandAsOne,
  Frostbite,
  FearsomePower,
  EnclaveMagicBeastSense,
  FlusteringStrikeDexterity,
  FlusteringStrikeCharisma,
  WishMagic,
  StandardBearer,
  MythalWardIntelligence,
  MythalWardWisdom,
  MythalWardCharisma,
  EncourageAllyStrength,
  EncourageAllyDexterity,
  FueledSpellfire,
  Retaliate,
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
  PowerfulRadiance,
  Shapechanger,
  SavingThrowReroll,
  InspireDance,
  FleeFools,
  DaylightPresence,
  SiphonLife,
} from '@simulacrum/ruleset-dnd5e/heroes-of-faerun/feat'
import {
  AllFaerunSpellEntities,
  CircleMagic,
  Wardaway,
  DeryansHelpfulHomunculi,
  LaeralsSilverLance,
  Doomtide,
  Dirge,
  HolyStarOfMystra,
  SylunesViper,
  AlustrielsMooncloak,
  SongalsElementalSuffusion,
  ElminstersEffulgentSpheres,
  SpellfireFlare,
  DeathArmor,
  ElminstersElusion,
  CacophonicShield,
  ConjureConstructs,
  Backlash,
  SpellfireStorm,
  SimbulsSynostodweomer,
  BladeOfDisaster,
} from '@simulacrum/ruleset-dnd5e/heroes-of-faerun/spell'
import {
  AllFaerunEquipmentEntities,
  GearLoadout,
  AdventurersRing,
  BrightFungalCloak,
  DesertClothing,
  DevilMask,
  GarbOfLightAndShadow,
  GenieRobe,
  LockingSpellbook,
  MonsterCamouflage,
  ProstheticLimb,
  WarmFungalClothing,
  Windskiff,
  WinterCamouflage,
  DomesticWonder,
  AxeBeak,
  FlyingSnake,
  SledDog,
  BlackCoachRide,
  SledServices,
  CoveredWagon,
} from '@simulacrum/ruleset-dnd5e/heroes-of-faerun/equipment'
import {
  AllFaerunMartialSubclassEntities,
  Banneret,
  OathOfTheNobleGenies,
  WinterWalker,
  ScionOfTheThree,
  KnightlyEnvoy,
  GroupRecovery,
  TeamTactics,
  RallyingSurge,
  SharedResilience,
  InspiringCommander,
  ElementalSmite,
  GenieSpells,
  GeniesSplendor,
  AuraOfElementalShielding,
  ElementalRebuke,
  NobleScion,
  FrigidExplorer,
  HuntersRime,
  WinterWalkerSpells,
  FortifyingSoul,
  ChillingRetribution,
  FrozenHaunt,
  Bloodthirst,
  DreadAllegiance,
  Bane,
  Bhaal,
  Myrkul,
  StrikeFear,
  AuraOfMalevolence,
  DreadIncarnate,
} from '@simulacrum/ruleset-dnd5e/heroes-of-faerun/subclass-martial'
import {
  AllFaerunMagicSubclassEntities,
  CollegeOfTheMoon,
  KnowledgeDomain,
  SpellfireSorcery,
  Bladesinger,
  MoonsInspiration,
  PrimalLore,
  BlessingOfMoonlight,
  EventidesSplendor,
  MindMagic,
  KnowledgeDomainSpells,
  BlessingsOfKnowledge,
  BlessingOfArcana,
  BlessingOfHistory,
  BlessingOfNature,
  BlessingOfReligion,
  UnfetteredMind,
  DivineForeknowledge,
  SpellfireSpells,
  SpellfireBurst,
  AbsorbSpells,
  HonedSpellfire,
  CrownOfSpellfire,
  Bladesong,
  TrainingInWarAndSong,
  BladesingerExtraAttack,
  SongOfDefense,
  SongOfVictory,
} from '@simulacrum/ruleset-dnd5e/heroes-of-faerun/subclass-magic'
import { ClassesSection } from '@simulacrum/ruleset-dnd5e/content/content-classes'
import { Level1 } from '@simulacrum/ruleset-dnd5e/class/class-barbarian'
import { Trait } from '@simulacrum/ruleset/trait'
import * as ClassBard from '@simulacrum/ruleset-dnd5e/class/class-bard'
import * as ClassCleric from '@simulacrum/ruleset-dnd5e/class/class-cleric'
import { Level3, Level5, Level7, Level11, Level15 } from '@simulacrum/ruleset-dnd5e/class/class-cleric'
import * as ClassDruid from '@simulacrum/ruleset-dnd5e/class/class-druid'
import { Level9 } from '@simulacrum/ruleset-dnd5e/class/class-druid'
import * as ClassFighter from '@simulacrum/ruleset-dnd5e/class/class-fighter'
import * as ClassMonk from '@simulacrum/ruleset-dnd5e/class/class-monk'
import * as ClassPaladin from '@simulacrum/ruleset-dnd5e/class/class-paladin'
import * as ClassRanger from '@simulacrum/ruleset-dnd5e/class/class-ranger'
import { Level17 } from '@simulacrum/ruleset-dnd5e/class/class-ranger'
import * as ClassRogue from '@simulacrum/ruleset-dnd5e/class/class-rogue'
import * as ClassSorcerer from '@simulacrum/ruleset-dnd5e/class/class-sorcerer'
import * as ClassWarlock from '@simulacrum/ruleset-dnd5e/class/class-warlock'
import * as ClassWizard from '@simulacrum/ruleset-dnd5e/class/class-wizard'
import { OriginFeatsSection, GeneralFeatsSection, EpicBoonFeatsSection } from '@simulacrum/ruleset-dnd5e/content/content-feats'
import { PreparedSpellLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import { BackgroundsSection } from '@simulacrum/ruleset-dnd5e/content/content-character-origins'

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

export const CollegeOfTheMoonSection = Content.linkEntity(BardSubclassesSection, CollegeOfTheMoon)

export const ClericSubclassesSection = Content.defineSection('classes/cleric/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassCleric.Level1 as Trait),
  content: {
    name: 'Cleric Subclasses',
  },
})

export const KnowledgeDomainSection = Content.linkEntity(ClericSubclassesSection, KnowledgeDomain)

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

export const BanneretSection = Content.linkEntity(FighterSubclassesSection, Banneret)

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

export const OathOfTheNobleGeniesSection = Content.linkEntity(PaladinSubclassesSection, OathOfTheNobleGenies)

export const RangerSubclassesSection = Content.defineSection('classes/ranger/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassRanger.Level1 as Trait),
  content: {
    name: 'Ranger Subclasses',
  },
})

export const WinterWalkerSection = Content.linkEntity(RangerSubclassesSection, WinterWalker)

export const RogueSubclassesSection = Content.defineSection('classes/rogue/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassRogue.Level1 as Trait),
  content: {
    name: 'Rogue Subclasses',
  },
})

export const ScionOfTheThreeSection = Content.linkEntity(RogueSubclassesSection, ScionOfTheThree)

export const SorcererSubclassesSection = Content.defineSection('classes/sorcerer/subclasses', {
  parent: Content.linkEntity(ClassesSection, ClassSorcerer.Level1 as Trait),
  content: {
    name: 'Sorcerer Subclasses',
  },
})

export const SpellfireSorcerySection = Content.linkEntity(SorcererSubclassesSection, SpellfireSorcery)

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

export const BladesingerSection = Content.linkEntity(WizardSubclassesSection, Bladesinger)

export const CultOfTheDragonInitiateSection = Content.linkEntity(OriginFeatsSection, CultOfTheDragonInitiate)

export const EmeraldEnclaveFledglingSection = Content.linkEntity(OriginFeatsSection, EmeraldEnclaveFledgling)

export const HarperAgentSection = Content.linkEntity(OriginFeatsSection, HarperAgent)

export const LordsAllianceAgentSection = Content.linkEntity(OriginFeatsSection, LordsAllianceAgent)

export const PurpleDragonRookSection = Content.linkEntity(OriginFeatsSection, PurpleDragonRook)

export const SpellfireSparkSection = Content.linkEntity(OriginFeatsSection, SpellfireSpark)

export const TyroOfTheGauntletSection = Content.linkEntity(OriginFeatsSection, TyroOfTheGauntlet)

export const ZhentarimRuffianSection = Content.linkEntity(OriginFeatsSection, ZhentarimRuffian)

export const ColdCasterSection = Content.linkEntity(GeneralFeatsSection, ColdCaster)

export const DragonscarredSection = Content.linkEntity(GeneralFeatsSection, Dragonscarred)

export const EnclaveMagicSection = Content.linkEntity(GeneralFeatsSection, EnclaveMagic)

export const FairyTricksterSection = Content.linkEntity(GeneralFeatsSection, FairyTrickster)

export const GenieMagicSection = Content.linkEntity(GeneralFeatsSection, GenieMagic)

export const HarperTeamworkSection = Content.linkEntity(GeneralFeatsSection, HarperTeamwork)

export const LordlyResolveSection = Content.linkEntity(GeneralFeatsSection, LordlyResolve)

export const MythalTouchedSection = Content.linkEntity(GeneralFeatsSection, MythalTouched)

export const OrdersResilienceSection = Content.linkEntity(GeneralFeatsSection, OrdersResilience)

export const PurpleDragonCommandantSection = Content.linkEntity(GeneralFeatsSection, PurpleDragonCommandant)

export const SpellfireAdeptSection = Content.linkEntity(GeneralFeatsSection, SpellfireAdept)

export const StreetJusticeSection = Content.linkEntity(GeneralFeatsSection, StreetJustice)

export const ZhentarimTacticsSection = Content.linkEntity(GeneralFeatsSection, ZhentarimTactics)

export const BoonOfBloodshedSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfBloodshed)

export const BoonOfBountifulHealthSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfBountifulHealth)

export const BoonOfCommunicationSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfCommunication)

export const BoonOfDesperateResilienceSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfDesperateResilience)

export const BoonOfExquisiteRadianceSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfExquisiteRadiance)

export const BoonOfFluidFormsSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfFluidForms)

export const BoonOfFortunesFavorSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfFortunesFavor)

export const BoonOfPoisonMasterySection = Content.linkEntity(EpicBoonFeatsSection, BoonOfPoisonMastery)

export const BoonOfRevelrySection = Content.linkEntity(EpicBoonFeatsSection, BoonOfRevelry)

export const BoonOfTerrorSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfTerror)

export const BoonOfTheBrightSunSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfTheBrightSun)

export const BoonOfTheFuriousStormSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfTheFuriousStorm)

export const BoonOfTheSoulDrinkerSection = Content.linkEntity(EpicBoonFeatsSection, BoonOfTheSoulDrinker)

export const HeroesOfFaerun: RulesetExtension = {
  id: 'dnd-5e/heroes-of-faerun' as RulesetExtensionReference,
  ruleset: 'dnd-5e' as RulesetReference,
  name: 'Forgotten Realms: Heroes of Faerûn',
  entities: [
    ...AllFaerunBackgroundEntities,
    ...AllFaerunFeatEntities,
    ...AllFaerunSpellEntities,
    ...AllFaerunEquipmentEntities,
    ...AllFaerunMartialSubclassEntities,
    ...AllFaerunMagicSubclassEntities,
  ],
  progressionTable: {
    1: [
      CharacterEffects.conditional(Traits.traitPrerequisite(ClassCleric.Level1), [CharacterEffects.gainAbility(Wardaway, PreparedSpellLoadout)]),
      CharacterEffects.conditional(Traits.traitPrerequisite(Level3), [CharacterEffects.gainAbility(DeryansHelpfulHomunculi, PreparedSpellLoadout)]),
      CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [CharacterEffects.gainAbility(LaeralsSilverLance, PreparedSpellLoadout)]),
      CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainAbility(Doomtide, PreparedSpellLoadout)]),
      CharacterEffects.conditional(Traits.traitPrerequisite(Level11), [CharacterEffects.gainAbility(Dirge, PreparedSpellLoadout)]),
      CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [CharacterEffects.gainAbility(HolyStarOfMystra, PreparedSpellLoadout)]),
      CharacterEffects.conditional(Traits.traitPrerequisite(ClassDruid.Level5), [CharacterEffects.gainAbility(SylunesViper, PreparedSpellLoadout)]),
      CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
        CharacterEffects.gainAbility(AlustrielsMooncloak, PreparedSpellLoadout),
        CharacterEffects.gainAbility(SongalsElementalSuffusion, PreparedSpellLoadout),
      ]),
      CharacterEffects.conditional(Traits.traitPrerequisite(ClassDruid.Level11), [
        CharacterEffects.gainAbility(ElminstersEffulgentSpheres, PreparedSpellLoadout),
      ]),
      CharacterEffects.conditional(Traits.traitPrerequisite(ClassPaladin.Level1), [CharacterEffects.gainAbility(Wardaway, PreparedSpellLoadout)]),
      CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [CharacterEffects.gainAbility(AlustrielsMooncloak, PreparedSpellLoadout)]),
      ...Array.from(
        {
          length: 5,
        },
        () => CharacterEffects.gainLoadoutSlot(GearLoadout)
      ),
    ],
  },
  content: [
    CollegeOfTheMoonSection,
    Content.linkEntity(CollegeOfTheMoonSection, MoonsInspiration),
    Content.linkEntity(CollegeOfTheMoonSection, PrimalLore),
    Content.linkEntity(CollegeOfTheMoonSection, BlessingOfMoonlight),
    Content.linkEntity(CollegeOfTheMoonSection, EventidesSplendor),
    KnowledgeDomainSection,
    Content.linkEntity(KnowledgeDomainSection, MindMagic),
    Content.linkEntity(KnowledgeDomainSection, KnowledgeDomainSpells),
    Content.linkEntity(KnowledgeDomainSection, BlessingsOfKnowledge),
    Content.linkEntity(KnowledgeDomainSection, BlessingOfArcana),
    Content.linkEntity(KnowledgeDomainSection, BlessingOfHistory),
    Content.linkEntity(KnowledgeDomainSection, BlessingOfNature),
    Content.linkEntity(KnowledgeDomainSection, BlessingOfReligion),
    Content.linkEntity(KnowledgeDomainSection, UnfetteredMind),
    Content.linkEntity(KnowledgeDomainSection, DivineForeknowledge),
    BanneretSection,
    Content.linkEntity(BanneretSection, KnightlyEnvoy),
    Content.linkEntity(BanneretSection, GroupRecovery),
    Content.linkEntity(BanneretSection, TeamTactics),
    Content.linkEntity(BanneretSection, RallyingSurge),
    Content.linkEntity(BanneretSection, SharedResilience),
    Content.linkEntity(BanneretSection, InspiringCommander),
    OathOfTheNobleGeniesSection,
    Content.linkEntity(OathOfTheNobleGeniesSection, ElementalSmite),
    Content.linkEntity(OathOfTheNobleGeniesSection, GenieSpells),
    Content.linkEntity(OathOfTheNobleGeniesSection, GeniesSplendor),
    Content.linkEntity(OathOfTheNobleGeniesSection, AuraOfElementalShielding),
    Content.linkEntity(OathOfTheNobleGeniesSection, ElementalRebuke),
    Content.linkEntity(OathOfTheNobleGeniesSection, NobleScion),
    WinterWalkerSection,
    Content.linkEntity(WinterWalkerSection, FrigidExplorer),
    Content.linkEntity(WinterWalkerSection, HuntersRime),
    Content.linkEntity(WinterWalkerSection, WinterWalkerSpells),
    Content.linkEntity(WinterWalkerSection, FortifyingSoul),
    Content.linkEntity(WinterWalkerSection, ChillingRetribution),
    Content.linkEntity(WinterWalkerSection, FrozenHaunt),
    ScionOfTheThreeSection,
    Content.linkEntity(ScionOfTheThreeSection, Bloodthirst),
    Content.linkEntity(ScionOfTheThreeSection, DreadAllegiance),
    Content.linkEntity(ScionOfTheThreeSection, Bane),
    Content.linkEntity(ScionOfTheThreeSection, Bhaal),
    Content.linkEntity(ScionOfTheThreeSection, Myrkul),
    Content.linkEntity(ScionOfTheThreeSection, StrikeFear),
    Content.linkEntity(ScionOfTheThreeSection, AuraOfMalevolence),
    Content.linkEntity(ScionOfTheThreeSection, DreadIncarnate),
    SpellfireSorcerySection,
    Content.linkEntity(SpellfireSorcerySection, SpellfireSpells),
    Content.linkEntity(SpellfireSorcerySection, SpellfireBurst),
    Content.linkEntity(SpellfireSorcerySection, AbsorbSpells),
    Content.linkEntity(SpellfireSorcerySection, HonedSpellfire),
    Content.linkEntity(SpellfireSorcerySection, CrownOfSpellfire),
    BladesingerSection,
    Content.linkEntity(BladesingerSection, Bladesong),
    Content.linkEntity(BladesingerSection, TrainingInWarAndSong),
    Content.linkEntity(BladesingerSection, BladesingerExtraAttack),
    Content.linkEntity(BladesingerSection, SongOfDefense),
    Content.linkEntity(BladesingerSection, SongOfVictory),
    Content.linkEntity(BackgroundsSection, ChondathanFreebooter),
    Content.linkEntity(BackgroundsSection, DeadMagicDweller),
    Content.linkEntity(BackgroundsSection, DragonCultist),
    Content.linkEntity(BackgroundsSection, EmeraldEnclaveCaretaker),
    Content.linkEntity(BackgroundsSection, FlamingFistMercenary),
    Content.linkEntity(BackgroundsSection, GenieTouched),
    Content.linkEntity(BackgroundsSection, Harper),
    Content.linkEntity(BackgroundsSection, IceFisher),
    Content.linkEntity(BackgroundsSection, KnightOfTheGauntlet),
    Content.linkEntity(BackgroundsSection, LordsAllianceVassal),
    Content.linkEntity(BackgroundsSection, MoonwellPilgrim),
    Content.linkEntity(BackgroundsSection, MulhorandiTombRaider),
    Content.linkEntity(BackgroundsSection, Mythalkeeper),
    Content.linkEntity(BackgroundsSection, PurpleDragonSquire),
    Content.linkEntity(BackgroundsSection, RashemiWanderer),
    Content.linkEntity(BackgroundsSection, ShadowmastersExile),
    Content.linkEntity(BackgroundsSection, SpellfireInitiate),
    Content.linkEntity(BackgroundsSection, ZhentarimMercenary),
    CultOfTheDragonInitiateSection,
    Content.linkEntity(CultOfTheDragonInitiateSection, DragonsTerror),
    Content.linkEntity(CultOfTheDragonInitiateSection, InspiredByFear),
    EmeraldEnclaveFledglingSection,
    HarperAgentSection,
    LordsAllianceAgentSection,
    PurpleDragonRookSection,
    Content.linkEntity(PurpleDragonRookSection, RallyingCry),
    SpellfireSparkSection,
    Content.linkEntity(SpellfireSparkSection, MagicAbsorption),
    Content.linkEntity(SpellfireSparkSection, SpellfireFlame),
    TyroOfTheGauntletSection,
    Content.linkEntity(TyroOfTheGauntletSection, StandAsOne),
    ZhentarimRuffianSection,
    ColdCasterSection,
    Content.linkEntity(ColdCasterSection, Frostbite),
    DragonscarredSection,
    Content.linkEntity(DragonscarredSection, FearsomePower),
    EnclaveMagicSection,
    Content.linkEntity(EnclaveMagicSection, EnclaveMagicBeastSense),
    FairyTricksterSection,
    Content.linkEntity(FairyTricksterSection, FlusteringStrikeDexterity),
    Content.linkEntity(FairyTricksterSection, FlusteringStrikeCharisma),
    GenieMagicSection,
    Content.linkEntity(GenieMagicSection, WishMagic),
    HarperTeamworkSection,
    LordlyResolveSection,
    Content.linkEntity(LordlyResolveSection, StandardBearer),
    MythalTouchedSection,
    Content.linkEntity(MythalTouchedSection, MythalWardIntelligence),
    Content.linkEntity(MythalTouchedSection, MythalWardWisdom),
    Content.linkEntity(MythalTouchedSection, MythalWardCharisma),
    OrdersResilienceSection,
    PurpleDragonCommandantSection,
    Content.linkEntity(PurpleDragonCommandantSection, EncourageAllyStrength),
    Content.linkEntity(PurpleDragonCommandantSection, EncourageAllyDexterity),
    SpellfireAdeptSection,
    Content.linkEntity(SpellfireAdeptSection, FueledSpellfire),
    StreetJusticeSection,
    ZhentarimTacticsSection,
    Content.linkEntity(ZhentarimTacticsSection, Retaliate),
    Content.linkEntity(ZhentarimTacticsSection, Acrobatics),
    Content.linkEntity(ZhentarimTacticsSection, AnimalHandling),
    Content.linkEntity(ZhentarimTacticsSection, Arcana),
    Content.linkEntity(ZhentarimTacticsSection, Athletics),
    Content.linkEntity(ZhentarimTacticsSection, Deception),
    Content.linkEntity(ZhentarimTacticsSection, History),
    Content.linkEntity(ZhentarimTacticsSection, Insight),
    Content.linkEntity(ZhentarimTacticsSection, Intimidation),
    Content.linkEntity(ZhentarimTacticsSection, Investigation),
    Content.linkEntity(ZhentarimTacticsSection, Medicine),
    Content.linkEntity(ZhentarimTacticsSection, Nature),
    Content.linkEntity(ZhentarimTacticsSection, Perception),
    Content.linkEntity(ZhentarimTacticsSection, Performance),
    Content.linkEntity(ZhentarimTacticsSection, Persuasion),
    Content.linkEntity(ZhentarimTacticsSection, Religion),
    Content.linkEntity(ZhentarimTacticsSection, SleightOfHand),
    Content.linkEntity(ZhentarimTacticsSection, Stealth),
    Content.linkEntity(ZhentarimTacticsSection, Survival),
    BoonOfBloodshedSection,
    BoonOfBountifulHealthSection,
    BoonOfCommunicationSection,
    BoonOfDesperateResilienceSection,
    BoonOfExquisiteRadianceSection,
    Content.linkEntity(BoonOfExquisiteRadianceSection, PowerfulRadiance),
    BoonOfFluidFormsSection,
    Content.linkEntity(BoonOfFluidFormsSection, Shapechanger),
    BoonOfFortunesFavorSection,
    Content.linkEntity(BoonOfFortunesFavorSection, SavingThrowReroll),
    BoonOfPoisonMasterySection,
    BoonOfRevelrySection,
    Content.linkEntity(BoonOfRevelrySection, InspireDance),
    BoonOfTerrorSection,
    Content.linkEntity(BoonOfTerrorSection, FleeFools),
    BoonOfTheBrightSunSection,
    Content.linkEntity(BoonOfTheBrightSunSection, DaylightPresence),
    BoonOfTheFuriousStormSection,
    BoonOfTheSoulDrinkerSection,
    Content.linkEntity(BoonOfTheSoulDrinkerSection, SiphonLife),
    Content.linkEntity(Level1SpellsSection, SpellfireFlare),
    Content.linkEntity(Level1SpellsSection, Wardaway),
    Content.linkEntity(Level2SpellsSection, DeathArmor),
    Content.linkEntity(Level2SpellsSection, DeryansHelpfulHomunculi),
    Content.linkEntity(Level2SpellsSection, ElminstersElusion),
    Content.linkEntity(Level3SpellsSection, CacophonicShield),
    Content.linkEntity(Level3SpellsSection, ConjureConstructs),
    Content.linkEntity(Level3SpellsSection, LaeralsSilverLance),
    Content.linkEntity(Level3SpellsSection, SylunesViper),
    Content.linkEntity(Level4SpellsSection, Backlash),
    Content.linkEntity(Level4SpellsSection, Doomtide),
    Content.linkEntity(Level4SpellsSection, SpellfireStorm),
    Content.linkEntity(Level5SpellsSection, AlustrielsMooncloak),
    Content.linkEntity(Level5SpellsSection, SongalsElementalSuffusion),
    Content.linkEntity(Level6SpellsSection, Dirge),
    Content.linkEntity(Level6SpellsSection, ElminstersEffulgentSpheres),
    Content.linkEntity(Level7SpellsSection, SimbulsSynostodweomer),
    Content.linkEntity(Level8SpellsSection, HolyStarOfMystra),
    Content.linkEntity(Level9SpellsSection, BladeOfDisaster),
    Content.linkEntity(SpellSlotsSection, CircleMagic),
    Content.linkEntity(AdventuringGearSection, AdventurersRing),
    Content.linkEntity(AdventuringGearSection, BrightFungalCloak),
    Content.linkEntity(AdventuringGearSection, DesertClothing),
    Content.linkEntity(AdventuringGearSection, DevilMask),
    Content.linkEntity(AdventuringGearSection, GarbOfLightAndShadow),
    Content.linkEntity(AdventuringGearSection, GenieRobe),
    Content.linkEntity(AdventuringGearSection, LockingSpellbook),
    Content.linkEntity(AdventuringGearSection, MonsterCamouflage),
    Content.linkEntity(AdventuringGearSection, ProstheticLimb),
    Content.linkEntity(AdventuringGearSection, WarmFungalClothing),
    Content.linkEntity(AdventuringGearSection, Windskiff),
    Content.linkEntity(AdventuringGearSection, WinterCamouflage),
    Content.linkEntity(AdventuringGearSection, DomesticWonder),
    Content.linkEntity(AdventuringGearSection, AxeBeak),
    Content.linkEntity(AdventuringGearSection, FlyingSnake),
    Content.linkEntity(AdventuringGearSection, SledDog),
    Content.linkEntity(AdventuringGearSection, BlackCoachRide),
    Content.linkEntity(AdventuringGearSection, SledServices),
    Content.linkEntity(AdventuringGearSection, CoveredWagon),
  ],
}
