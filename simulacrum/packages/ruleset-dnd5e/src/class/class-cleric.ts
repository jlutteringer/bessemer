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
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRelation, ActionRole, ModifyTarget, TriggerEvent, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Frightened, Incapacitated } from '@simulacrum/ruleset-dnd5e/condition'
import { Undead } from '@simulacrum/ruleset-dnd5e/creature-type'
import { Radiant } from '@simulacrum/ruleset-dnd5e/damage-type'
import { PreparedSpellLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { TemporaryHitPointResourcePool, HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { FullCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Class, Cleric } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { AttackRoll } from '@simulacrum/ruleset-dnd5e/test-tag'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'

const { ClericLevel, ConstitutionSave, FullCasterLevel, WisdomModifier, WisdomSave } = PlayerCharacteristics

const AtLeastOneWisdom = NumericExpressions.max([1, WisdomModifier.variable])

const NecroticOrRadiant = Expressions.descriptive<DamageType>('Necrotic or Radiant type (your choice)', Radiant)

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('cleric/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.History,
      SkillProficiencies.Insight,
      SkillProficiencies.Medicine,
      SkillProficiencies.Persuasion,
      SkillProficiencies.Religion,
    ],
  },
})

export const SelectCantrip = CharacterOptions.selectAbilityOption('cleric/select-cantrip', {
  name: 'Cleric Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Cleric]],
  },
  loadout: null,
})

export const ClericSpellcasting = Traits.defineTrait('cleric/spellcasting', {
  name: 'Cleric Spellcasting',
  description:
    'You cast Cleric spells with **Wisdom**, and can use a Holy Symbol as your Spellcasting Focus. Whenever you finish a Long Rest, you can change your list of prepared spells. Whenever you gain a Cleric level, you can replace one of your cantrips with another from the Cleric list.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.modifyCharacteristic(FullCasterLevel, Attributes.modifier(Patches.sum(ClericLevel.variable))),
    CharacterEffects.gainTrait(FullCasterSlots),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.gainCharacterOption(SelectCantrip),
  ],
})

export const Protector = Traits.defineTrait('cleric/protector', {
  name: 'Protector',
  description: 'You are trained for battle, with Martial weapons and Heavy armor.',
  effects: [CharacterEffects.gainTrait(Proficiencies.MartialWeapons), CharacterEffects.gainTrait(Proficiencies.HeavyArmor)],
})

export const Thaumaturge = Traits.defineTrait('cleric/thaumaturge', {
  name: 'Thaumaturge',
  description: 'Your mystical connection to the divine gives you an extra Cleric cantrip and a bonus to Intelligence (Arcana or Religion) checks.',
  effects: [
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Arcana, Attributes.modifier(Patches.sum(AtLeastOneWisdom))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Religion, Attributes.modifier(Patches.sum(AtLeastOneWisdom))),
  ],
})

export const SelectDivineOrder = CharacterOptions.selectTraitOption('cleric/select-divine-order', {
  name: 'Divine Order',
  filter: { specificOptions: [Protector, Thaumaturge] },
})

export const ClericSubclass = Tags.defineTraitTag('cleric/subclass', { name: 'Cleric Subclass' })

export const SelectClericSubclass = CharacterOptions.selectTraitOption('cleric/select-subclass', {
  name: 'Cleric Subclass',
  filter: { tags: [ClericSubclass] },
})

