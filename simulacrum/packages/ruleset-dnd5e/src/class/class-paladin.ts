import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  ResourcePools,
  Tags,
  Traits,
  CharacterValues,
} from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expression, NumericExpressions, Expressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRelation, ActionRole, TouchRange, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Charmed, Deafened, Frightened, Paralyzed, Poisoned, Restrained, Stunned } from '@simulacrum/ruleset-dnd5e/condition'
import { Radiant } from '@simulacrum/ruleset-dnd5e/damage-type'
import { PreparedSpellLoadout, WeaponMasteryLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { HalfCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Class, Cleric, Paladin } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import { AllFightingStyles, FightingStyleFeature } from '@simulacrum/ruleset-dnd5e/tag/fighting-style'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'

const {
  CharismaModifier,
  CharismaSave,
  ConstitutionSave,
  DexteritySave,
  HalfCasterLevel,
  IntelligenceSave,
  MovementSpeed,
  PaladinLevel,
  ProficiencyBonus,
  StrengthSave,
  WisdomSave,
} = PlayerCharacteristics

const AtLeastOneCharisma = NumericExpressions.max([1, CharismaModifier.variable])

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('paladin/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.Athletics,
      SkillProficiencies.Insight,
      SkillProficiencies.Intimidation,
      SkillProficiencies.Medicine,
      SkillProficiencies.Persuasion,
      SkillProficiencies.Religion,
    ],
  },
})

export const PaladinSpellcasting = Traits.defineTrait('paladin/spellcasting', {
  name: 'Paladin Spellcasting',
  description:
    'You cast Paladin spells with **Charisma**, and can use a Holy Symbol as your Spellcasting Focus. Whenever you finish a Long Rest, you can replace **one** of your prepared spells with another Paladin spell.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.modifyCharacteristic(HalfCasterLevel, Attributes.modifier(Patches.sum(PaladinLevel.variable))),
    CharacterEffects.gainTrait(HalfCasterSlots),
  ],
})

export const WeaponMastery = Traits.defineTrait('paladin/weapon-mastery', {
  name: 'Weapon Mastery',
  description:
    'You can use the mastery properties of the kinds of weapons you choose, with which you must have proficiency. Whenever you finish a Long Rest, you can change those choices.',
  effects: [CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {}), CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {})],
})

export const PaladinSubclass = Tags.defineTraitTag('paladin/subclass', { name: 'Paladin Subclass' })

export const SelectPaladinSubclass = CharacterOptions.selectTraitOption('paladin/select-subclass', {
  name: 'Paladin Subclass',
  filter: { tags: [PaladinSubclass] },
})

