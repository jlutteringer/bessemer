import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  Characteristics,
  CharacterEffects,
  CharacterOptions,
  CharacterValues,
  Creatures,
  Loadout,
  Tags,
  Traits,
} from '@simulacrum/ruleset'
import { Maths, ObjectPaths, Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { RoundingMode } from '@bessemer/cornerstone/math'
import {
  ActionRelation,
  ActionRole,
  ModifyTarget,
  MovementType,
  TargetType,
  TouchRange,
  TriggerEvent,
  TurnBoundary,
  TestDamage,
} from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Characteristic } from '@simulacrum/ruleset/characteristic'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, Ranged, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { ChainMail, PlateArmor, SplintArmor } from '@simulacrum/ruleset-dnd5e/armor'
import { CharacteristicGroups, PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import * as Paladin from '@simulacrum/ruleset-dnd5e/class/class-paladin'
import * as Ranger from '@simulacrum/ruleset-dnd5e/class/class-ranger'
import { Construct } from '@simulacrum/ruleset-dnd5e/creature-type'
import { Acid, Fire, Force, Lightning, Poison, Thunder } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { HitPointResourcePool, TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import { HalfCasterSlots, SpellSlots1, SpellSlots2, SpellSlots3, SpellSlots4, SpellSlots5 } from '@simulacrum/ruleset-dnd5e/spellcasting'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { AnyCreature } from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Class } from '@simulacrum/ruleset-dnd5e/tag'
import * as ArtisansTools from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import * as Tools from '@simulacrum/ruleset-dnd5e/tag/tool'
import { AbilityCheck, SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import {
  ReplicatedArmor,
  ReplicatedItemLoadout,
  SelectArmorPlan,
  SelectLevel10Plan,
  SelectLevel14Plan,
  SelectLevel2Plan,
  SelectLevel6Plan,
} from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/magic-item-plan'
import { HomunculusServant } from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/spell'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { Blinded, Deafened, Paralyzed, Poisoned } from '@simulacrum/ruleset-dnd5e/condition'
import { Concentration } from '@simulacrum/ruleset-dnd5e/duration'

const {
  ArmorClass,
  Charisma,
  Constitution,
  Dexterity,
  DexteritySave,
  HalfCasterLevel,
  HitPoints,
  Initiative,
  Intelligence,
  IntelligenceModifier,
  MovementSpeed,
  ProficiencyBonus,
  Strength,
  StrengthSave,
  Wisdom,
} = PlayerCharacteristics

export const ArtificerLevelTemplate = Characteristics.defineTemplate('artificer-level', {
  name: 'Artificer Level',
  path: ObjectPaths.from('artificerLevel'),
})

export const ArtificerLevel: Characteristic = Characteristics.defineCharacteristic({
  group: CharacteristicGroups.ClassLevels,
  template: ArtificerLevelTemplate,
  baseValue: 0,
})

export const ArcaneArmorAttackTemplate = Characteristics.defineTemplate('arcane-armor-attack', {
  name: 'Arcane Armor Attack',
  path: ObjectPaths.from('arcaneArmorAttack'),
})

export const ArcaneArmorAttack: Characteristic = Characteristics.defineCharacteristic({
  group: CharacteristicGroups.Combat,
  template: ArcaneArmorAttackTemplate,
  baseValue: NumericExpressions.sum([IntelligenceModifier.variable, ProficiencyBonus.variable]),
})

const action = { cost: 1, resource: ActionEconomy.Actions }

const onLongRest: ResourcePool['refresh'] = [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }]

const oncePerLongRest: ResourcePool = { size: 1, refresh: onLongRest }

const intelligenceUses: ResourcePool = {
  size: NumericExpressions.max([1, IntelligenceModifier.variable]),
  refresh: onLongRest,
}

// The base ruleset's spells can't carry an Artificer tag for the shared loadouts' slots to filter by, and slots that list every spell by name are
// unreadable, so the Artificer's spells have loadouts of their own
export const ArtificerCantripLoadout = Loadout.defineLoadoutType('artificer/cantrip', { name: 'Artificer Cantrips' })

export const ArtificerSpellLoadout = Loadout.defineLoadoutType('artificer/prepared-spell', { name: 'Prepared Artificer Spells' })

export const Spellcasting = Traits.defineTrait('artificer/spellcasting', {
  name: 'Artificer Spellcasting',
  description:
    "You cast Artificer spells with **Intelligence**, through tools: Thieves' Tools, Tinker's Tools, or another kind of Artisan's Tools you are proficient with is your Spellcasting Focus. You must have a focus in hand to cast an Artificer spell, and the spell then always has a Material component.\n\nWhenever you finish a Long Rest, you can replace one of your cantrips and any of your prepared spells with other Artificer spells. Spells that an Artificer feature always keeps prepared count as Artificer spells for you.",
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ), // Twice the rounded-up half, so that it stays rounded up on its own next to a Paladin's or Ranger's levels
    CharacterEffects.modifyCharacteristic(
      HalfCasterLevel,
      Attributes.modifier(
        Patches.sum(
          NumericExpressions.multiply([
            2,
            NumericExpressions.round(NumericExpressions.multiply([ArtificerLevel.variable, 1 / 2]), 0, RoundingMode.Ceiling),
          ])
        )
      )
    ),
    CharacterEffects.gainTrait(HalfCasterSlots),
    CharacterEffects.conditional(
      Expressions.and([
        Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
        Expressions.or([Traits.traitPrerequisite(Paladin.Level1), Traits.traitPrerequisite(Ranger.Level1)]),
      ]),
      [CharacterEffects.gainResourcePool(SpellSlots2)]
    ),
    CharacterEffects.conditional(
      Expressions.and([
        Expressions.greaterThanOrEqual(CharacterValues.Level, 8),
        Expressions.or([Traits.traitPrerequisite(Paladin.Level1), Traits.traitPrerequisite(Ranger.Level1)]),
      ]),
      [CharacterEffects.gainResourcePool(SpellSlots3)]
    ),
    CharacterEffects.conditional(
      Expressions.and([
        Expressions.greaterThanOrEqual(CharacterValues.Level, 12),
        Expressions.or([Traits.traitPrerequisite(Paladin.Level1), Traits.traitPrerequisite(Ranger.Level1)]),
      ]),
      [CharacterEffects.gainResourcePool(SpellSlots4)]
    ),
    CharacterEffects.conditional(
      Expressions.and([
        Expressions.greaterThanOrEqual(CharacterValues.Level, 16),
        Expressions.or([Traits.traitPrerequisite(Paladin.Level1), Traits.traitPrerequisite(Ranger.Level1)]),
      ]),
      [CharacterEffects.gainResourcePool(SpellSlots5)]
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Artificer

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('artificer/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.Arcana,
      SkillProficiencies.History,
      SkillProficiencies.Investigation,
      SkillProficiencies.Medicine,
      SkillProficiencies.Nature,
      SkillProficiencies.Perception,
      SkillProficiencies.SleightOfHand,
    ],
  },
})

export const ArtificerSubclass = Tags.defineTraitTag('artificer/subclass', { name: 'Artificer Subclass' })

export const SelectArtificerSubclass = CharacterOptions.selectTraitOption('artificer/select-subclass', {
  name: 'Artificer Subclass',
  filter: { tags: [ArtificerSubclass] },
})

export const CoreTraits = Traits.defineTrait('artificer/core-traits', {
  name: 'Artificer Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(3))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Constitution),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Intelligence),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Tools.ThievesTools),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(ArtisansTools.SelectArtisansTools),
  ],
})

export const Level1 = Traits.defineTrait('artificer/level-1', {
  name: 'Artificer',
  description:
    "A master of invention who unlocks extraordinary capabilities in objects through **ingenuity and magic**.\n\n**Primary Ability:** Intelligence\n\n**Hit Point Die:** d8 per Artificer level\n\n**Starting Equipment:** Studded Leather Armor, Dagger, Thieves' Tools, Tinker's Tools, Dungeoneer's Pack, and 16 GP; or 150 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([Expressions.equals([CharacterValues.Level, 1]), Expressions.and([Expressions.greaterThanOrEqual(Intelligence.variable, 13)])]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainTrait(Proficiencies.MediumArmor),
    CharacterEffects.gainTrait(Proficiencies.Shields),
    CharacterEffects.gainTrait(ArtisansTools.TinkersTools),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainTrait(Spellcasting),
    CharacterEffects.gainAbility(Spells.AcidSplash, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.DancingLights, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.Elementalism, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.FireBolt, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.Guidance, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.Light, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.MageHand, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.Message, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.PoisonSpray, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.Prestidigitation, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.RayOfFrost, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.Resistance, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.ShockingGrasp, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.SpareTheDying, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.ThornWhip, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.Thunderclap, ArtificerCantripLoadout),
    CharacterEffects.gainAbility(Spells.TrueStrike, ArtificerCantripLoadout),
    CharacterEffects.gainLoadoutSlot(ArtificerCantripLoadout, {}),
    CharacterEffects.gainLoadoutSlot(ArtificerCantripLoadout, {}),
    CharacterEffects.gainAbility(Spells.Alarm, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.CureWounds, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectMagic, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.DisguiseSelf, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.ExpeditiousRetreat, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.FaerieFire, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.FalseLife, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.FeatherFall, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Grease, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Identify, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Jump, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Longstrider, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.PurifyFoodAndDrink, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Sanctuary, ArtificerSpellLoadout),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
    CharacterEffects.gainAbility(Spells.Mending, null),
  ],
})

export const TinkersMagic = Abilities.defineAbility('artificer/tinkers-magic', {
  name: "Tinker's Magic",
  prerequisites: [Traits.traitPrerequisite(Level1)],
  effects: [CharacterEffects.descriptive('You know the **Mending** cantrip.')],
  resource: intelligenceUses,
  costs: [action, { cost: 1 }],
  actions: [
    Actions.action({
      name: 'Create an Item',
      description:
        "While holding Tinker's Tools, you create one of these items in an unoccupied space within 5 feet of yourself: Ball Bearings, Basket, Bedroll, Bell, Blanket, Block and Tackle, Glass Bottle, Bucket, Caltrops, Candle, Crowbar, Flask, Grappling Hook, Hunting Trap, Jug, Lamp, Manacles, Net, Oil, Paper, Parchment, Pole, Pouch, Rope, Sack, Shovel, Iron Spikes, String, Tinderbox, Torch, or Vial.\n\nIt vanishes when you finish a Long Rest.",
      class: ActionClass.Action,
    }),
  ],
})

