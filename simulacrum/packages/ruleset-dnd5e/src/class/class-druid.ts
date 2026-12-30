import {
  Abilities,
  ActionDurations,
  Actions,
  CharacterEffects,
  CharacterOptions,
  Loadout,
  Tags,
  Traits,
  Attributes,
  CharacterValues,
} from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, ModifyTarget, MovementType, TriggerEvent, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { TraitReference } from '@simulacrum/ruleset/trait'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Cold, Necrotic, Radiant } from '@simulacrum/ruleset-dnd5e/damage-type'
import { PreparedSpellLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { HitPointResourcePool, TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { FullCasterSlots, SpellSlots1 } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Class, Druid } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { HerbalismKit } from '@simulacrum/ruleset-dnd5e/tag/tool'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'

const { Arcana, ConstitutionSave, DruidLevel, FullCasterLevel, Nature, Wisdom, WisdomModifier } = PlayerCharacteristics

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

export const SelectDruidCantrip = CharacterOptions.selectAbilityOption('druid/select-cantrip', {
  name: 'Druid Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Druid]],
  },
  loadout: null,
})

export const DruidSpellcasting = Traits.defineTrait('druid/spellcasting', {
  name: 'Druid Spellcasting',
  description:
    'You cast Druid spells with **Wisdom**, and can use a Druidic Focus as your Spellcasting Focus. Whenever you finish a Long Rest, you can change your list of prepared spells. Whenever you gain a Druid level, you can replace one of your cantrips with another from the Druid list.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.modifyCharacteristic(FullCasterLevel, Attributes.modifier(Patches.sum(DruidLevel.variable))),
    CharacterEffects.gainTrait(FullCasterSlots),
    CharacterEffects.gainCharacterOption(SelectDruidCantrip),
    CharacterEffects.gainCharacterOption(SelectDruidCantrip),
    CharacterEffects.gainAbility(Spells.AnimalFriendship, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CharmPerson, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CreateOrDestroyWater, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CureWounds, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectMagic, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectPoisonAndDisease, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Entangle, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FaerieFire, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FogCloud, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Goodberry, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HealingWord, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.IceKnife, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Jump, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Longstrider, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromEvilAndGood, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PurifyFoodAndDrink, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpeakWithAnimals, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Thunderwave, PreparedSpellLoadout),
    ...Array.from(
      {
        length: 4,
      },
      () =>
        CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
          filter: {
            tags: [Spells.Spell, Druid],
          },
        })
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Level 1

export const Druidic = Traits.defineTrait('druid/druidic', {
  name: 'Druidic',
  description:
    "You know **Druidic**, the secret language of Druids, and always have **Speak with Animals** prepared.\n\nYou can leave hidden messages in Druidic. Anyone who knows the language spots them automatically. Others spot one with a successful DC 15 Intelligence (Investigation) check, but can't decipher it without magic.",
  effects: [CharacterEffects.gainAbility(Spells.SpeakWithAnimals, null)],
})

export const PrimalOrder = Tags.defineTraitTag('druid/primal-order', { name: 'Primal Order' })

export const SelectPrimalOrder = CharacterOptions.selectTraitOption('druid/select-primal-order', {
  name: 'Primal Order',
  filter: { tags: [PrimalOrder] },
})

export const Magician = Traits.defineTrait('druid/magician', {
  name: 'Magician',
  description: 'You know one extra Druid cantrip, and your mystical connection to nature improves your **Arcana** and **Nature** checks.',
  tags: [PrimalOrder],
  effects: [
    CharacterEffects.gainCharacterOption(SelectDruidCantrip),
    CharacterEffects.modifyCharacteristic(Arcana, Attributes.modifier(Patches.sum(NumericExpressions.max([1, WisdomModifier.variable])))),
    CharacterEffects.modifyCharacteristic(Nature, Attributes.modifier(Patches.sum(NumericExpressions.max([1, WisdomModifier.variable])))),
  ],
})

export const Warden = Traits.defineTrait('druid/warden', {
  name: 'Warden',
  description: 'You are trained for battle, with proficiency in **Martial weapons** and training with **Medium armor**.',
  tags: [PrimalOrder],
  effects: [CharacterEffects.gainTrait(Proficiencies.MartialWeapons), CharacterEffects.gainTrait(Proficiencies.MediumArmor)],
})

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('druid/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.Arcana,
      SkillProficiencies.AnimalHandling,
      SkillProficiencies.Insight,
      SkillProficiencies.Medicine,
      SkillProficiencies.Nature,
      SkillProficiencies.Perception,
      SkillProficiencies.Religion,
      SkillProficiencies.Survival,
    ],
  },
})

export const DruidSubclass = Tags.defineTraitTag('druid/subclass', { name: 'Druid Subclass' })

export const SelectDruidSubclass = CharacterOptions.selectTraitOption('druid/select-subclass', {
  name: 'Druid Subclass',
  filter: { tags: [DruidSubclass] },
})