export const CoreTraits = Traits.defineTrait('cleric/core-traits', {
  name: 'Cleric Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(3))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Wisdom),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Charisma),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainTrait(Proficiencies.MediumArmor),
    CharacterEffects.gainTrait(Proficiencies.Shields),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('cleric/level-1', {
  name: 'Cleric',
  description:
    "A priest who channels **divine magic** to bolster allies and battle foes.\n\n**Primary Ability:** Wisdom\n\n**Hit Point Die:** d8 per Cleric level\n\n**Starting Equipment:** Chain Shirt, Shield, Mace, Holy Symbol, Priest's Pack, and 7 GP; or 110 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([
      Expressions.equals([CharacterValues.Level, 1]),
      Expressions.and([Expressions.greaterThanOrEqual(PlayerCharacteristics.Wisdom.variable, 13)]),
    ]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.conditional(
      Expressions.and([Expressions.not(Expressions.equals([CharacterValues.Level, 1])), Expressions.not(Traits.traitPrerequisite(CoreTraits))]),
      [
        CharacterEffects.gainTrait(Proficiencies.LightArmor),
        CharacterEffects.gainTrait(Proficiencies.MediumArmor),
        CharacterEffects.gainTrait(Proficiencies.Shields),
      ]
    ),
    CharacterEffects.gainTrait(ClericSpellcasting),
    CharacterEffects.gainCharacterOption(SelectDivineOrder),
    CharacterEffects.gainAbility(Spells.Bane, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Bless, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Command, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CreateOrDestroyWater, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CureWounds, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectEvilAndGood, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectMagic, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DetectPoisonAndDisease, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GuidingBolt, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HealingWord, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.InflictWounds, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromEvilAndGood, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PurifyFoodAndDrink, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Sanctuary, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ShieldOfFaith, PreparedSpellLoadout),
    ...Array.from(
      {
        length: 4,
      },
      () =>
        CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
          filter: {
            tags: [Spells.Spell, Cleric],
          },
        })
    ),
  ],
})

export const ChannelDivinityPool = ResourcePools.defineResourcePool('cleric/channel-divinity', {
  name: 'Channel Divinity (Cleric)',
  size: 2,
  refresh: [
    { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
    { period: GameTimeUnit.ShortRest, amount: 1 },
  ],
})

const channelDivinity = { cost: 1, resource: ChannelDivinityPool }

export const ChannelDivinity = Traits.defineTrait('cleric/channel-divinity', {
  name: 'Channel Divinity',
  description:
    'You channel divine energy from the Outer Planes to fuel magical effects. Each time you use it, you choose one of the Channel Divinity effects you have from this class.',
  effects: [CharacterEffects.gainResourcePool(ChannelDivinityPool)],
})

export const Level2 = Traits.defineTrait('cleric/level-2', {
  name: 'Cleric (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(ChannelDivinity),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

const DivineSparkAmount = NumericExpressions.sum([
  Expressions.descriptive(
    '1d8 (2d8 at Cleric level 7, 3d8 at level 13, 4d8 at level 18)',
    RandomExpressions.dice(
      NumericExpressions.sum([
        1,
        NumericExpressions.sum([
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ClericLevel.variable, -6])])]),
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ClericLevel.variable, -12])])]),
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ClericLevel.variable, -17])])]),
        ]),
      ]),
      8
    )
  ) as Expression<number>,
  WisdomModifier.variable,
])

export const DivineSpark = Abilities.defineAbility('cleric/divine-spark', {
  name: 'Divine Spark',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    channelDivinity,
  ],
  actions: [
    Actions.action({
      description: 'You point your Holy Symbol at another creature you can see.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.choose(
              [
                {
                  label: 'Restore',
                  effects: [Actions.gainResource(HitPointResourcePool, DivineSparkAmount)],
                },
                {
                  label: 'Harm',
                  effects: [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: ConstitutionSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [Actions.damage(DivineSparkAmount, NecroticOrRadiant)],
                        failure: [Actions.damage(Actions.half(TestDamage))],
                      },
                    }),
                  ],
                },
              ],
              {
                by: ActionRole.Self,
              }
            ),
          ],
        }),
      ],
    }),
  ],
})

const turnUndeadText =
  'You present your Holy Symbol and censure Undead creatures. You choose which Undead are affected. The effect also ends early if you have the Incapacitated condition or die.'

