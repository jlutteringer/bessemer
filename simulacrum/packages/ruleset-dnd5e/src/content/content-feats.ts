import { Content } from '@simulacrum/ruleset'
import { ContentSection } from '@simulacrum/ruleset/content'
import * as Feats from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as FightingStyles from '@simulacrum/ruleset-dnd5e/tag/fighting-style'

export const FeatsSection = Content.defineSection('feats', {
  content: {
    name: 'Feats',
    description:
      "A feat is a special talent that isn't tied to a class. Your background gives you one, and your class gives you the Ability Score Improvement feat, or another you qualify for, at certain levels.\n\n- **Category:** Origin, General, Fighting Style, or Epic Boon. If a rule names a category, you must choose from it. Otherwise, you can choose from any.\n- **Prerequisite:** you must meet it unless a feature lets you take the feat without it. If it names a class, you need at least 1 level in that class.\n- **Repeatable:** you can take a feat only once unless its description says otherwise.",
  },
})

export const OriginFeatsSection = Content.defineSection('feats/origin-feats', {
  parent: FeatsSection,
  content: {
    name: 'Origin Feats',
  },
})

export const GeneralFeatsSection = Content.defineSection('feats/general-feats', {
  parent: FeatsSection,
  content: {
    name: 'General Feats',
    description: 'General feats require level 4 or higher, plus any other prerequisite listed.',
  },
})

export const FightingStyleFeatsSection = Content.defineSection('feats/fighting-style-feats', {
  parent: FeatsSection,
  content: {
    name: 'Fighting Style Feats',
    description: 'These feats require the Fighting Style feature.',
  },
})

export const EpicBoonFeatsSection = Content.defineSection('feats/epic-boon-feats', {
  parent: FeatsSection,
  content: {
    name: 'Epic Boon Feats',
    description: 'Epic Boons require level 19 or higher, plus any other prerequisite listed.',
  },
})

export const AlertSection = Content.linkEntity(OriginFeatsSection, Feats.Alert)

export const CrafterSection = Content.linkEntity(OriginFeatsSection, Feats.Crafter)

export const HealerSection = Content.linkEntity(OriginFeatsSection, Feats.Healer)

export const LuckySection = Content.linkEntity(OriginFeatsSection, Feats.Lucky)

export const MagicInitiateClericSection = Content.linkEntity(OriginFeatsSection, Feats.MagicInitiateCleric)

export const MagicInitiateDruidSection = Content.linkEntity(OriginFeatsSection, Feats.MagicInitiateDruid)

export const MagicInitiateWizardSection = Content.linkEntity(OriginFeatsSection, Feats.MagicInitiateWizard)

export const MusicianSection = Content.linkEntity(OriginFeatsSection, Feats.Musician)

export const SavageAttackerSection = Content.linkEntity(OriginFeatsSection, Feats.SavageAttacker)

export const SkilledSection = Content.linkEntity(OriginFeatsSection, Feats.Skilled)

export const TavernBrawlerSection = Content.linkEntity(OriginFeatsSection, Feats.TavernBrawler)

export const ToughSection = Content.linkEntity(OriginFeatsSection, Feats.Tough)

export const AbilityScoreImprovementSection = Content.linkEntity(GeneralFeatsSection, Feats.AbilityScoreImprovement)

export const ActorSection = Content.linkEntity(GeneralFeatsSection, Feats.Actor)

export const AthleteSection = Content.linkEntity(GeneralFeatsSection, Feats.Athlete)

export const ChargerSection = Content.linkEntity(GeneralFeatsSection, Feats.Charger)

export const ChefSection = Content.linkEntity(GeneralFeatsSection, Feats.Chef)

export const CrossbowExpertSection = Content.linkEntity(GeneralFeatsSection, Feats.CrossbowExpert)

export const CrusherSection = Content.linkEntity(GeneralFeatsSection, Feats.Crusher)

export const DefensiveDuelistSection = Content.linkEntity(GeneralFeatsSection, Feats.DefensiveDuelist)

export const DualWielderSection = Content.linkEntity(GeneralFeatsSection, Feats.DualWielder)

export const DurableSection = Content.linkEntity(GeneralFeatsSection, Feats.Durable)