export const CoreTraits = Traits.defineTrait('druid/core-traits', {
  name: 'Druid Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(3))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Intelligence),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Wisdom),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainTrait(Proficiencies.Shields),
    CharacterEffects.gainTrait(HerbalismKit),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('druid/level-1', {
  name: 'Druid',
  description:
    "A keeper of **nature's magic**, who heals, wields the elements, and takes the shape of animals.\n\n**Primary Ability:** Wisdom\n\n**Hit Point Die:** d8 per Druid level\n\n**Starting Equipment:** Leather Armor, Shield, Sickle, Druidic Focus (Quarterstaff), Explorer's Pack, Herbalism Kit, and 9 GP; or 50 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([Expressions.equals([CharacterValues.Level, 1]), Expressions.and([Expressions.greaterThanOrEqual(Wisdom.variable, 13)])]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.conditional(
      Expressions.and([Expressions.not(Expressions.equals([CharacterValues.Level, 1])), Expressions.not(Traits.traitPrerequisite(CoreTraits))]),
      [CharacterEffects.gainTrait(Proficiencies.LightArmor), CharacterEffects.gainTrait(Proficiencies.Shields)]
    ),
    CharacterEffects.gainTrait(DruidSpellcasting),
    CharacterEffects.gainTrait(Druidic),
    CharacterEffects.gainCharacterOption(SelectPrimalOrder),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Levels 2 to 20

export const Level2 = Traits.defineTrait('druid/level-2', {
  name: 'Druid (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
  ],
})

export const WildShape = Abilities.defineAbility('druid/wild-shape', {
  name: 'Wild Shape',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  resource: {
    size: 2,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
      {
        period: GameTimeUnit.ShortRest,
        amount: 1,
      },
    ],
  },
  actions: [
    Actions.action({
      name: 'Shape-Shift',
      description:
        'You take a Beast form you know. The form ends early if you use Wild Shape again, have the [Incapacitated](condition-tag:incapacitated) condition, or die.',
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
          Actions.gainResource(TemporaryHitPointResourcePool, DruidLevel.variable),
          Actions.condition('Wild Shape', {
            duration: ActionDurations.hours(
              NumericExpressions.round(NumericExpressions.multiply([DruidLevel.variable, 1 / 2]), 0, RoundingMode.Floor)
            ),
            effects: [
              CharacterEffects.descriptive(
                "**Statistics:** the Beast's stat block replaces your game statistics, but you keep your creature type, Hit Points, Hit Point Dice, Intelligence, Wisdom, and Charisma scores, class features, languages, and feats, as well as your personality, memories, and ability to speak."
              ),
              CharacterEffects.descriptive(
                "**Proficiencies:** you keep your skill and saving throw proficiencies, using your Proficiency Bonus for them, and gain the Beast's. If its modifier for a skill or saving throw is higher than yours, use the one in the stat block."
              ),
              CharacterEffects.descriptive(
                "**Spells:** you can't cast spells. Shape-shifting doesn't break your Concentration or interfere with spells you already cast."
              ),
              CharacterEffects.descriptive(
                "**Objects:** the form's limbs determine how you handle objects. You choose whether your equipment falls in your space, merges into the form, or is worn by it. Worn equipment works as normal if the DM finds it practical for the form. Equipment doesn't change size or shape, so what the form can't wear must fall or merge, and merged equipment has no effect."
              ),
            ],
            actions: [
              Actions.action({
                name: 'Leave the Form',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [Actions.expire()],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

const wildShapeUse = { cost: 1, resource: WildShape.resource }

export const BeastShapes = Abilities.defineAbility('druid/beast-shapes', {
  name: 'Beast Shapes',
  description:
    'Whenever you finish a Long Rest, you can replace one of your known forms with another eligible one. The Rat, Riding Horse, Spider, and Wolf are good first choices, and the DM can allow Beasts from the Monster Manual or elsewhere.',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  effects: [
    CharacterEffects.descriptive('You know **four** Beast forms for Wild Shape, each with a Challenge Rating of at most **1/4** and no Fly Speed.'),
  ],
})

export const WildCompanion = Abilities.defineAbility('druid/wild-companion', {
  name: 'Wild Companion',
  description:
    'You cast **Find Familiar** without Material components, summoning a nature spirit in animal form. The familiar is Fey and disappears when you finish a Long Rest.',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  actions: [
    Actions.action({ name: 'Cast with Wild Shape', class: ActionClass.Action, costs: [action, wildShapeUse] }),
    Actions.action({ name: 'Cast with a Spell Slot', description: 'You expend a spell slot.', class: ActionClass.Action, costs: [action] }),
  ],
})

export const Level3 = Traits.defineTrait('druid/level-3', {
  name: 'Druid (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.Aid, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.AnimalMessenger, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Augury, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Barkskin, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.BeastSense, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ContinualFlame, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Darkvision, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.EnhanceAbility, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.EnlargeReduce, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FindTraps, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FlameBlade, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FlamingSphere, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GustOfWind, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HeatMetal, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HoldPerson, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LesserRestoration, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateAnimalsOrPlants, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateObject, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Moonbeam, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PassWithoutTrace, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromPoison, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpikeGrowth, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SummonBeast, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectDruidSubclass),
  ],
})

export const Level4 = Traits.defineTrait('druid/level-4', {
  name: 'Druid (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainCharacterOption(SelectDruidCantrip),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
    CharacterEffects.modifyAbility(
      BeastShapes,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'You know **six** Beast forms for Wild Shape, each with a Challenge Rating of at most **1/2** and no Fly Speed.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const Level5 = Traits.defineTrait('druid/level-5', {
  name: 'Druid (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.AuraOfVitality, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CallLightning, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ConjureAnimals, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Daylight, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DispelMagic, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ElementalWeapon, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FeignDeath, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MeldIntoStone, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PlantGrowth, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Revivify, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SleetStorm, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpeakWithPlants, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SummonFey, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WaterBreathing, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WaterWalk, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WindWall, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
  ],
})

export const WildResurgence = Abilities.defineAbility('druid/wild-resurgence', {
  name: 'Wild Resurgence',
  prerequisites: [Traits.traitPrerequisite(Level5)],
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
      name: 'Restore Wild Shape',
      description: 'You expend a spell slot. You can do this once on each of your turns.',
      class: ActionClass.Free,
      requirement: 'You have no uses of Wild Shape left.',
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(WildShape.resource, 1)])],
    }),
    Actions.action({
      name: 'Restore a Spell Slot',
      class: ActionClass.Free,
      costs: [
        wildShapeUse,
        {
          cost: 1,
        },
      ],
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(SpellSlots1, 1)])],
    }),
  ],
})

export const Level6 = Traits.defineTrait('druid/level-6', {
  name: 'Druid (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
    CharacterEffects.modifyResourcePool(
      WildShape.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const ElementalFury = Tags.defineTraitTag('druid/elemental-fury', { name: 'Elemental Fury' })

export const SelectElementalFury = CharacterOptions.selectTraitOption('druid/select-elemental-fury', {
  name: 'Elemental Fury',
  filter: { tags: [ElementalFury] },
})

export const PotentSpellcasting = Traits.defineTrait('druid/potent-spellcasting', {
  name: 'Potent Spellcasting',
  tags: [ElementalFury],
  effects: [CharacterEffects.descriptive('You add your **Wisdom modifier** to the damage you deal with any Druid cantrip.')],
})

export const PrimalStrikeAttack = Abilities.defineAbility('druid/primal-strike', {
  name: 'Primal Strike',
  universal: false,
  actions: [
    Actions.action({
      description: 'You can use this once on each of your turns.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: "You attacked with a weapon or with a Beast form's attack in Wild Shape.",
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(
            RandomExpressions.dice(1, 8),
            Expressions.descriptive<DamageType>('Cold, Fire, Lightning, or Thunder (you choose when you hit)', Cold)
          ),
        ]),
      ],
    }),
  ],
})

export const PrimalStrike = Traits.defineTrait('druid/primal-strike', {
  name: 'Primal Strike',
  tags: [ElementalFury],
  effects: [CharacterEffects.gainAbility(PrimalStrikeAttack)],
})

export const Level7 = Traits.defineTrait('druid/level-7', {
  name: 'Druid (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.Blight, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CharmMonster, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Confusion, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ConjureMinorElementals, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ConjureWoodlandBeings, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ControlWater, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DivinationSpell, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DominateBeast, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FireShield, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FountOfMoonlight, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FreedomOfMovement, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GiantInsect, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GraspingVine, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HallucinatoryTerrain, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.IceStorm, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateCreature, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Polymorph, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.StoneShape, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Stoneskin, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SummonElemental, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WallOfFire, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectElementalFury),
  ],
})

