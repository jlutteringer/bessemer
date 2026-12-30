import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  Creatures,
  Loadout,
  Tags,
  Traits,
  CharacterValues,
} from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, MovementType, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { IsWearingHeavyArmor } from '@simulacrum/ruleset-dnd5e/armor'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Charmed, Frightened, Grappled, Invisible } from '@simulacrum/ruleset-dnd5e/condition'
import { Beast } from '@simulacrum/ruleset-dnd5e/creature-type'
import { Bludgeoning, Force, Psychic, Slashing } from '@simulacrum/ruleset-dnd5e/damage-type'
import { PreparedSpellLoadout, WeaponMasteryLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { HalfCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Class, Druid, Ranger } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import { FightingStyle, FightingStyleFeature } from '@simulacrum/ruleset-dnd5e/tag/fighting-style'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillExpertise from '@simulacrum/ruleset-dnd5e/tag/skill-expertise'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { Concentration } from '@simulacrum/ruleset-dnd5e/duration'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'

const {
  ArmorClass,
  Charisma,
  Constitution,
  Deception,
  Dexterity,
  HalfCasterLevel,
  HitPoints,
  Initiative,
  Intelligence,
  Intimidation,
  MovementSpeed,
  Performance,
  Persuasion,
  RangerLevel,
  Strength,
  Wisdom,
  WisdomModifier,
  WisdomSave,
} = PlayerCharacteristics

const action = { cost: 1, resource: ActionEconomy.Actions }

const wisdomUses = {
  size: NumericExpressions.max([1, WisdomModifier.variable]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------------
// Spellcasting

export const RangerSpellcasting = Traits.defineTrait('ranger/spellcasting', {
  name: 'Ranger Spellcasting',
  description:
    'You cast Ranger spells with **Wisdom**, and can use a Druidic Focus as your Spellcasting Focus. Whenever you finish a Long Rest, you can replace **one** of your prepared spells with another Ranger spell.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.modifyCharacteristic(HalfCasterLevel, Attributes.modifier(Patches.sum(RangerLevel.variable))),
    CharacterEffects.gainTrait(HalfCasterSlots),
    CharacterEffects.gainAbility(Spells.Alarm, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.AnimalFriendship, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CureWounds, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectMagic, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectPoisonAndDisease, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.EnsnaringStrike, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Entangle, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FogCloud, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Goodberry, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HailOfThorns, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HuntersMark, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Jump, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Longstrider, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpeakWithAnimals, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Level 1

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('ranger/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.AnimalHandling,
      SkillProficiencies.Athletics,
      SkillProficiencies.Insight,
      SkillProficiencies.Investigation,
      SkillProficiencies.Nature,
      SkillProficiencies.Perception,
      SkillProficiencies.Stealth,
      SkillProficiencies.Survival,
    ],
  },
})

export const SelectExpertise = CharacterOptions.selectTraitOption('ranger/select-expertise', {
  name: 'Skill Expertise',
  filter: { tags: [SkillExpertise.SkillExpertise] },
})

export const FavoredEnemy = Abilities.defineAbility('ranger/favored-enemy', {
  name: 'Favored Enemy',
  universal: false,
  resource: {
    size: 2,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  actions: [
    Actions.action({
      name: "Hunter's Mark",
      description: "You cast **Hunter's Mark** without expending a spell slot.",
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
    }),
  ],
})

export const FavoredEnemyFeature = Traits.defineTrait('ranger/favored-enemy', {
  name: 'Favored Enemy',
  description: "You always have **Hunter's Mark** prepared, and can cast it a number of times without a spell slot.",
  effects: [CharacterEffects.gainAbility(Spells.HuntersMark, null), CharacterEffects.gainAbility(FavoredEnemy)],
})

export const WeaponMastery = Traits.defineTrait('ranger/weapon-mastery', {
  name: 'Weapon Mastery',
  description:
    'You can use the mastery properties of the kinds of weapons you choose, which must be ones you have proficiency with. Whenever you finish a Long Rest, you can change those choices.',
  effects: [CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {}), CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {})],
})

export const RangerSubclass = Tags.defineTraitTag('ranger/subclass', { name: 'Ranger Subclass' })

export const SelectRangerSubclass = CharacterOptions.selectTraitOption('ranger/select-subclass', {
  name: 'Ranger Subclass',
  filter: { tags: [RangerSubclass] },
})

export const CoreTraits = Traits.defineTrait('ranger/core-traits', {
  name: 'Ranger Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Strength),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Dexterity),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.MartialWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainTrait(Proficiencies.MediumArmor),
    CharacterEffects.gainTrait(Proficiencies.Shields),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('ranger/level-1', {
  name: 'Ranger',
  description:
    "A wilderness **hunter** who tracks quarry with skill, weapons, and primal magic.\n\n**Primary Ability:** Dexterity and Wisdom\n\n**Hit Point Die:** d10 per Ranger level\n\n**Starting Equipment:** Studded Leather Armor, Scimitar, Shortsword, Longbow, 20 Arrows, Quiver, Druidic Focus (sprig of mistletoe), Explorer's Pack, and 7 GP; or 150 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([
      Expressions.equals([CharacterValues.Level, 1]),
      Expressions.and([Expressions.greaterThanOrEqual(Dexterity.variable, 13), Expressions.greaterThanOrEqual(Wisdom.variable, 13)]),
    ]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.conditional(
      Expressions.and([Expressions.not(Expressions.equals([CharacterValues.Level, 1])), Expressions.not(Traits.traitPrerequisite(CoreTraits))]),
      [
        CharacterEffects.gainTrait(Proficiencies.MartialWeapons),
        CharacterEffects.gainTrait(Proficiencies.LightArmor),
        CharacterEffects.gainTrait(Proficiencies.MediumArmor),
        CharacterEffects.gainTrait(Proficiencies.Shields),
        CharacterEffects.gainCharacterOption(SelectSkillProficiency),
      ]
    ),
    CharacterEffects.gainTrait(RangerSpellcasting),
    CharacterEffects.gainTrait(FavoredEnemyFeature),
    CharacterEffects.gainTrait(WeaponMastery),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Levels 2 to 20

export const DeftExplorer = Traits.defineTrait('ranger/deft-explorer', {
  name: 'Deft Explorer',
  description: 'Your travels taught you **two languages** of your choice and honed one of your skills.',
  effects: [CharacterEffects.gainCharacterOption(SelectExpertise)],
})

export const SelectDruidicWarriorCantrip = CharacterOptions.selectAbilityOption('ranger/select-druidic-warrior-cantrip', {
  name: 'Druidic Warrior Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Druid]],
  },
  loadout: null,
})

// Not a Fighting Style feat, so it has a tag of its own that keeps it out of the other choices of one
export const RangerFightingStyle = Tags.defineTraitTag('ranger/fighting-style', { name: 'Ranger Fighting Style' })

export const SelectRangerFightingStyle = CharacterOptions.selectTraitOption('ranger/select-fighting-style', {
  name: 'Fighting Style',
  filter: { tags: [[FightingStyle, RangerFightingStyle]] },
})

export const DruidicWarrior = Traits.defineTrait('ranger/druidic-warrior', {
  name: 'Druidic Warrior',
  description:
    'You learn two Druid cantrips, which count as Ranger spells for you and use **Wisdom**. Whenever you gain a Ranger level, you can replace one of them with another Druid cantrip.',
  tags: [RangerFightingStyle],
  effects: [CharacterEffects.gainCharacterOption(SelectDruidicWarriorCantrip), CharacterEffects.gainCharacterOption(SelectDruidicWarriorCantrip)],
})

export const Level2 = Traits.defineTrait('ranger/level-2', {
  name: 'Ranger (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(DeftExplorer),
    CharacterEffects.gainTrait(FightingStyleFeature),
    CharacterEffects.gainCharacterOption(SelectRangerFightingStyle),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
  ],
})

export const Level3 = Traits.defineTrait('ranger/level-3', {
  name: 'Ranger (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectRangerSubclass),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
  ],
})

export const Level4 = Traits.defineTrait('ranger/level-4', {
  name: 'Ranger (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
  ],
})

export const Level5 = Traits.defineTrait('ranger/level-5', {
  name: 'Ranger (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainAbility(Spells.Aid, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.AnimalMessenger, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Barkskin, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.BeastSense, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CordonOfArrows, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Darkvision, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.EnhanceAbility, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FindTraps, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GustOfWind, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LesserRestoration, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateAnimalsOrPlants, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateObject, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MagicWeapon, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PassWithoutTrace, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromPoison, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Silence, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpikeGrowth, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SummonBeast, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
    CharacterEffects.modifyResourcePool(
      FavoredEnemy.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const ExtraAttack = Abilities.defineAbility('ranger/extra-attack', {
  name: 'Extra Attack',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  effects: [CharacterEffects.descriptive('You can attack **twice**, instead of once, whenever you take the Attack action on your turn.')],
})

export const Roving = Traits.defineTrait('ranger/roving', {
  name: 'Roving',
  effects: [
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(10), {
        condition: Expressions.descriptive("you aren't wearing Heavy armor", Expressions.not(IsWearingHeavyArmor)) as Expression<boolean>,
      })
    ),
    CharacterEffects.descriptive('You have a **Climb Speed** and a **Swim Speed** equal to your Speed.'),
  ],
})

export const Level6 = Traits.defineTrait('ranger/level-6', {
  name: 'Ranger (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(Roving),
  ],
})

export const Level7 = Traits.defineTrait('ranger/level-7', {
  name: 'Ranger (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
  ],
})