export const ElementalAdeptSection = Content.linkEntity(GeneralFeatsSection, Feats.ElementalAdept)

export const FeyTouchedSection = Content.linkEntity(GeneralFeatsSection, Feats.FeyTouched)

export const GrapplerSection = Content.linkEntity(GeneralFeatsSection, Feats.Grappler)

export const GreatWeaponMasterSection = Content.linkEntity(GeneralFeatsSection, Feats.GreatWeaponMaster)

export const HeavilyArmoredSection = Content.linkEntity(GeneralFeatsSection, Feats.HeavilyArmored)

export const HeavyArmorMasterSection = Content.linkEntity(GeneralFeatsSection, Feats.HeavyArmorMaster)

export const InspiringLeaderSection = Content.linkEntity(GeneralFeatsSection, Feats.InspiringLeader)

export const KeenMindSection = Content.linkEntity(GeneralFeatsSection, Feats.KeenMind)

export const LightlyArmoredSection = Content.linkEntity(GeneralFeatsSection, Feats.LightlyArmored)

export const MageSlayerSection = Content.linkEntity(GeneralFeatsSection, Feats.MageSlayer)

export const MartialWeaponTrainingSection = Content.linkEntity(GeneralFeatsSection, Feats.MartialWeaponTraining)

export const MediumArmorMasterSection = Content.linkEntity(GeneralFeatsSection, Feats.MediumArmorMaster)

export const ModeratelyArmoredSection = Content.linkEntity(GeneralFeatsSection, Feats.ModeratelyArmored)

export const MountedCombatantSection = Content.linkEntity(GeneralFeatsSection, Feats.MountedCombatant)

export const ObservantSection = Content.linkEntity(GeneralFeatsSection, Feats.Observant)

export const PiercerSection = Content.linkEntity(GeneralFeatsSection, Feats.Piercer)

export const PoisonerSection = Content.linkEntity(GeneralFeatsSection, Feats.Poisoner)

export const PolearmMasterSection = Content.linkEntity(GeneralFeatsSection, Feats.PolearmMaster)

export const ResilientSection = Content.linkEntity(GeneralFeatsSection, Feats.Resilient)

export const RitualCasterSection = Content.linkEntity(GeneralFeatsSection, Feats.RitualCaster)

export const SentinelSection = Content.linkEntity(GeneralFeatsSection, Feats.Sentinel)

export const ShadowTouchedSection = Content.linkEntity(GeneralFeatsSection, Feats.ShadowTouched)

export const SharpshooterSection = Content.linkEntity(GeneralFeatsSection, Feats.Sharpshooter)

export const ShieldMasterSection = Content.linkEntity(GeneralFeatsSection, Feats.ShieldMaster)

export const SkillExpertSection = Content.linkEntity(GeneralFeatsSection, Feats.SkillExpert)

export const SkulkerSection = Content.linkEntity(GeneralFeatsSection, Feats.Skulker)

export const SlasherSection = Content.linkEntity(GeneralFeatsSection, Feats.Slasher)

export const SpeedySection = Content.linkEntity(GeneralFeatsSection, Feats.Speedy)

export const SpellSniperSection = Content.linkEntity(GeneralFeatsSection, Feats.SpellSniper)

export const TelekineticSection = Content.linkEntity(GeneralFeatsSection, Feats.Telekinetic)

export const TelepathicSection = Content.linkEntity(GeneralFeatsSection, Feats.Telepathic)

export const WarCasterSection = Content.linkEntity(GeneralFeatsSection, Feats.WarCaster)

export const WeaponMasterSection = Content.linkEntity(GeneralFeatsSection, Feats.WeaponMaster)

export const ArcherySection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.Archery)

export const BlindFightingSection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.BlindFighting)

export const DefenseSection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.Defense)

export const DuelingSection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.Dueling)

export const GreatWeaponFightingSection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.GreatWeaponFighting)

export const InterceptionSection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.Interception)

export const ProtectionSection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.Protection)

export const ThrownWeaponFightingSection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.ThrownWeaponFighting)

export const TwoWeaponFightingSection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.TwoWeaponFighting)

export const UnarmedFightingSection = Content.linkEntity(FightingStyleFeatsSection, FightingStyles.UnarmedFighting)

