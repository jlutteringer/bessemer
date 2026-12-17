import { Abilities, Attributes, CharacterOptions, CharacterValues, CharacterEffects, Traits, Actions } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions } from '@bessemer/cornerstone/expression'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-pf2e/action-economy'
import {
  Class,
  ClassFeature,
  FeatLevel1,
  FeatLevel2,
  FeatLevel3,
  FeatLevel4,
  FeatLevel5,
  FeatLevel6,
  FeatLevel7,
  FeatLevel8,
  FeatLevel9,
  FeatLevel10,
  FighterFeat,
} from '@simulacrum/ruleset-pf2e/tag'
import { DexterityKeyAttribute, StrengthKeyAttribute } from '@simulacrum/ruleset-pf2e/attribute-boost'
import { CircumstanceBonus, Proficiency } from '@simulacrum/ruleset-pf2e/bonus-type'
import {
  AdvancedWeapons,
  ClassDC,
  Constitution,
  Fortitude,
  HeavyArmor,
  HitPoints,
  LightArmor,
  MartialWeapons,
  MediumArmor,
  Initiative,
  Perception,
  Reflex,
  SimpleWeapons,
  UnarmedAttacks,
  UnarmoredDefense,
  Will,
} from '@simulacrum/ruleset-pf2e/characteristic'
import { ShieldBlock } from '@simulacrum/ruleset-pf2e/feat/general-feat'
import { Expert, Master, Trained } from '@simulacrum/ruleset-pf2e/proficiency'
import { SelectTrainedSkill, TrainedAcrobatics, TrainedAthletics } from '@simulacrum/ruleset-pf2e/skill'
import { AllFighterFeatEntities } from '@simulacrum/ruleset-pf2e/class/fighter-feat'
import * as FighterFeats from '@simulacrum/ruleset-pf2e/class/fighter-feat'
import { CombatFlexibilityLoadout } from '@simulacrum/ruleset-pf2e/loadout'

export const SelectFighterKeyAttribute = CharacterOptions.selectTraitOption('fighter/select-key-attribute', {
  name: 'Fighter Key Attribute',
  filter: { specificOptions: [StrengthKeyAttribute, DexterityKeyAttribute] },
})

export const SelectFighterSkill = CharacterOptions.selectTraitOption('fighter/select-skill', {
  name: 'Fighter Skill (Acrobatics or Athletics)',
  filter: { specificOptions: [TrainedAcrobatics, TrainedAthletics] },
})

export const SelectFighterFeat1 = CharacterOptions.selectTraitOption('fighter/select-feat-1', {
  name: 'Fighter Feat (Level 1)',
  filter: { tags: [FighterFeat, FeatLevel1] },
})

export const SelectFighterFeat2 = CharacterOptions.selectTraitOption('fighter/select-feat-2', {
  name: 'Fighter Feat (Level 2)',
  filter: { tags: [FighterFeat, [FeatLevel1, FeatLevel2]] },
})

export const SelectFighterFeat4 = CharacterOptions.selectTraitOption('fighter/select-feat-4', {
  name: 'Fighter Feat (Level 4)',
  filter: { tags: [FighterFeat, [FeatLevel1, FeatLevel2, FeatLevel3, FeatLevel4]] },
})

export const SelectFighterFeat6 = CharacterOptions.selectTraitOption('fighter/select-feat-6', {
  name: 'Fighter Feat (Level 6)',
  filter: { tags: [FighterFeat, [FeatLevel1, FeatLevel2, FeatLevel3, FeatLevel4, FeatLevel5, FeatLevel6]] },
})

export const SelectFighterFeat8 = CharacterOptions.selectTraitOption('fighter/select-feat-8', {
  name: 'Fighter Feat (Level 8)',
  filter: { tags: [FighterFeat, [FeatLevel1, FeatLevel2, FeatLevel3, FeatLevel4, FeatLevel5, FeatLevel6, FeatLevel7, FeatLevel8]] },
})

export const SelectFighterFeat10 = CharacterOptions.selectTraitOption('fighter/select-feat-10', {
  name: 'Fighter Feat (Level 10)',
  filter: {
    tags: [FighterFeat, [FeatLevel1, FeatLevel2, FeatLevel3, FeatLevel4, FeatLevel5, FeatLevel6, FeatLevel7, FeatLevel8, FeatLevel9, FeatLevel10]],
  },
})