export const Level8 = Traits.defineTrait('ranger/level-8', {
  name: 'Ranger (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level9 = Traits.defineTrait('ranger/level-9', {
  name: 'Ranger (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectExpertise),
    CharacterEffects.gainCharacterOption(SelectExpertise),
    CharacterEffects.gainAbility(Spells.ConjureAnimals, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ConjureBarrage, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Daylight, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DispelMagic, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ElementalWeapon, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LightningArrow, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MeldIntoStone, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Nondetection, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PlantGrowth, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Revivify, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpeakWithPlants, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SummonFey, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WaterBreathing, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WaterWalk, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WindWall, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
    CharacterEffects.modifyResourcePool(
      FavoredEnemy.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const Level10 = Traits.defineTrait('ranger/level-10', {
  name: 'Ranger (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
  ],
})

export const Tireless = Abilities.defineAbility('ranger/tireless', {
  name: 'Tireless',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  effects: [
    CharacterEffects.descriptive('Whenever you finish a **Short Rest**, your [Exhaustion](condition-tag:exhaustion) level, if any, decreases by 1.'),
  ],
  resource: wisdomUses,
  actions: [
    Actions.action({
      name: 'Gain Temporary Hit Points',
      class: ActionClass.Action,
      costs: [
        action,
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(
            TemporaryHitPointResourcePool,
            NumericExpressions.max([1, NumericExpressions.sum([RandomExpressions.dice(1, 8), WisdomModifier.variable])])
          ),
        ]),
      ],
    }),
  ],
})

export const Level11 = Traits.defineTrait('ranger/level-11', {
  name: 'Ranger (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
  ],
})