export const Level2 = Traits.defineTrait('artificer/level-2', {
  name: 'Artificer (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectLevel2Plan),
    CharacterEffects.gainCharacterOption(SelectLevel2Plan),
    CharacterEffects.gainCharacterOption(SelectLevel2Plan),
    CharacterEffects.gainCharacterOption(SelectLevel2Plan),
    CharacterEffects.gainLoadoutSlot(ReplicatedItemLoadout, {}),
    CharacterEffects.gainLoadoutSlot(ReplicatedItemLoadout, {}),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const ReplicateMagicItem = Abilities.defineAbility('artificer/replicate-magic-item', {
  name: 'Replicate Magic Item',
  description:
    'You know plans for making magic items. Whenever you gain an Artificer level, you can replace one of them with another plan you qualify for, which makes any item created with the old plan vanish.',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  effects: [
    CharacterEffects.descriptive(
      "You can have as many items from this feature as you have **Replicated Magic Items** slots. If you create more, the oldest vanishes first. The items also vanish 1d4 days after you die. A vanishing container's contents appear harmlessly in and around its space."
    ),
    CharacterEffects.descriptive('You can use a Wand or weapon created by this feature as your Spellcasting Focus.'),
  ],
  actions: [
    Actions.action({
      name: 'Create Magic Items',
      description:
        "With Tinker's Tools in hand, you create up to as many magic items as you can have, each based on a different plan you know. You can attune to an item that requires Attunement the instant you create it.",
      class: ActionClass.Activity,
      annotation: 'Long Rest',
    }),
  ],
})

export const Level3 = Traits.defineTrait('artificer/level-3', {
  name: 'Artificer (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectArtificerSubclass),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const Level4 = Traits.defineTrait('artificer/level-4', {
  name: 'Artificer (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const Level5 = Traits.defineTrait('artificer/level-5', {
  name: 'Artificer (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.Aid, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.AlterSelf, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.ArcaneLock, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.ArcaneVigor, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Blur, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.ContinualFlame, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Darkvision, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.DragonsBreath, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.EnhanceAbility, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.EnlargeReduce, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.HeatMetal, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(HomunculusServant, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Invisibility, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.LesserRestoration, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Levitate, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.MagicMouth, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.MagicWeapon, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromPoison, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.RopeTrick, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.SeeInvisibility, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpiderClimb, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Web, ArtificerSpellLoadout),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const Level6 = Traits.defineTrait('artificer/level-6', {
  name: 'Artificer (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectLevel6Plan),
    CharacterEffects.gainLoadoutSlot(ReplicatedItemLoadout, {}),
  ],
})

export const ChargeMagicItem = Abilities.defineAbility('artificer/charge-magic-item', {
  name: 'Charge Magic Item',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
  ],
  actions: [
    Actions.action({
      description:
        "You expend a level 1+ spell slot and touch a magic item within 5 feet of yourself that you created with **Replicate Magic Item** and that uses charges. It regains a number of charges equal to the slot's level.",
      class: ActionClass.Action,
    }),
  ],
})

export const DrainMagicItem = Abilities.defineAbility('artificer/drain-magic-item', {
  name: 'Drain Magic Item',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You touch a magic item within 5 feet of yourself that you created with **Replicate Magic Item**. It vanishes and becomes a spell slot, which itself vanishes when you finish a Long Rest.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.choose([
            {
              label: 'Common Item',
              effects: [Actions.gainResource(SpellSlots1, 1)],
            },
            {
              label: 'Uncommon or Rare Item',
              effects: [Actions.gainResource(SpellSlots2, 1)],
            },
          ]),
        ]),
      ],
    }),
  ],
})

export const TransmuteMagicItem = Abilities.defineAbility('artificer/transmute-magic-item', {
  name: 'Transmute Magic Item',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  resource: oncePerLongRest,
  costs: [action, { cost: 1 }],
  actions: [
    Actions.action({
      description:
        'You touch a magic item within 5 feet of yourself that you created with **Replicate Magic Item** and turn it into a different magic item, based on a plan you know.',
      class: ActionClass.Action,
    }),
  ],
})

export const Level7 = Traits.defineTrait('artificer/level-7', {
  name: 'Artificer (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const FlashOfGenius = Abilities.defineAbility('artificer/flash-of-genius', {
  name: 'Flash of Genius',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  resource: intelligenceUses,
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.FailsTest,
        subject: {
          targets: AnyCreature,
          range: 30,
        },
        tests: [AbilityCheck, SavingThrow],
        requirement: 'You can see the creature, if it is not you.',
      },
      effects: [Actions.modify(ModifyTarget.Roll, NumericExpressions.max([1, IntelligenceModifier.variable]))],
    }),
  ],
})

export const Level8 = Traits.defineTrait('artificer/level-8', {
  name: 'Artificer (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level9 = Traits.defineTrait('artificer/level-9', {
  name: 'Artificer (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.Blink, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.CreateFoodAndWater, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.DispelMagic, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.ElementalWeapon, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Fly, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.GlyphOfWarding, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Haste, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Revivify, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.WaterBreathing, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.WaterWalk, ArtificerSpellLoadout),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const Level10 = Traits.defineTrait('artificer/level-10', {
  name: 'Artificer (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectLevel10Plan),
    CharacterEffects.gainLoadoutSlot(ReplicatedItemLoadout, {}),
    CharacterEffects.gainLoadoutSlot(ArtificerCantripLoadout, {}),
  ],
})

export const MagicItemAdept = Abilities.defineAbility('artificer/magic-item-adept', {
  name: 'Magic Item Adept',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  effects: [CharacterEffects.descriptive('You can be attuned to up to **four** magic items at once.')],
})

export const Level11 = Traits.defineTrait('artificer/level-11', {
  name: 'Artificer (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const SpellStoringItem = Abilities.defineAbility('artificer/spell-storing-item', {
  name: 'Spell-Storing Item',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  resource: {
    size: NumericExpressions.max([2, NumericExpressions.multiply([2, IntelligenceModifier.variable])]),
    refresh: onLongRest,
  },
  actions: [
    Actions.action({
      name: 'Store a Spell',
      description:
        "Storing another spell in an object ends the previous one's magic, along with any uses it had left.\n\nYou touch a Simple or Martial weapon, or an item you can use as a Spellcasting Focus, and store a level 1, 2, or 3 Artificer spell in it. You needn't have the spell prepared, but it must have a casting time of an action and no Material component that it consumes.",
      class: ActionClass.Activity,
      annotation: 'Long Rest',
    }),
    Actions.action({
      name: 'Use the Stored Spell',
      description:
        "Any creature holding the object can do this. It produces the spell's effect, using your spellcasting ability modifier, and has to concentrate if the spell requires Concentration. The object can't be used this way again until the start of that creature's next turn.",
      class: ActionClass.Action,
      costs: [
        action,
        {
          cost: 1,
        },
      ],
    }),
  ],
})

export const Level12 = Traits.defineTrait('artificer/level-12', {
  name: 'Artificer (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('artificer/level-13', {
  name: 'Artificer (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.ArcaneEye, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Fabricate, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.FreedomOfMovement, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.LeomundsSecretChest, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.MordenkainensFaithfulHound, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.MordenkainensPrivateSanctum, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.OtilukesResilientSphere, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.StoneShape, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Stoneskin, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.SummonConstruct, ArtificerSpellLoadout),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const AdvancedArtifice = Traits.defineTrait('artificer/advanced-artifice', {
  name: 'Advanced Artifice',
  description: 'You can attune to a fifth magic item, and regain one expended use of **Flash of Genius** when you finish a Short Rest.',
  effects: [
    CharacterEffects.modifyAbility(
      MagicItemAdept,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          name: Patches.set('Magic Item Savant'),
          effects: Patches.set([CharacterEffects.descriptive('You can be attuned to up to **five** magic items at once.')]),
        })
      )
    ),
    CharacterEffects.modifyResourcePool(
      FlashOfGenius.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          refresh: Patches.concatenate([
            {
              period: GameTimeUnit.ShortRest,
              amount: 1,
            },
          ]),
        })
      )
    ),
  ],
})

export const Level14 = Traits.defineTrait('artificer/level-14', {
  name: 'Artificer (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(AdvancedArtifice),
    CharacterEffects.gainCharacterOption(SelectLevel14Plan),
    CharacterEffects.gainLoadoutSlot(ReplicatedItemLoadout, {}),
    CharacterEffects.gainLoadoutSlot(ArtificerCantripLoadout, {}),
  ],
})

export const Level15 = Traits.defineTrait('artificer/level-15', {
  name: 'Artificer (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const Level16 = Traits.defineTrait('artificer/level-16', {
  name: 'Artificer (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('artificer/level-17', {
  name: 'Artificer (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.AnimateObjects, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.BigbysHand, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.CircleOfPower, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.Creation, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.GreaterRestoration, ArtificerSpellLoadout),
    CharacterEffects.gainAbility(Spells.WallOfStone, ArtificerSpellLoadout),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const Level18 = Traits.defineTrait('artificer/level-18', {
  name: 'Artificer (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.modifyAbility(
      MagicItemAdept,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          name: Patches.set('Magic Item Master'),
          effects: Patches.set([CharacterEffects.descriptive('You can be attuned to up to **six** magic items at once.')]),
        })
      )
    ),
    CharacterEffects.gainCharacterOption(SelectLevel14Plan),
    CharacterEffects.gainLoadoutSlot(ReplicatedItemLoadout, {}),
  ],
})

export const Level19 = Traits.defineTrait('artificer/level-19', {
  name: 'Artificer (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
    CharacterEffects.gainLoadoutSlot(ArtificerSpellLoadout, {}),
  ],
})