export const Level8 = Traits.defineTrait('druid/level-8', {
  name: 'Druid (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
    CharacterEffects.modifyAbility(
      BeastShapes,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'You know **eight** Beast forms for Wild Shape, each with a Challenge Rating of at most **1**. A form can have a Fly Speed.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const Level9 = Traits.defineTrait('druid/level-9', {
  name: 'Druid (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.AntilifeShell, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Awaken, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CommuneWithNature, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ConeOfCold, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ConjureElemental, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Contagion, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Geas, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GreaterRestoration, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.InsectPlague, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MassCureWounds, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PlanarBinding, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Reincarnate, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Scrying, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.TreeStride, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WallOfStone, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
  ],
})

export const Level10 = Traits.defineTrait('druid/level-10', {
  name: 'Druid (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectDruidCantrip),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
  ],
})

export const Level11 = Traits.defineTrait('druid/level-11', {
  name: 'Druid (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.ConjureFey, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FindThePath, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FleshToStone, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Heal, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HeroesFeast, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MoveEarth, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Sunbeam, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.TransportViaPlants, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WallOfThorns, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WindWalk, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
  ],
})

export const Level12 = Traits.defineTrait('druid/level-12', {
  name: 'Druid (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('druid/level-13', {
  name: 'Druid (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.FireStorm, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MirageArcane, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PlaneShift, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Regenerate, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ReverseGravity, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Symbol, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
  ],
})

export const Level14 = Traits.defineTrait('druid/level-14', {
  name: 'Druid (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const ImprovedPotentSpellcasting = Abilities.defineAbility('druid/improved-potent-spellcasting', {
  name: 'Improved Elemental Fury',
  prerequisites: [Traits.traitPrerequisite(PotentSpellcasting)],
  universal: false,
  effects: [CharacterEffects.descriptive('When you cast a Druid cantrip with a range of 10 feet or greater, its range increases by **300 feet**.')],
})

export const ImprovedElementalFury = Traits.defineTrait('druid/improved-elemental-fury', {
  name: 'Improved Elemental Fury',
  effects: [
    CharacterEffects.gainAbility(ImprovedPotentSpellcasting),
    CharacterEffects.modifyAbility(
      PrimalStrikeAttack,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description: 'You can use this once on each of your turns.',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: "You attacked with a weapon or with a Beast form's attack in Wild Shape.",
              },
              effects: [
                Actions.on(ActionRole.Object, [
                  Actions.damage(
                    RandomExpressions.dice(2, 8),
                    Expressions.descriptive<DamageType>('Cold, Fire, Lightning, or Thunder (you choose when you hit)', Cold)
                  ),
                ]),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Level15 = Traits.defineTrait('druid/level-15', {
  name: 'Druid (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.AnimalShapes, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.AntipathySympathy, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Befuddlement, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ControlWeather, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Earthquake, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.IncendiaryCloud, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Sunburst, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Tsunami, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
    CharacterEffects.gainTrait(ImprovedElementalFury),
  ],
})

export const Level16 = Traits.defineTrait('druid/level-16', {
  name: 'Druid (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('druid/level-17', {
  name: 'Druid (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.Foresight, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Shapechange, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.StormOfVengeance, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.TrueResurrection, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
    CharacterEffects.modifyResourcePool(
      WildShape.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const Level18 = Traits.defineTrait('druid/level-18', {
  name: 'Druid (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
  ],
})

export const BeastSpells = Abilities.defineAbility('druid/beast-spells', {
  name: 'Beast Spells',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  effects: [
    CharacterEffects.descriptive(
      'You can cast spells in a **Wild Shape** form, except any with a Material component that has a specified cost or that the spell consumes.'
    ),
  ],
})

export const Level19 = Traits.defineTrait('druid/level-19', {
  name: 'Druid (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
  ],
})

export const Level20 = Traits.defineTrait('druid/level-20', {
  name: 'Druid (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(DruidLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Druid],
      },
    }),
  ],
})