export const Level12 = Traits.defineTrait('ranger/level-12', {
  name: 'Ranger (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('ranger/level-13', {
  name: 'Ranger (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainAbility(Spells.ConjureWoodlandBeings, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DominateBeast, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FreedomOfMovement, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GraspingVine, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateCreature, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Stoneskin, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SummonElemental, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
    CharacterEffects.modifyResourcePool(
      FavoredEnemy.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const RelentlessHunter = Abilities.defineAbility('ranger/relentless-hunter', {
  name: 'Relentless Hunter',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  effects: [CharacterEffects.descriptive("Taking damage can't break your Concentration on **Hunter's Mark**.")],
})

export const Level14 = Traits.defineTrait('ranger/level-14', {
  name: 'Ranger (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
  ],
})

export const NaturesVeil = Abilities.defineAbility('ranger/natures-veil', {
  name: "Nature's Veil",
  prerequisites: [Traits.traitPrerequisite(Level14)],
  resource: wisdomUses,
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
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition(Invisible, {
            duration: Spells.untilEndOfYourNextTurn,
          }),
        ]),
      ],
    }),
  ],
})

export const Level15 = Traits.defineTrait('ranger/level-15', {
  name: 'Ranger (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
  ],
})

export const Level16 = Traits.defineTrait('ranger/level-16', {
  name: 'Ranger (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('ranger/level-17', {
  name: 'Ranger (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainAbility(Spells.CommuneWithNature, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ConjureVolley, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GreaterRestoration, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SteelWindStrike, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SwiftQuiver, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.TreeStride, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
    CharacterEffects.modifyResourcePool(
      FavoredEnemy.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const PreciseHunter = Abilities.defineAbility('ranger/precise-hunter', {
  name: 'Precise Hunter',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  effects: [CharacterEffects.descriptive("You have **Advantage** on attack rolls against the creature currently marked by your **Hunter's Mark**.")],
})

export const Level18 = Traits.defineTrait('ranger/level-18', {
  name: 'Ranger (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
  ],
})

export const FeralSenses = Abilities.defineAbility('ranger/feral-senses', {
  name: 'Feral Senses',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  effects: [CharacterEffects.descriptive('You have **Blindsight** with a range of 30 feet.')],
})

export const Level19 = Traits.defineTrait('ranger/level-19', {
  name: 'Ranger (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Ranger],
      },
    }),
  ],
})