export const FighterWeaponMasteryAxe = Traits.defineTrait('fighter/fighter-weapon-mastery/axe', {
  name: 'Fighter Weapon Mastery (Axe)',
  description:
    "Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the axe group, and to expert with the advanced weapons in the axe group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Axe)** Choose one creature adjacent to the initial target and within reach. If its [AC](characteristic:armor-class) is lower than your attack roll result for the critical hit, you deal damage to that creature equal to the result of the weapon damage die you rolled (including extra dice for its _striking_ rune, if any). This amount isn't doubled, and no bonuses or other additional dice apply to this damage.",
  effects: [],
})

export const FighterWeaponMasteryBomb = Traits.defineTrait('fighter/fighter-weapon-mastery/bomb', {
  name: 'Fighter Weapon Mastery (Bomb)',
  description:
    "Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the bomb group, and to expert with the advanced weapons in the bomb group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Bomb)** Increase the radius of the bomb's splash damage (if any) to 10 feet.",
  effects: [],
})

export const FighterWeaponMasteryBow = Traits.defineTrait('fighter/fighter-weapon-mastery/bow', {
  name: 'Fighter Weapon Mastery (Bow)',
  description:
    "Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the bow group, and to expert with the advanced weapons in the bow group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Bow)** If the target of the critical hit is adjacent to a surface, it gets stuck to that surface by the missile. The target is [immobilized](content:conditions/immobilized) and must spend an [Interact](content:playing-the-game/interact) action to attempt a DC 10 [Athletics](characteristic:skill/athletics) check to pull the missile free; it can't move from its space until it succeeds. The creature doesn't become stuck if it is incorporeal, is liquid (like a water elemental or some oozes), or could otherwise escape without effort.",
  effects: [],
})

export const FighterWeaponMasteryBrawling = Traits.defineTrait('fighter/fighter-weapon-mastery/brawling', {
  name: 'Fighter Weapon Mastery (Brawling)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the brawling group, and to expert with the advanced weapons in the brawling group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Brawling)** The target must succeed at a [Fortitude](characteristic:fortitude) save against your [class DC](characteristic:class-dc) or be [slowed 1](content:conditions/slowed) until the end of your next turn.',
  effects: [],
})

export const FighterWeaponMasteryClub = Traits.defineTrait('fighter/fighter-weapon-mastery/club', {
  name: 'Fighter Weapon Mastery (Club)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the club group, and to expert with the advanced weapons in the club group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Club)** You knock the target away from you up to 10 feet (you choose the distance). This is [forced movement](content:playing-the-game/forced-movement).',
  effects: [],
})

export const FighterWeaponMasteryCrossbow = Traits.defineTrait('fighter/fighter-weapon-mastery/crossbow', {
  name: 'Fighter Weapon Mastery (Crossbow)',
  description:
    "Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the crossbow group, and to expert with the advanced weapons in the crossbow group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Crossbow)** The target takes 1d8 [persistent bleed damage](content:conditions/persistent-damage). You gain an item bonus to this bleed damage equal to the weapon's item bonus to attack rolls.",
  effects: [],
})

export const FighterWeaponMasteryDart = Traits.defineTrait('fighter/fighter-weapon-mastery/dart', {
  name: 'Fighter Weapon Mastery (Dart)',
  description:
    "Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the dart group, and to expert with the advanced weapons in the dart group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Dart)** The target takes 1d6 [persistent bleed damage](content:conditions/persistent-damage). You gain an item bonus to this bleed damage equal to the weapon's item bonus to attack rolls.",
  effects: [],
})

export const FighterWeaponMasteryFlail = Traits.defineTrait('fighter/fighter-weapon-mastery/flail', {
  name: 'Fighter Weapon Mastery (Flail)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the flail group, and to expert with the advanced weapons in the flail group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Flail)** The target is knocked [prone](content:conditions/prone) unless they succeed at a [Reflex](characteristic:reflex) save against your [class DC](characteristic:class-dc).',
  effects: [],
})

export const FighterWeaponMasteryHammer = Traits.defineTrait('fighter/fighter-weapon-mastery/hammer', {
  name: 'Fighter Weapon Mastery (Hammer)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the hammer group, and to expert with the advanced weapons in the hammer group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Hammer)** The target is knocked [prone](content:conditions/prone) unless they succeed at a [Fortitude](characteristic:fortitude) save against your [class DC](characteristic:class-dc).',
  effects: [],
})