export const LayOnHandsPool = ResourcePools.defineResourcePool('paladin/lay-on-hands', {
  name: 'Lay On Hands',
  description: 'Hit Points you can restore with your blessed touch.',
  size: NumericExpressions.multiply([5, PaladinLevel.variable]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const CoreTraits = Traits.defineTrait('paladin/core-traits', {
  name: 'Paladin Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Wisdom),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Charisma),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.MartialWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainTrait(Proficiencies.MediumArmor),
    CharacterEffects.gainTrait(Proficiencies.HeavyArmor),
    CharacterEffects.gainTrait(Proficiencies.Shields),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('paladin/level-1', {
  name: 'Paladin',
  description:
    "A holy warrior whose **sacred oath** grants the power to heal the injured, smite foes, and protect allies.\n\n**Primary Ability:** Strength and Charisma\n\n**Hit Point Die:** d10 per Paladin level\n\n**Starting Equipment:** Chain Mail, Shield, Longsword, 6 Javelins, Holy Symbol, Priest's Pack, and 9 GP; or 150 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([
      Expressions.equals([CharacterValues.Level, 1]),
      Expressions.and([
        Expressions.greaterThanOrEqual(PlayerCharacteristics.Strength.variable, 13),
        Expressions.greaterThanOrEqual(PlayerCharacteristics.Charisma.variable, 13),
      ]),
    ]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.conditional(
      Expressions.and([Expressions.not(Expressions.equals([CharacterValues.Level, 1])), Expressions.not(Traits.traitPrerequisite(CoreTraits))]),
      [
        CharacterEffects.gainTrait(Proficiencies.MartialWeapons),
        CharacterEffects.gainTrait(Proficiencies.LightArmor),
        CharacterEffects.gainTrait(Proficiencies.MediumArmor),
        CharacterEffects.gainTrait(Proficiencies.Shields),
      ]
    ),
    CharacterEffects.gainResourcePool(LayOnHandsPool),
    CharacterEffects.gainTrait(PaladinSpellcasting),
    CharacterEffects.gainTrait(WeaponMastery),
    CharacterEffects.gainAbility(Spells.Bless, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Command, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CompelledDuel, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CureWounds, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectEvilAndGood, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectMagic, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectPoisonAndDisease, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DivineFavor, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DivineSmite, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Heroism, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromEvilAndGood, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PurifyFoodAndDrink, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SearingSmite, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ShieldOfFaith, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ThunderousSmite, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WrathfulSmite, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const LayOnHands = Abilities.defineAbility('paladin/lay-on-hands', {
  name: 'Lay On Hands',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  actions: [
    Actions.action({
      name: 'Healing Touch',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: TouchRange,
          targets: Spells.AnyCreature,
          effects: [Actions.descriptive('You expend any number of Hit Points from your Lay On Hands pool, and the target regains that many.')],
        }),
      ],
    }),
    Actions.action({
      name: 'Remove Poison',
      description: "You do this as part of the same Bonus Action, instead of or in addition to healing. These points don't also restore Hit Points.",
      class: ActionClass.Free,
      costs: [
        {
          cost: 5,
          resource: LayOnHandsPool,
        },
      ],
      effects: [
        Actions.select({
          range: TouchRange,
          targets: Spells.AnyCreature,
          effects: [
            Actions.end({
              filter: [Poisoned],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SelectBlessedWarriorCantrip = CharacterOptions.selectAbilityOption('paladin/select-blessed-warrior-cantrip', {
  name: 'Blessed Warrior Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Cleric]],
  },
  loadout: null,
})

export const BlessedWarrior = Traits.defineTrait('paladin/blessed-warrior', {
  name: 'Blessed Warrior',
  description:
    'You learn two Cleric cantrips, which count as Paladin spells for you and use **Charisma** as their spellcasting ability. Whenever you gain a Paladin level, you can replace one of them with another Cleric cantrip.',
  effects: [CharacterEffects.gainCharacterOption(SelectBlessedWarriorCantrip), CharacterEffects.gainCharacterOption(SelectBlessedWarriorCantrip)],
})

export const SelectPaladinFightingStyle = CharacterOptions.selectTraitOption('paladin/select-fighting-style', {
  name: 'Fighting Style',
  filter: { specificOptions: [...AllFightingStyles, BlessedWarrior] },
})

export const Level2 = Traits.defineTrait('paladin/level-2', {
  name: 'Paladin (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(FightingStyleFeature),
    CharacterEffects.gainCharacterOption(SelectPaladinFightingStyle),
    CharacterEffects.gainAbility(Spells.DivineSmite, null),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const PaladinsSmite = Abilities.defineAbility('paladin/paladins-smite', {
  name: "Paladin's Smite",
  description: 'You always have **Divine Smite** prepared.',
  prerequisites: [Traits.traitPrerequisite(Level2)],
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Divine Smite',
      description: 'You cast the spell without expending a spell slot.',
      class: ActionClass.Action,
    }),
  ],
})

export const ChannelDivinityPool = ResourcePools.defineResourcePool('paladin/channel-divinity', {
  name: 'Channel Divinity (Paladin)',
  size: 2,
  refresh: [
    { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
    { period: GameTimeUnit.ShortRest, amount: 1 },
  ],
})

const channelDivinity = { cost: 1, resource: ChannelDivinityPool }

export const ChannelDivinity = Traits.defineTrait('paladin/channel-divinity', {
  name: 'Channel Divinity',
  description:
    'You channel divine energy from the Outer Planes to fuel magical effects. Each time you use it, you choose one of the Channel Divinity effects you have from this class.',
  effects: [CharacterEffects.gainResourcePool(ChannelDivinityPool)],
})

export const Level3 = Traits.defineTrait('paladin/level-3', {
  name: 'Paladin (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(ChannelDivinity),
    CharacterEffects.gainCharacterOption(SelectPaladinSubclass),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const DivineSense = Abilities.defineAbility('paladin/divine-sense', {
  name: 'Divine Sense',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  costs: [{ cost: 1, resource: ActionEconomy.BonusActions }, channelDivinity],
  actions: [
    Actions.action({
      description: 'The effect ends early if you have the Incapacitated condition.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Divine Sense', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive('You know the location and creature type of any Celestial, Fiend, or Undead within 60 feet of you.'),
              CharacterEffects.descriptive(
                'You detect any place or object within 60 feet of you that has been consecrated or desecrated, as with the Hallow spell.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Level4 = Traits.defineTrait('paladin/level-4', {
  name: 'Paladin (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const Level5 = Traits.defineTrait('paladin/level-5', {
  name: 'Paladin (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainAbility(Spells.FindSteed, null),
    CharacterEffects.gainAbility(Spells.Aid, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FindSteed, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GentleRepose, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LesserRestoration, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateObject, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MagicWeapon, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PrayerOfHealing, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromPoison, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ShiningSmite, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WardingBond, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ZoneOfTruth, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const ExtraAttack = Abilities.defineAbility('paladin/extra-attack', {
  name: 'Extra Attack',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  effects: [CharacterEffects.descriptive('You can attack **twice**, instead of once, whenever you take the Attack action on your turn.')],
})

export const FaithfulSteed = Abilities.defineAbility('paladin/faithful-steed', {
  name: 'Faithful Steed',
  description: 'You always have **Find Steed** prepared.',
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
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Find Steed',
      description: 'You cast the spell without expending a spell slot.',
      class: ActionClass.Action,
    }),
  ],
})

export const AuraOfProtectionSaves = Traits.defineTrait('paladin/aura-of-protection-saves', {
  name: 'Aura of Protection (Your Saving Throws)',
  description: 'You always benefit from your own **Aura of Protection**, unless you have the Incapacitated condition.',
  effects: [
    CharacterEffects.modifyCharacteristic(StrengthSave, Attributes.modifier(Patches.sum(AtLeastOneCharisma))),
    CharacterEffects.modifyCharacteristic(DexteritySave, Attributes.modifier(Patches.sum(AtLeastOneCharisma))),
    CharacterEffects.modifyCharacteristic(ConstitutionSave, Attributes.modifier(Patches.sum(AtLeastOneCharisma))),
    CharacterEffects.modifyCharacteristic(IntelligenceSave, Attributes.modifier(Patches.sum(AtLeastOneCharisma))),
    CharacterEffects.modifyCharacteristic(WisdomSave, Attributes.modifier(Patches.sum(AtLeastOneCharisma))),
    CharacterEffects.modifyCharacteristic(CharismaSave, Attributes.modifier(Patches.sum(AtLeastOneCharisma))),
  ],
})

export const Level6 = Traits.defineTrait('paladin/level-6', {
  name: 'Paladin (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(AuraOfProtectionSaves),
  ],
})

export const AuraOfProtection = Abilities.defineAbility('paladin/aura-of-protection', {
  name: 'Aura of Protection',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      'You radiate an unseeable aura in a **10-foot Emanation**. You and your allies in it gain a bonus to saving throws equal to your **Charisma modifier** (minimum of +1).'
    ),
    CharacterEffects.descriptive(
      "The aura is inactive while you have the Incapacitated condition. A creature in several Paladins' auras benefits from only one Aura of Protection at a time, which it chooses."
    ),
  ],
})

export const Level7 = Traits.defineTrait('paladin/level-7', {
  name: 'Paladin (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const Level8 = Traits.defineTrait('paladin/level-8', {
  name: 'Paladin (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level9 = Traits.defineTrait('paladin/level-9', {
  name: 'Paladin (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainAbility(Spells.AuraOfVitality, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.BlindingSmite, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CreateFoodAndWater, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CrusadersMantle, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Daylight, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DispelMagic, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ElementalWeapon, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MagicCircle, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.RemoveCurse, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Revivify, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

const untilDamaged = [ActionDurations.minutes(1), ActionDurations.endsOn({ event: TriggerEvent.TakesDamage })]

export const AbjureFoes = Abilities.defineAbility('paladin/abjure-foes', {
  name: 'Abjure Foes',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    channelDivinity,
  ],
  actions: [
    Actions.action({
      description: 'You present your Holy Symbol or weapon and overwhelm foes you can see with awe.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 60,
          count: AtLeastOneCharisma,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Frightened, {
                    duration: untilDamaged,
                    effects: [
                      CharacterEffects.descriptive(
                        'On each of its turns, it can do only one of the following: move, take an action, or take a Bonus Action.'
                      ),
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

export const Level10 = Traits.defineTrait('paladin/level-10', {
  name: 'Paladin (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
  ],
})

export const AuraOfCourage = Abilities.defineAbility('paladin/aura-of-courage', {
  name: 'Aura of Courage',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  effects: [
    CharacterEffects.descriptive(
      'You and your allies have **Immunity to the Frightened condition** while in your Aura of Protection. If a Frightened ally enters the aura, the condition has no effect on it while there.'
    ),
  ],
})

export const Level11 = Traits.defineTrait('paladin/level-11', {
  name: 'Paladin (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.modifyResourcePool(
      ChannelDivinityPool,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const RadiantStrikes = Abilities.defineAbility('paladin/radiant-strikes', {
  name: 'Radiant Strikes',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      requirement: 'The attack used a Melee weapon or an Unarmed Strike.',
      effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(1, 8), Radiant)])],
    }),
  ],
})

export const Level12 = Traits.defineTrait('paladin/level-12', {
  name: 'Paladin (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('paladin/level-13', {
  name: 'Paladin (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainAbility(Spells.AuraOfLife, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.AuraOfPurity, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Banishment, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DeathWard, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateCreature, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.StaggeringSmite, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const RestoringTouch = Traits.defineTrait('paladin/restoring-touch', {
  name: 'Restoring Touch',
  description: 'You can also remove other conditions when you use **Lay On Hands**.',
  effects: [
    CharacterEffects.modifyAbility(
      LayOnHands,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Restoring Touch',
              description:
                "You do this as part of the same Bonus Action, on the same creature, any number of times. These points don't also restore Hit Points.",
              class: ActionClass.Free,
              costs: [
                {
                  cost: 5,
                  resource: LayOnHandsPool,
                },
              ],
              effects: [
                Actions.select({
                  range: TouchRange,
                  targets: Spells.AnyCreature,
                  effects: [
                    Actions.end({
                      filter: [Blinded, Charmed, Deafened, Frightened, Paralyzed, Stunned],
                      count: 1,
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

export const Level14 = Traits.defineTrait('paladin/level-14', {
  name: 'Paladin (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(RestoringTouch),
  ],
})

export const Level15 = Traits.defineTrait('paladin/level-15', {
  name: 'Paladin (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const Level16 = Traits.defineTrait('paladin/level-16', {
  name: 'Paladin (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('paladin/level-17', {
  name: 'Paladin (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainAbility(Spells.BanishingSmite, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CircleOfPower, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DestructiveWave, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DispelEvilAndGood, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Geas, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GreaterRestoration, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.RaiseDead, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SummonCelestial, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const AuraExpansion = Traits.defineTrait('paladin/aura-expansion', {
  name: 'Aura Expansion',
  description: 'Your **Aura of Protection** becomes a 30-foot Emanation.',
  effects: [
    CharacterEffects.modifyAbility(
      AuraOfProtection,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'You radiate an unseeable aura in a **30-foot Emanation**. You and your allies in it gain a bonus to saving throws equal to your **Charisma modifier** (minimum of +1).'
            ),
            CharacterEffects.descriptive(
              "The aura is inactive while you have the Incapacitated condition. A creature in several Paladins' auras benefits from only one Aura of Protection at a time, which it chooses."
            ),
          ]),
        })
      )
    ),
  ],
})

export const Level18 = Traits.defineTrait('paladin/level-18', {
  name: 'Paladin (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(AuraExpansion),
  ],
})

export const Level19 = Traits.defineTrait('paladin/level-19', {
  name: 'Paladin (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Paladin],
      },
    }),
  ],
})

export const Level20 = Traits.defineTrait('paladin/level-20', {
  name: 'Paladin (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(PaladinLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Oath of Devotion

export const OathOfDevotionSpells = Traits.defineTrait('paladin/oath-of-devotion-spells', {
  name: 'Oath of Devotion Spells',
  description: "You always have your oath's spells prepared. They count as Paladin spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.ProtectionFromEvilAndGood, null),
    CharacterEffects.gainAbility(Spells.ShieldOfFaith, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.Aid, null),
      CharacterEffects.gainAbility(Spells.ZoneOfTruth, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.BeaconOfHope, null),
      CharacterEffects.gainAbility(Spells.DispelMagic, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainAbility(Spells.FreedomOfMovement, null),
      CharacterEffects.gainAbility(Spells.GuardianOfFaith, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainAbility(Spells.Commune, null),
      CharacterEffects.gainAbility(Spells.FlameStrike, null),
    ]),
  ],
})

export const OathOfDevotion = Traits.defineTrait('paladin/oath-of-devotion', {
  name: 'Oath of Devotion',
  description: 'A knight in shining armor, bound to the ideals of **justice and order**.',
  tags: [PaladinSubclass],
  effects: [CharacterEffects.gainTrait(OathOfDevotionSpells)],
})

export const SacredWeapon = Abilities.defineAbility('paladin/sacred-weapon', {
  name: 'Sacred Weapon',
  prerequisites: [Traits.traitPrerequisite(OathOfDevotion)],
  actions: [
    Actions.action({
      description:
        "You imbue one Melee weapon you are holding with positive energy. The effect ends early if you use this feature again, if you aren't carrying the weapon, or if you end it (no action required).",
      class: ActionClass.Free,
      requirement: 'You are taking the Attack action.',
      costs: [channelDivinity],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Sacred Weapon', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive('You add your Charisma modifier (minimum of +1) to attack rolls you make with the weapon.'),
              CharacterEffects.descriptive(
                'Each time you hit with the weapon, you choose whether it deals its normal damage type or Radiant damage.'
              ),
              CharacterEffects.descriptive('The weapon emits Bright Light in a 20-foot radius and Dim Light 20 feet beyond that.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const AuraOfDevotion = Abilities.defineAbility('paladin/aura-of-devotion', {
  name: 'Aura of Devotion',
  prerequisites: [Traits.traitPrerequisite(OathOfDevotion), Traits.traitPrerequisite(Level7)],
  effects: [
    CharacterEffects.descriptive(
      'You and your allies have **Immunity to the Charmed condition** while in your Aura of Protection. If a Charmed ally enters the aura, the condition has no effect on it while there.'
    ),
  ],
})

export const SmiteOfProtection = Abilities.defineAbility('paladin/smite-of-protection', {
  name: 'Smite of Protection',
  prerequisites: [Traits.traitPrerequisite(OathOfDevotion), Traits.traitPrerequisite(Level15)],
  effects: [
    CharacterEffects.descriptive(
      'Whenever you cast **Divine Smite**, you and your allies have **Half Cover** while in your Aura of Protection until the start of your next turn.'
    ),
  ],
})

export const HolyNimbus = Abilities.defineAbility('paladin/holy-nimbus', {
  name: 'Holy Nimbus',
  prerequisites: [Traits.traitPrerequisite(OathOfDevotion), Traits.traitPrerequisite(Level20)],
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You can end the effect early (no action required). You can restore your use of this feature by expending a level 5 spell slot (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Holy Nimbus', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive('You have Advantage on any saving throw a Fiend or an Undead forces you to make.'),
              CharacterEffects.descriptive('Your Aura of Protection is filled with Bright Light that is sunlight.'),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnStart,
                subject: {
                  targets: [ActionRelation.Enemy],
                },
                requirement: 'The enemy is in your Aura of Protection.',
                effects: [
                  Actions.on(ActionRole.Subject, [
                    Actions.damage(NumericExpressions.sum([CharismaModifier.variable, ProficiencyBonus.variable]), Radiant),
                  ]),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Oath of Glory

export const OathOfGlorySpells = Traits.defineTrait('paladin/oath-of-glory-spells', {
  name: 'Oath of Glory Spells',
  description: "You always have your oath's spells prepared. They count as Paladin spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.GuidingBolt, null),
    CharacterEffects.gainAbility(Spells.Heroism, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.EnhanceAbility, null),
      CharacterEffects.gainAbility(Spells.MagicWeapon, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.Haste, null),
      CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainAbility(Spells.Compulsion, null),
      CharacterEffects.gainAbility(Spells.FreedomOfMovement, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainAbility(Spells.LegendLore, null),
      CharacterEffects.gainAbility(Spells.YolandesRegalPresence, null),
    ]),
  ],
})

export const AuraOfAlacrity = Traits.defineTrait('paladin/aura-of-alacrity', {
  name: 'Aura of Alacrity',
  effects: [
    CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.sum(10))),
    CharacterEffects.descriptive(
      "Whenever an ally enters your Aura of Protection for the first time on a turn or starts its turn there, the ally's Speed increases by **10 feet** until the end of its next turn."
    ),
  ],
})

export const OathOfGlory = Traits.defineTrait('paladin/oath-of-glory', {
  name: 'Oath of Glory',
  description: 'A champion destined for **glory through deeds of heroism**, who readies companions for the same.',
  tags: [PaladinSubclass],
  effects: [
    CharacterEffects.gainTrait(OathOfGlorySpells),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainTrait(AuraOfAlacrity)]),
  ],
})

export const InspiringSmite = Abilities.defineAbility('paladin/inspiring-smite', {
  name: 'Inspiring Smite',
  prerequisites: [Traits.traitPrerequisite(OathOfGlory)],
  costs: [channelDivinity],
  actions: [
    Actions.action({
      description: 'You divide Temporary Hit Points equal to **2d8 + your Paladin level** among the targets however you like.',
      class: ActionClass.Free,
      requirement: 'You have just cast Divine Smite.',
      effects: [
        Actions.select({
          range: 30,
          count: Maths.Infinity,
          targets: Spells.AnyCreature,
          effects: [Actions.descriptive('The target gains its share of the Temporary Hit Points.')],
        }),
      ],
    }),
  ],
})

export const PeerlessAthlete = Abilities.defineAbility('paladin/peerless-athlete', {
  name: 'Peerless Athlete',
  prerequisites: [Traits.traitPrerequisite(OathOfGlory)],
  costs: [{ cost: 1, resource: ActionEconomy.BonusActions }, channelDivinity],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Peerless Athlete', {
            duration: ActionDurations.hours(1),
            effects: [
              CharacterEffects.descriptive('Advantage on Strength (Athletics) and Dexterity (Acrobatics) checks.'),
              CharacterEffects.descriptive('The distance of your Long and High Jumps increases by 10 feet, which costs movement as normal.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const GloriousDefense = Abilities.defineAbility('paladin/glorious-defense', {
  name: 'Glorious Defense',
  prerequisites: [Traits.traitPrerequisite(OathOfGlory), Traits.traitPrerequisite(Level15)],
  resource: {
    size: AtLeastOneCharisma,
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
        event: TriggerEvent.HitByAttack,
        subject: {
          targets: Spells.AnyCreature,
          range: 10,
        },
        requirement: 'It is you or a creature you can see.',
      },
      effects: [
        Actions.descriptive(
          "The creature that was hit gains a bonus to AC against that attack equal to your Charisma modifier (minimum of +1), which can turn the hit into a miss. If the attack misses, you can make one attack with a weapon against the attacker as part of this Reaction if it is within your weapon's range."
        ),
      ],
    }),
  ],
})

export const LivingLegend = Abilities.defineAbility('paladin/living-legend', {
  name: 'Living Legend',
  prerequisites: [Traits.traitPrerequisite(OathOfGlory), Traits.traitPrerequisite(Level20)],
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You can restore your use of this feature by expending a level 5 spell slot (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Living Legend', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive('You have Advantage on all Charisma checks.'),
              CharacterEffects.descriptive(
                'Once on each of your turns when you make an attack roll with a weapon and miss, you can cause that attack to hit instead.'
              ),
            ],
            actions: [
              Actions.action({
                name: 'Reroll Saving Throw',
                class: ActionClass.Reaction,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Reactions,
                  },
                ],
                trigger: {
                  event: TriggerEvent.FailsTest,
                  tests: [SavingThrow],
                },
                effects: [Actions.reroll()],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Oath of the Ancients

export const OathOfTheAncientsSpells = Traits.defineTrait('paladin/oath-of-the-ancients-spells', {
  name: 'Oath of the Ancients Spells',
  description: "You always have your oath's spells prepared. They count as Paladin spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.EnsnaringStrike, null),
    CharacterEffects.gainAbility(Spells.SpeakWithAnimals, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.MistyStep, null),
      CharacterEffects.gainAbility(Spells.Moonbeam, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.PlantGrowth, null),
      CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainAbility(Spells.IceStorm, null),
      CharacterEffects.gainAbility(Spells.Stoneskin, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainAbility(Spells.CommuneWithNature, null),
      CharacterEffects.gainAbility(Spells.TreeStride, null),
    ]),
  ],
})

export const OathOfTheAncients = Traits.defineTrait('paladin/oath-of-the-ancients', {
  name: 'Oath of the Ancients',
  description: 'A guardian who cherishes the light and **preserves life**, and all that is beautiful in the world.',
  tags: [PaladinSubclass],
  effects: [CharacterEffects.gainTrait(OathOfTheAncientsSpells)],
})

export const NaturesWrath = Abilities.defineAbility('paladin/natures-wrath', {
  name: "Nature's Wrath",
  prerequisites: [Traits.traitPrerequisite(OathOfTheAncients)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    channelDivinity,
  ],
  actions: [
    Actions.action({
      description: 'You conjure spectral vines, choosing which creatures you can see in the area they bind.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 15,
          },
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Restrained, {
                    duration: [
                      ActionDurations.minutes(1),
                      ActionDurations.endsOn(
                        {
                          event: 'TurnEnd',
                        },
                        {
                          offense: PlayerCharacteristics.SpellSaveDC,
                          defense: StrengthSave,
                          defenderRolls: true,
                        }
                      ),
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

export const AuraOfWarding = Abilities.defineAbility('paladin/aura-of-warding', {
  name: 'Aura of Warding',
  prerequisites: [Traits.traitPrerequisite(OathOfTheAncients), Traits.traitPrerequisite(Level7)],
  effects: [
    CharacterEffects.descriptive(
      'You and your allies have **Resistance** to Necrotic, Psychic, and Radiant damage while in your Aura of Protection.'
    ),
  ],
})

export const UndyingSentinel = Abilities.defineAbility('paladin/undying-sentinel', {
  name: 'Undying Sentinel',
  prerequisites: [Traits.traitPrerequisite(OathOfTheAncients), Traits.traitPrerequisite(Level15)],
  effects: [CharacterEffects.descriptive("You can't be aged magically, and you cease visibly aging.")],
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
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.TakesDamage,
        requirement: "The damage reduces you to 0 Hit Points and doesn't kill you outright.",
      },
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.descriptive('You drop to 1 Hit Point instead.'),
          Actions.gainResource(HitPointResourcePool, NumericExpressions.multiply([3, PaladinLevel.variable]) as Expression<number>),
        ]),
      ],
    }),
  ],
})

export const ElderChampion = Abilities.defineAbility('paladin/elder-champion', {
  name: 'Elder Champion',
  prerequisites: [Traits.traitPrerequisite(OathOfTheAncients), Traits.traitPrerequisite(Level20)],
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You can end the effect early (no action required). You can restore your use of this feature by expending a level 5 spell slot (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Elder Champion', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive(
                'Enemies in your Aura of Protection have Disadvantage on saving throws against your spells and Channel Divinity options.'
              ),
              CharacterEffects.descriptive(
                'Whenever you cast a spell that has a casting time of an action, you can cast it using a Bonus Action instead.'
              ),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnStart,
                effects: [Actions.gainResource(HitPointResourcePool, 10)],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Oath of Vengeance

export const OathOfVengeanceSpells = Traits.defineTrait('paladin/oath-of-vengeance-spells', {
  name: 'Oath of Vengeance Spells',
  description: "You always have your oath's spells prepared. They count as Paladin spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.Bane, null),
    CharacterEffects.gainAbility(Spells.HuntersMark, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.HoldPerson, null),
      CharacterEffects.gainAbility(Spells.MistyStep, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.Haste, null),
      CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainAbility(Spells.Banishment, null),
      CharacterEffects.gainAbility(Spells.DimensionDoor, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainAbility(Spells.HoldMonster, null),
      CharacterEffects.gainAbility(Spells.Scrying, null),
    ]),
  ],
})

export const OathOfVengeance = Traits.defineTrait('paladin/oath-of-vengeance', {
  name: 'Oath of Vengeance',
  description: 'An avenger sworn to **punish evildoers** at any cost.',
  tags: [PaladinSubclass],
  effects: [CharacterEffects.gainTrait(OathOfVengeanceSpells)],
})

export const VowOfEnmity = Abilities.defineAbility('paladin/vow-of-enmity', {
  name: 'Vow of Enmity',
  prerequisites: [Traits.traitPrerequisite(OathOfVengeance)],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You are taking the Attack action.',
      costs: [channelDivinity],
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.condition('Vow of Enmity', {
              duration: ActionDurations.minutes(1),
              effects: [CharacterEffects.descriptive('You have Advantage on attack rolls against the creature.')],
            }),
          ],
        }),
      ],
      description:
        'The vow ends early if you use this feature again. If the target drops to 0 Hit Points before the vow ends, you can transfer the vow to a different creature within 30 feet of you (no action required).\n\nYou must be able to see the target.',
    }),
  ],
})

export const RelentlessAvenger = Abilities.defineAbility('paladin/relentless-avenger', {
  name: 'Relentless Avenger',
  prerequisites: [Traits.traitPrerequisite(OathOfVengeance), Traits.traitPrerequisite(Level7)],
  effects: [
    CharacterEffects.descriptive(
      'When you hit a creature with an **Opportunity Attack**, you can reduce its Speed to **0** until the end of the current turn. You can then move up to **half your Speed** as part of the same Reaction, without provoking Opportunity Attacks.'
    ),
  ],
})

export const SoulOfVengeance = Abilities.defineAbility('paladin/soul-of-vengeance', {
  name: 'Soul of Vengeance',
  prerequisites: [Traits.traitPrerequisite(OathOfVengeance), Traits.traitPrerequisite(Level15)],
  costs: [{ cost: 1, resource: ActionEconomy.Reactions }],
  actions: [
    Actions.action({
      description: 'You use this immediately after the attack hits or misses, and the creature must be within range of your attack.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.Attacks,
        subject: { targets: [ActionRelation.Ally, ActionRelation.Enemy] },
        requirement: 'The attacker is under the effect of your Vow of Enmity.',
      },
      effects: [Actions.on(ActionRole.Subject, [Actions.useAttack({ tags: [Melee] })])],
    }),
  ],
})

export const AvengingAngel = Abilities.defineAbility('paladin/avenging-angel', {
  name: 'Avenging Angel',
  prerequisites: [Traits.traitPrerequisite(OathOfVengeance), Traits.traitPrerequisite(Level20)],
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You can end the effect early (no action required). You can restore your use of this feature by expending a level 5 spell slot (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Avenging Angel', {
            duration: ActionDurations.minutes(10),
            effects: [CharacterEffects.descriptive('You sprout spectral wings, have a Fly Speed of 60 feet, and can hover.')],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnStart,
                subject: {
                  targets: [ActionRelation.Enemy],
                },
                requirement: 'The enemy is in your Aura of Protection.',
                effects: [
                  Actions.on(ActionRole.Subject, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: WisdomSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.condition(Frightened, {
                            duration: untilDamaged,
                            effects: [CharacterEffects.descriptive('Attack rolls against it have Advantage.')],
                          }),
                        ],
                        failure: [],
                      },
                    }),
                  ]),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const AllPaladinEntities = [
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
  PaladinSpellcasting,
  WeaponMastery,
  PaladinSubclass,
  LayOnHandsPool,
  LayOnHands,
  BlessedWarrior,
  PaladinsSmite,
  ChannelDivinityPool,
  ChannelDivinity,
  DivineSense,
  ExtraAttack,
  FaithfulSteed,
  AuraOfProtection,
  AuraOfProtectionSaves,
  AbjureFoes,
  AuraOfCourage,
  RadiantStrikes,
  RestoringTouch,
  AuraExpansion,
  OathOfDevotion,
  OathOfDevotionSpells,
  SacredWeapon,
  AuraOfDevotion,
  SmiteOfProtection,
  HolyNimbus,
  OathOfGlory,
  OathOfGlorySpells,
  InspiringSmite,
  PeerlessAthlete,
  AuraOfAlacrity,
  GloriousDefense,
  LivingLegend,
  OathOfTheAncients,
  OathOfTheAncientsSpells,
  NaturesWrath,
  AuraOfWarding,
  UndyingSentinel,
  ElderChampion,
  OathOfVengeance,
  OathOfVengeanceSpells,
  VowOfEnmity,
  RelentlessAvenger,
  SoulOfVengeance,
  AvengingAngel,
]