export const Archdruid = Abilities.defineAbility('druid/archdruid', {
  name: 'Archdruid',
  prerequisites: [Traits.traitPrerequisite(Level20)],
  effects: [
    CharacterEffects.descriptive('**Evergreen Wild Shape:** whenever you roll Initiative with no uses of Wild Shape left, you regain one.'),
    CharacterEffects.descriptive('**Longevity:** your body ages only one year for every ten that pass.'),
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
      name: 'Nature Magician',
      description:
        'You convert any number of your unexpended uses of **Wild Shape** into a single spell slot, whose level is twice the number of uses.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Circle of the Land

export const LandLoadout = Loadout.defineLoadoutType('druid/land', { name: 'Circle Land' })

export const AridLand = Abilities.defineAbility('druid/land/arid', {
  name: 'Arid Land',
  description:
    "While this is your chosen land, you have these spells prepared once you reach the Druid level shown.\n\n- **Level 3:** Blur, Burning Hands, Fire Bolt\n- **Level 5:** Fireball\n- **Level 7:** Blight\n- **Level 9:** Wall of Stone\n\nThe Resistance it gives through **Nature's Ward** is to Fire damage.",
  loadout: LandLoadout,
  prerequisites: [Traits.traitPrerequisite('trait:druid/circle-of-the-land' as TraitReference)],
})

export const PolarLand = Abilities.defineAbility('druid/land/polar', {
  name: 'Polar Land',
  description:
    "While this is your chosen land, you have these spells prepared once you reach the Druid level shown.\n\n- **Level 3:** Fog Cloud, Hold Person, Ray of Frost\n- **Level 5:** Sleet Storm\n- **Level 7:** Ice Storm\n- **Level 9:** Cone of Cold\n\nThe Resistance it gives through **Nature's Ward** is to Cold damage.",
  loadout: LandLoadout,
  prerequisites: [Traits.traitPrerequisite('trait:druid/circle-of-the-land' as TraitReference)],
})

export const TemperateLand = Abilities.defineAbility('druid/land/temperate', {
  name: 'Temperate Land',
  description:
    "While this is your chosen land, you have these spells prepared once you reach the Druid level shown.\n\n- **Level 3:** Misty Step, Shocking Grasp, Sleep\n- **Level 5:** Lightning Bolt\n- **Level 7:** Freedom of Movement\n- **Level 9:** Tree Stride\n\nThe Resistance it gives through **Nature's Ward** is to Lightning damage.",
  loadout: LandLoadout,
  prerequisites: [Traits.traitPrerequisite('trait:druid/circle-of-the-land' as TraitReference)],
})

export const TropicalLand = Abilities.defineAbility('druid/land/tropical', {
  name: 'Tropical Land',
  description:
    "While this is your chosen land, you have these spells prepared once you reach the Druid level shown.\n\n- **Level 3:** Acid Splash, Ray of Sickness, Web\n- **Level 5:** Stinking Cloud\n- **Level 7:** Polymorph\n- **Level 9:** Insect Plague\n\nThe Resistance it gives through **Nature's Ward** is to Poison damage.",
  loadout: LandLoadout,
  prerequisites: [Traits.traitPrerequisite('trait:druid/circle-of-the-land' as TraitReference)],
})

export const CircleOfTheLandSpells = Traits.defineTrait('druid/circle-of-the-land-spells', {
  name: 'Circle of the Land Spells',
  description:
    'Whenever you finish a Long Rest, choose one type of land: arid, polar, temperate, or tropical. You have its spells for your Druid level and lower prepared.',
  effects: [
    CharacterEffects.gainLoadoutSlot(LandLoadout, {}),
    CharacterEffects.conditional(
      Expressions.descriptive(
        'Arid Land is your chosen land',
        Expressions.conditional(Traits.traitPrerequisite(Level4), false, Abilities.abilityPrerequisite(AridLand))
      ),
      [
        CharacterEffects.gainAbility(Spells.Blur, null),
        CharacterEffects.gainAbility(Spells.BurningHands, null),
        CharacterEffects.gainAbility(Spells.FireBolt, null),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [CharacterEffects.gainAbility(Spells.Fireball, null)]),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainAbility(Spells.Blight, null)]),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainAbility(Spells.WallOfStone, null)]),
      ]
    ),
    CharacterEffects.conditional(
      Expressions.descriptive(
        'Polar Land is your chosen land',
        Expressions.conditional(Traits.traitPrerequisite(Level4), false, Abilities.abilityPrerequisite(PolarLand))
      ),
      [
        CharacterEffects.gainAbility(Spells.FogCloud, null),
        CharacterEffects.gainAbility(Spells.HoldPerson, null),
        CharacterEffects.gainAbility(Spells.RayOfFrost, null),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [CharacterEffects.gainAbility(Spells.SleetStorm, null)]),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainAbility(Spells.IceStorm, null)]),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainAbility(Spells.ConeOfCold, null)]),
      ]
    ),
    CharacterEffects.conditional(
      Expressions.descriptive(
        'Temperate Land is your chosen land',
        Expressions.conditional(Traits.traitPrerequisite(Level4), false, Abilities.abilityPrerequisite(TemperateLand))
      ),
      [
        CharacterEffects.gainAbility(Spells.MistyStep, null),
        CharacterEffects.gainAbility(Spells.ShockingGrasp, null),
        CharacterEffects.gainAbility(Spells.Sleep, null),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [CharacterEffects.gainAbility(Spells.LightningBolt, null)]),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainAbility(Spells.FreedomOfMovement, null)]),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainAbility(Spells.TreeStride, null)]),
      ]
    ),
    CharacterEffects.conditional(
      Expressions.descriptive(
        'Tropical Land is your chosen land',
        Expressions.conditional(Traits.traitPrerequisite(Level4), false, Abilities.abilityPrerequisite(TropicalLand))
      ),
      [
        CharacterEffects.gainAbility(Spells.AcidSplash, null),
        CharacterEffects.gainAbility(Spells.RayOfSickness, null),
        CharacterEffects.gainAbility(Spells.Web, null),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [CharacterEffects.gainAbility(Spells.StinkingCloud, null)]),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainAbility(Spells.Polymorph, null)]),
        CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainAbility(Spells.InsectPlague, null)]),
      ]
    ),
  ],
})