export const Level20 = Traits.defineTrait('artificer/level-20', {
  name: 'Artificer (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ArtificerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const SoulOfArtifice = Abilities.defineAbility('artificer/soul-of-artifice', {
  name: 'Soul of Artifice',
  prerequisites: [Traits.traitPrerequisite(Level20)],
  effects: [
    CharacterEffects.descriptive(
      '**Magical Guidance:** when you finish a Short Rest while attuned to at least one magic item, you regain all expended uses of **Flash of Genius**.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Cheat Death',
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.TakesDamage, requirement: 'The damage reduces you to 0 Hit Points but does not kill you outright.' },
      effects: [
        Actions.descriptive(
          'You disintegrate any number of Uncommon or Rare magic items created by your Replicate Magic Item. Your Hit Points instead change to 20 times the number of items disintegrated.'
        ),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Subclasses

const extraAttackText = 'You can attack **twice**, instead of once, whenever you take the Attack action on your turn.'

// ---------------------------------------------------------------------------------------------------------------------
// Alchemist

export const AlchemistToolsOfTheTrade = Traits.defineTrait('artificer/alchemist-tools-of-the-trade', {
  name: 'Tools of the Trade',
  description:
    "You gain proficiency with **Alchemist's Supplies** and the **Herbalism Kit**, or with another type of Artisan's Tools of your choice for each one you already have. Brewing a potion with the crafting rules takes you half the usual time.",
  effects: [CharacterEffects.gainTrait(ArtisansTools.AlchemistsSupplies), CharacterEffects.gainTrait(Tools.HerbalismKit)],
})

export const AlchemistSpells = Traits.defineTrait('artificer/alchemist-spells', {
  name: 'Alchemist Spells',
  description:
    "You always have these spells prepared.\n\n**Artificer level 3:** Healing Word, Ray of Sickness\n\n**Artificer level 5:** Flaming Sphere, Melf's Acid Arrow\n\n**Artificer level 9:** Gaseous Form, Mass Healing Word\n\n**Artificer level 13:** Death Ward, Vitriolic Sphere\n\n**Artificer level 17:** Cloudkill, Raise Dead",
  effects: [
    CharacterEffects.conditional(Traits.traitPrerequisite(Level3), [
      CharacterEffects.gainAbility(Spells.HealingWord, null),
      CharacterEffects.gainAbility(Spells.RayOfSickness, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.FlamingSphere, null),
      CharacterEffects.gainAbility(Spells.MelfsAcidArrow, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.GaseousForm, null),
      CharacterEffects.gainAbility(Spells.MassHealingWord, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainAbility(Spells.DeathWard, null),
      CharacterEffects.gainAbility(Spells.VitriolicSphere, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainAbility(Spells.Cloudkill, null),
      CharacterEffects.gainAbility(Spells.RaiseDead, null),
    ]),
  ],
})

export const ExperimentalElixir = Abilities.defineAbility('artificer/experimental-elixir', {
  name: 'Experimental Elixir',
  universal: false,
  resource: {
    size: NumericExpressions.sum([
      2,
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ArtificerLevel.variable, -4])])]),
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ArtificerLevel.variable, -8])])]),
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ArtificerLevel.variable, -14])])]),
      ]),
    ]),
    refresh: onLongRest,
  },
  actions: [
    Actions.action({
      name: 'Produce Elixirs',
      description:
        "Holding Alchemist's Supplies, you produce as many elixirs as you have uses of this feature, and roll **1d6** for the effect of each. An elixir and its vial vanish when it is drunk or poured out, or when you finish your next Long Rest.",
      class: ActionClass.Activity,
      annotation: 'Long Rest',
    }),
    Actions.action({
      name: 'Produce an Additional Elixir',
      description: "Holding Alchemist's Supplies, you expend a spell slot to produce another elixir, choosing its effect instead of rolling.",
      class: ActionClass.Action,
      costs: [action],
    }),
    Actions.action({
      name: 'Drink or Administer an Elixir',
      description:
        'Any creature that has the elixir can do this. The effect is the one the elixir was made with, by its number on the d6; on a 6, you choose it from the others when you produce the elixir.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.select({
          range: 5,
          targets: AnyCreature,
          effects: [
            Actions.choose([
              {
                label: '1: Healing',
                effects: [
                  Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(2, 8), IntelligenceModifier.variable])),
                ],
              },
              {
                label: '2: Swiftness',
                effects: [
                  Actions.condition('Elixir of Swiftness', {
                    duration: ActionDurations.hours(1),
                    effects: [Actions.bonus(MovementSpeed, 10)],
                  }),
                ],
              },
              {
                label: '3: Resilience',
                effects: [
                  Actions.condition('Elixir of Resilience', {
                    duration: ActionDurations.minutes(10),
                    effects: [Actions.bonus(ArmorClass, 1)],
                  }),
                ],
              },
              {
                label: '4: Boldness',
                effects: [
                  Actions.condition('Elixir of Boldness', {
                    duration: ActionDurations.minutes(1),
                    effects: [CharacterEffects.descriptive('It can roll 1d4 and add the number to every attack roll and saving throw it makes.')],
                  }),
                ],
              },
              {
                label: '5: Flight',
                effects: [
                  Actions.condition('Elixir of Flight', {
                    duration: ActionDurations.minutes(10),
                    effects: [CharacterEffects.descriptive('It has a Fly Speed of 10 feet.')],
                  }),
                ],
              },
            ]),
          ],
        }),
      ],
    }),
  ],
})

export const Alchemist = Traits.defineTrait('artificer/alchemist', {
  name: 'Alchemist',
  description: 'An expert at **combining reagents** to produce magical effects, giving life and leeching it away.',
  tags: [ArtificerSubclass],
  effects: [
    CharacterEffects.gainTrait(AlchemistToolsOfTheTrade),
    CharacterEffects.gainTrait(AlchemistSpells),
    CharacterEffects.gainAbility(ExperimentalElixir),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.modifyAbility(
        ExperimentalElixir,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            actions: Patches.set([
              Actions.action({
                name: 'Produce Elixirs',
                description:
                  "Holding Alchemist's Supplies, you produce as many elixirs as you have uses of this feature, and roll **1d6** for the effect of each. An elixir and its vial vanish when it is drunk or poured out, or when you finish your next Long Rest.",
                class: ActionClass.Activity,
                annotation: 'Long Rest',
              }),
              Actions.action({
                name: 'Produce an Additional Elixir',
                description:
                  "Holding Alchemist's Supplies, you expend a spell slot to produce another elixir, choosing its effect instead of rolling.",
                class: ActionClass.Action,
                costs: [action],
              }),
              Actions.action({
                name: 'Drink or Administer an Elixir',
                description:
                  'Any creature that has the elixir can do this. The effect is the one the elixir was made with, by its number on the d6; on a 6, you choose it from the others when you produce the elixir.',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                  {
                    cost: 1,
                  },
                ],
                effects: [
                  Actions.select({
                    range: 5,
                    targets: AnyCreature,
                    effects: [
                      Actions.choose([
                        {
                          label: '1: Healing',
                          effects: [
                            Actions.gainResource(
                              HitPointResourcePool,
                              NumericExpressions.sum([RandomExpressions.dice(3, 8), IntelligenceModifier.variable])
                            ),
                          ],
                        },
                        {
                          label: '2: Swiftness',
                          effects: [
                            Actions.condition('Elixir of Swiftness', {
                              duration: ActionDurations.hours(1),
                              effects: [Actions.bonus(MovementSpeed, 15)],
                            }),
                          ],
                        },
                        {
                          label: '3: Resilience',
                          effects: [
                            Actions.condition('Elixir of Resilience', {
                              duration: ActionDurations.hours(1),
                              effects: [Actions.bonus(ArmorClass, 1)],
                            }),
                          ],
                        },
                        {
                          label: '4: Boldness',
                          effects: [
                            Actions.condition('Elixir of Boldness', {
                              duration: ActionDurations.minutes(10),
                              effects: [
                                CharacterEffects.descriptive('It can roll 1d4 and add the number to every attack roll and saving throw it makes.'),
                              ],
                            }),
                          ],
                        },
                        {
                          label: '5: Flight',
                          effects: [
                            Actions.condition('Elixir of Flight', {
                              duration: ActionDurations.minutes(10),
                              effects: [CharacterEffects.descriptive('It has a Fly Speed of 20 feet.')],
                            }),
                          ],
                        },
                      ]),
                    ],
                  }),
                ],
              }),
            ]),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [
      CharacterEffects.modifyAbility(
        ExperimentalElixir,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            actions: Patches.set([
              Actions.action({
                name: 'Produce Elixirs',
                description:
                  "Holding Alchemist's Supplies, you produce as many elixirs as you have uses of this feature, and roll **1d6** for the effect of each. An elixir and its vial vanish when it is drunk or poured out, or when you finish your next Long Rest.",
                class: ActionClass.Activity,
                annotation: 'Long Rest',
              }),
              Actions.action({
                name: 'Produce an Additional Elixir',
                description:
                  "Holding Alchemist's Supplies, you expend a spell slot to produce another elixir, choosing its effect instead of rolling.",
                class: ActionClass.Action,
                costs: [action],
              }),
              Actions.action({
                name: 'Drink or Administer an Elixir',
                description:
                  'Any creature that has the elixir can do this. The effect is the one the elixir was made with, by its number on the d6; on a 6, you choose it from the others when you produce the elixir.',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                  {
                    cost: 1,
                  },
                ],
                effects: [
                  Actions.select({
                    range: 5,
                    targets: AnyCreature,
                    effects: [
                      Actions.choose([
                        {
                          label: '1: Healing',
                          effects: [
                            Actions.gainResource(
                              HitPointResourcePool,
                              NumericExpressions.sum([RandomExpressions.dice(4, 8), IntelligenceModifier.variable])
                            ),
                          ],
                        },
                        {
                          label: '2: Swiftness',
                          effects: [
                            Actions.condition('Elixir of Swiftness', {
                              duration: ActionDurations.hours(1),
                              effects: [Actions.bonus(MovementSpeed, 20)],
                            }),
                          ],
                        },
                        {
                          label: '3: Resilience',
                          effects: [
                            Actions.condition('Elixir of Resilience', {
                              duration: ActionDurations.hours(8),
                              effects: [Actions.bonus(ArmorClass, 1)],
                            }),
                          ],
                        },
                        {
                          label: '4: Boldness',
                          effects: [
                            Actions.condition('Elixir of Boldness', {
                              duration: ActionDurations.hours(1),
                              effects: [
                                CharacterEffects.descriptive('It can roll 1d4 and add the number to every attack roll and saving throw it makes.'),
                              ],
                            }),
                          ],
                        },
                        {
                          label: '5: Flight',
                          effects: [
                            Actions.condition('Elixir of Flight', {
                              duration: ActionDurations.minutes(10),
                              effects: [CharacterEffects.descriptive('It has a Fly Speed of 30 feet.')],
                            }),
                          ],
                        },
                      ]),
                    ],
                  }),
                ],
              }),
            ]),
          })
        )
      ),
    ]),
  ],
})

export const AlchemicalSavant = Abilities.defineAbility('artificer/alchemical-savant', {
  name: 'Alchemical Savant',
  prerequisites: [Traits.traitPrerequisite(Alchemist), Traits.traitPrerequisite(Level5)],
  effects: [
    CharacterEffects.descriptive(
      "When you cast a spell using your Alchemist's Supplies as the Spellcasting Focus, you add your **Intelligence modifier** (minimum of +1) to one roll of the spell that restores Hit Points or deals Acid, Fire, or Poison damage."
    ),
  ],
})