export const FighterWeaponMasteryKnife = Traits.defineTrait('fighter/fighter-weapon-mastery/knife', {
  name: 'Fighter Weapon Mastery (Knife)',
  description:
    "Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the knife group, and to expert with the advanced weapons in the knife group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Knife)** The target takes 1d6 [persistent bleed damage](content:conditions/persistent-damage). You gain an item bonus to this bleed damage equal to the weapon's item bonus to attack rolls.",
  effects: [],
})

export const FighterWeaponMasteryPick = Traits.defineTrait('fighter/fighter-weapon-mastery/pick', {
  name: 'Fighter Weapon Mastery (Pick)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the pick group, and to expert with the advanced weapons in the pick group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Pick)** The weapon viciously pierces the target, who takes 2 additional damage per weapon damage die.',
  effects: [],
})

export const FighterWeaponMasteryPolearm = Traits.defineTrait('fighter/fighter-weapon-mastery/polearm', {
  name: 'Fighter Weapon Mastery (Polearm)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the polearm group, and to expert with the advanced weapons in the polearm group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Polearm)** The target is moved 5 feet in a direction of your choice. This is [forced movement](content:playing-the-game/forced-movement).',
  effects: [],
})

export const FighterWeaponMasteryShield = Traits.defineTrait('fighter/fighter-weapon-mastery/shield', {
  name: 'Fighter Weapon Mastery (Shield)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the shield group, and to expert with the advanced weapons in the shield group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Shield)** You knock the target back from you 5 feet. This is [forced movement](content:playing-the-game/forced-movement).',
  effects: [],
})

export const FighterWeaponMasterySling = Traits.defineTrait('fighter/fighter-weapon-mastery/sling', {
  name: 'Fighter Weapon Mastery (Sling)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the sling group, and to expert with the advanced weapons in the sling group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Sling)** The target must succeed at a [Fortitude](characteristic:fortitude) save against your [class DC](characteristic:class-dc) or be [stunned 1](content:conditions/stunned).',
  effects: [],
})

export const FighterWeaponMasterySpear = Traits.defineTrait('fighter/fighter-weapon-mastery/spear', {
  name: 'Fighter Weapon Mastery (Spear)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the spear group, and to expert with the advanced weapons in the spear group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Spear)** The weapon pierces the target, weakening its attacks. The target is [clumsy 1](content:conditions/clumsy) until the start of your next turn.',
  effects: [],
})

export const FighterWeaponMasterySword = Traits.defineTrait('fighter/fighter-weapon-mastery/sword', {
  name: 'Fighter Weapon Mastery (Sword)',
  description:
    'Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in the sword group, and to expert with the advanced weapons in the sword group. You gain access to the critical specialization effects of all weapons and unarmed attacks for which you have master proficiency.\n\n**Critical Specialization (Sword)** The target is made off-balance by your attack, becoming [off-guard](content:conditions/off-guard) until the start of your next turn.',
  effects: [],
})

export const SelectFighterWeaponMastery = CharacterOptions.selectTraitOption('fighter/select-fighter-weapon-mastery', {
  name: 'Fighter Weapon Mastery Group',
  filter: {
    specificOptions: [
      FighterWeaponMasteryAxe,
      FighterWeaponMasteryBomb,
      FighterWeaponMasteryBow,
      FighterWeaponMasteryBrawling,
      FighterWeaponMasteryClub,
      FighterWeaponMasteryCrossbow,
      FighterWeaponMasteryDart,
      FighterWeaponMasteryFlail,
      FighterWeaponMasteryHammer,
      FighterWeaponMasteryKnife,
      FighterWeaponMasteryPick,
      FighterWeaponMasteryPolearm,
      FighterWeaponMasteryShield,
      FighterWeaponMasterySling,
      FighterWeaponMasterySpear,
      FighterWeaponMasterySword,
    ],
  },
})

export const ReactiveStrike = Traits.defineTrait('fighter/reactive-strike', {
  name: 'Reactive Strike',
  description:
    "Ever watchful for weaknesses, you can quickly attack foes that leave an opening in their defenses. You gain the Reactive [Strike](content:playing-the-game/strike) reaction.\n\n**Trigger** A creature within your reach uses a [manipulate](content:traits/manipulate) action or a [move](content:traits/move) action, makes a ranged attack, or leaves a square during a move action it's using.\n\nYou lash out at a foe that leaves an opening. Make a melee [Strike](content:playing-the-game/strike) against the triggering creature. If your attack is a critical hit and the trigger was a [manipulate](content:traits/manipulate) action, you [disrupt](content:playing-the-game/disrupting-actions) that action. This Strike doesn't count toward your multiple attack penalty, and your multiple attack penalty doesn't apply to this Strike.",
  tags: [ClassFeature],
  effects: [],
})