export const BoonOfCombatProwessSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfCombatProwess)

export const BoonOfDimensionalTravelSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfDimensionalTravel)

export const BoonOfEnergyResistanceSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfEnergyResistance)

export const BoonOfFateSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfFate)

export const BoonOfFortitudeSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfFortitude)

export const BoonOfIrresistibleOffenseSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfIrresistibleOffense)

export const BoonOfRecoverySection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfRecovery)

export const BoonOfSkillSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfSkill)

export const BoonOfSpeedSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfSpeed)

export const BoonOfSpellRecallSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfSpellRecall)

export const BoonOfTheNightSpiritSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfTheNightSpirit)

export const BoonOfTruesightSection = Content.linkEntity(EpicBoonFeatsSection, Feats.BoonOfTruesight)

export const FeatsContent: Array<ContentSection> = [
  FeatsSection,
  OriginFeatsSection,
  AlertSection,
  CrafterSection,
  Content.linkEntity(CrafterSection, Feats.FastCrafting),
  HealerSection,
  Content.linkEntity(HealerSection, Feats.BattleMedic),
  LuckySection,
  Content.linkEntity(LuckySection, Feats.SpendLuck),
  MagicInitiateClericSection,
  Content.linkEntity(MagicInitiateClericSection, Feats.MagicInitiateClericCasting),
  MagicInitiateDruidSection,
  Content.linkEntity(MagicInitiateDruidSection, Feats.MagicInitiateDruidCasting),
  MagicInitiateWizardSection,
  Content.linkEntity(MagicInitiateWizardSection, Feats.MagicInitiateWizardCasting),
  MusicianSection,
  Content.linkEntity(MusicianSection, Feats.EncouragingSong),
  SavageAttackerSection,
  SkilledSection,
  TavernBrawlerSection,
  Content.linkEntity(TavernBrawlerSection, Feats.TavernBrawlerPush),
  ToughSection,
  GeneralFeatsSection,
  AbilityScoreImprovementSection,
  ActorSection,
  AthleteSection,
  ChargerSection,
  Content.linkEntity(ChargerSection, Feats.ChargeAttack),
  ChefSection,
  Content.linkEntity(ChefSection, Feats.ReplenishingMeal),
  Content.linkEntity(ChefSection, Feats.BolsteringTreats),
  CrossbowExpertSection,
  CrusherSection,
  Content.linkEntity(CrusherSection, Feats.CrusherPush),
  DefensiveDuelistSection,
  Content.linkEntity(DefensiveDuelistSection, Feats.DefensiveDuelistParry),
  DualWielderSection,
  Content.linkEntity(DualWielderSection, Feats.EnhancedDualWielding),
  DurableSection,
  Content.linkEntity(DurableSection, Feats.SpeedyRecovery),
  ElementalAdeptSection,
  FeyTouchedSection,
  Content.linkEntity(FeyTouchedSection, Feats.FeyMagicMistyStep),
  Content.linkEntity(FeyTouchedSection, Feats.FeyMagicSpell),
  GrapplerSection,
  GreatWeaponMasterSection,
  Content.linkEntity(GreatWeaponMasterSection, Feats.HeavyWeaponMastery),
  Content.linkEntity(GreatWeaponMasterSection, Feats.Hew),
  HeavilyArmoredSection,
  HeavyArmorMasterSection,
  Content.linkEntity(HeavyArmorMasterSection, Feats.HeavyArmorDamageReduction),
  InspiringLeaderSection,
  Content.linkEntity(InspiringLeaderSection, Feats.BolsteringPerformanceWisdom),
  Content.linkEntity(InspiringLeaderSection, Feats.BolsteringPerformanceCharisma),
  KeenMindSection,
  Content.linkEntity(KeenMindSection, Feats.QuickStudy),
  LightlyArmoredSection,
  MageSlayerSection,
  Content.linkEntity(MageSlayerSection, Feats.MageSlayerGuardedMind),
  MartialWeaponTrainingSection,
  MediumArmorMasterSection,
  ModeratelyArmoredSection,
  MountedCombatantSection,
  ObservantSection,
  Content.linkEntity(ObservantSection, Feats.QuickSearch),
  PiercerSection,
  PoisonerSection,
  Content.linkEntity(PoisonerSection, Feats.BrewPoisonDexterity),
  Content.linkEntity(PoisonerSection, Feats.BrewPoisonIntelligence),
  PolearmMasterSection,
  Content.linkEntity(PolearmMasterSection, Feats.PoleStrike),
  Content.linkEntity(PolearmMasterSection, Feats.ReactiveStrike),
  ResilientSection,
  RitualCasterSection,
  Content.linkEntity(RitualCasterSection, Feats.QuickRitual),
  SentinelSection,
  Content.linkEntity(SentinelSection, Feats.Guardian),
  ShadowTouchedSection,
  Content.linkEntity(ShadowTouchedSection, Feats.ShadowMagicInvisibility),
  Content.linkEntity(ShadowTouchedSection, Feats.ShadowMagicSpell),
  SharpshooterSection,
  ShieldMasterSection,
  Content.linkEntity(ShieldMasterSection, Feats.ShieldBash),
  Content.linkEntity(ShieldMasterSection, Feats.InterposeShield),
  SkillExpertSection,
  SkulkerSection,
  SlasherSection,
  Content.linkEntity(SlasherSection, Feats.Hamstring),
  SpeedySection,
  SpellSniperSection,
  TelekineticSection,
  Content.linkEntity(TelekineticSection, Feats.TelekineticShoveIntelligence),
  Content.linkEntity(TelekineticSection, Feats.TelekineticShoveWisdom),
  Content.linkEntity(TelekineticSection, Feats.TelekineticShoveCharisma),
  TelepathicSection,
  Content.linkEntity(TelepathicSection, Feats.TelepathicDetectThoughts),
  WarCasterSection,
  Content.linkEntity(WarCasterSection, Feats.ReactiveSpell),
  WeaponMasterSection,
  FightingStyleFeatsSection,
  ArcherySection,
  BlindFightingSection,
  DefenseSection,
  DuelingSection,
  GreatWeaponFightingSection,
  InterceptionSection,
  Content.linkEntity(InterceptionSection, FightingStyles.InterceptionReaction),
  ProtectionSection,
  Content.linkEntity(ProtectionSection, FightingStyles.ProtectionReaction),
  ThrownWeaponFightingSection,
  TwoWeaponFightingSection,
  UnarmedFightingSection,
  EpicBoonFeatsSection,
  BoonOfCombatProwessSection,
  Content.linkEntity(BoonOfCombatProwessSection, Feats.PeerlessAim),
  BoonOfDimensionalTravelSection,
  Content.linkEntity(BoonOfDimensionalTravelSection, Feats.BlinkSteps),
  BoonOfEnergyResistanceSection,
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.EnergyRedirection),
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.BoonOfEnergyResistanceAcid),
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.BoonOfEnergyResistanceCold),
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.BoonOfEnergyResistanceFire),
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.BoonOfEnergyResistanceLightning),
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.BoonOfEnergyResistanceNecrotic),
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.BoonOfEnergyResistancePoison),
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.BoonOfEnergyResistancePsychic),
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.BoonOfEnergyResistanceRadiant),
  Content.linkEntity(BoonOfEnergyResistanceSection, Feats.BoonOfEnergyResistanceThunder),
  BoonOfFateSection,
  Content.linkEntity(BoonOfFateSection, Feats.ImproveFate),
  BoonOfFortitudeSection,
  BoonOfIrresistibleOffenseSection,
  Content.linkEntity(BoonOfIrresistibleOffenseSection, Feats.OverwhelmingStrikeStrength),
  Content.linkEntity(BoonOfIrresistibleOffenseSection, Feats.OverwhelmingStrikeDexterity),
  BoonOfRecoverySection,
  Content.linkEntity(BoonOfRecoverySection, Feats.LastStand),
  Content.linkEntity(BoonOfRecoverySection, Feats.RecoverVitality),
  BoonOfSkillSection,
  BoonOfSpeedSection,
  Content.linkEntity(BoonOfSpeedSection, Feats.EscapeArtist),
  BoonOfSpellRecallSection,
  BoonOfTheNightSpiritSection,
  Content.linkEntity(BoonOfTheNightSpiritSection, Feats.MergeWithShadows),
  BoonOfTruesightSection,
]