export const RestorativeReagents = Abilities.defineAbility('artificer/restorative-reagents', {
  name: 'Restorative Reagents',
  prerequisites: [Traits.traitPrerequisite(Alchemist), Traits.traitPrerequisite(Level9)],
  resource: intelligenceUses,
  actions: [
    Actions.action({
      name: 'Lesser Restoration',
      description: "You need neither a spell slot nor to have the spell prepared, but must use Alchemist's Supplies as the Spellcasting Focus.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.select({
          range: TouchRange,
          targets: AnyCreature,
          effects: [
            Actions.end({
              filter: [Blinded, Deafened, Paralyzed, Poisoned],
              count: 1,
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ChemicalMastery = Abilities.defineAbility('artificer/chemical-mastery', {
  name: 'Chemical Mastery',
  prerequisites: [Traits.traitPrerequisite(Alchemist), Traits.traitPrerequisite(Level15)],
  effects: [
    CharacterEffects.descriptive(
      'You have **Resistance** to Acid damage and Poison damage, and **Immunity** to the [Poisoned](condition-tag:poisoned) condition.'
    ),
  ],
  resource: oncePerLongRest,
  actions: [
    Actions.action({
      name: 'Alchemical Eruption',
      description: 'You can use this only once on each of your turns.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.TakesDamage,
        subject: {
          targets: AnyCreature,
        },
        damageTypes: [Acid, Fire, Poison],
        requirement: 'The damage comes from an Artificer spell you cast.',
      },
      effects: [Actions.on(ActionRole.Subject, [Actions.damage(RandomExpressions.dice(2, 8), Force)])],
    }),
    Actions.action({
      name: "Tasha's Bubbling Cauldron",
      description:
        "You need no spell slot or Material components, nor to have the spell prepared, but must use Alchemist's Supplies as the Spellcasting Focus.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        {
          cost: 1,
        },
      ],
      effects: [],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Armorer

export const ArmorerToolsOfTheTrade = Traits.defineTrait('artificer/armorer-tools-of-the-trade', {
  name: 'Tools of the Trade',
  description:
    "You gain training with **Heavy armor** and proficiency with **Smith's Tools**, or with another type of Artisan's Tools of your choice if you already have them. Crafting nonmagical or magic armor takes you half the usual time.",
  effects: [CharacterEffects.gainTrait(Proficiencies.HeavyArmor), CharacterEffects.gainTrait(ArtisansTools.SmithsTools)],
})

export const ArmorerSpells = Traits.defineTrait('artificer/armorer-spells', {
  name: 'Armorer Spells',
  description:
    'You always have these spells prepared.\n\n**Artificer level 3:** Magic Missile, Thunderwave\n\n**Artificer level 5:** Mirror Image, Shatter\n\n**Artificer level 9:** Hypnotic Pattern, Lightning Bolt\n\n**Artificer level 13:** Fire Shield, Greater Invisibility\n\n**Artificer level 17:** Passwall, Wall of Force',
  effects: [
    CharacterEffects.conditional(Traits.traitPrerequisite(Level3), [
      CharacterEffects.gainAbility(Spells.MagicMissile, null),
      CharacterEffects.gainAbility(Spells.Thunderwave, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.MirrorImage, null),
      CharacterEffects.gainAbility(Spells.Shatter, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.HypnoticPattern, null),
      CharacterEffects.gainAbility(Spells.LightningBolt, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainAbility(Spells.FireShield, null),
      CharacterEffects.gainAbility(Spells.GreaterInvisibility, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainAbility(Spells.Passwall, null),
      CharacterEffects.gainAbility(Spells.WallOfForce, null),
    ]),
  ],
})

export const ArmorModelLoadout = Loadout.defineLoadoutType('artificer/armor-model', { name: 'Armor Model' })

export const ArmorModel = Traits.defineTrait('artificer/armor-model', {
  name: 'Armor Model',
  description:
    "Your Arcane Armor has one of three models, **Dreadnaught**, **Guardian**, or **Infiltrator**, whose benefits you have while you wear it. You can change the model whenever you finish a Short or Long Rest with Smith's Tools in hand.\n\nEach model includes a special weapon that uses your Intelligence modifier for its attack and damage rolls. You can use Strength or Dexterity instead, as for a normal weapon of its kind.",
  effects: [CharacterEffects.gainLoadoutSlot(ArmorModelLoadout, {})],
})

export const Dreadnaught = Abilities.defineAbility('artificer/armor-model/dreadnaught', {
  name: 'Dreadnaught',
  prerequisites: [Traits.traitPrerequisite(ArmorModel)],
  loadout: ArmorModelLoadout,
  resource: intelligenceUses,
  actions: [
    Actions.attack({
      name: 'Attack with Force Demolisher',
      description: 'A Simple Melee weapon with the Reach property.',
      class: ActionClass.Action,
      costs: [action],
      tags: [WeaponAttack, Melee],
      range: 10,
      offense: ArcaneArmorAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Force,
      potency: IntelligenceModifier,
      outcomes: {
        success: [
          Actions.descriptive('If the target is a creature at least one size smaller than you, you can move it.'),
          Actions.choose(
            [
              {
                effects: [Actions.move(MovementType.Push, 10)],
              },
              {
                effects: [Actions.move(MovementType.Pull, 10)],
              },
            ],
            {
              optional: true,
            }
          ),
        ],
      },
    }),
    Actions.action({
      name: 'Giant Stature',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Giant Stature', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('Your reach increases by 5 feet.'),
              CharacterEffects.descriptive(
                "If you are smaller than Large, you become Large, along with anything you are wearing. If there isn't enough room, your size doesn't change."
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Guardian = Abilities.defineAbility('artificer/armor-model/guardian', {
  name: 'Guardian',
  prerequisites: [Traits.traitPrerequisite(ArmorModel)],
  loadout: ArmorModelLoadout,
  actions: [
    Actions.attack({
      name: 'Attack with Thunder Pulse',
      description: 'A Simple Melee weapon.',
      class: ActionClass.Action,
      costs: [action],
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: ArcaneArmorAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Thunder,
      potency: IntelligenceModifier,
      outcomes: {
        success: [
          Actions.condition('Thunder Pulse', {
            duration: ActionDurations.rounds(1, {
              boundary: TurnBoundary.TurnStart,
            }),
            effects: [CharacterEffects.descriptive('It has Disadvantage on attack rolls against targets other than you.')],
          }),
        ],
      },
    }),
    Actions.action({
      name: 'Defensive Field',
      description: 'You lose these Temporary Hit Points if you doff the armor.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      requirement: 'You are Bloodied.',
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, ArtificerLevel.variable)])],
    }),
  ],
})

export const Infiltrator = Abilities.defineAbility('artificer/armor-model/infiltrator', {
  name: 'Infiltrator',
  prerequisites: [Traits.traitPrerequisite(ArmorModel)],
  loadout: ArmorModelLoadout,
  effects: [
    Actions.bonus(MovementSpeed, 5),
    CharacterEffects.descriptive(
      'You have **Advantage** on Dexterity (Stealth) checks. If the armor imposes Disadvantage on them, the two cancel each other.'
    ),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Lightning Launcher',
      description: 'A Simple Ranged weapon. Attacks beyond 90 feet, up to 300 feet, have Disadvantage.',
      class: ActionClass.Action,
      costs: [action],
      tags: [WeaponAttack, Ranged],
      range: 90,
      offense: ArcaneArmorAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Lightning,
      potency: IntelligenceModifier,
      outcomes: {
        success: [Actions.descriptive('Once on each of your turns, you can deal an extra 1d6 Lightning damage to a creature you hit.')],
      },
    }),
  ],
})

export const ImprovedArmorer = Traits.defineTrait('artificer/improved-armorer', {
  name: 'Improved Armorer',
  description:
    "You learn an additional magic item plan and can create an additional item with **Replicate Magic Item**, both in the Armor category. If you replace that plan, it must be with another Armor plan.\n\nYour armor model's special weapon has a +1 bonus to attack rolls and damage rolls.",
  effects: [
    CharacterEffects.gainCharacterOption(SelectArmorPlan),
    CharacterEffects.gainLoadoutSlot(ReplicatedItemLoadout, {
      filter: {
        tags: [ReplicatedArmor],
      },
    }),
    CharacterEffects.modifyCharacteristic(ArcaneArmorAttack, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyAbility(
      Dreadnaught,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.attack({
              name: 'Attack with Force Demolisher',
              description: 'A Simple Melee weapon with the Reach property.',
              class: ActionClass.Action,
              costs: [action],
              tags: [WeaponAttack, Melee],
              range: 10,
              offense: ArcaneArmorAttack,
              defense: ArmorClass,
              dice: NumericExpressions.sum([RandomExpressions.dice(1, 10), 1]),
              damageType: Force,
              potency: IntelligenceModifier,
              outcomes: {
                success: [
                  Actions.descriptive('If the target is a creature at least one size smaller than you, you can move it.'),
                  Actions.choose(
                    [
                      {
                        effects: [Actions.move(MovementType.Push, 10)],
                      },
                      {
                        effects: [Actions.move(MovementType.Pull, 10)],
                      },
                    ],
                    {
                      optional: true,
                    }
                  ),
                ],
              },
            }),
            Actions.action({
              name: 'Giant Stature',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 1,
                },
              ],
              effects: [
                Actions.on(ActionRole.Self, [
                  Actions.condition('Giant Stature', {
                    duration: ActionDurations.minutes(1),
                    effects: [
                      CharacterEffects.descriptive('Your reach increases by 5 feet.'),
                      CharacterEffects.descriptive(
                        "If you are smaller than Large, you become Large, along with anything you are wearing. If there isn't enough room, your size doesn't change."
                      ),
                    ],
                  }),
                ]),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      Guardian,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.attack({
              name: 'Attack with Thunder Pulse',
              description: 'A Simple Melee weapon.',
              class: ActionClass.Action,
              costs: [action],
              tags: [WeaponAttack, Melee],
              range: 5,
              offense: ArcaneArmorAttack,
              defense: ArmorClass,
              dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 1]),
              damageType: Thunder,
              potency: IntelligenceModifier,
              outcomes: {
                success: [
                  Actions.condition('Thunder Pulse', {
                    duration: ActionDurations.rounds(1, {
                      boundary: TurnBoundary.TurnStart,
                    }),
                    effects: [CharacterEffects.descriptive('It has Disadvantage on attack rolls against targets other than you.')],
                  }),
                ],
              },
            }),
            Actions.action({
              name: 'Defensive Field',
              description: 'You lose these Temporary Hit Points if you doff the armor.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              requirement: 'You are Bloodied.',
              effects: [Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, ArtificerLevel.variable)])],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      Infiltrator,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.attack({
              name: 'Attack with Lightning Launcher',
              description: 'A Simple Ranged weapon. Attacks beyond 90 feet, up to 300 feet, have Disadvantage.',
              class: ActionClass.Action,
              costs: [action],
              tags: [WeaponAttack, Ranged],
              range: 90,
              offense: ArcaneArmorAttack,
              defense: ArmorClass,
              dice: NumericExpressions.sum([RandomExpressions.dice(1, 6), 1]),
              damageType: Lightning,
              potency: IntelligenceModifier,
              outcomes: {
                success: [Actions.descriptive('Once on each of your turns, you can deal an extra 1d6 Lightning damage to a creature you hit.')],
              },
            }),
          ]),
        })
      )
    ),
  ],
})

export const PerfectedArmor = Traits.defineTrait('artificer/perfected-armor', {
  name: 'Perfected Armor',
  description: "Your armor model's special weapon deals more damage, and each model gains further benefits.",
  effects: [
    CharacterEffects.modifyAbility(
      Dreadnaught,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.attack({
              name: 'Attack with Force Demolisher',
              description: 'A Simple Melee weapon with the Reach property.',
              class: ActionClass.Action,
              costs: [action],
              tags: [WeaponAttack, Melee],
              range: 10,
              offense: ArcaneArmorAttack,
              defense: ArmorClass,
              dice: NumericExpressions.sum([RandomExpressions.dice(2, 6), 1]),
              damageType: Force,
              potency: IntelligenceModifier,
              outcomes: {
                success: [
                  Actions.descriptive('If the target is a creature at least one size smaller than you, you can move it.'),
                  Actions.choose(
                    [
                      {
                        effects: [Actions.move(MovementType.Push, 10)],
                      },
                      {
                        effects: [Actions.move(MovementType.Pull, 10)],
                      },
                    ],
                    {
                      optional: true,
                    }
                  ),
                ],
              },
            }),
            Actions.action({
              name: 'Giant Stature',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 1,
                },
              ],
              effects: [
                Actions.on(ActionRole.Self, [
                  Actions.condition('Giant Stature', {
                    duration: ActionDurations.minutes(1),
                    effects: [
                      CharacterEffects.descriptive('Your reach increases by 10 feet.'),
                      CharacterEffects.descriptive(
                        "If you are smaller, you become Large or Huge (your choice), along with anything you are wearing. If there isn't enough room, your size doesn't change."
                      ),
                      CharacterEffects.descriptive('You have Advantage on Strength checks and Strength saving throws.'),
                    ],
                  }),
                ]),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      Guardian,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.attack({
              name: 'Attack with Thunder Pulse',
              description: 'A Simple Melee weapon.',
              class: ActionClass.Action,
              costs: [action],
              tags: [WeaponAttack, Melee],
              range: 5,
              offense: ArcaneArmorAttack,
              defense: ArmorClass,
              dice: NumericExpressions.sum([RandomExpressions.dice(1, 10), 1]),
              damageType: Thunder,
              potency: IntelligenceModifier,
              outcomes: {
                success: [
                  Actions.condition('Thunder Pulse', {
                    duration: ActionDurations.rounds(1, {
                      boundary: TurnBoundary.TurnStart,
                    }),
                    effects: [CharacterEffects.descriptive('It has Disadvantage on attack rolls against targets other than you.')],
                  }),
                ],
              },
            }),
            Actions.action({
              name: 'Defensive Field',
              description: 'You lose these Temporary Hit Points if you doff the armor.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              requirement: 'You are Bloodied.',
              effects: [Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, ArtificerLevel.variable)])],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      Infiltrator,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.attack({
              name: 'Attack with Lightning Launcher',
              description: 'A Simple Ranged weapon. Attacks beyond 90 feet, up to 300 feet, have Disadvantage.',
              class: ActionClass.Action,
              costs: [action],
              tags: [WeaponAttack, Ranged],
              range: 90,
              offense: ArcaneArmorAttack,
              defense: ArmorClass,
              dice: NumericExpressions.sum([RandomExpressions.dice(2, 6), 1]),
              damageType: Lightning,
              potency: IntelligenceModifier,
              outcomes: {
                success: [
                  Actions.descriptive('Once on each of your turns, you can deal an extra 1d6 Lightning damage to a creature you hit.'),
                  Actions.condition('Glimmering', {
                    duration: ActionDurations.rounds(1, {
                      boundary: TurnBoundary.TurnStart,
                    }),
                    effects: [
                      CharacterEffects.descriptive('It sheds Dim Light in a 5-foot radius.'),
                      CharacterEffects.descriptive('It has Disadvantage on attack rolls against you.'),
                    ],
                  }),
                ],
              },
            }),
          ]),
        })
      )
    ),
  ],
})

const LacksArmorStrength = Expressions.descriptive(
  "your Arcane Armor has a Strength requirement you don't meet",
  Expressions.or([
    Expressions.and([Expressions.or([Abilities.abilityPrerequisite(ChainMail)]), Expressions.lessThan(Strength.variable, 13)]),
    Expressions.and([
      Expressions.or([Abilities.abilityPrerequisite(SplintArmor), Abilities.abilityPrerequisite(PlateArmor)]),
      Expressions.lessThan(Strength.variable, 15),
    ]),
  ])
) as Expression<boolean>

export const Armorer = Traits.defineTrait('artificer/armorer', {
  name: 'Armorer',
  description: 'An inventor whose modified armor is almost a **second skin**, honing magic, unleashing attacks, and giving a formidable defense.',
  tags: [ArtificerSubclass],
  effects: [
    CharacterEffects.gainTrait(ArmorerToolsOfTheTrade),
    CharacterEffects.gainTrait(ArmorerSpells),
    CharacterEffects.gainTrait(ArmorModel),
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(10), {
        condition: LacksArmorStrength,
      })
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainTrait(ImprovedArmorer)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [CharacterEffects.gainTrait(PerfectedArmor)]),
  ],
})