export const LandsAid = Abilities.defineAbility('druid/lands-aid', {
  name: "Land's Aid",
  universal: false,
  actions: [
    Actions.action({
      description: 'Flowers and thorns appear for a moment. You choose which creatures in the Sphere they harm, and heal one creature in it.',
      class: ActionClass.Action,
      costs: [action, wildShapeUse],
      effects: [
        Actions.select({
          range: 60,
          area: {
            type: AreaShape.Sphere,
            radius: 10,
          },
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(2, 6), Necrotic)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
        Actions.select({
          range: 60,
          targets: Spells.AnyCreature,
          effects: [Actions.gainResource(HitPointResourcePool, RandomExpressions.dice(2, 6))],
        }),
      ],
    }),
  ],
})

export const CircleOfTheLand = Traits.defineTrait('druid/circle-of-the-land', {
  name: 'Circle of the Land',
  description: 'A mystic who guards **ancient knowledge and rites**, drawing magic from the land itself.',
  tags: [DruidSubclass],
  effects: [
    CharacterEffects.gainTrait(CircleOfTheLandSpells),
    CharacterEffects.gainAbility(LandsAid),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [
      CharacterEffects.modifyAbility(
        LandsAid,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            actions: Patches.set([
              Actions.action({
                description:
                  'Flowers and thorns appear for a moment. You choose which creatures in the Sphere they harm, and heal one creature in it.',
                class: ActionClass.Action,
                costs: [action, wildShapeUse],
                effects: [
                  Actions.select({
                    range: 60,
                    area: {
                      type: AreaShape.Sphere,
                      radius: 10,
                    },
                    targets: [ActionRelation.Enemy],
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: ConstitutionSave,
                        defenderRolls: true,
                        outcomes: {
                          success: [Actions.damage(RandomExpressions.dice(3, 6), Necrotic)],
                          failure: [Actions.damage(Actions.half(TestDamage))],
                        },
                      }),
                    ],
                  }),
                  Actions.select({
                    range: 60,
                    targets: Spells.AnyCreature,
                    effects: [Actions.gainResource(HitPointResourcePool, RandomExpressions.dice(3, 6))],
                  }),
                ],
              }),
            ]),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level14), [
      CharacterEffects.modifyAbility(
        LandsAid,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            actions: Patches.set([
              Actions.action({
                description:
                  'Flowers and thorns appear for a moment. You choose which creatures in the Sphere they harm, and heal one creature in it.',
                class: ActionClass.Action,
                costs: [action, wildShapeUse],
                effects: [
                  Actions.select({
                    range: 60,
                    area: {
                      type: AreaShape.Sphere,
                      radius: 10,
                    },
                    targets: [ActionRelation.Enemy],
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: ConstitutionSave,
                        defenderRolls: true,
                        outcomes: {
                          success: [Actions.damage(RandomExpressions.dice(4, 6), Necrotic)],
                          failure: [Actions.damage(Actions.half(TestDamage))],
                        },
                      }),
                    ],
                  }),
                  Actions.select({
                    range: 60,
                    targets: Spells.AnyCreature,
                    effects: [Actions.gainResource(HitPointResourcePool, RandomExpressions.dice(4, 6))],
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

export const NaturalRecoveryCasting = Abilities.defineAbility('druid/natural-recovery-casting', {
  name: 'Natural Recovery (Circle Spell)',
  prerequisites: [Traits.traitPrerequisite(CircleOfTheLand), Traits.traitPrerequisite(Level6)],
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Cast a Circle Spell',
      description: 'You cast one of the level 1+ spells you have prepared from **Circle of the Land Spells** without expending a spell slot.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
})

export const NaturalRecoverySlots = Abilities.defineAbility('druid/natural-recovery-slots', {
  name: 'Natural Recovery (Spell Slots)',
  prerequisites: [Traits.traitPrerequisite(CircleOfTheLand), Traits.traitPrerequisite(Level6)],
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Recover Spell Slots',
      description:
        'When you finish a Short Rest, you recover expended spell slots with a combined level of at most half your Druid level (round up). None of them can be level 6+.',
      class: ActionClass.Activity,
      annotation: 'Short Rest',
    }),
  ],
})

export const NaturesWard = Abilities.defineAbility('druid/natures-ward', {
  name: "Nature's Ward",
  prerequisites: [Traits.traitPrerequisite(CircleOfTheLand), Traits.traitPrerequisite(Level10)],
  effects: [
    CharacterEffects.descriptive('You have **Immunity** to the [Poisoned](condition-tag:poisoned) condition.'),
    CharacterEffects.descriptive(
      'You have **Resistance** to a damage type that depends on the land you chose for your Circle Spells: Fire (arid), Cold (polar), Lightning (temperate), or Poison (tropical).'
    ),
  ],
})

export const NaturesSanctuary = Abilities.defineAbility('druid/natures-sanctuary', {
  name: "Nature's Sanctuary",
  prerequisites: [Traits.traitPrerequisite(CircleOfTheLand), Traits.traitPrerequisite(Level14)],
  actions: [
    Actions.action({
      description:
        "Spectral trees and vines appear on the ground. While in the area, you and your allies have Half Cover, and your allies have the current Resistance of your **Nature's Ward**. This ends early if you have the [Incapacitated](condition-tag:incapacitated) condition or die.",
      class: ActionClass.Action,
      costs: [action, wildShapeUse],
      effects: [
        Actions.zone({
          name: 'the sanctuary',
          range: 120,
          area: {
            type: AreaShape.Cube,
            size: 15,
          },
          duration: ActionDurations.minutes(1),
          actions: [
            Actions.action({
              name: 'Move the Sanctuary',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              effects: [Actions.descriptive('You move the Cube up to 60 feet to ground within 120 feet of you.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Circle of the Moon

export const CircleForms = Traits.defineTrait('druid/circle-forms', {
  name: 'Circle Forms',
  description:
    'You channel lunar magic into your **Wild Shape** forms, which can have higher Challenge Ratings, are harder to hit, and give you more Temporary Hit Points.',
  effects: [
    CharacterEffects.modifyAbility(
      WildShape,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Shape-Shift',
              description:
                'You take a Beast form you know. The form ends early if you use Wild Shape again, have the [Incapacitated](condition-tag:incapacitated) condition, or die.',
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
                  Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.multiply([DruidLevel.variable, 3])),
                  Actions.condition('Wild Shape', {
                    duration: ActionDurations.hours(
                      NumericExpressions.round(NumericExpressions.multiply([DruidLevel.variable, 1 / 2]), 0, RoundingMode.Floor)
                    ),
                    effects: [
                      CharacterEffects.descriptive(
                        "**Statistics:** the Beast's stat block replaces your game statistics, but you keep your creature type, Hit Points, Hit Point Dice, Intelligence, Wisdom, and Charisma scores, class features, languages, and feats, as well as your personality, memories, and ability to speak."
                      ),
                      CharacterEffects.descriptive(
                        "**Proficiencies:** you keep your skill and saving throw proficiencies, using your Proficiency Bonus for them, and gain the Beast's. If its modifier for a skill or saving throw is higher than yours, use the one in the stat block."
                      ),
                      CharacterEffects.descriptive(
                        "**Spells:** you can't cast spells other than your **Circle of the Moon Spells**. Shape-shifting doesn't break your Concentration or interfere with spells you already cast."
                      ),
                      CharacterEffects.descriptive(
                        "**Objects:** the form's limbs determine how you handle objects. You choose whether your equipment falls in your space, merges into the form, or is worn by it. Worn equipment works as normal if the DM finds it practical for the form. Equipment doesn't change size or shape, so what the form can't wear must fall or merge, and merged equipment has no effect."
                      ),
                      CharacterEffects.descriptive("**Armor Class:** your AC equals 13 + your Wisdom modifier if that is higher than the Beast's."),
                    ],
                    actions: [
                      Actions.action({
                        name: 'Leave the Form',
                        class: ActionClass.Action,
                        costs: [
                          {
                            cost: 1,
                            resource: ActionEconomy.BonusActions,
                          },
                        ],
                        effects: [Actions.expire()],
                      }),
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
      BeastShapes,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'You know **four** Beast forms for Wild Shape, each with a Challenge Rating of at most **your Druid level divided by 3 (round down)** and no Fly Speed.'
            ),
          ]),
        })
      )
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level4), [
      CharacterEffects.modifyAbility(
        BeastShapes,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            effects: Patches.set([
              CharacterEffects.descriptive(
                'You know **six** Beast forms for Wild Shape, each with a Challenge Rating of at most **your Druid level divided by 3 (round down)** and no Fly Speed.'
              ),
            ]),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level8), [
      CharacterEffects.modifyAbility(
        BeastShapes,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            effects: Patches.set([
              CharacterEffects.descriptive(
                'You know **eight** Beast forms for Wild Shape, each with a Challenge Rating of at most **your Druid level divided by 3 (round down)**. A form can have a Fly Speed.'
              ),
            ]),
          })
        )
      ),
    ]),
  ],
})

export const CircleOfTheMoonSpells = Traits.defineTrait('druid/circle-of-the-moon-spells', {
  name: 'Circle of the Moon Spells',
  description:
    'You always have these spells prepared, and can cast them while in a Wild Shape form: Cure Wounds, Moonbeam, and Starry Wisp, then Conjure Animals (Druid level 5), Fount of Moonlight (level 7), and Mass Cure Wounds (level 9).',
  effects: [
    CharacterEffects.gainAbility(Spells.CureWounds, null),
    CharacterEffects.gainAbility(Spells.Moonbeam, null),
    CharacterEffects.gainAbility(Spells.StarryWisp, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [CharacterEffects.gainAbility(Spells.ConjureAnimals, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainAbility(Spells.FountOfMoonlight, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainAbility(Spells.MassCureWounds, null)]),
  ],
})

export const CircleOfTheMoon = Traits.defineTrait('druid/circle-of-the-moon', {
  name: 'Circle of the Moon',
  description: 'A druid who draws on **lunar magic** to fight in the shapes of mighty beasts.',
  tags: [DruidSubclass],
  effects: [CharacterEffects.gainTrait(CircleForms), CharacterEffects.gainTrait(CircleOfTheMoonSpells)],
})

export const ImprovedCircleForms = Abilities.defineAbility('druid/improved-circle-forms', {
  name: 'Improved Circle Forms',
  description: 'You have these benefits while in a **Wild Shape** form.',
  prerequisites: [Traits.traitPrerequisite(CircleOfTheMoon), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      "**Lunar Radiance:** each time you hit with the form's attack, it can deal its normal damage type or Radiant damage, as you choose."
    ),
    CharacterEffects.descriptive('**Increased Toughness:** you can add your Wisdom modifier to your Constitution saving throws.'),
  ],
})

export const MoonlightStep = Abilities.defineAbility('druid/moonlight-step', {
  name: 'Moonlight Step',
  prerequisites: [Traits.traitPrerequisite(CircleOfTheMoon), Traits.traitPrerequisite(Level10)],
  resource: wisdomUses,
  actions: [
    Actions.action({
      description:
        'You reappear in an unoccupied space you can see, and have Advantage on the next attack roll you make before the end of this turn.',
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
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 30)])],
    }),
    Actions.action({
      name: 'Restore Moonlight Step',
      description: 'You regain an expended use of this feature for each level 2+ spell slot you expend.',
      class: ActionClass.Free,
    }),
  ],
})

export const LunarForm = Abilities.defineAbility('druid/lunar-form', {
  name: 'Lunar Form',
  prerequisites: [Traits.traitPrerequisite(CircleOfTheMoon), Traits.traitPrerequisite(Level14)],
  effects: [
    CharacterEffects.descriptive(
      '**Shared Moonlight:** whenever you use Moonlight Step, you can also teleport one willing creature within 10 feet of you to an unoccupied space you can see within 10 feet of your destination.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Improved Lunar Radiance',
      description: 'You can use this once per turn.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: "You attacked with a Wild Shape form's attack.",
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(2, 10), Radiant)])],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Circle of the Sea

const WrathDice = RandomExpressions.dice(
  Expressions.descriptive('(your Wisdom modifier, minimum of 1)', NumericExpressions.max([1, WisdomModifier.variable])) as Expression<number>,
  6
)

export const WrathOfTheSea = Abilities.defineAbility('druid/wrath-of-the-sea', {
  name: 'Wrath of the Sea',
  universal: false,
  actions: [
    Actions.action({
      name: 'Manifest the Emanation',
      description:
        'You must be able to see a creature to choose it as the target. You can target one when you manifest the Emanation, and one with each later Bonus Action.\n\nIt ends early if you dismiss it (no action required), manifest it again, or have the [Incapacitated](condition-tag:incapacitated) condition.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        wildShapeUse,
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Wrath of the Sea', {
            duration: ActionDurations.minutes(10),
            effects: [CharacterEffects.descriptive('Ocean spray surrounds you in a 5-foot Emanation.')],
            actions: [
              Actions.action({
                name: 'Lash with the Sea',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 5,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: ConstitutionSave,
                        defenderRolls: true,
                        outcomes: {
                          success: [
                            Actions.damage(WrathDice, Cold),
                            Actions.descriptive('If it is Large or smaller, it is also pushed up to 15 feet away.'),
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
        ]),
        Actions.select({
          range: 5,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(WrathDice, Cold), Actions.descriptive('If it is Large or smaller, it is also pushed up to 15 feet away.')],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const CircleOfTheSeaSpells = Traits.defineTrait('druid/circle-of-the-sea-spells', {
  name: 'Circle of the Sea Spells',
  description:
    'You always have these spells prepared: Fog Cloud, Gust of Wind, Ray of Frost, Shatter, and Thunderwave, then Lightning Bolt and Water Breathing (Druid level 5), Control Water and Ice Storm (level 7), and Conjure Elemental and Hold Monster (level 9).',
  effects: [
    CharacterEffects.gainAbility(Spells.FogCloud, null),
    CharacterEffects.gainAbility(Spells.GustOfWind, null),
    CharacterEffects.gainAbility(Spells.RayOfFrost, null),
    CharacterEffects.gainAbility(Spells.Shatter, null),
    CharacterEffects.gainAbility(Spells.Thunderwave, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.LightningBolt, null),
      CharacterEffects.gainAbility(Spells.WaterBreathing, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.ControlWater, null),
      CharacterEffects.gainAbility(Spells.IceStorm, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.ConjureElemental, null),
      CharacterEffects.gainAbility(Spells.HoldMonster, null),
    ]),
  ],
})

export const Stormborn = Traits.defineTrait('druid/stormborn', {
  name: 'Stormborn',
  description:
    'While your **Wrath of the Sea** is active, you have a Fly Speed equal to your Speed and Resistance to Cold, Lightning, and Thunder damage.',
  effects: [
    CharacterEffects.modifyAbility(
      WrathOfTheSea,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Manifest the Emanation',
              description:
                'You must be able to see a creature to choose it as the target. You can target one when you manifest the Emanation, and one with each later Bonus Action.\n\nIt ends early if you dismiss it (no action required), manifest it again, or have the [Incapacitated](condition-tag:incapacitated) condition.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                wildShapeUse,
              ],
              effects: [
                Actions.on(ActionRole.Self, [
                  Actions.condition('Wrath of the Sea', {
                    duration: ActionDurations.minutes(10),
                    effects: [
                      CharacterEffects.descriptive('Ocean spray surrounds you in a 10-foot Emanation.'),
                      CharacterEffects.descriptive('You have a **Fly Speed** equal to your Speed.'),
                      CharacterEffects.descriptive('You have **Resistance** to Cold, Lightning, and Thunder damage.'),
                    ],
                    actions: [
                      Actions.action({
                        name: 'Lash with the Sea',
                        class: ActionClass.Action,
                        costs: [
                          {
                            cost: 1,
                            resource: ActionEconomy.BonusActions,
                          },
                        ],
                        effects: [
                          Actions.select({
                            from: ActionRole.Bearer,
                            range: 10,
                            effects: [
                              Actions.test({
                                offense: PlayerCharacteristics.SpellSaveDC,
                                defense: ConstitutionSave,
                                defenderRolls: true,
                                outcomes: {
                                  success: [
                                    Actions.damage(WrathDice, Cold),
                                    Actions.descriptive('If it is Large or smaller, it is also pushed up to 15 feet away.'),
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
                ]),
                Actions.select({
                  range: 10,
                  effects: [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: ConstitutionSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.damage(WrathDice, Cold),
                          Actions.descriptive('If it is Large or smaller, it is also pushed up to 15 feet away.'),
                        ],
                        failure: [],
                      },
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

export const AquaticAffinity = Traits.defineTrait('druid/aquatic-affinity', {
  name: 'Aquatic Affinity',
  description: 'The Emanation of your **Wrath of the Sea** grows to 10 feet.',
  effects: [
    CharacterEffects.descriptive('You have a **Swim Speed** equal to your Speed.'),
    CharacterEffects.modifyAbility(
      WrathOfTheSea,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Manifest the Emanation',
              description:
                'You must be able to see a creature to choose it as the target. You can target one when you manifest the Emanation, and one with each later Bonus Action.\n\nIt ends early if you dismiss it (no action required), manifest it again, or have the [Incapacitated](condition-tag:incapacitated) condition.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                wildShapeUse,
              ],
              effects: [
                Actions.on(ActionRole.Self, [
                  Actions.condition('Wrath of the Sea', {
                    duration: ActionDurations.minutes(10),
                    effects: [CharacterEffects.descriptive('Ocean spray surrounds you in a 10-foot Emanation.')],
                    actions: [
                      Actions.action({
                        name: 'Lash with the Sea',
                        class: ActionClass.Action,
                        costs: [
                          {
                            cost: 1,
                            resource: ActionEconomy.BonusActions,
                          },
                        ],
                        effects: [
                          Actions.select({
                            from: ActionRole.Bearer,
                            range: 10,
                            effects: [
                              Actions.test({
                                offense: PlayerCharacteristics.SpellSaveDC,
                                defense: ConstitutionSave,
                                defenderRolls: true,
                                outcomes: {
                                  success: [
                                    Actions.damage(WrathDice, Cold),
                                    Actions.descriptive('If it is Large or smaller, it is also pushed up to 15 feet away.'),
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
                ]),
                Actions.select({
                  range: 10,
                  effects: [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: ConstitutionSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.damage(WrathDice, Cold),
                          Actions.descriptive('If it is Large or smaller, it is also pushed up to 15 feet away.'),
                        ],
                        failure: [],
                      },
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

export const CircleOfTheSea = Traits.defineTrait('druid/circle-of-the-sea', {
  name: 'Circle of the Sea',
  description: 'A druid who calls on the fury of **oceans and storms**.',
  tags: [DruidSubclass],
  effects: [
    CharacterEffects.gainTrait(CircleOfTheSeaSpells),
    CharacterEffects.gainAbility(WrathOfTheSea),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [CharacterEffects.gainTrait(AquaticAffinity)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [CharacterEffects.gainTrait(Stormborn)]),
  ],
})

const giveSpray = Actions.select({
  range: 60,
  targets: [ActionRelation.Ally],
  effects: [
    Actions.condition('Wrath of the Sea', {
      duration: ActionDurations.minutes(10),
      effects: [
        CharacterEffects.descriptive('Ocean spray surrounds the creature in a 10-foot Emanation.'),
        CharacterEffects.descriptive('It has a **Fly Speed** equal to its Speed.'),
        CharacterEffects.descriptive('It has **Resistance** to Cold, Lightning, and Thunder damage.'),
      ],
      actions: [
        Actions.action({
          name: 'Lash with the Sea',
          class: ActionClass.Action,
          costs: [
            {
              cost: 1,
              resource: ActionEconomy.BonusActions,
            },
          ],
          effects: [
            Actions.select({
              from: ActionRole.Bearer,
              range: 10,
              effects: [
                Actions.test({
                  offense: PlayerCharacteristics.SpellSaveDC,
                  defense: ConstitutionSave,
                  defenderRolls: true,
                  outcomes: {
                    success: [
                      Actions.damage(WrathDice, Cold),
                      Actions.descriptive('If it is Large or smaller, it is also pushed up to 15 feet away.'),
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
  ],
})

export const OceanicGift = Abilities.defineAbility('druid/oceanic-gift', {
  name: 'Oceanic Gift',
  description:
    'You manifest the Emanation of **Wrath of the Sea** around a willing creature, which gains all its benefits and uses your spell save DC and Wisdom modifier for it.',
  prerequisites: [Traits.traitPrerequisite(CircleOfTheSea), Traits.traitPrerequisite(Level14)],
  actions: [
    Actions.action({
      name: 'Manifest around Another',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        wildShapeUse,
      ],
      effects: [giveSpray],
    }),
    Actions.action({
      name: 'Manifest around Both of You',
      description: 'The Emanation also surrounds you, as with **Wrath of the Sea**.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 2,
          resource: WildShape.resource,
        },
      ],
      effects: [giveSpray],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Circle of the Stars

export const StarMapCasting = Abilities.defineAbility('druid/star-map', {
  name: 'Star Map',
  universal: false,
  resource: wisdomUses,
  actions: [
    Actions.action({
      name: 'Guiding Bolt',
      description: 'While holding the map, you cast **Guiding Bolt** without expending a spell slot.',
      class: ActionClass.Action,
      costs: [action, { cost: 1 }],
    }),
    Actions.action({
      name: 'Replace the Map',
      description:
        'If you lost the map, a ceremony creates a replacement and destroys the previous one. You can perform it during a Short or Long Rest.',
      class: ActionClass.Activity,
      annotation: '1 hour',
    }),
  ],
})

export const StarMap = Traits.defineTrait('druid/star-map', {
  name: 'Star Map',
  description:
    'You have a star chart, a Tiny object that you can use as a Spellcasting Focus for your Druid spells. While holding it, you have **Guidance** and **Guiding Bolt** prepared.\n\nChoose its form or roll a d6: a scroll of constellations (1), a stone tablet with fine holes drilled through it (2), an owlbear hide tooled with stellar symbols (3), maps bound in an ebony cover (4), a crystal engraved with starry patterns (5), or a glass disk etched with constellations (6).',
  effects: [
    CharacterEffects.gainAbility(Spells.Guidance, null),
    CharacterEffects.gainAbility(Spells.GuidingBolt, null),
    CharacterEffects.gainAbility(StarMapCasting),
  ],
})

export const StarryForm = Abilities.defineAbility('druid/starry-form', {
  name: 'Starry Form',
  universal: false,
  actions: [
    Actions.action({
      name: 'Assume Starry Form',
      description:
        'You take on this form rather than shape-shifting, and keep your game statistics. It ends early if you dismiss it (no action required), have the [Incapacitated](condition-tag:incapacitated) condition, or use this feature again.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        wildShapeUse,
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Starry Form', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive('You shed Bright Light in a 10-foot radius and Dim Light for an additional 10 feet.'),
              CharacterEffects.descriptive(
                'You have the benefits of one constellation, chosen when you assume the form: Archer, Chalice, or Dragon.'
              ),
              CharacterEffects.descriptive(
                '**Dragon:** when you make an Intelligence or Wisdom check, or a Constitution saving throw to maintain Concentration, you can treat a roll of 9 or lower on the d20 as a 10.'
              ),
            ],
            actions: [
              Actions.action({
                name: 'Archer: Luminous Arrow',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [
                  Actions.descriptive(
                    'This is a ranged spell attack. You can also make it when you assume the form, as part of the same Bonus Action.'
                  ),
                  Actions.select({
                    range: 60,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 8), WisdomModifier.variable]), Radiant)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Chalice: Healing',
                class: ActionClass.Free,
                requirement: 'You cast a spell using a spell slot that restores Hit Points to a creature.',
                effects: [
                  Actions.select({
                    range: 30,
                    targets: Spells.AnyCreature,
                    effects: [
                      Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(1, 8), WisdomModifier.variable])),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const TwinklingConstellations = Traits.defineTrait('druid/twinkling-constellations', {
  name: 'Twinkling Constellations',
  description:
    'The constellations of your **Starry Form** improve: the Archer and Chalice roll 2d8, the Dragon lets you fly, and you can change constellation at the start of each of your turns.',
  effects: [
    CharacterEffects.modifyAbility(
      StarryForm,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Assume Starry Form',
              description:
                'You take on this form rather than shape-shifting, and keep your game statistics. It ends early if you dismiss it (no action required), have the [Incapacitated](condition-tag:incapacitated) condition, or use this feature again.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                wildShapeUse,
              ],
              effects: [
                Actions.on(ActionRole.Self, [
                  Actions.condition('Starry Form', {
                    duration: ActionDurations.minutes(10),
                    effects: [
                      CharacterEffects.descriptive('You shed Bright Light in a 10-foot radius and Dim Light for an additional 10 feet.'),
                      CharacterEffects.descriptive(
                        'You have the benefits of one constellation: Archer, Chalice, or Dragon. You choose it when you assume the form, and can change it at the start of each of your turns.'
                      ),
                      CharacterEffects.descriptive(
                        '**Dragon:** when you make an Intelligence or Wisdom check, or a Constitution saving throw to maintain Concentration, you can treat a roll of 9 or lower on the d20 as a 10. You also have a Fly Speed of 20 feet and can hover.'
                      ),
                    ],
                    actions: [
                      Actions.action({
                        name: 'Archer: Luminous Arrow',
                        class: ActionClass.Action,
                        costs: [
                          {
                            cost: 1,
                            resource: ActionEconomy.BonusActions,
                          },
                        ],
                        effects: [
                          Actions.descriptive(
                            'This is a ranged spell attack. You can also make it when you assume the form, as part of the same Bonus Action.'
                          ),
                          Actions.select({
                            range: 60,
                            effects: [
                              Actions.test({
                                offense: PlayerCharacteristics.SpellAttack,
                                defense: PlayerCharacteristics.ArmorClass,
                                outcomes: {
                                  success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(2, 8), WisdomModifier.variable]), Radiant)],
                                  failure: [],
                                },
                              }),
                            ],
                          }),
                        ],
                      }),
                      Actions.action({
                        name: 'Chalice: Healing',
                        class: ActionClass.Free,
                        requirement: 'You cast a spell using a spell slot that restores Hit Points to a creature.',
                        effects: [
                          Actions.select({
                            range: 30,
                            targets: Spells.AnyCreature,
                            effects: [
                              Actions.gainResource(
                                HitPointResourcePool,
                                NumericExpressions.sum([RandomExpressions.dice(2, 8), WisdomModifier.variable])
                              ),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ]),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const CircleOfTheStars = Traits.defineTrait('druid/circle-of-the-stars', {
  name: 'Circle of the Stars',
  description: 'A druid who harnesses the secrets of the **cosmos**, tracked in heavenly patterns since time immemorial.',
  tags: [DruidSubclass],
  effects: [
    CharacterEffects.gainTrait(StarMap),
    CharacterEffects.gainAbility(StarryForm),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [CharacterEffects.gainTrait(TwinklingConstellations)]),
  ],
})

export const CosmicOmen = Abilities.defineAbility('druid/cosmic-omen', {
  name: 'Cosmic Omen',
  description:
    'Whenever you finish a Long Rest, you can consult your **Star Map** and roll a die. Until you finish your next Long Rest, you can use Weal if you rolled an even number, or Woe if you rolled an odd one.',
  prerequisites: [Traits.traitPrerequisite(CircleOfTheStars), Traits.traitPrerequisite(Level6)],
  resource: wisdomUses,
  actions: [
    Actions.action({
      name: 'Weal (Even)',
      description: 'You add to the total.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
        {
          cost: 1,
        },
      ],
      requirement: 'A creature you can see within 30 feet of you is about to make a D20 Test.',
      effects: [Actions.modify(ModifyTarget.Roll, RandomExpressions.dice(1, 6))],
    }),
    Actions.action({
      name: 'Woe (Odd)',
      description: 'You subtract from the total.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
        {
          cost: 1,
        },
      ],
      requirement: 'A creature you can see within 30 feet of you is about to make a D20 Test.',
      effects: [Actions.modify(ModifyTarget.Roll, Actions.negative(RandomExpressions.dice(1, 6)))],
    }),
  ],
})

export const FullOfStars = Abilities.defineAbility('druid/full-of-stars', {
  name: 'Full of Stars',
  prerequisites: [Traits.traitPrerequisite(CircleOfTheStars), Traits.traitPrerequisite(Level14)],
  effects: [
    CharacterEffects.descriptive(
      'While in your **Starry Form**, you are partially incorporeal, which gives you **Resistance** to Bludgeoning, Piercing, and Slashing damage.'
    ),
  ],
})

export const AllDruidEntities = [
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
  DruidSpellcasting,
  Druidic,
  PrimalOrder,
  Magician,
  Warden,
  DruidSubclass,
  WildShape,
  BeastShapes,
  WildCompanion,
  WildResurgence,
  ElementalFury,
  PotentSpellcasting,
  PrimalStrikeAttack,
  PrimalStrike,
  ImprovedPotentSpellcasting,
  ImprovedElementalFury,
  BeastSpells,
  Archdruid,
  LandLoadout,
  AridLand,
  PolarLand,
  TemperateLand,
  TropicalLand,
  CircleOfTheLandSpells,
  CircleOfTheLand,
  LandsAid,
  NaturalRecoveryCasting,
  NaturalRecoverySlots,
  NaturesWard,
  NaturesSanctuary,
  CircleForms,
  CircleOfTheMoonSpells,
  CircleOfTheMoon,
  ImprovedCircleForms,
  MoonlightStep,
  LunarForm,
  CircleOfTheSeaSpells,
  CircleOfTheSea,
  WrathOfTheSea,
  AquaticAffinity,
  Stormborn,
  OceanicGift,
  StarMap,
  CircleOfTheStars,
  StarMapCasting,
  StarryForm,
  CosmicOmen,
  TwinklingConstellations,
  FullOfStars,
]