export const ReactiveStrikeAction = Abilities.defineAbility('fighter/reactive-strike/action', {
  name: 'Reactive Strike',
  prerequisites: [Traits.traitPrerequisite(ReactiveStrike)],
  actions: [
    Actions.action({
      name: 'Reactive Strike',
      description:
        "Ever watchful for weaknesses, you can quickly attack foes that leave an opening in their defenses. You gain the Reactive [Strike](content:playing-the-game/strike) reaction.\n\n**Trigger** A creature within your reach uses a [manipulate](content:traits/manipulate) action or a [move](content:traits/move) action, makes a ranged attack, or leaves a square during a move action it's using.\n\nYou lash out at a foe that leaves an opening. Make a melee [Strike](content:playing-the-game/strike) against the triggering creature. If your attack is a critical hit and the trigger was a [manipulate](content:traits/manipulate) action, you [disrupt](content:playing-the-game/disrupting-actions) that action. This Strike doesn't count toward your multiple attack penalty, and your multiple attack penalty doesn't apply to this Strike.",
      class: ActionClass.Reaction,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.Reactions }],
})

export const FighterShieldBlock = Traits.defineTrait('fighter/shield-block', {
  name: 'Shield Block',
  description: 'You gain the [Shield Block](trait:feat/shield-block) general feat, a reaction that lets you reduce damage with your shield.',
  tags: [ClassFeature],
  effects: [CharacterEffects.gainTrait(ShieldBlock)],
})

export const Bravery = Traits.defineTrait('fighter/bravery', {
  name: 'Bravery',
  description:
    'Having faced countless foes and the chaos of battle, you have learned how to stand strong in the face of fear. Your proficiency rank for [Will saves](characteristic:will) increases to expert. When you roll a success at a Will save against a [fear](content:traits/fear) effect, you get a critical success instead. In addition, anytime you gain the [frightened](content:conditions/frightened) condition, reduce its value by 1.',
  tags: [ClassFeature],
  effects: [CharacterEffects.modifyCharacteristic(Will, Attributes.modifier(Patches.sum(Expert), { combinability: Proficiency }))],
})

export const FighterWeaponMastery = Traits.defineTrait('fighter/fighter-weapon-mastery', {
  name: 'Fighter Weapon Mastery',
  description:
    'Hours spent training with your preferred weapons, learning and developing new combat techniques, have made you particularly effective with your weapons of choice. Choose one weapon group. Your proficiency rank increases to master with the simple weapons, martial weapons, and unarmed attacks in that group, and to expert with the advanced weapons in that group. You gain access to the [critical specialization effects](content:equipment/critical-specialization) of all weapons and unarmed attacks for which you have master proficiency.',
  tags: [ClassFeature],
  effects: [CharacterEffects.gainCharacterOption(SelectFighterWeaponMastery)],
})

export const BattlefieldSurveyor = Traits.defineTrait('fighter/battlefield-surveyor', {
  name: 'Battlefield Surveyor',
  description:
    'Whether taking stock of an enemy army or simply standing guard, you excel at observing your foes. Your proficiency rank for [Perception](characteristic:perception) increases to master. In addition, you gain a +2 circumstance bonus to Perception checks for initiative, making you faster to react during combat.',
  tags: [ClassFeature],
  effects: [
    CharacterEffects.modifyCharacteristic(Perception, Attributes.modifier(Patches.sum(Master), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(Initiative, Attributes.modifier(Patches.sum(2), { combinability: CircumstanceBonus })),
  ],
})

export const FighterWeaponSpecialization = Traits.defineTrait('fighter/weapon-specialization', {
  name: 'Weapon Specialization',
  description:
    "You've learned how to inflict greater injuries with the weapons you know best. You deal 2 additional damage with weapons and unarmed attacks in which you're an expert. This damage increases to 3 if you're a master, and 4 if you're legendary.",
  tags: [ClassFeature],
  effects: [],
})

export const BattleHardened = Traits.defineTrait('fighter/battle-hardened', {
  name: 'Battle Hardened',
  description:
    'Your experience in battle helps protect you against magic and toxins alike. Your proficiency rank for [Fortitude](characteristic:fortitude) saves increases to master. When you roll a success on a Fortitude save, you get a critical success instead.',
  tags: [ClassFeature],
  effects: [CharacterEffects.modifyCharacteristic(Fortitude, Attributes.modifier(Patches.sum(Master), { combinability: Proficiency }))],
})

export const CombatFlexibility = Traits.defineTrait('fighter/combat-flexibility', {
  name: 'Combat Flexibility',
  description:
    "You can prepare your tactics to suit different situations. When you make your daily preparations, you gain one fighter feat of 8th level or lower that you meet the prerequisites for and don't already have. You can use that feat until your next daily preparations.",
  tags: [ClassFeature],
  effects: [
    CharacterEffects.gainLoadoutSlot(CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.CombatAssessmentAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.DoubleSliceAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.ExactingStrikeAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.PointBlankStanceAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.ReactiveShieldAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.SnaggingStrikeAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.SuddenChargeAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.ViciousSwingAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.AggressiveBlockAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.AssistingShotAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.BladeBrakeAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.BrutishShoveAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.CombatGrabAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.DuelingParryAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.IntimidatingStrikeAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.LightningSwapAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.LungeAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.ReboundingTossAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.SleekRepositionAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.BarrelingChargeAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.DoubleShotAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.DualHandedAssaultAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.PartingShotAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.QuickReversalAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.SlamDownAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.SwipeAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.TwinParryAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.AdvantageousAssaultAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.DazingBlowAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.DisarmingStanceAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.GuardiansDeflectionAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.RevealingStabAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.RicochetStanceAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.ShatterDefensesAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.DuelingRiposteAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.FellingStrikeAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.IncredibleAimAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.MobileShotStanceAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.PositioningAssaultAction, CombatFlexibilityLoadout),
    CharacterEffects.gainAbility(FighterFeats.SuddenLeapAction, CombatFlexibilityLoadout),
  ],
})

export const Fighter = Traits.defineTrait('fighter', {
  name: 'Fighter',
  description:
    "_Fighting for honor, greed, loyalty, or simply the thrill of battle, you are an undisputed master of weaponry and combat techniques. You combine your actions through clever combinations of opening moves, finishing strikes, and counterattacks whenever your foes are unwise enough to drop their guard. Whether you are a knight, mercenary, sharpshooter, or blade master, you have honed your martial skills into an art form and perform devastating critical attacks on your enemies._\n\n**Key Attribute** Strength or Dexterity. At 1st level, your class gives you an attribute boost to your choice of Strength or Dexterity.\n\n**Hit Points** 10 plus your Constitution modifier. You increase your maximum number of HP by this number at 1st level and every level thereafter.\n\n**Initial Proficiencies**\n\n- **Perception** Expert in Perception\n- **Saving Throws** Expert in Fortitude, Expert in Reflex, Trained in Will\n- **Skills** Trained in your choice of Acrobatics or Athletics; Trained in a number of additional skills equal to 3 plus your Intelligence modifier\n- **Attacks** Expert in simple weapons; Expert in martial weapons; Trained in advanced weapons; Expert in unarmed attacks\n- **Defenses** Trained in all armor; Trained in unarmored defense\n- **Class DC** Trained in fighter class DC\n\n**Key Terms**\n\nBelow are some key terms in many fighter class features.\n\n**[Flourish](content:traits/flourish):** Actions with the flourish trait are special techniques that require too much exertion for you to perform frequently. You can use only one action with the flourish trait per round.\n\n**[Press](content:traits/press):** Actions with this trait allow you to follow up earlier attacks. An action with the press trait can be used only if you are currently affected by a multiple attack penalty. You can't use a press action when it's not your turn, even if you use the [Ready](content:playing-the-game/ready) activity. Some actions with the press trait also grant an effect on a failure. The effects that are added on a failure don't apply on a critical failure. If your press action succeeds, you can choose to apply the failure effect instead. (For example, you may wish to do this when an attack deals no damage due to resistance.)\n\n**[Stance](content:traits/stance):** A stance is a general combat strategy that you enter by using an action with the stance trait, and you remain in for some time. A stance lasts until you get knocked out, until its requirements (if any) are violated, until the encounter ends, or until you use a stance action again, whichever comes first. After you take an action with the stance trait, you can't take another one for 1 round. You can enter or be in a stance only in encounter mode. You can Dismiss a stance.",
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(
      HitPoints,
      Attributes.modifier(Patches.sum(NumericExpressions.multiply([NumericExpressions.sum([10, Constitution.variable]), CharacterValues.Level])))
    ),
    CharacterEffects.gainCharacterOption(SelectFighterKeyAttribute),
    CharacterEffects.modifyCharacteristic(Perception, Attributes.modifier(Patches.sum(Expert), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(Fortitude, Attributes.modifier(Patches.sum(Expert), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(Reflex, Attributes.modifier(Patches.sum(Expert), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(Will, Attributes.modifier(Patches.sum(Trained), { combinability: Proficiency })),
    CharacterEffects.gainCharacterOption(SelectFighterSkill),
    CharacterEffects.gainCharacterOption(SelectTrainedSkill),
    CharacterEffects.gainCharacterOption(SelectTrainedSkill),
    CharacterEffects.gainCharacterOption(SelectTrainedSkill),
    CharacterEffects.modifyCharacteristic(SimpleWeapons, Attributes.modifier(Patches.sum(Expert), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(MartialWeapons, Attributes.modifier(Patches.sum(Expert), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(AdvancedWeapons, Attributes.modifier(Patches.sum(Trained), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(UnarmedAttacks, Attributes.modifier(Patches.sum(Expert), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(LightArmor, Attributes.modifier(Patches.sum(Trained), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(MediumArmor, Attributes.modifier(Patches.sum(Trained), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(HeavyArmor, Attributes.modifier(Patches.sum(Trained), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(UnarmoredDefense, Attributes.modifier(Patches.sum(Trained), { combinability: Proficiency })),
    CharacterEffects.modifyCharacteristic(ClassDC, Attributes.modifier(Patches.sum(Trained), { combinability: Proficiency })),
    CharacterEffects.gainTrait(ReactiveStrike),
    CharacterEffects.gainTrait(FighterShieldBlock),
    CharacterEffects.gainCharacterOption(SelectFighterFeat1),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 2), [
      CharacterEffects.gainCharacterOption(SelectFighterFeat2),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [CharacterEffects.gainTrait(Bravery)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 4), [
      CharacterEffects.gainCharacterOption(SelectFighterFeat4),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 5), [CharacterEffects.gainTrait(FighterWeaponMastery)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 6), [
      CharacterEffects.gainCharacterOption(SelectFighterFeat6),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 7), [
      CharacterEffects.gainTrait(BattlefieldSurveyor),
      CharacterEffects.gainTrait(FighterWeaponSpecialization),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 8), [
      CharacterEffects.gainCharacterOption(SelectFighterFeat8),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 9), [
      CharacterEffects.gainTrait(BattleHardened),
      CharacterEffects.gainTrait(CombatFlexibility),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 10), [
      CharacterEffects.gainCharacterOption(SelectFighterFeat10),
    ]),
  ],
})

export const AllFighterEntities = [
  ...AllFighterFeatEntities,
  SelectFighterKeyAttribute,
  SelectFighterSkill,
  SelectFighterFeat1,
  SelectFighterFeat2,
  SelectFighterFeat4,
  SelectFighterFeat6,
  SelectFighterFeat8,
  SelectFighterFeat10,
  FighterWeaponMasteryAxe,
  FighterWeaponMasteryBomb,
  FighterWeaponMasteryBow,
  FighterWeaponMasteryBrawling,
  FighterWeaponMasteryClub,
  FighterWeaponMasteryCrossbow,
  FighterWeaponMasteryDart,
  FighterWeaponMasteryFlail,
  FighterWeaponMasteryHammer,
  FighterWeaponMasteryKnife,
  FighterWeaponMasteryPick,
  FighterWeaponMasteryPolearm,
  FighterWeaponMasteryShield,
  FighterWeaponMasterySling,
  FighterWeaponMasterySpear,
  FighterWeaponMasterySword,
  SelectFighterWeaponMastery,
  ReactiveStrike,
  ReactiveStrikeAction,
  FighterShieldBlock,
  Bravery,
  FighterWeaponMastery,
  BattlefieldSurveyor,
  FighterWeaponSpecialization,
  BattleHardened,
  CombatFlexibility,
  Fighter,
]