export const ArcaneArmor = Abilities.defineAbility('artificer/arcane-armor', {
  name: 'Arcane Armor',
  prerequisites: [Traits.traitPrerequisite(Armorer)],
  costs: [action],
  actions: [
    Actions.action({
      name: 'Create Arcane Armor',
      description:
        "With Smith's Tools in hand, you turn a suit of armor you are wearing into Arcane Armor. It stays that way until you don another suit of armor or die.",
      class: ActionClass.Action,
    }),
  ],
  effects: [
    CharacterEffects.descriptive(
      "While you wear your Arcane Armor, it has no Strength requirement for you, it can't be removed against your will, and you can don or doff it as a Utilize action."
    ),
    CharacterEffects.descriptive('You can use the armor as a Spellcasting Focus for your Artificer spells.'),
  ],
})

export const ArmorerExtraAttack = Abilities.defineAbility('artificer/armorer-extra-attack', {
  name: 'Extra Attack',
  prerequisites: [Traits.traitPrerequisite(Armorer), Traits.traitPrerequisite(Level5)],
  effects: [CharacterEffects.descriptive(extraAttackText)],
})

export const PerfectedGuardian = Abilities.defineAbility('artificer/perfected-guardian', {
  name: 'Perfected Armor (Guardian)',
  prerequisites: [Traits.traitPrerequisite(PerfectedArmor), Abilities.abilityPrerequisite(Guardian)],
  resource: intelligenceUses,
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TurnEnd,
        subject: {
          targets: [ActionRelation.Ally, ActionRelation.Enemy],
          range: 30,
        },
        requirement: 'The creature is Huge or smaller and you can see it.',
      },
      effects: [
        Actions.on(ActionRole.Subject, [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: StrengthSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.move(MovementType.Pull, 25),
                Actions.descriptive(
                  'It must end in an unoccupied space. If that is within 5 feet of you, you can make a melee weapon attack against it as part of this Reaction.'
                ),
              ],
              failure: [],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const PerfectedInfiltrator = Abilities.defineAbility('artificer/perfected-infiltrator', {
  name: 'Perfected Armor (Infiltrator)',
  prerequisites: [Traits.traitPrerequisite(PerfectedArmor), Abilities.abilityPrerequisite(Infiltrator)],
  resource: intelligenceUses,
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You gain a Fly Speed equal to twice your Speed until the end of the current turn.',
      class: ActionClass.Action,
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Artillerist

export const ArtilleristToolsOfTheTrade = Traits.defineTrait('artificer/artillerist-tools-of-the-trade', {
  name: 'Tools of the Trade',
  description:
    "You gain proficiency with **Martial Ranged weapons** and **Woodcarver's Tools**, or with another type of Artisan's Tools of your choice if you already have them. Crafting a magic Wand takes you half the usual time.",
  effects: [CharacterEffects.gainTrait(Proficiencies.MartialRangedWeapons), CharacterEffects.gainTrait(ArtisansTools.WoodcarversTools)],
})

export const ArtilleristSpells = Traits.defineTrait('artificer/artillerist-spells', {
  name: 'Artillerist Spells',
  description:
    'You always have these spells prepared.\n\n**Artificer level 3:** Shield, Thunderwave\n\n**Artificer level 5:** Scorching Ray, Shatter\n\n**Artificer level 9:** Fireball, Wind Wall\n\n**Artificer level 13:** Ice Storm, Wall of Fire\n\n**Artificer level 17:** Cone of Cold, Wall of Force',
  effects: [
    CharacterEffects.conditional(Traits.traitPrerequisite(Level3), [
      CharacterEffects.gainAbility(Spells.Shield, null),
      CharacterEffects.gainAbility(Spells.Thunderwave, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.ScorchingRay, null),
      CharacterEffects.gainAbility(Spells.Shatter, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.Fireball, null),
      CharacterEffects.gainAbility(Spells.WindWall, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainAbility(Spells.IceStorm, null),
      CharacterEffects.gainAbility(Spells.WallOfFire, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainAbility(Spells.ConeOfCold, null),
      CharacterEffects.gainAbility(Spells.WallOfForce, null),
    ]),
  ],
})

export const EldritchCannon = Abilities.defineAbility('artificer/eldritch-cannon', {
  name: 'Eldritch Cannon',
  universal: false,
  resource: oncePerLongRest,
  actions: [
    Actions.action({
      name: 'Create Eldritch Cannon',
      description:
        "Using Smith's Tools or Woodcarver's Tools, you create a Small or Tiny cannon in an unoccupied space on a horizontal surface. You decide what it looks like, whether you carry it, and otherwise whether it has legs or wheels. You can't create one while you already have one.",
      class: ActionClass.Action,
      costs: [
        action,
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.conjure({
          range: 5,
          duration: ActionDurations.hours(1),
          creature: Creatures.buildCreatureRecord({
            name: 'the cannon',
            characteristics: {
              [ArmorClass.id]: 18,
              [HitPoints.id]: NumericExpressions.multiply([5, ArtificerLevel.variable]),
            },
            effects: [
              CharacterEffects.descriptive(
                'It is an object with Immunity to Poison and Psychic damage. Casting **Mending** on it restores 2d6 Hit Points to it.'
              ),
              CharacterEffects.descriptive('It disappears if it is reduced to 0 Hit Points, and you can dismiss it as a Magic action.'),
            ],
            actions: [
              Actions.action({
                name: 'Activate Cannon',
                description: 'The cannon can move before or after the option you choose.',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                requirement: 'You are within 60 feet of the cannon.',
                effects: [
                  Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 15)]),
                  Actions.choose([
                    {
                      label: 'Flamethrower',
                      effects: [
                        Actions.select({
                          from: ActionRole.Bearer,
                          area: {
                            type: AreaShape.Cone,
                            length: 15,
                          },
                          effects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: DexteritySave,
                              defenderRolls: true,
                              outcomes: {
                                success: [Actions.damage(RandomExpressions.dice(2, 8), Fire)],
                                failure: [Actions.damage(Actions.half(TestDamage))],
                              },
                            }),
                          ],
                        }),
                        Actions.descriptive("Flammable objects in the Cone that aren't being worn or carried start burning."),
                      ],
                    },
                    {
                      label: 'Force Ballista',
                      effects: [
                        Actions.select({
                          from: ActionRole.Bearer,
                          range: 120,
                          types: [TargetType.Creature, TargetType.Object],
                          effects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellAttack,
                              defense: PlayerCharacteristics.ArmorClass,
                              outcomes: {
                                success: [
                                  Actions.damage(RandomExpressions.dice(2, 8), Force),
                                  Actions.descriptive('A creature is pushed up to 5 feet away from the cannon.'),
                                ],
                                failure: [],
                              },
                            }),
                          ],
                        }),
                      ],
                    },
                    {
                      label: 'Protector',
                      effects: [
                        Actions.on(ActionRole.Bearer, [
                          Actions.gainResource(
                            TemporaryHitPointResourcePool,
                            NumericExpressions.sum([RandomExpressions.dice(1, 8), NumericExpressions.max([1, IntelligenceModifier.variable])])
                          ),
                        ]),
                        Actions.select({
                          from: ActionRole.Bearer,
                          range: 10,
                          count: Maths.Infinity,
                          effects: [
                            Actions.gainResource(
                              TemporaryHitPointResourcePool,
                              NumericExpressions.sum([RandomExpressions.dice(1, 8), NumericExpressions.max([1, IntelligenceModifier.variable])])
                            ),
                          ],
                        }),
                      ],
                    },
                  ]),
                ],
              }),
            ],
          }),
        }),
      ],
    }),
    Actions.action({
      name: 'Create Eldritch Cannon with a Spell Slot',
      description: 'You expend a spell slot to create a cannon in the same way without using this feature up.',
      class: ActionClass.Action,
      costs: [action],
    }),
  ],
})