export const TurnUndead = Abilities.defineAbility('cleric/turn-undead', {
  name: 'Turn Undead',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  actions: [
    Actions.action({
      description: turnUndeadText,
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        channelDivinity,
      ],
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          targets: [ActionRelation.Enemy],
          filter: [Undead],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Frightened, {
                    duration: [
                      ActionDurations.minutes(1),
                      ActionDurations.endsOn({
                        event: TriggerEvent.TakesDamage,
                      }),
                    ],
                  }),
                  Actions.condition(Incapacitated, {
                    duration: [
                      ActionDurations.minutes(1),
                      ActionDurations.endsOn({
                        event: TriggerEvent.TakesDamage,
                      }),
                    ],
                    effects: [CharacterEffects.descriptive('On its turns, it tries to move as far from you as it can.')],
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

export const Level3 = Traits.defineTrait('cleric/level-3', {
  name: 'Cleric (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectClericSubclass),
    CharacterEffects.gainAbility(Spells.Aid, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Augury, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.BlindnessDeafness, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CalmEmotions, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ContinualFlame, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.EnhanceAbility, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FindTraps, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GentleRepose, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HoldPerson, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LesserRestoration, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateObject, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PrayerOfHealing, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromPoison, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Silence, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpiritualWeapon, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WardingBond, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ZoneOfTruth, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level4 = Traits.defineTrait('cleric/level-4', {
  name: 'Cleric (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

const SearUndeadDamage = Expressions.descriptive(
  'Xd8 (where X is your Wisdom modifier, minimum 1)',
  RandomExpressions.dice(AtLeastOneWisdom, 8)
) as Expression<number>

export const SearUndead = Traits.defineTrait('cleric/sear-undead', {
  name: 'Sear Undead',
  description: 'Your **Turn Undead** can also deal Radiant damage to each Undead that fails its save.',
  effects: [
    CharacterEffects.modifyAbility(
      TurnUndead,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description: `${turnUndeadText} Dealing the damage is optional. You roll it once for all targets, and it doesn't end the effect.`,
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
                channelDivinity,
              ],
              effects: [
                Actions.select({
                  area: {
                    type: AreaShape.Sphere,
                    radius: 30,
                  },
                  targets: [ActionRelation.Enemy],
                  filter: [Undead],
                  effects: [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: WisdomSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.damage(SearUndeadDamage, Radiant),
                          Actions.condition(Frightened, {
                            duration: [
                              ActionDurations.minutes(1),
                              ActionDurations.endsOn({
                                event: TriggerEvent.TakesDamage,
                              }),
                            ],
                          }),
                          Actions.condition(Incapacitated, {
                            duration: [
                              ActionDurations.minutes(1),
                              ActionDurations.endsOn({
                                event: TriggerEvent.TakesDamage,
                              }),
                            ],
                            effects: [CharacterEffects.descriptive('On its turns, it tries to move as far from you as it can.')],
                          }),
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

export const Level5 = Traits.defineTrait('cleric/level-5', {
  name: 'Cleric (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(SearUndead),
    CharacterEffects.gainAbility(Spells.AnimateDead, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.AuraOfVitality, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.BeaconOfHope, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.BestowCurse, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CreateFoodAndWater, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Daylight, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DispelMagic, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FeignDeath, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GlyphOfWarding, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MagicCircle, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MassHealingWord, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MeldIntoStone, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.RemoveCurse, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Revivify, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Sending, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpeakWithDead, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SpiritGuardians, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Tongues, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WaterWalk, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level6 = Traits.defineTrait('cleric/level-6', {
  name: 'Cleric (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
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
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const BlessedStrikes = Tags.defineTraitTag('cleric/blessed-strikes', { name: 'Blessed Strikes' })

export const SelectBlessedStrikes = CharacterOptions.selectTraitOption('cleric/select-blessed-strikes', {
  name: 'Blessed Strikes',
  filter: { tags: [BlessedStrikes] },
})

export const Level7 = Traits.defineTrait('cleric/level-7', {
  name: 'Cleric (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectBlessedStrikes),
    CharacterEffects.gainAbility(Spells.AuraOfLife, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.AuraOfPurity, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Banishment, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ControlWater, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DeathWard, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DivinationSpell, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FreedomOfMovement, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GuardianOfFaith, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LocateCreature, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.StoneShape, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level8 = Traits.defineTrait('cleric/level-8', {
  name: 'Cleric (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level9 = Traits.defineTrait('cleric/level-9', {
  name: 'Cleric (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.CircleOfPower, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Commune, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Contagion, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DispelEvilAndGood, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FlameStrike, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Geas, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.GreaterRestoration, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Hallow, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.InsectPlague, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.LegendLore, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MassCureWounds, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PlanarBinding, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.RaiseDead, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Scrying, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.SummonCelestial, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level10 = Traits.defineTrait('cleric/level-10', {
  name: 'Cleric (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const DivineIntervention = Abilities.defineAbility('cleric/divine-intervention', {
  name: 'Divine Intervention',
  prerequisites: [Traits.traitPrerequisite(Level10)],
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
      name: 'Call for Aid',
      description:
        "Choose any Cleric spell of **level 5 or lower** that doesn't take a Reaction to cast. You cast it as part of this action, without a spell slot or Material components.",
      class: ActionClass.Action,
    }),
  ],
})

export const Level11 = Traits.defineTrait('cleric/level-11', {
  name: 'Cleric (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.BladeBarrier, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.CreateUndead, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FindThePath, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Forbiddance, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Harm, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Heal, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HeroesFeast, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PlanarAlly, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Sunbeam, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.TrueSeeing, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.WordOfRecall, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level12 = Traits.defineTrait('cleric/level-12', {
  name: 'Cleric (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('cleric/level-13', {
  name: 'Cleric (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.ConjureCelestial, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.DivineWord, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Etherealness, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.FireStorm, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PlaneShift, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PowerWordFortify, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Regenerate, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Resurrection, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Symbol, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level14 = Traits.defineTrait('cleric/level-14', {
  name: 'Cleric (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const DivineStrikeDamage = Abilities.defineAbility('cleric/divine-strike', {
  name: 'Divine Strike',
  universal: false,
  description: 'You can use this once on each of your turns.',
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      source: {
        tags: [WeaponAttack],
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(
            Expressions.descriptive(
              '1d8 (2d8 at Cleric level 14)',
              RandomExpressions.dice(
                NumericExpressions.sum([
                  1,
                  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ClericLevel.variable, -13])])]),
                ]),
                8
              )
            ) as Expression<number>,
            NecroticOrRadiant
          ),
        ]),
      ],
    }),
  ],
})

export const DivineStrike = Traits.defineTrait('cleric/divine-strike', {
  name: 'Divine Strike',
  description: 'Your weapon attacks can deal extra Necrotic or Radiant damage.',
  tags: [BlessedStrikes],
  effects: [CharacterEffects.gainAbility(DivineStrikeDamage)],
})

export const ImprovedPotentSpellcasting = Abilities.defineAbility('cleric/improved-potent-spellcasting', {
  name: 'Improved Blessed Strikes',
  universal: false,
  actions: [
    Actions.action({
      description: 'You can use this when you cast a Cleric cantrip and deal damage to a creature with it.',
      class: ActionClass.Free,
      effects: [
        Actions.select({
          range: 60,
          targets: Spells.AnyCreature,
          effects: [Actions.gainResource(TemporaryHitPointResourcePool, Actions.double(WisdomModifier.variable))],
        }),
      ],
    }),
  ],
})

export const PotentSpellcasting = Traits.defineTrait('cleric/potent-spellcasting', {
  name: 'Potent Spellcasting',
  tags: [BlessedStrikes],
  effects: [
    CharacterEffects.descriptive('You add your **Wisdom modifier** to the damage you deal with any Cleric cantrip.'),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level14), [CharacterEffects.gainAbility(ImprovedPotentSpellcasting)]),
  ],
})

export const Level15 = Traits.defineTrait('cleric/level-15', {
  name: 'Cleric (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.AntimagicField, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.ControlWeather, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Earthquake, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.HolyAura, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Sunburst, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level16 = Traits.defineTrait('cleric/level-16', {
  name: 'Cleric (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('cleric/level-17', {
  name: 'Cleric (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.AstralProjection, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.Gate, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.MassHeal, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.PowerWordHeal, PreparedSpellLoadout),
    CharacterEffects.gainAbility(Spells.TrueResurrection, PreparedSpellLoadout),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level18 = Traits.defineTrait('cleric/level-18', {
  name: 'Cleric (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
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
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const Level19 = Traits.defineTrait('cleric/level-19', {
  name: 'Cleric (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

export const GreaterDivineIntervention = Traits.defineTrait('cleric/greater-divine-intervention', {
  name: 'Greater Divine Intervention',
  description: 'You can choose **Wish** when you use Divine Intervention.',
  effects: [
    CharacterEffects.modifyAbility(
      DivineIntervention,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Call for a Wish',
              description:
                "You cast **Wish** as part of this action, without a spell slot or Material components. You then can't use Divine Intervention again until you finish **2d4 Long Rests**.",
              class: ActionClass.Action,
              costs: [
                { cost: 1, resource: ActionEconomy.Actions },
                { cost: 1, resource: DivineIntervention.resource },
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Level20 = Traits.defineTrait('cleric/level-20', {
  name: 'Cleric (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(ClericLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(GreaterDivineIntervention),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Cleric],
      },
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Life Domain

export const LifeDomainSpells = Traits.defineTrait('cleric/life-domain-spells', {
  name: 'Life Domain Spells',
  description: "You always have your domain's spells prepared. They count as Cleric spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.Aid, null),
    CharacterEffects.gainAbility(Spells.Bless, null),
    CharacterEffects.gainAbility(Spells.CureWounds, null),
    CharacterEffects.gainAbility(Spells.LesserRestoration, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.MassHealingWord, null),
      CharacterEffects.gainAbility(Spells.Revivify, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.AuraOfLife, null),
      CharacterEffects.gainAbility(Spells.DeathWard, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.GreaterRestoration, null),
      CharacterEffects.gainAbility(Spells.MassCureWounds, null),
    ]),
  ],
})

export const LifeDomain = Traits.defineTrait('cleric/life-domain', {
  name: 'Life Domain',
  description: 'A master of **healing**, who draws on the positive energy that sustains all life.',
  tags: [ClericSubclass],
  effects: [CharacterEffects.gainTrait(LifeDomainSpells)],
})

export const DiscipleOfLife = Abilities.defineAbility('cleric/disciple-of-life', {
  name: 'Disciple of Life',
  prerequisites: [Traits.traitPrerequisite(LifeDomain)],
  effects: [
    CharacterEffects.descriptive(
      "When a spell you cast with a spell slot restores Hit Points to a creature, it regains additional Hit Points on the turn you cast the spell equal to **2 + the slot's level**."
    ),
  ],
})

export const PreserveLife = Abilities.defineAbility('cleric/preserve-life', {
  name: 'Preserve Life',
  prerequisites: [Traits.traitPrerequisite(LifeDomain)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    channelDivinity,
  ],
  actions: [
    Actions.action({
      description:
        "You present your Holy Symbol and divide Hit Points equal to **five times your Cleric level** among the targets. This can't restore a creature to more than half its Hit Point maximum.",
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          count: Maths.Infinity,
          targets: Spells.AnyCreature,
          effects: [Actions.descriptive('If the target is Bloodied, it regains its share of the Hit Points.')],
        }),
      ],
    }),
  ],
})

export const BlessedHealer = Abilities.defineAbility('cleric/blessed-healer', {
  name: 'Blessed Healer',
  prerequisites: [Traits.traitPrerequisite(LifeDomain), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      "Immediately after you cast a spell with a spell slot that restores Hit Points to at least one creature other than you, you regain Hit Points equal to **2 + the slot's level**."
    ),
  ],
})

export const SupremeHealing = Abilities.defineAbility('cleric/supreme-healing', {
  name: 'Supreme Healing',
  prerequisites: [Traits.traitPrerequisite(LifeDomain), Traits.traitPrerequisite(Level17)],
  effects: [
    CharacterEffects.descriptive(
      "When you would roll dice to restore Hit Points with a spell or Channel Divinity, don't roll them; use the **highest number possible** for each die."
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Light Domain

export const LightDomainSpells = Traits.defineTrait('cleric/light-domain-spells', {
  name: 'Light Domain Spells',
  description: "You always have your domain's spells prepared. They count as Cleric spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.BurningHands, null),
    CharacterEffects.gainAbility(Spells.FaerieFire, null),
    CharacterEffects.gainAbility(Spells.ScorchingRay, null),
    CharacterEffects.gainAbility(Spells.SeeInvisibility, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.Daylight, null),
      CharacterEffects.gainAbility(Spells.Fireball, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, null),
      CharacterEffects.gainAbility(Spells.WallOfFire, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.FlameStrike, null),
      CharacterEffects.gainAbility(Spells.Scrying, null),
    ]),
  ],
})

export const WardingFlare = Abilities.defineAbility('cleric/warding-flare', {
  name: 'Warding Flare',
  universal: false,
  resource: {
    size: AtLeastOneWisdom,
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
      description: 'Light flares before the attack hits or misses.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.Attacks,
        subject: {
          targets: [ActionRelation.Ally, ActionRelation.Enemy],
          range: 30,
        },
        requirement: 'You can see the attacker.',
      },
      effects: [Actions.descriptive('The attack roll has Disadvantage.')],
    }),
  ],
})

export const ImprovedWardingFlare = Traits.defineTrait('cleric/improved-warding-flare', {
  name: 'Improved Warding Flare',
  description:
    'You also regain all uses of **Warding Flare** when you finish a Short Rest, and it can give the target of the attack Temporary Hit Points.',
  effects: [
    CharacterEffects.modifyResourcePool(
      WardingFlare.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          refresh: Patches.set([
            {
              period: GameTimeUnit.ShortRest,
              amount: RelativeAmount.All,
            },
            {
              period: GameTimeUnit.LongRest,
              amount: RelativeAmount.All,
            },
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      WardingFlare,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description: 'Light flares before the attack hits or misses.',
              class: ActionClass.Reaction,
              trigger: {
                event: TriggerEvent.Attacks,
                subject: {
                  targets: [ActionRelation.Ally, ActionRelation.Enemy],
                  range: 30,
                },
                requirement: 'You can see the attacker.',
              },
              effects: [
                Actions.descriptive('The attack roll has Disadvantage.'),
                Actions.on(ActionRole.Object, [
                  Actions.gainResource(
                    TemporaryHitPointResourcePool,
                    NumericExpressions.sum([RandomExpressions.dice(2, 6), WisdomModifier.variable])
                  ),
                ]),
              ],
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Reactions,
                },
                {
                  cost: 1,
                  resource: WardingFlare.resource,
                },
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const LightDomain = Traits.defineTrait('cleric/light-domain', {
  name: 'Light Domain',
  description: 'An enlightened soul who wields **blazing fire and revelation** to burn away darkness and lies.',
  tags: [ClericSubclass],
  effects: [
    CharacterEffects.gainTrait(LightDomainSpells),
    CharacterEffects.gainAbility(WardingFlare),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [CharacterEffects.gainTrait(ImprovedWardingFlare)]),
  ],
})

export const RadianceOfTheDawn = Abilities.defineAbility('cleric/radiance-of-the-dawn', {
  name: 'Radiance of the Dawn',
  prerequisites: [Traits.traitPrerequisite(LightDomain)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    channelDivinity,
  ],
  actions: [
    Actions.action({
      description:
        'You present your Holy Symbol and emit a flash of light. It dispels any magical Darkness in the area, and you choose which creatures there it harms.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(2, 10), ClericLevel.variable]), Radiant)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const CoronaOfLight = Abilities.defineAbility('cleric/corona-of-light', {
  name: 'Corona of Light',
  prerequisites: [Traits.traitPrerequisite(LightDomain), Traits.traitPrerequisite(Level17)],
  resource: {
    size: AtLeastOneWisdom,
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
      description: 'You can end the effect early (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Corona of Light', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('You emit sunlight: Bright Light in a 60-foot radius and Dim Light for an additional 30 feet.'),
              CharacterEffects.descriptive(
                'Your enemies in the Bright Light have Disadvantage on saving throws against your Radiance of the Dawn and any spell that deals Fire or Radiant damage.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Trickery Domain

export const TrickeryDomainSpells = Traits.defineTrait('cleric/trickery-domain-spells', {
  name: 'Trickery Domain Spells',
  description: "You always have your domain's spells prepared. They count as Cleric spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.CharmPerson, null),
    CharacterEffects.gainAbility(Spells.DisguiseSelf, null),
    CharacterEffects.gainAbility(Spells.Invisibility, null),
    CharacterEffects.gainAbility(Spells.PassWithoutTrace, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.HypnoticPattern, null),
      CharacterEffects.gainAbility(Spells.Nondetection, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.Confusion, null),
      CharacterEffects.gainAbility(Spells.DimensionDoor, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.DominatePerson, null),
      CharacterEffects.gainAbility(Spells.ModifyMemory, null),
    ]),
  ],
})

export const TrickeryDomain = Traits.defineTrait('cleric/trickery-domain', {
  name: 'Trickery Domain',
  description: 'A mischief-maker who turns **deception, illusion, and stealth** against tyrants and hollow traditions.',
  tags: [ClericSubclass],
  effects: [CharacterEffects.gainTrait(TrickeryDomainSpells)],
})

export const BlessingOfTheTrickster = Abilities.defineAbility('cleric/blessing-of-the-trickster', {
  name: 'Blessing of the Trickster',
  prerequisites: [Traits.traitPrerequisite(TrickeryDomain)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
  actions: [
    Actions.action({
      description: 'The target must be willing. The blessing ends early if you use this feature again.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          targets: Spells.AnyCreature,
          effects: [
            Actions.condition('Blessing of the Trickster', {
              duration: ActionDurations.until(GameTimeUnit.LongRest),
              effects: [CharacterEffects.descriptive('Advantage on Dexterity (Stealth) checks.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const InvokeDuplicity = Abilities.defineAbility('cleric/invoke-duplicity', {
  name: 'Invoke Duplicity',
  prerequisites: [Traits.traitPrerequisite(TrickeryDomain)],
  costs: [{ cost: 1, resource: ActionEconomy.BonusActions }, channelDivinity],
  actions: [
    Actions.action({
      name: 'Create Illusion',
      description:
        "You create a perfect visual illusion of yourself in an unoccupied space you can see within **30 feet** of you. It is intangible, doesn't occupy its space, and mimics your expressions and gestures. It ends early if you dismiss it (no action required) or have the Incapacitated condition.",
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Invoke Duplicity', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive("You can cast spells as though you were in the illusion's space, but you must use your own senses."),
              CharacterEffects.descriptive(
                'While you and the illusion are both within 5 feet of a creature that can see the illusion, you have Advantage on attack rolls against that creature.'
              ),
            ],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Move Illusion',
      description: 'You move the illusion up to 30 feet to an unoccupied space you can see within 120 feet of you.',
      class: ActionClass.Action,
      costs: [{ cost: 1, resource: ActionEconomy.BonusActions }],
    }),
  ],
})

export const TrickstersTransposition = Abilities.defineAbility('cleric/tricksters-transposition', {
  name: "Trickster's Transposition",
  prerequisites: [Traits.traitPrerequisite(TrickeryDomain), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      'Whenever you take the Bonus Action to create or move the illusion of your **Invoke Duplicity**, you can teleport, swapping places with it.'
    ),
  ],
})

export const ImprovedDuplicity = Abilities.defineAbility('cleric/improved-duplicity', {
  name: 'Improved Duplicity',
  prerequisites: [Traits.traitPrerequisite(TrickeryDomain), Traits.traitPrerequisite(Level17)],
  effects: [
    CharacterEffects.descriptive(
      '**Shared Distraction:** you and your allies have **Advantage** on attack rolls against a creature within 5 feet of the illusion of your Invoke Duplicity.'
    ),
    CharacterEffects.descriptive(
      '**Healing Illusion:** when the illusion ends, you or a creature of your choice within 5 feet of it regains Hit Points equal to your **Cleric level**.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// War Domain

export const WarDomainSpells = Traits.defineTrait('cleric/war-domain-spells', {
  name: 'War Domain Spells',
  description: "You always have your domain's spells prepared. They count as Cleric spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.GuidingBolt, null),
    CharacterEffects.gainAbility(Spells.MagicWeapon, null),
    CharacterEffects.gainAbility(Spells.ShieldOfFaith, null),
    CharacterEffects.gainAbility(Spells.SpiritualWeapon, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.CrusadersMantle, null),
      CharacterEffects.gainAbility(Spells.SpiritGuardians, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.FireShield, null),
      CharacterEffects.gainAbility(Spells.FreedomOfMovement, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.HoldMonster, null),
      CharacterEffects.gainAbility(Spells.SteelWindStrike, null),
    ]),
  ],
})

export const WarDomain = Traits.defineTrait('cleric/war-domain', {
  name: 'War Domain',
  description: 'A champion of **battle**, who inspires others to fight and offers violence as prayer.',
  tags: [ClericSubclass],
  effects: [CharacterEffects.gainTrait(WarDomainSpells)],
})

export const GuidedStrike = Abilities.defineAbility('cleric/guided-strike', {
  name: 'Guided Strike',
  description: 'The bonus can turn the miss into a hit.',
  prerequisites: [Traits.traitPrerequisite(WarDomain)],
  actions: [
    Actions.action({
      name: 'Guide Your Strike',
      class: ActionClass.Free,
      costs: [channelDivinity],
      trigger: { event: TriggerEvent.FailsTest, tests: [AttackRoll] },
      effects: [Actions.modify(ModifyTarget.Roll, 10)],
    }),
    Actions.action({
      name: "Guide Another's Strike",
      class: ActionClass.Reaction,
      costs: [{ cost: 1, resource: ActionEconomy.Reactions }, channelDivinity],
      trigger: {
        event: TriggerEvent.FailsTest,
        subject: { targets: [ActionRelation.Ally, ActionRelation.Enemy], range: 30 },
        tests: [AttackRoll],
      },
      effects: [Actions.modify(ModifyTarget.Roll, 10)],
    }),
  ],
})

export const WarPriest = Abilities.defineAbility('cleric/war-priest', {
  name: 'War Priest',
  prerequisites: [Traits.traitPrerequisite(WarDomain)],
  resource: {
    size: AtLeastOneWisdom,
    refresh: [
      {
        period: GameTimeUnit.ShortRest,
        amount: RelativeAmount.All,
      },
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
      class: ActionClass.Action,
      effects: [Actions.descriptive('You make one attack with a weapon or an Unarmed Strike.')],
    }),
  ],
})

export const WarGodsBlessing = Abilities.defineAbility('cleric/war-gods-blessing', {
  name: "War God's Blessing",
  description:
    "You cast **Shield of Faith** or **Spiritual Weapon** without a spell slot. Cast this way, the spell doesn't require Concentration; it lasts for 1 minute, but ends early if you cast that spell again, have the Incapacitated condition, or die.",
  prerequisites: [Traits.traitPrerequisite(WarDomain), Traits.traitPrerequisite(Level6)],
  actions: [
    Actions.action({
      name: 'Shield of Faith',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        channelDivinity,
      ],
    }),
    Actions.action({
      name: 'Spiritual Weapon',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        channelDivinity,
      ],
    }),
  ],
})

export const AvatarOfBattle = Abilities.defineAbility('cleric/avatar-of-battle', {
  name: 'Avatar of Battle',
  prerequisites: [Traits.traitPrerequisite(WarDomain), Traits.traitPrerequisite(Level17)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Bludgeoning, Piercing, and Slashing damage.')],
})

export const AllClericEntities = [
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
  ClericSpellcasting,
  ClericSubclass,
  Protector,
  Thaumaturge,
  ChannelDivinityPool,
  ChannelDivinity,
  DivineSpark,
  TurnUndead,
  SearUndead,
  BlessedStrikes,
  DivineStrike,
  DivineStrikeDamage,
  PotentSpellcasting,
  ImprovedPotentSpellcasting,
  DivineIntervention,
  GreaterDivineIntervention,
  LifeDomain,
  LifeDomainSpells,
  DiscipleOfLife,
  PreserveLife,
  BlessedHealer,
  SupremeHealing,
  LightDomain,
  LightDomainSpells,
  RadianceOfTheDawn,
  WardingFlare,
  ImprovedWardingFlare,
  CoronaOfLight,
  TrickeryDomain,
  TrickeryDomainSpells,
  BlessingOfTheTrickster,
  InvokeDuplicity,
  TrickstersTransposition,
  ImprovedDuplicity,
  WarDomain,
  WarDomainSpells,
  GuidedStrike,
  WarPriest,
  WarGodsBlessing,
  AvatarOfBattle,
]