export const FoeSlayer = Traits.defineTrait('ranger/foe-slayer', {
  name: 'Foe Slayer',
  description: "The damage die of your **Hunter's Mark** is a d10 rather than a d6.",
  effects: [
    CharacterEffects.modifyAbility(
      Spells.HuntersMark,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: "Hunter's Mark",
              description:
                "**Components:** V\n\nYou must be able to see the target. The extra damage is part of the attack's damage.\n\n**Higher-Level Slot:** Your Concentration can last longer: up to 8 hours with a level 3–4 slot, or 24 hours with level 5+.",
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              effects: [
                Actions.select({
                  range: 90,
                  effects: [
                    Actions.condition("Hunter's Mark", {
                      duration: [Concentration, ActionDurations.hours(1)],
                      effects: [CharacterEffects.descriptive('You have Advantage on any Wisdom (Perception or Survival) check you make to find it.')],
                      triggers: [
                        Actions.trigger({
                          event: TriggerEvent.HitByAttack,
                          object: ActionRole.Self,
                          effects: [Actions.damage(RandomExpressions.dice(1, 10), Force)],
                        }),
                      ],
                      actions: [
                        Actions.action({
                          name: 'Move the Mark',
                          class: ActionClass.Action,
                          costs: [
                            {
                              cost: 1,
                              resource: ActionEconomy.BonusActions,
                            },
                          ],
                          effects: [
                            Actions.descriptive(
                              'If the target has dropped to 0 Hit Points, you move the mark to a new creature you can see within range.'
                            ),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Level20 = Traits.defineTrait('ranger/level-20', {
  name: 'Ranger (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RangerLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(FoeSlayer),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Beast Master

export const PrimalCompanionLoadout = Loadout.defineLoadoutType('ranger/primal-companion', { name: 'Primal Companion' })

export const PrimalCompanionFeature = Traits.defineTrait('ranger/primal-companion', {
  name: 'Primal Companion',
  description:
    'You magically summon a primal beast. Choose its stat block (Beast of the Land, Sea, or Sky), the kind of animal it is, which must suit the stat block, and its appearance; it always bears primal markings. Whenever you finish a Long Rest, you can summon a different one.',
  effects: [CharacterEffects.gainLoadoutSlot(PrimalCompanionLoadout, {})],
})

export const BeastMaster = Traits.defineTrait('ranger/beast-master', {
  name: 'Beast Master',
  description: 'A ranger who fights beside a **primal beast**, joined to it by a mystical bond.',
  tags: [RangerSubclass],
  effects: [CharacterEffects.gainTrait(PrimalCompanionFeature)],
})

const YourWisdomModifier = Expressions.descriptive('your Wisdom modifier', WisdomModifier.variable) as Expression<number>

export const BeastOfTheLand = Abilities.defineAbility('ranger/primal-companion/land', {
  name: 'Beast of the Land',
  loadout: PrimalCompanionLoadout,
  prerequisites: [Traits.traitPrerequisite(PrimalCompanionFeature)],
  actions: [
    Actions.action({
      name: 'Summon the Beast',
      description: 'If you already have a beast from this feature, it vanishes when the new one appears.',
      class: ActionClass.Activity,
      annotation: 'Long Rest',
      effects: [
        Actions.conjure({
          range: 5,
          duration: ActionDurations.unlimited(),
          creature: Creatures.buildCreatureRecord({
            name: 'the beast',
            tags: [Beast],
            characteristics: {
              [ArmorClass.id]: NumericExpressions.sum([13, YourWisdomModifier]),
              [HitPoints.id]: Expressions.descriptive(
                '5 + 5 × your Ranger level',
                NumericExpressions.sum([5, NumericExpressions.multiply([RangerLevel.variable, 5])])
              ) as Expression<number>,
              [MovementSpeed.id]: 40,
              [Strength.id]: 14,
              [Dexterity.id]: 14,
              [Constitution.id]: 15,
              [Intelligence.id]: 8,
              [Wisdom.id]: 14,
              [Charisma.id]: 11,
            },
            effects: [
              CharacterEffects.descriptive(
                'It is a Medium, Neutral Beast with a number of Hit Dice (d8s) equal to your Ranger level. It has Passive Perception 12 and understands the languages you know. Its Proficiency Bonus equals yours.'
              ),
              CharacterEffects.descriptive('It has a Climb Speed of 40 feet and Darkvision (60 feet).'),
              CharacterEffects.descriptive('**Primal Bond:** add your Proficiency Bonus to any ability check or saving throw it makes.'),
            ],
            actions: [
              Actions.action({
                name: "Beast's Strike",
                class: ActionClass.Action,
                tags: [Melee],
                costs: [action],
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
                            Actions.damage(
                              NumericExpressions.sum([RandomExpressions.dice(1, 8), 2, YourWisdomModifier]),
                              Expressions.descriptive<DamageType>(
                                'Bludgeoning, Piercing, or Slashing (you choose when you summon the beast)',
                                Bludgeoning
                              )
                            ),
                            Actions.descriptive(
                              'If the beast moved at least 20 feet straight toward the target before the hit, the target takes an extra 1d6 damage of the same type, and has the [Prone](condition-tag:prone) condition if it is Large or smaller.'
                            ),
                          ],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const BeastOfTheSea = Abilities.defineAbility('ranger/primal-companion/sea', {
  name: 'Beast of the Sea',
  loadout: PrimalCompanionLoadout,
  prerequisites: [Traits.traitPrerequisite(PrimalCompanionFeature)],
  actions: [
    Actions.action({
      name: 'Summon the Beast',
      description: 'If you already have a beast from this feature, it vanishes when the new one appears.',
      class: ActionClass.Activity,
      annotation: 'Long Rest',
      effects: [
        Actions.conjure({
          range: 5,
          duration: ActionDurations.unlimited(),
          creature: Creatures.buildCreatureRecord({
            name: 'the beast',
            tags: [Beast],
            characteristics: {
              [ArmorClass.id]: NumericExpressions.sum([13, YourWisdomModifier]),
              [HitPoints.id]: Expressions.descriptive(
                '5 + 5 × your Ranger level',
                NumericExpressions.sum([5, NumericExpressions.multiply([RangerLevel.variable, 5])])
              ) as Expression<number>,
              [MovementSpeed.id]: 5,
              [Strength.id]: 14,
              [Dexterity.id]: 14,
              [Constitution.id]: 15,
              [Intelligence.id]: 8,
              [Wisdom.id]: 14,
              [Charisma.id]: 11,
            },
            effects: [
              CharacterEffects.descriptive(
                'It is a Medium, Neutral Beast with a number of Hit Dice (d8s) equal to your Ranger level. It has Passive Perception 12 and understands the languages you know. Its Proficiency Bonus equals yours.'
              ),
              CharacterEffects.descriptive('It has a Swim Speed of 60 feet and Darkvision (90 feet).'),
              CharacterEffects.descriptive('**Amphibious:** it can breathe air and water.'),
              CharacterEffects.descriptive('**Primal Bond:** add your Proficiency Bonus to any ability check or saving throw it makes.'),
            ],
            actions: [
              Actions.action({
                name: "Beast's Strike",
                class: ActionClass.Action,
                tags: [Melee],
                costs: [action],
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
                            Actions.damage(
                              NumericExpressions.sum([RandomExpressions.dice(1, 6), 2, YourWisdomModifier]),
                              Expressions.descriptive<DamageType>('Bludgeoning or Piercing (you choose when you summon the beast)', Bludgeoning)
                            ),
                            Actions.condition(Grappled),
                            Actions.descriptive('The escape DC equals your spell save DC.'),
                          ],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const BeastOfTheSky = Abilities.defineAbility('ranger/primal-companion/sky', {
  name: 'Beast of the Sky',
  loadout: PrimalCompanionLoadout,
  prerequisites: [Traits.traitPrerequisite(PrimalCompanionFeature)],
  actions: [
    Actions.action({
      name: 'Summon the Beast',
      description: 'If you already have a beast from this feature, it vanishes when the new one appears.',
      class: ActionClass.Activity,
      annotation: 'Long Rest',
      effects: [
        Actions.conjure({
          range: 5,
          duration: ActionDurations.unlimited(),
          creature: Creatures.buildCreatureRecord({
            name: 'the beast',
            tags: [Beast],
            characteristics: {
              [ArmorClass.id]: NumericExpressions.sum([13, YourWisdomModifier]),
              [HitPoints.id]: Expressions.descriptive(
                '4 + 4 × your Ranger level',
                NumericExpressions.sum([4, NumericExpressions.multiply([RangerLevel.variable, 4])])
              ) as Expression<number>,
              [MovementSpeed.id]: 10,
              [Strength.id]: 6,
              [Dexterity.id]: 16,
              [Constitution.id]: 13,
              [Intelligence.id]: 8,
              [Wisdom.id]: 14,
              [Charisma.id]: 11,
            },
            effects: [
              CharacterEffects.descriptive(
                'It is a Small, Neutral Beast with a number of Hit Dice (d6s) equal to your Ranger level. It has Passive Perception 12 and understands the languages you know. Its Proficiency Bonus equals yours.'
              ),
              CharacterEffects.descriptive('It has a Fly Speed of 60 feet and Darkvision (60 feet).'),
              CharacterEffects.descriptive("**Flyby:** it doesn't provoke Opportunity Attacks when it flies out of an enemy's reach."),
              CharacterEffects.descriptive('**Primal Bond:** add your Proficiency Bonus to any ability check or saving throw it makes.'),
            ],
            actions: [
              Actions.action({
                name: "Beast's Strike",
                class: ActionClass.Action,
                tags: [Melee],
                costs: [action],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 5,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 4), 3, YourWisdomModifier]), Slashing)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const CommandBeast = Abilities.defineAbility('ranger/primal-companion', {
  name: 'Command Primal Companion',
  prerequisites: [Traits.traitPrerequisite(BeastMaster)],
  effects: [
    CharacterEffects.descriptive('The beast is Friendly to you and your allies and obeys your commands. It vanishes if you die.'),
    CharacterEffects.descriptive(
      'In combat, it acts during your turn. It can move and use its Reaction on its own, but the only action it takes is **Dodge** unless you command it to take another. While you have the [Incapacitated](condition-tag:incapacitated) condition, it acts on its own and can take any action.'
    ),
    CharacterEffects.descriptive(
      "When you take the Attack action, you can sacrifice one of your attacks to command the beast to take the **Beast's Strike** action."
    ),
  ],
  actions: [
    Actions.action({
      name: 'Command the Beast',
      description: 'The beast takes an action in its stat block or some other action.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
    }),
    Actions.action({
      name: 'Restore the Beast',
      description:
        'You touch the beast, which must have died within the last hour, and expend a spell slot. It returns to life after 1 minute with all its Hit Points.',
      class: ActionClass.Action,
      costs: [action],
    }),
  ],
})

export const ExceptionalTraining = Abilities.defineAbility('ranger/exceptional-training', {
  name: 'Exceptional Training',
  prerequisites: [Traits.traitPrerequisite(BeastMaster), Traits.traitPrerequisite(Level7)],
  effects: [
    CharacterEffects.descriptive(
      'When you take a Bonus Action to command your **Primal Companion** to take an action, you can also command it to take the Dash, Disengage, Dodge, or Help action using its Bonus Action.'
    ),
    CharacterEffects.descriptive(
      'Whenever the beast hits with an attack roll and deals damage, it can deal your choice of Force damage or its normal damage type.'
    ),
  ],
})

export const BestialFury = Abilities.defineAbility('ranger/bestial-fury', {
  name: 'Bestial Fury',
  prerequisites: [Traits.traitPrerequisite(BeastMaster), Traits.traitPrerequisite(Level11)],
  effects: [
    CharacterEffects.descriptive("When you command your **Primal Companion** to take the Beast's Strike action, it can use it **twice**."),
    CharacterEffects.descriptive(
      "The first time each turn the beast hits a creature under the effect of your **Hunter's Mark**, it deals extra Force damage equal to that spell's bonus damage."
    ),
  ],
})

export const ShareSpells = Abilities.defineAbility('ranger/share-spells', {
  name: 'Share Spells',
  prerequisites: [Traits.traitPrerequisite(BeastMaster), Traits.traitPrerequisite(Level15)],
  effects: [
    CharacterEffects.descriptive(
      'When you cast a spell targeting yourself, you can also affect your **Primal Companion** with it if the beast is within 30 feet of you.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Fey Wanderer

export const FeyWandererSpells = Traits.defineTrait('ranger/fey-wanderer-spells', {
  name: 'Fey Wanderer Spells',
  description:
    'You always have these spells prepared: Charm Person, then Misty Step (Ranger level 5), Summon Fey (level 9), Dimension Door (level 13), and Mislead (level 17).\n\nYou also have a fey blessing. Choose it or roll a d6: illusory butterflies flutter around you while you take a Short or Long Rest (1), flowers bloom from your hair each dawn (2), you faintly smell of a comforting herb or spice (3), your shadow dances while no one looks directly at it (4), horns or antlers sprout from your head (5), or your skin and hair change color each dawn (6).',
  effects: [
    CharacterEffects.gainAbility(Spells.CharmPerson, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [CharacterEffects.gainAbility(Spells.MistyStep, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainAbility(Spells.SummonFey, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [CharacterEffects.gainAbility(Spells.DimensionDoor, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [CharacterEffects.gainAbility(Spells.Mislead, null)]),
  ],
})

export const SelectOtherworldlyGlamourSkill = CharacterOptions.selectTraitOption('ranger/select-otherworldly-glamour-skill', {
  name: 'Otherworldly Glamour Skill',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [SkillProficiencies.Deception, SkillProficiencies.Performance, SkillProficiencies.Persuasion],
  },
})

export const OtherworldlyGlamour = Traits.defineTrait('ranger/otherworldly-glamour', {
  name: 'Otherworldly Glamour',
  description:
    'Whenever you make a Charisma check, you gain a bonus to it equal to your Wisdom modifier (minimum of +1). Your Charisma skills include it; add it yourself to any other Charisma check.',
  effects: [
    CharacterEffects.modifyCharacteristic(Deception, Attributes.modifier(Patches.sum(NumericExpressions.max([1, WisdomModifier.variable])))),
    CharacterEffects.modifyCharacteristic(Intimidation, Attributes.modifier(Patches.sum(NumericExpressions.max([1, WisdomModifier.variable])))),
    CharacterEffects.modifyCharacteristic(Performance, Attributes.modifier(Patches.sum(NumericExpressions.max([1, WisdomModifier.variable])))),
    CharacterEffects.modifyCharacteristic(Persuasion, Attributes.modifier(Patches.sum(NumericExpressions.max([1, WisdomModifier.variable])))),
    CharacterEffects.gainCharacterOption(SelectOtherworldlyGlamourSkill),
  ],
})

export const FeyWanderer = Traits.defineTrait('ranger/fey-wanderer', {
  name: 'Fey Wanderer',
  description: 'A ranger touched by the **Feywild**, whose joy heartens the downtrodden and whose fury terrifies foes.',
  tags: [RangerSubclass],
  effects: [CharacterEffects.gainTrait(FeyWandererSpells), CharacterEffects.gainTrait(OtherworldlyGlamour)],
})

export const DreadfulStrikes = Abilities.defineAbility('ranger/dreadful-strikes', {
  name: 'Dreadful Strikes',
  prerequisites: [Traits.traitPrerequisite(FeyWanderer)],
  actions: [
    Actions.action({
      description: 'A target can take this extra damage only once per turn. The die is a d4, or a d6 from Ranger level 11.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [WeaponAttack],
        },
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(
            Expressions.descriptive(
              '1 Dreadful Strikes die',
              NumericExpressions.sum([
                RandomExpressions.dice(
                  NumericExpressions.sum([
                    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RangerLevel.variable, 0])])]),
                    NumericExpressions.multiply([
                      -1,
                      NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RangerLevel.variable, -10])])]),
                    ]),
                  ]),
                  4
                ),
                RandomExpressions.dice(
                  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RangerLevel.variable, -10])])]),
                  6
                ),
              ])
            ) as Expression<number>,
            Psychic
          ),
        ]),
      ],
    }),
  ],
})

export const BeguilingTwist = Abilities.defineAbility('ranger/beguiling-twist', {
  name: 'Beguiling Twist',
  prerequisites: [Traits.traitPrerequisite(FeyWanderer), Traits.traitPrerequisite(Level7)],
  effects: [
    CharacterEffects.descriptive(
      'You have **Advantage** on saving throws to avoid or end the [Charmed](condition-tag:charmed) or [Frightened](condition-tag:frightened) condition.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Redirect the Magic',
      description: 'The target must be a different creature from the one that succeeded, and one you can see.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
      ],
      requirement:
        'You or a creature you can see within 120 feet of you succeeds on a saving throw to avoid or end the Charmed or Frightened condition.',
      effects: [
        Actions.select({
          range: 120,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.choose(
                    [
                      {
                        effects: [
                          Actions.condition(Charmed, {
                            duration: [
                              ActionDurations.minutes(1),
                              ActionDurations.endsOn(
                                {
                                  event: 'TurnEnd',
                                },
                                {
                                  offense: PlayerCharacteristics.SpellSaveDC,
                                  defense: WisdomSave,
                                  defenderRolls: true,
                                }
                              ),
                            ],
                          }),
                        ],
                      },
                      {
                        effects: [
                          Actions.condition(Frightened, {
                            duration: [
                              ActionDurations.minutes(1),
                              ActionDurations.endsOn(
                                {
                                  event: 'TurnEnd',
                                },
                                {
                                  offense: PlayerCharacteristics.SpellSaveDC,
                                  defense: WisdomSave,
                                  defenderRolls: true,
                                }
                              ),
                            ],
                          }),
                        ],
                      },
                    ],
                    {
                      by: ActionRole.Self,
                    }
                  ),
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

export const FeyReinforcements = Abilities.defineAbility('ranger/fey-reinforcements', {
  name: 'Fey Reinforcements',
  prerequisites: [Traits.traitPrerequisite(FeyWanderer), Traits.traitPrerequisite(Level11)],
  effects: [
    CharacterEffects.descriptive('You can cast **Summon Fey** without a Material component.'),
    CharacterEffects.descriptive(
      "Whenever you start casting it, you can modify it so that it doesn't require Concentration. If you do, its duration is 1 minute."
    ),
  ],
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  actions: [
    Actions.action({
      name: 'Summon Fey',
      description: 'You cast **Summon Fey** without expending a spell slot.',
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

export const MistyWanderer = Abilities.defineAbility('ranger/misty-wanderer', {
  name: 'Misty Wanderer',
  prerequisites: [Traits.traitPrerequisite(FeyWanderer), Traits.traitPrerequisite(Level15)],
  effects: [
    CharacterEffects.descriptive(
      'Whenever you cast **Misty Step**, you can bring along one willing creature you can see within 5 feet of you. It teleports to an unoccupied space of your choice within 5 feet of your destination.'
    ),
  ],
  resource: wisdomUses,
  actions: [
    Actions.action({
      name: 'Misty Step',
      description: 'You cast **Misty Step** without expending a spell slot.',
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
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Gloom Stalker

export const GloomStalkerSpells = Traits.defineTrait('ranger/gloom-stalker-spells', {
  name: 'Gloom Stalker Spells',
  description:
    'You always have these spells prepared: Disguise Self, then Rope Trick (Ranger level 5), Fear (level 9), Greater Invisibility (level 13), and Seeming (level 17).',
  effects: [
    CharacterEffects.gainAbility(Spells.DisguiseSelf, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [CharacterEffects.gainAbility(Spells.RopeTrick, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainAbility(Spells.Fear, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [CharacterEffects.gainAbility(Spells.GreaterInvisibility, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [CharacterEffects.gainAbility(Spells.Seeming, null)]),
  ],
})

export const DreadfulStrike = Abilities.defineAbility('ranger/dreadful-strike', {
  name: 'Dreadful Strike',
  universal: false,
  resource: wisdomUses,
  actions: [
    Actions.action({
      description: 'You can use this only once per turn.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [WeaponAttack],
        },
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(2, 6), Psychic)])],
    }),
  ],
})

export const DreadAmbusher = Traits.defineTrait('ranger/dread-ambusher', {
  name: 'Dread Ambusher',
  effects: [
    CharacterEffects.modifyCharacteristic(Initiative, Attributes.modifier(Patches.sum(WisdomModifier.variable))),
    CharacterEffects.descriptive(
      "**Ambusher's Leap:** at the start of your first turn of each combat, your Speed increases by 10 feet until the end of that turn."
    ),
    CharacterEffects.gainAbility(DreadfulStrike),
  ],
})

const massFear = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: WisdomSave,
  defenderRolls: true,
  outcomes: {
    success: [
      Actions.condition(Frightened, {
        duration: Spells.untilStartOfYourNextTurn,
      }),
    ],
    failure: [],
  },
})

export const StalkersFlurry = Traits.defineTrait('ranger/stalkers-flurry', {
  name: "Stalker's Flurry",
  description: 'Your **Dreadful Strike** deals 2d8 Psychic damage, and can cause one of two additional effects: Sudden Strike or Mass Fear.',
  effects: [
    CharacterEffects.modifyAbility(
      DreadfulStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description: 'You can use this only once per turn.',
              class: ActionClass.Free,
              costs: [
                {
                  cost: 1,
                },
              ],
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                source: {
                  tags: [WeaponAttack],
                },
              },
              effects: [
                Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(2, 8), Psychic)]),
                Actions.choose(
                  [
                    {
                      label: 'Sudden Strike',
                      effects: [
                        Actions.descriptive(
                          "You make another attack with the same weapon against a different creature that is within 5 feet of the original target and within the weapon's range."
                        ),
                      ],
                    },
                    {
                      label: 'Mass Fear',
                      effects: [
                        Actions.on(ActionRole.Object, [massFear]),
                        Actions.select({
                          from: ActionRole.Object,
                          range: 10,
                          count: Maths.Infinity,
                          effects: [massFear],
                        }),
                      ],
                    },
                  ],
                  {
                    by: ActionRole.Self,
                    optional: true,
                  }
                ),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const SelectIronMind = CharacterOptions.selectTraitOption('ranger/select-iron-mind', {
  name: 'Iron Mind Saving Throw',
  description: "Choose Wisdom unless you already have that proficiency, in which case it isn't offered and you choose Intelligence or Charisma.",
  filter: {
    tags: [SavingThrowProficiencies.SavingThrowProficiency],
    specificOptions: [SavingThrowProficiencies.Wisdom, SavingThrowProficiencies.Intelligence, SavingThrowProficiencies.Charisma],
  },
})

export const IronMind = Traits.defineTrait('ranger/iron-mind', {
  name: 'Iron Mind',
  description:
    'You gain proficiency in **Wisdom** saving throws. If you already have it, you gain proficiency in Intelligence or Charisma saving throws instead (your choice).',
  effects: [CharacterEffects.gainCharacterOption(SelectIronMind)],
})

export const GloomStalker = Traits.defineTrait('ranger/gloom-stalker', {
  name: 'Gloom Stalker',
  description: 'A ranger at home in the **darkest places**, who wields the magic of the Shadowfell against what lurks there.',
  tags: [RangerSubclass],
  effects: [
    CharacterEffects.gainTrait(DreadAmbusher),
    CharacterEffects.gainTrait(GloomStalkerSpells),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainTrait(IronMind)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level11), [CharacterEffects.gainTrait(StalkersFlurry)]),
  ],
})

export const UmbralSight = Abilities.defineAbility('ranger/umbral-sight', {
  name: 'Umbral Sight',
  prerequisites: [Traits.traitPrerequisite(GloomStalker)],
  effects: [
    CharacterEffects.descriptive(
      'You have **Darkvision** with a range of 60 feet. If you already had Darkvision when you gained this feature, its range increases by 60 feet.'
    ),
    CharacterEffects.descriptive(
      'While entirely in Darkness, you have the [Invisible](condition-tag:invisible) condition to any creature that relies on Darkvision to see you in that Darkness.'
    ),
  ],
})

export const ShadowyDodge = Abilities.defineAbility('ranger/shadowy-dodge', {
  name: 'Shadowy Dodge',
  prerequisites: [Traits.traitPrerequisite(GloomStalker), Traits.traitPrerequisite(Level15)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
  ],
  actions: [
    Actions.action({
      description: 'The attack roll has Disadvantage. Whether the attack hits or misses, you can then teleport to an unoccupied space you can see.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.Attacks,
        subject: {
          targets: [ActionRelation.Ally, ActionRelation.Enemy],
        },
        object: ActionRole.Self,
      },
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 30)])],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Hunter

export const HuntersPreyLoadout = Loadout.defineLoadoutType('ranger/hunters-prey', { name: "Hunter's Prey" })

export const DefensiveTacticsLoadout = Loadout.defineLoadoutType('ranger/defensive-tactics', { name: 'Defensive Tactics' })

export const HuntersPrey = Traits.defineTrait('ranger/hunters-prey', {
  name: "Hunter's Prey",
  description: 'You gain Colossus Slayer or Horde Breaker. Whenever you finish a Short or Long Rest, you can change your choice.',
  effects: [CharacterEffects.gainLoadoutSlot(HuntersPreyLoadout, {})],
})

export const DefensiveTactics = Traits.defineTrait('ranger/defensive-tactics', {
  name: 'Defensive Tactics',
  description: 'You gain Escape the Horde or Multiattack Defense. Whenever you finish a Short or Long Rest, you can change your choice.',
  effects: [CharacterEffects.gainLoadoutSlot(DefensiveTacticsLoadout, {})],
})

export const Hunter = Traits.defineTrait('ranger/hunter', {
  name: 'Hunter',
  description: 'A ranger who stalks **prey** in the wilds and elsewhere to protect nature and people.',
  tags: [RangerSubclass],
  effects: [
    CharacterEffects.gainTrait(HuntersPrey),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainTrait(DefensiveTactics)]),
  ],
})

export const HuntersLore = Abilities.defineAbility('ranger/hunters-lore', {
  name: "Hunter's Lore",
  prerequisites: [Traits.traitPrerequisite(Hunter)],
  effects: [
    CharacterEffects.descriptive(
      "While a creature is marked by your **Hunter's Mark**, you know whether it has any Immunities, Resistances, or Vulnerabilities, and what they are."
    ),
  ],
})

export const ColossusSlayer = Abilities.defineAbility('ranger/colossus-slayer', {
  name: 'Colossus Slayer',
  description: "You can deal this extra damage, which is the weapon's, only once per turn.",
  loadout: HuntersPreyLoadout,
  prerequisites: [Traits.traitPrerequisite(HuntersPrey)],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      source: { tags: [WeaponAttack] },
      requirement: 'The target is missing any of its Hit Points.',
      effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(1, 8))])],
    }),
  ],
})

export const HordeBreaker = Abilities.defineAbility('ranger/horde-breaker', {
  name: 'Horde Breaker',
  loadout: HuntersPreyLoadout,
  prerequisites: [Traits.traitPrerequisite(HuntersPrey)],
  effects: [
    CharacterEffects.descriptive(
      "Once on each of your turns when you attack with a weapon, you can make another attack with the same weapon against a different creature that is within 5 feet of the original target and within the weapon's range, and that you haven't attacked this turn."
    ),
  ],
})

export const EscapeTheHorde = Abilities.defineAbility('ranger/escape-the-horde', {
  name: 'Escape the Horde',
  loadout: DefensiveTacticsLoadout,
  prerequisites: [Traits.traitPrerequisite(DefensiveTactics)],
  effects: [CharacterEffects.descriptive('**Opportunity Attacks** have Disadvantage against you.')],
})

export const MultiattackDefense = Abilities.defineAbility('ranger/multiattack-defense', {
  name: 'Multiattack Defense',
  loadout: DefensiveTacticsLoadout,
  prerequisites: [Traits.traitPrerequisite(DefensiveTactics)],
  effects: [
    CharacterEffects.descriptive(
      'When a creature hits you with an attack roll, it has **Disadvantage** on all other attack rolls against you this turn.'
    ),
  ],
})

export const SuperiorHuntersPrey = Abilities.defineAbility('ranger/superior-hunters-prey', {
  name: "Superior Hunter's Prey",
  prerequisites: [Traits.traitPrerequisite(Hunter), Traits.traitPrerequisite(Level11)],
  effects: [
    CharacterEffects.descriptive(
      "Once per turn, when you deal damage to a creature marked by your **Hunter's Mark**, you can also deal that spell's extra damage to a different creature that you can see within 30 feet of the first."
    ),
  ],
})

export const SuperiorHuntersDefense = Abilities.defineAbility('ranger/superior-hunters-defense', {
  name: "Superior Hunter's Defense",
  prerequisites: [Traits.traitPrerequisite(Hunter), Traits.traitPrerequisite(Level15)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TakesDamage,
      },
      effects: [
        Actions.descriptive('You have **Resistance** to that damage and any other damage of the same type until the end of the current turn.'),
      ],
    }),
  ],
})

export const AllRangerEntities = [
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
  RangerSpellcasting,
  FavoredEnemyFeature,
  FavoredEnemy,
  WeaponMastery,
  RangerSubclass,
  DeftExplorer,
  RangerFightingStyle,
  DruidicWarrior,
  ExtraAttack,
  Roving,
  Tireless,
  RelentlessHunter,
  NaturesVeil,
  PreciseHunter,
  FeralSenses,
  FoeSlayer,
  PrimalCompanionLoadout,
  PrimalCompanionFeature,
  BeastMaster,
  CommandBeast,
  BeastOfTheLand,
  BeastOfTheSea,
  BeastOfTheSky,
  ExceptionalTraining,
  BestialFury,
  ShareSpells,
  FeyWandererSpells,
  OtherworldlyGlamour,
  FeyWanderer,
  DreadfulStrikes,
  BeguilingTwist,
  FeyReinforcements,
  MistyWanderer,
  DreadAmbusher,
  DreadfulStrike,
  GloomStalkerSpells,
  IronMind,
  StalkersFlurry,
  GloomStalker,
  UmbralSight,
  ShadowyDodge,
  HuntersPreyLoadout,
  DefensiveTacticsLoadout,
  HuntersPrey,
  DefensiveTactics,
  Hunter,
  HuntersLore,
  ColossusSlayer,
  HordeBreaker,
  EscapeTheHorde,
  MultiattackDefense,
  SuperiorHuntersPrey,
  SuperiorHuntersDefense,
]