export const ExplosiveCannon = Traits.defineTrait('artificer/explosive-cannon', {
  name: 'Explosive Cannon',
  description:
    "Your Eldritch Cannon's damage rolls and the Temporary Hit Points from its Protector option increase by 1d8, and you can take a Reaction to make it **detonate** when it takes damage.",
  effects: [
    CharacterEffects.modifyAbility(
      EldritchCannon,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Create Eldritch Cannon',
              description:
                "Using Smith's Tools or Woodcarver's Tools, you create a Small or Tiny cannon in an unoccupied space on a horizontal surface. You decide what it looks like, whether you carry it, and otherwise whether it has legs or wheels. You can't create one while you already have one.",
              class: ActionClass.Action,
              costs: [
                action,
                {
                  cost: 1,
                },
              ],
              effects: [
                Actions.conjure({
                  range: 5,
                  duration: ActionDurations.hours(1),
                  creature: Creatures.buildCreatureRecord({
                    name: 'the cannon',
                    characteristics: {
                      [ArmorClass.id]: 18,
                      [HitPoints.id]: NumericExpressions.multiply([5, ArtificerLevel.variable]),
                    },
                    effects: [
                      CharacterEffects.descriptive(
                        'It is an object with Immunity to Poison and Psychic damage. Casting **Mending** on it restores 2d6 Hit Points to it.'
                      ),
                      CharacterEffects.descriptive('It disappears if it is reduced to 0 Hit Points, and you can dismiss it as a Magic action.'),
                    ],
                    actions: [
                      Actions.action({
                        name: 'Activate Cannon',
                        description: 'The cannon can move before or after the option you choose.',
                        class: ActionClass.Action,
                        costs: [
                          {
                            cost: 1,
                            resource: ActionEconomy.BonusActions,
                          },
                        ],
                        requirement: 'You are within 60 feet of the cannon.',
                        effects: [
                          Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 15)]),
                          Actions.choose([
                            {
                              label: 'Flamethrower',
                              effects: [
                                Actions.select({
                                  from: ActionRole.Bearer,
                                  area: {
                                    type: AreaShape.Cone,
                                    length: 15,
                                  },
                                  effects: [
                                    Actions.test({
                                      offense: PlayerCharacteristics.SpellSaveDC,
                                      defense: DexteritySave,
                                      defenderRolls: true,
                                      outcomes: {
                                        success: [Actions.damage(RandomExpressions.dice(3, 8), Fire)],
                                        failure: [Actions.damage(Actions.half(TestDamage))],
                                      },
                                    }),
                                  ],
                                }),
                                Actions.descriptive("Flammable objects in the Cone that aren't being worn or carried start burning."),
                              ],
                            },
                            {
                              label: 'Force Ballista',
                              effects: [
                                Actions.select({
                                  from: ActionRole.Bearer,
                                  range: 120,
                                  types: [TargetType.Creature, TargetType.Object],
                                  effects: [
                                    Actions.test({
                                      offense: PlayerCharacteristics.SpellAttack,
                                      defense: PlayerCharacteristics.ArmorClass,
                                      outcomes: {
                                        success: [
                                          Actions.damage(RandomExpressions.dice(3, 8), Force),
                                          Actions.descriptive('A creature is pushed up to 5 feet away from the cannon.'),
                                        ],
                                        failure: [],
                                      },
                                    }),
                                  ],
                                }),
                              ],
                            },
                            {
                              label: 'Protector',
                              effects: [
                                Actions.on(ActionRole.Bearer, [
                                  Actions.gainResource(
                                    TemporaryHitPointResourcePool,
                                    NumericExpressions.sum([RandomExpressions.dice(2, 8), NumericExpressions.max([1, IntelligenceModifier.variable])])
                                  ),
                                ]),
                                Actions.select({
                                  from: ActionRole.Bearer,
                                  range: 10,
                                  count: Maths.Infinity,
                                  effects: [
                                    Actions.gainResource(
                                      TemporaryHitPointResourcePool,
                                      NumericExpressions.sum([
                                        RandomExpressions.dice(2, 8),
                                        NumericExpressions.max([1, IntelligenceModifier.variable]),
                                      ])
                                    ),
                                  ],
                                }),
                              ],
                            },
                          ]),
                        ],
                      }),
                      Actions.action({
                        name: 'Detonate',
                        class: ActionClass.Reaction,
                        costs: [
                          {
                            cost: 1,
                            resource: ActionEconomy.Reactions,
                          },
                        ],
                        trigger: {
                          event: TriggerEvent.TakesDamage,
                          subject: ActionRole.Bearer,
                          requirement: 'You are within 60 feet of the cannon.',
                        },
                        effects: [
                          Actions.select({
                            from: ActionRole.Bearer,
                            area: {
                              type: AreaShape.Sphere,
                              radius: 20,
                            },
                            effects: [
                              Actions.test({
                                offense: PlayerCharacteristics.SpellSaveDC,
                                defense: DexteritySave,
                                defenderRolls: true,
                                outcomes: {
                                  success: [Actions.damage(RandomExpressions.dice(3, 10), Force)],
                                  failure: [Actions.damage(Actions.half(TestDamage))],
                                },
                              }),
                            ],
                          }),
                          Actions.on(ActionRole.Bearer, [Actions.destroy()]),
                        ],
                      }),
                    ],
                  }),
                }),
              ],
            }),
            Actions.action({
              name: 'Create Eldritch Cannon with a Spell Slot',
              description: 'You expend a spell slot to create a cannon in the same way without using this feature up.',
              class: ActionClass.Action,
              costs: [action],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Artillerist = Traits.defineTrait('artificer/artillerist', {
  name: 'Artillerist',
  description: 'A specialist in using magic to **hurl energy, projectiles, and explosions** across a battlefield.',
  tags: [ArtificerSubclass],
  effects: [
    CharacterEffects.gainTrait(ArtilleristToolsOfTheTrade),
    CharacterEffects.gainTrait(ArtilleristSpells),
    CharacterEffects.gainAbility(EldritchCannon),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainTrait(ExplosiveCannon)]),
  ],
})

export const ArcaneFirearm = Abilities.defineAbility('artificer/arcane-firearm', {
  name: 'Arcane Firearm',
  prerequisites: [Traits.traitPrerequisite(Artillerist), Traits.traitPrerequisite(Level5)],
  effects: [
    CharacterEffects.descriptive(
      "You can use your Arcane Firearm as a Spellcasting Focus for your Artificer spells. When you cast an Artificer spell through it, roll **1d8** and add the number to one of the spell's damage rolls."
    ),
  ],
  actions: [
    Actions.action({
      name: 'Carve Sigils',
      description:
        "With Woodcarver's Tools, you turn a Rod, Staff, Wand, or Martial Ranged weapon into your Arcane Firearm. The sigils last until you carve them on a different item.",
      class: ActionClass.Activity,
      annotation: 'Long Rest',
    }),
  ],
})

export const FortifiedPosition = Abilities.defineAbility('artificer/fortified-position', {
  name: 'Fortified Position',
  prerequisites: [Traits.traitPrerequisite(Artillerist), Traits.traitPrerequisite(Level15)],
  effects: [
    CharacterEffects.descriptive(
      '**Double Firepower:** you can have **two** cannons at the same time, but not a third, and can create both with the same Magic action. If you expend a spell slot to create the first, you must expend another to create the second. One Bonus Action activates both, with the same option or different ones.'
    ),
    CharacterEffects.descriptive(
      '**Shimmering Field Projection:** you and your allies have Half Cover while within 10 feet of your Eldritch Cannon.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Battle Smith

export const BattleSmithToolsOfTheTrade = Traits.defineTrait('artificer/battle-smith-tools-of-the-trade', {
  name: 'Tools of the Trade',
  description:
    "You gain proficiency with **Smith's Tools**, or with another type of Artisan's Tools of your choice if you already have them. Crafting a nonmagical or magic weapon takes you half the usual time.",
  effects: [CharacterEffects.gainTrait(ArtisansTools.SmithsTools)],
})

export const BattleSmithSpells = Traits.defineTrait('artificer/battle-smith-spells', {
  name: 'Battle Smith Spells',
  description:
    'You always have these spells prepared.\n\n**Artificer level 3:** Heroism, Shield\n\n**Artificer level 5:** Shining Smite, Warding Bond\n\n**Artificer level 9:** Aura of Vitality, Conjure Barrage\n\n**Artificer level 13:** Aura of Purity, Fire Shield\n\n**Artificer level 17:** Banishing Smite, Mass Cure Wounds',
  effects: [
    CharacterEffects.conditional(Traits.traitPrerequisite(Level3), [
      CharacterEffects.gainAbility(Spells.Heroism, null),
      CharacterEffects.gainAbility(Spells.Shield, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.ShiningSmite, null),
      CharacterEffects.gainAbility(Spells.WardingBond, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.AuraOfVitality, null),
      CharacterEffects.gainAbility(Spells.ConjureBarrage, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainAbility(Spells.AuraOfPurity, null),
      CharacterEffects.gainAbility(Spells.FireShield, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainAbility(Spells.BanishingSmite, null),
      CharacterEffects.gainAbility(Spells.MassCureWounds, null),
    ]),
  ],
})

export const BattleReady = Traits.defineTrait('artificer/battle-ready', {
  name: 'Battle Ready',
  description:
    'You gain proficiency with **Martial weapons**, and can use any weapon you are proficient with as a Spellcasting Focus for your Artificer spells.\n\nWhen you attack with a **magic weapon**, you can use your Intelligence modifier, instead of Strength or Dexterity, for the attack and damage rolls.',
  effects: [CharacterEffects.gainTrait(Proficiencies.MartialWeapons)],
})

const yourIntelligenceModifier = Expressions.descriptive('your Intelligence modifier', IntelligenceModifier.variable) as Expression<number>

export const SteelDefender = Abilities.defineAbility('artificer/steel-defender', {
  name: 'Steel Defender',
  universal: false,
  effects: [
    CharacterEffects.descriptive(
      'You have a companion that is Friendly to you and your allies and obeys you. You decide what it looks like, and whether it has two legs or four. It vanishes if you die.'
    ),
    CharacterEffects.descriptive(
      'In combat, the defender acts during your turn. It can move and take its Reaction on its own, but takes only the Dodge action unless you command it. While you are Incapacitated, it acts on its own and can take any action.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Create Steel Defender',
      description: "You need Smith's Tools in hand. A defender you already have from this feature vanishes.",
      class: ActionClass.Activity,
      annotation: 'Long Rest',
      effects: [
        Actions.conjure({
          duration: ActionDurations.unlimited(),
          creature: Creatures.buildCreatureRecord({
            name: 'the defender',
            tags: [Construct],
            characteristics: {
              [ArmorClass.id]: NumericExpressions.sum([12, yourIntelligenceModifier]),
              [HitPoints.id]: NumericExpressions.sum([5, NumericExpressions.multiply([5, ArtificerLevel.variable])]),
              [MovementSpeed.id]: 40,
              [Strength.id]: 14,
              [Dexterity.id]: 12,
              [Constitution.id]: 14,
              [Intelligence.id]: 4,
              [Wisdom.id]: 10,
              [Charisma.id]: 6,
            },
            effects: [
              CharacterEffects.descriptive(
                'Medium Construct, Neutral. It has a number of d8 Hit Dice equal to your Artificer level. Immunity to Poison damage and the Charmed, Exhaustion, and Poisoned conditions. Darkvision 60 feet, Passive Perception 10. It understands the languages you know. Its Proficiency Bonus equals yours.'
              ),
              CharacterEffects.descriptive('Steel Bond: it adds your Proficiency Bonus to its ability checks and saving throws.'),
            ],
            actions: [
              Actions.action({
                name: 'Force-Empowered Rend',
                class: ActionClass.Action,
                costs: [action],
                tags: [Melee],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 5,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 8), 2, IntelligenceModifier.variable]), Force)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Repair (3/Day)',
                description: 'Instead of itself, the defender can repair a Construct or an object it can see within 5 feet.',
                class: ActionClass.Action,
                costs: [action],
                effects: [
                  Actions.on(ActionRole.Bearer, [
                    Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(2, 8), IntelligenceModifier.variable])),
                  ]),
                ],
              }),
              Actions.action({
                name: 'Deflect Attack',
                class: ActionClass.Reaction,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Reactions,
                  },
                ],
                trigger: {
                  event: TriggerEvent.Attacks,
                  subject: {
                    targets: [ActionRelation.Ally, ActionRelation.Enemy],
                    range: 5,
                  },
                  requirement: 'The defender can see the attacker, and the target is a creature other than the defender.',
                },
                effects: [Actions.on(ActionRole.Subject, [Actions.descriptive('It makes the attack roll with Disadvantage.')])],
              }),
            ],
          }),
        }),
      ],
    }),
    Actions.action({
      name: 'Command Steel Defender',
      description: 'You command the defender to take an action.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
    }),
    Actions.action({
      name: 'Restore Steel Defender',
      description:
        'You expend a spell slot and touch the defender, which must have died within the last hour. It returns to life after 1 minute with all its Hit Points.',
      class: ActionClass.Action,
      costs: [action],
    }),
  ],
})

export const ArcaneJolt = Abilities.defineAbility('artificer/arcane-jolt', {
  name: 'Arcane Jolt',
  universal: false,
  resource: intelligenceUses,
  actions: [
    Actions.action({
      description: 'You can use this no more than once per turn.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You used a magic weapon. A hit by your Steel Defender triggers this too.',
      },
      effects: [
        Actions.choose([
          {
            label: 'Destructive Energy',
            effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(2, 6), Force)])],
          },
          {
            label: 'Restorative Energy',
            effects: [
              Actions.select({
                from: ActionRole.Object,
                range: 30,
                targets: AnyCreature,
                types: [TargetType.Creature, TargetType.Object],
                effects: [
                  Actions.descriptive('You must be able to see it.'),
                  Actions.gainResource(HitPointResourcePool, RandomExpressions.dice(2, 6)),
                ],
              }),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const ImprovedDefender = Traits.defineTrait('artificer/improved-defender', {
  name: 'Improved Defender',
  description:
    'The extra damage and the healing of your **Arcane Jolt** both increase to 4d6, and your Steel Defender deals Force damage to the attacker whenever it uses **Deflect Attack**.',
  effects: [
    CharacterEffects.modifyAbility(
      ArcaneJolt,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description: 'You can use this no more than once per turn.',
              class: ActionClass.Free,
              costs: [
                {
                  cost: 1,
                },
              ],
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You used a magic weapon. A hit by your Steel Defender triggers this too.',
              },
              effects: [
                Actions.choose([
                  {
                    label: 'Destructive Energy',
                    effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(4, 6), Force)])],
                  },
                  {
                    label: 'Restorative Energy',
                    effects: [
                      Actions.select({
                        from: ActionRole.Object,
                        range: 30,
                        targets: AnyCreature,
                        types: [TargetType.Creature, TargetType.Object],
                        effects: [
                          Actions.descriptive('You must be able to see it.'),
                          Actions.gainResource(HitPointResourcePool, RandomExpressions.dice(4, 6)),
                        ],
                      }),
                    ],
                  },
                ]),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      SteelDefender,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Create Steel Defender',
              description: "You need Smith's Tools in hand. A defender you already have from this feature vanishes.",
              class: ActionClass.Activity,
              annotation: 'Long Rest',
              effects: [
                Actions.conjure({
                  duration: ActionDurations.unlimited(),
                  creature: Creatures.buildCreatureRecord({
                    name: 'the defender',
                    tags: [Construct],
                    characteristics: {
                      [ArmorClass.id]: NumericExpressions.sum([12, yourIntelligenceModifier]),
                      [HitPoints.id]: NumericExpressions.sum([5, NumericExpressions.multiply([5, ArtificerLevel.variable])]),
                      [MovementSpeed.id]: 40,
                      [Strength.id]: 14,
                      [Dexterity.id]: 12,
                      [Constitution.id]: 14,
                      [Intelligence.id]: 4,
                      [Wisdom.id]: 10,
                      [Charisma.id]: 6,
                    },
                    effects: [
                      CharacterEffects.descriptive(
                        'Medium Construct, Neutral. It has a number of d8 Hit Dice equal to your Artificer level. Immunity to Poison damage and the Charmed, Exhaustion, and Poisoned conditions. Darkvision 60 feet, Passive Perception 10. It understands the languages you know. Its Proficiency Bonus equals yours.'
                      ),
                      CharacterEffects.descriptive('Steel Bond: it adds your Proficiency Bonus to its ability checks and saving throws.'),
                    ],
                    actions: [
                      Actions.action({
                        name: 'Force-Empowered Rend',
                        class: ActionClass.Action,
                        costs: [action],
                        tags: [Melee],
                        effects: [
                          Actions.select({
                            from: ActionRole.Bearer,
                            range: 5,
                            effects: [
                              Actions.test({
                                offense: PlayerCharacteristics.SpellAttack,
                                defense: PlayerCharacteristics.ArmorClass,
                                outcomes: {
                                  success: [
                                    Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 8), 2, IntelligenceModifier.variable]), Force),
                                  ],
                                  failure: [],
                                },
                              }),
                            ],
                          }),
                        ],
                      }),
                      Actions.action({
                        name: 'Repair (3/Day)',
                        description: 'Instead of itself, the defender can repair a Construct or an object it can see within 5 feet.',
                        class: ActionClass.Action,
                        costs: [action],
                        effects: [
                          Actions.on(ActionRole.Bearer, [
                            Actions.gainResource(
                              HitPointResourcePool,
                              NumericExpressions.sum([RandomExpressions.dice(2, 8), IntelligenceModifier.variable])
                            ),
                          ]),
                        ],
                      }),
                      Actions.action({
                        name: 'Deflect Attack',
                        class: ActionClass.Reaction,
                        costs: [
                          {
                            cost: 1,
                            resource: ActionEconomy.Reactions,
                          },
                        ],
                        trigger: {
                          event: TriggerEvent.Attacks,
                          subject: {
                            targets: [ActionRelation.Ally, ActionRelation.Enemy],
                            range: 5,
                          },
                          requirement: 'The defender can see the attacker, and the target is a creature other than the defender.',
                        },
                        effects: [
                          Actions.on(ActionRole.Subject, [
                            Actions.descriptive('It makes the attack roll with Disadvantage.'),
                            Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 4), IntelligenceModifier.variable]), Force),
                          ]),
                        ],
                      }),
                    ],
                  }),
                }),
              ],
            }),
            Actions.action({
              name: 'Command Steel Defender',
              description: 'You command the defender to take an action.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
            }),
            Actions.action({
              name: 'Restore Steel Defender',
              description:
                'You expend a spell slot and touch the defender, which must have died within the last hour. It returns to life after 1 minute with all its Hit Points.',
              class: ActionClass.Action,
              costs: [action],
            }),
          ]),
        })
      )
    ),
  ],
})

export const BattleSmith = Traits.defineTrait('artificer/battle-smith', {
  name: 'Battle Smith',
  description: 'A combination of **protector and medic**, accompanied by a Steel Defender of their own creation.',
  tags: [ArtificerSubclass],
  effects: [
    CharacterEffects.gainTrait(BattleSmithToolsOfTheTrade),
    CharacterEffects.gainTrait(BattleSmithSpells),
    CharacterEffects.gainTrait(BattleReady),
    CharacterEffects.gainAbility(SteelDefender),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainAbility(ArcaneJolt)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [CharacterEffects.gainTrait(ImprovedDefender)]),
  ],
})

export const BattleSmithExtraAttack = Abilities.defineAbility('artificer/battle-smith-extra-attack', {
  name: 'Extra Attack',
  prerequisites: [Traits.traitPrerequisite(BattleSmith), Traits.traitPrerequisite(Level5)],
  effects: [
    CharacterEffects.descriptive(
      `${extraAttackText} You can forgo one of those attacks to command your Steel Defender to take its **Force-Empowered Rend** action.`
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Cartographer

export const CartographerToolsOfTheTrade = Traits.defineTrait('artificer/cartographer-tools-of-the-trade', {
  name: 'Tools of the Trade',
  description:
    "You gain proficiency with **Calligrapher's Supplies** and **Cartographer's Tools**, or with another type of Artisan's Tools of your choice for each one you already have. Scribing a Spell Scroll takes you half the usual time.",
  effects: [CharacterEffects.gainTrait(ArtisansTools.CalligraphersSupplies), CharacterEffects.gainTrait(ArtisansTools.CartographersTools)],
})

export const CartographerSpells = Traits.defineTrait('artificer/cartographer-spells', {
  name: 'Cartographer Spells',
  description:
    'You always have these spells prepared.\n\n**Artificer level 3:** Faerie Fire, Guiding Bolt, Healing Word\n\n**Artificer level 5:** Locate Object, Mind Spike\n\n**Artificer level 9:** Call Lightning, Clairvoyance\n\n**Artificer level 13:** Banishment, Locate Creature\n\n**Artificer level 17:** Scrying, Teleportation Circle',
  effects: [
    CharacterEffects.conditional(Traits.traitPrerequisite(Level3), [
      CharacterEffects.gainAbility(Spells.FaerieFire, null),
      CharacterEffects.gainAbility(Spells.GuidingBolt, null),
      CharacterEffects.gainAbility(Spells.HealingWord, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.LocateObject, null),
      CharacterEffects.gainAbility(Spells.MindSpike, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.CallLightning, null),
      CharacterEffects.gainAbility(Spells.Clairvoyance, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainAbility(Spells.Banishment, null),
      CharacterEffects.gainAbility(Spells.LocateCreature, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainAbility(Spells.Scrying, null),
      CharacterEffects.gainAbility(Spells.TeleportationCircle, null),
    ]),
  ],
})

export const Cartographer = Traits.defineTrait('artificer/cartographer', {
  name: 'Cartographer',
  description: 'A **navigator and reconnaissance agent** who highlights threats, safeguards allies, and carves portals to distant places.',
  tags: [ArtificerSubclass],
  effects: [CharacterEffects.gainTrait(CartographerToolsOfTheTrade), CharacterEffects.gainTrait(CartographerSpells)],
})

export const AdventurersAtlas = Abilities.defineAbility('artificer/adventurers-atlas', {
  name: "Adventurer's Atlas",
  prerequisites: [Traits.traitPrerequisite(Cartographer)],
  actions: [
    Actions.action({
      name: 'Create Maps',
      description:
        "Holding Cartographer's Tools, you give a magical map to each creature you touch, which must be at least two. The maps show where all the map holders are in relation to each other and are illegible to anyone else. They last until you die or use this feature again.",
      class: ActionClass.Activity,
      annotation: 'Long Rest',
      effects: [
        Actions.select({
          range: TouchRange,
          targets: AnyCreature,
          count: NumericExpressions.max([2, NumericExpressions.sum([1, IntelligenceModifier.variable])]),
          effects: [
            Actions.condition("Adventurer's Atlas", {
              effects: [
                CharacterEffects.descriptive('It has these benefits while carrying the map.'),
                Actions.bonus(Initiative, RandomExpressions.dice(1, 4)),
                CharacterEffects.descriptive('It knows the location of every other map holder on the same plane of existence.'),
                CharacterEffects.descriptive(
                  'It can target another map holder within range with spells and other effects that require seeing the target, regardless of sight or cover.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const IlluminatedCartography = Abilities.defineAbility('artificer/illuminated-cartography', {
  name: 'Illuminated Cartography',
  prerequisites: [Traits.traitPrerequisite(Cartographer)],
  resource: intelligenceUses,
  actions: [
    Actions.action({
      name: 'Faerie Fire',
      description: 'You need no spell slot. The affected creatures are outlined as if in ink.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.select({
          range: 60,
          area: {
            type: AreaShape.Cube,
            size: 20,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: PlayerCharacteristics.DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Faerie Fire', {
                    duration: [Concentration, ActionDurations.minutes(1)],
                    effects: [
                      CharacterEffects.descriptive(
                        "It sheds Dim Light in a 10-foot radius and can't benefit from the [Invisible](condition-tag:invisible) condition."
                      ),
                      CharacterEffects.descriptive('Attack rolls against it have Advantage if the attacker can see it.'),
                    ],
                  }),
                ],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const PortalJump = Abilities.defineAbility('artificer/portal-jump', {
  name: 'Portal Jump',
  prerequisites: [Traits.traitPrerequisite(Cartographer)],
  actions: [
    Actions.action({
      description:
        "On your turn, you spend movement equal to half your Speed (round down) to teleport to an unoccupied space you can see. It must be within 10 feet of yourself, or within 5 feet of a creature that is within 30 feet of you and holding one of your Adventurer's Atlas maps.",
      class: ActionClass.Free,
      requirement: "Your Speed isn't 0.",
    }),
  ],
})

export const GuidedPrecision = Abilities.defineAbility('artificer/guided-precision', {
  name: 'Guided Precision',
  prerequisites: [Traits.traitPrerequisite(Cartographer), Traits.traitPrerequisite(Level5)],
  effects: [
    CharacterEffects.descriptive(
      'Once per turn, when you cast a spell from your Cartographer Spells list, or hit a creature affected by your **Faerie Fire** with an attack roll, you can add your **Intelligence modifier** to one damage roll of the spell or attack.'
    ),
    CharacterEffects.descriptive("Taking damage can't cause you to lose Concentration on **Faerie Fire**."),
  ],
})

export const IngeniousMovement = Abilities.defineAbility('artificer/ingenious-movement', {
  name: 'Ingenious Movement',
  prerequisites: [Traits.traitPrerequisite(Cartographer), Traits.traitPrerequisite(Level9)],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You are using your Flash of Genius, as part of the same Reaction.',
      effects: [
        Actions.select({
          range: 30,
          targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy],
          effects: [
            Actions.descriptive('A creature other than you must be willing, and you must be able to see it.'),
            Actions.move(MovementType.Teleport, 30),
            Actions.descriptive('It arrives in an unoccupied space you can see.'),
          ],
        }),
      ],
    }),
  ],
})

export const SuperiorAtlas = Abilities.defineAbility('artificer/superior-atlas', {
  name: 'Superior Atlas',
  prerequisites: [Traits.traitPrerequisite(Cartographer), Traits.traitPrerequisite(Level15)],
  resource: oncePerLongRest,
  actions: [
    Actions.action({
      name: 'Safe Haven',
      description:
        "Any holder of an Adventurer's Atlas map can do this. It destroys its map, its Hit Points instead change to **twice your Artificer level**, and it teleports to an unoccupied space within 5 feet of you or of another map holder of its choice.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.TakesDamage,
        subject: {
          targets: AnyCreature,
        },
        requirement: 'The creature holds a map, and the damage would reduce it to 0 Hit Points but not kill it outright.',
      },
    }),
    Actions.action({
      name: 'Find the Path',
      description:
        "You need no spell slot or spell components, nor to have the spell prepared, but must be a holder of one of your Adventurer's Atlas maps.",
      class: ActionClass.Activity,
      annotation: '1 minute',
      costs: [{ cost: 1 }],
    }),
  ],
})

export const AllArtificerEntities = [
  ArtificerLevel,
  ArcaneArmorAttack,
  ArtificerCantripLoadout,
  ArtificerSpellLoadout,
  ArmorModelLoadout,
  ArtificerSubclass,
  CoreTraits,
  Level1,
  Level2,
  Level3,
  Level4,
  Level5,
  Level6,
  Level7,
  Level8,
  Level9,
  Level10,
  Level11,
  Level12,
  Level13,
  Level14,
  Level15,
  Level16,
  Level17,
  Level18,
  Level19,
  Level20,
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
  Alchemist,
  AlchemistToolsOfTheTrade,
  AlchemistSpells,
  ExperimentalElixir,
  AlchemicalSavant,
  RestorativeReagents,
  ChemicalMastery,
  Armorer,
  ArmorerToolsOfTheTrade,
  ArmorerSpells,
  ArcaneArmor,
  ArmorModel,
  Dreadnaught,
  Guardian,
  Infiltrator,
  ArmorerExtraAttack,
  ImprovedArmorer,
  PerfectedArmor,
  PerfectedGuardian,
  PerfectedInfiltrator,
  Artillerist,
  ArtilleristToolsOfTheTrade,
  ArtilleristSpells,
  EldritchCannon,
  ArcaneFirearm,
  ExplosiveCannon,
  FortifiedPosition,
  BattleSmith,
  BattleSmithToolsOfTheTrade,
  BattleSmithSpells,
  BattleReady,
  SteelDefender,
  BattleSmithExtraAttack,
  ArcaneJolt,
  ImprovedDefender,
  Cartographer,
  CartographerToolsOfTheTrade,
  CartographerSpells,
  AdventurersAtlas,
  IlluminatedCartography,
  PortalJump,
  GuidedPrecision,
  IngeniousMovement,
  SuperiorAtlas,
]
