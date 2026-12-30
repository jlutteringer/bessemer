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
import {
  ActionRelation,
  ActionRole,
  ModifyTarget,
  MovementType,
  TestDamage,
  TouchRange,
  TriggerEvent,
  TurnBoundary,
} from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, UnarmedAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { IsUnarmored, IsWieldingShield } from '@simulacrum/ruleset-dnd5e/armor'
import { ArmorBase, SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { UnarmedStrike } from '@simulacrum/ruleset-dnd5e/common'
import { Blinded, Charmed, Deafened, Frightened, Invisible, Paralyzed, Poisoned, Prone, Stunned } from '@simulacrum/ruleset-dnd5e/condition'
import { Bludgeoning, Force, Necrotic, Piercing, Slashing } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { HitPointResourcePool, TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { Class } from '@simulacrum/ruleset-dnd5e/tag'
import { ArtisansTools } from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { HerbalismKit, MusicalInstrument } from '@simulacrum/ruleset-dnd5e/tag/tool'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'

const {
  ArmorClass,
  CharismaSave,
  ConstitutionSave,
  Dexterity,
  DexterityModifier,
  DexteritySave,
  FinesseAttack,
  FinesseModifier,
  IntelligenceSave,
  MonkLevel,
  MovementSpeed,
  ProficiencyBonus,
  StrengthSave,
  Wisdom,
  WisdomModifier,
  WisdomSave,
  WisdomSaveDC,
} = PlayerCharacteristics

const MartialArtsDie = Expressions.descriptive(
  '1 Martial Arts die',
  NumericExpressions.sum([
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([MonkLevel.variable, 0])])]),
        NumericExpressions.multiply([-1, NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([MonkLevel.variable, -4])])])]),
      ]),
      6
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([MonkLevel.variable, -4])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([MonkLevel.variable, -10])])]),
        ]),
      ]),
      8
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([MonkLevel.variable, -10])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([MonkLevel.variable, -16])])]),
        ]),
      ]),
      10
    ),
    RandomExpressions.dice(NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([MonkLevel.variable, -16])])]), 12),
  ])
) as Expression<number>

const IsUnencumbered = Expressions.descriptive(
  "you aren't wearing armor or wielding a Shield",
  Expressions.and([IsUnarmored, Expressions.not(IsWieldingShield)])
) as Expression<boolean>

const untilStartOfYourNextTurn = ActionDurations.rounds(1, { boundary: TurnBoundary.TurnStart })

const untilEndOfYourNextTurn = ActionDurations.rounds(1, { boundary: TurnBoundary.TurnEnd })

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('monk/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.Acrobatics,
      SkillProficiencies.Athletics,
      SkillProficiencies.History,
      SkillProficiencies.Insight,
      SkillProficiencies.Religion,
      SkillProficiencies.Stealth,
    ],
  },
})

export const SelectToolProficiency = CharacterOptions.selectTraitOption('monk/select-tool-proficiency', {
  name: "Artisan's Tools or Musical Instrument",
  filter: { tags: [[ArtisansTools, MusicalInstrument]] },
})

export const UnarmoredDefense = Traits.defineTrait('monk/unarmored-defense', {
  name: 'Unarmored Defense',
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([10, DexterityModifier.variable, WisdomModifier.variable])), {
        combinability: ArmorBase,
        condition: IsUnencumbered,
      })
    ),
  ],
})

export const MonkSubclass = Tags.defineTraitTag('monk/subclass', { name: 'Monk Subclass' })

export const SelectMonkSubclass = CharacterOptions.selectTraitOption('monk/select-subclass', {
  name: 'Monk Subclass',
  filter: { tags: [MonkSubclass] },
})

export const CoreTraits = Traits.defineTrait('monk/core-traits', {
  name: 'Monk Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(3))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Strength),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Dexterity),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightMartialWeapons),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectToolProficiency),
  ],
})

export const Level1 = Traits.defineTrait('monk/level-1', {
  name: 'Monk',
  description:
    "A disciplined warrior who channels **inner focus** into swift, precise unarmed strikes.\n\n**Primary Ability:** Dexterity and Wisdom\n\n**Hit Point Die:** d8 per Monk level\n\n**Starting Equipment:** Spear, 5 Daggers, the Artisan's Tools or Musical Instrument chosen for your tool proficiency, Explorer's Pack, and 11 GP; or 50 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([
      Expressions.equals([CharacterValues.Level, 1]),
      Expressions.and([Expressions.greaterThanOrEqual(Dexterity.variable, 13), Expressions.greaterThanOrEqual(Wisdom.variable, 13)]),
    ]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.modifyAbility(
      UnarmedStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.attack({
              name: 'Damage (Martial Arts)',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
              ],
              tags: [UnarmedAttack, Melee],
              range: 5,
              offense: FinesseAttack,
              defense: ArmorClass,
              dice: MartialArtsDie,
              damageType: Bludgeoning,
              potency: FinesseModifier,
            }),
          ]),
        })
      )
    ),
    CharacterEffects.gainTrait(UnarmoredDefense),
  ],
})

export const MartialArts = Abilities.defineAbility('monk/martial-arts', {
  name: 'Martial Arts',
  description:
    "Your **Monk weapons** are Simple Melee weapons and Martial Melee weapons with the Light property. You gain these benefits while you are unarmed or wielding only Monk weapons and aren't wearing armor or wielding a Shield.",
  prerequisites: [Traits.traitPrerequisite(Level1)],
  effects: [
    CharacterEffects.descriptive(
      '**Martial Arts Die:** you can roll this die in place of the normal damage of your Unarmed Strikes and Monk weapons. It is a d6, a d8 from Monk level 5, a d10 from level 11, and a d12 from level 17.'
    ),
    CharacterEffects.descriptive(
      '**Dexterous Attacks:** you can use Dexterity instead of Strength for the attack and damage rolls of your Unarmed Strikes and Monk weapons, and for the save DC when you Grapple or Shove with an Unarmed Strike.'
    ),
  ],
  actions: [
    Actions.attack({
      name: 'Bonus Unarmed Strike',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      tags: [UnarmedAttack, Melee],
      range: 5,
      offense: FinesseAttack,
      defense: ArmorClass,
      dice: MartialArtsDie,
      damageType: Bludgeoning,
      potency: FinesseModifier,
    }),
  ],
})

export const FocusPoints = ResourcePools.defineResourcePool('monk/focus-points', {
  name: 'Focus Points',
  description: 'The save DC of features that use Focus Points is 8 + your Wisdom modifier + your Proficiency Bonus.',
  size: MonkLevel.variable,
  refresh: [
    { period: GameTimeUnit.ShortRest, amount: RelativeAmount.All },
    { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
  ],
})

export const MonksFocus = Traits.defineTrait('monk/monks-focus', {
  name: "Monk's Focus",
  description:
    'You can expend Focus Points to enhance or fuel certain Monk features, starting with **Flurry of Blows**, **Patient Defense**, and **Step of the Wind**.',
  effects: [CharacterEffects.gainResourcePool(FocusPoints)],
})

export const UnarmoredMovement = Traits.defineTrait('monk/unarmored-movement', {
  name: 'Unarmored Movement',
  effects: [
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(10), {
        condition: IsUnencumbered,
      })
    ),
  ],
})

export const Level2 = Traits.defineTrait('monk/level-2', {
  name: 'Monk (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(MonksFocus),
    CharacterEffects.gainTrait(UnarmoredMovement),
  ],
})

export const FlurryOfBlows = Abilities.defineAbility('monk/flurry-of-blows', {
  name: 'Flurry of Blows',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
          resource: FocusPoints,
        },
      ],
      effects: [Actions.descriptive('You make **two** Unarmed Strikes.')],
    }),
  ],
})

export const PatientDefense = Abilities.defineAbility('monk/patient-defense', {
  name: 'Patient Defense',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  actions: [
    Actions.action({
      name: 'Disengage',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [Actions.descriptive('You take the Disengage action.')],
    }),
    Actions.action({
      name: 'Disengage and Dodge',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
          resource: FocusPoints,
        },
      ],
      effects: [Actions.descriptive('You take both the Disengage and the Dodge actions.')],
    }),
  ],
})

export const StepOfTheWind = Abilities.defineAbility('monk/step-of-the-wind', {
  name: 'Step of the Wind',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  actions: [
    Actions.action({
      name: 'Dash',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [Actions.descriptive('You take the Dash action.')],
    }),
    Actions.action({
      name: 'Disengage and Dash',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
          resource: FocusPoints,
        },
      ],
      effects: [Actions.descriptive('You take both the Disengage and Dash actions, and your jump distance is doubled for the turn.')],
    }),
  ],
})

export const UncannyMetabolism = Abilities.defineAbility('monk/uncanny-metabolism', {
  name: 'Uncanny Metabolism',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  resource: { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] },
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You are rolling Initiative.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.descriptive('You regain all expended Focus Points.'),
          Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([MartialArtsDie, MonkLevel.variable])),
        ]),
      ],
    }),
  ],
})

export const Level3 = Traits.defineTrait('monk/level-3', {
  name: 'Monk (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectMonkSubclass),
  ],
})

export const DeflectAttacks = Abilities.defineAbility('monk/deflect-attacks', {
  name: 'Deflect Attacks',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
      ],
      trigger: {
        event: TriggerEvent.HitByAttack,
        damageTypes: [Bludgeoning, Piercing, Slashing],
      },
      effects: [
        Actions.modify(
          ModifyTarget.Damage,
          Actions.negative(NumericExpressions.sum([RandomExpressions.dice(1, 10), DexterityModifier.variable, MonkLevel.variable]))
        ),
      ],
    }),
    Actions.action({
      name: 'Redirect Attack',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: FocusPoints,
        },
      ],
      requirement: 'You reduced the damage to 0.',
      effects: [
        Actions.choose([
          {
            label: 'If it was a melee attack',
            effects: [
              Actions.select({
                range: 5,
                effects: [
                  Actions.test({
                    offense: WisdomSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.damage(
                          NumericExpressions.sum([
                            Expressions.descriptive(
                              '2 Martial Arts dice',
                              NumericExpressions.sum([MartialArtsDie, MartialArtsDie])
                            ) as Expression<number>,
                            DexterityModifier.variable,
                          ])
                        ),
                      ],
                      failure: [],
                    },
                  }),
                  Actions.descriptive("You must be able to see the target. The damage has the attack's type."),
                ],
              }),
            ],
          },
          {
            label: 'If it was a ranged attack',
            effects: [
              Actions.select({
                range: 60,
                effects: [
                  Actions.test({
                    offense: WisdomSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.damage(
                          NumericExpressions.sum([
                            Expressions.descriptive(
                              '2 Martial Arts dice',
                              NumericExpressions.sum([MartialArtsDie, MartialArtsDie])
                            ) as Expression<number>,
                            DexterityModifier.variable,
                          ])
                        ),
                      ],
                      failure: [],
                    },
                  }),
                  Actions.descriptive("You must be able to see the target, and it can't be behind Total Cover. The damage has the attack's type."),
                ],
              }),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const Level4 = Traits.defineTrait('monk/level-4', {
  name: 'Monk (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const SlowFall = Abilities.defineAbility('monk/slow-fall', {
  name: 'Slow Fall',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  costs: [{ cost: 1, resource: ActionEconomy.Reactions }],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: { event: TriggerEvent.TakesDamage, requirement: 'The damage is from a fall.' },
      effects: [Actions.modify(ModifyTarget.Damage, NumericExpressions.multiply([-5, MonkLevel.variable]))],
    }),
  ],
})

export const Level5 = Traits.defineTrait('monk/level-5', {
  name: 'Monk (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const ExtraAttack = Abilities.defineAbility('monk/extra-attack', {
  name: 'Extra Attack',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  effects: [CharacterEffects.descriptive('You can attack **twice**, instead of once, whenever you take the Attack action on your turn.')],
})

export const StunningStrike = Abilities.defineAbility('monk/stunning-strike', {
  name: 'Stunning Strike',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  costs: [
    {
      cost: 1,
      resource: FocusPoints,
    },
  ],
  actions: [
    Actions.action({
      description: 'You can use this once per turn.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'The attack uses a Monk weapon or an Unarmed Strike.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: WisdomSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Stunned, {
                  duration: untilStartOfYourNextTurn,
                }),
              ],
              failure: [
                Actions.descriptive(
                  'Its Speed is halved until the start of your next turn, and the next attack roll made against it before then has Advantage.'
                ),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const Level6 = Traits.defineTrait('monk/level-6', {
  name: 'Monk (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(5), {
        condition: IsUnencumbered,
      })
    ),
  ],
})

export const EmpoweredStrikes = Abilities.defineAbility('monk/empowered-strikes', {
  name: 'Empowered Strikes',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      'Whenever you deal damage with your Unarmed Strike, it can deal **Force** damage or its normal damage type, as you choose.'
    ),
  ],
})

export const Level7 = Traits.defineTrait('monk/level-7', {
  name: 'Monk (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const Evasion = Abilities.defineAbility('monk/evasion', {
  name: 'Evasion',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  effects: [
    CharacterEffects.descriptive(
      'When an effect lets you make a Dexterity saving throw to take only half damage, you instead take **no damage** on a success and only **half damage** on a failure. You gain no benefit while you have the Incapacitated condition.'
    ),
  ],
})

export const Level8 = Traits.defineTrait('monk/level-8', {
  name: 'Monk (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level9 = Traits.defineTrait('monk/level-9', {
  name: 'Monk (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const AcrobaticMovement = Abilities.defineAbility('monk/acrobatic-movement', {
  name: 'Acrobatic Movement',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  effects: [
    CharacterEffects.descriptive(
      "While you aren't wearing armor or wielding a Shield, you can move along **vertical surfaces** and across **liquids** on your turn without falling during the movement."
    ),
  ],
})

export const HeightenedFocus = Traits.defineTrait('monk/heightened-focus', {
  name: 'Heightened Focus',
  description:
    'When you expend a Focus Point on them, **Flurry of Blows** gives you three Unarmed Strikes, **Patient Defense** gives you Temporary Hit Points, and **Step of the Wind** lets you bring a creature along.',
  effects: [
    CharacterEffects.modifyAbility(
      FlurryOfBlows,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 1,
                  resource: FocusPoints,
                },
              ],
              effects: [Actions.descriptive('You make **three** Unarmed Strikes.')],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      PatientDefense,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Disengage',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              effects: [Actions.descriptive('You take the Disengage action.')],
            }),
            Actions.action({
              name: 'Disengage and Dodge',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 1,
                  resource: FocusPoints,
                },
              ],
              effects: [
                Actions.descriptive('You take both the Disengage and the Dodge actions.'),
                Actions.on(ActionRole.Self, [
                  Actions.gainResource(
                    TemporaryHitPointResourcePool,
                    Expressions.descriptive('2 Martial Arts dice', NumericExpressions.sum([MartialArtsDie, MartialArtsDie])) as Expression<number>
                  ),
                ]),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      StepOfTheWind,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Dash',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              effects: [Actions.descriptive('You take the Dash action.')],
            }),
            Actions.action({
              name: 'Disengage and Dash',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 1,
                  resource: FocusPoints,
                },
              ],
              effects: [
                Actions.descriptive('You take both the Disengage and Dash actions, and your jump distance is doubled for the turn.'),
                Actions.descriptive(
                  "You can choose a willing creature within 5 feet of you that is Large or smaller, and move it with you until the end of your turn. Its movement doesn't provoke Opportunity Attacks."
                ),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Level10 = Traits.defineTrait('monk/level-10', {
  name: 'Monk (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(5), {
        condition: IsUnencumbered,
      })
    ),
    CharacterEffects.gainTrait(HeightenedFocus),
  ],
})

export const SelfRestoration = Abilities.defineAbility('monk/self-restoration', {
  name: 'Self-Restoration',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  effects: [CharacterEffects.descriptive("Forgoing food and drink doesn't give you levels of Exhaustion.")],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.TurnEnd,
      effects: [Actions.on(ActionRole.Self, [Actions.end({ filter: [Charmed, Frightened, Poisoned], count: 1, optional: true })])],
    }),
  ],
})

export const Level11 = Traits.defineTrait('monk/level-11', {
  name: 'Monk (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const Level12 = Traits.defineTrait('monk/level-12', {
  name: 'Monk (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const DeflectEnergy = Traits.defineTrait('monk/deflect-energy', {
  name: 'Deflect Energy',
  description: 'You can use **Deflect Attacks** against attacks that deal any damage type.',
  effects: [
    CharacterEffects.modifyAbility(
      DeflectAttacks,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              class: ActionClass.Reaction,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Reactions,
                },
              ],
              trigger: {
                event: TriggerEvent.HitByAttack,
                damageTypes: [],
              },
              effects: [
                Actions.modify(
                  ModifyTarget.Damage,
                  Actions.negative(NumericExpressions.sum([RandomExpressions.dice(1, 10), DexterityModifier.variable, MonkLevel.variable]))
                ),
              ],
            }),
            Actions.action({
              name: 'Redirect Attack',
              class: ActionClass.Free,
              costs: [
                {
                  cost: 1,
                  resource: FocusPoints,
                },
              ],
              requirement: 'You reduced the damage to 0.',
              effects: [
                Actions.choose([
                  {
                    label: 'If it was a melee attack',
                    effects: [
                      Actions.select({
                        range: 5,
                        effects: [
                          Actions.test({
                            offense: WisdomSaveDC,
                            defense: DexteritySave,
                            defenderRolls: true,
                            outcomes: {
                              success: [
                                Actions.damage(
                                  NumericExpressions.sum([
                                    Expressions.descriptive(
                                      '2 Martial Arts dice',
                                      NumericExpressions.sum([MartialArtsDie, MartialArtsDie])
                                    ) as Expression<number>,
                                    DexterityModifier.variable,
                                  ])
                                ),
                              ],
                              failure: [],
                            },
                          }),
                          Actions.descriptive("You must be able to see the target. The damage has the attack's type."),
                        ],
                      }),
                    ],
                  },
                  {
                    label: 'If it was a ranged attack',
                    effects: [
                      Actions.select({
                        range: 60,
                        effects: [
                          Actions.test({
                            offense: WisdomSaveDC,
                            defense: DexteritySave,
                            defenderRolls: true,
                            outcomes: {
                              success: [
                                Actions.damage(
                                  NumericExpressions.sum([
                                    Expressions.descriptive(
                                      '2 Martial Arts dice',
                                      NumericExpressions.sum([MartialArtsDie, MartialArtsDie])
                                    ) as Expression<number>,
                                    DexterityModifier.variable,
                                  ])
                                ),
                              ],
                              failure: [],
                            },
                          }),
                          Actions.descriptive(
                            "You must be able to see the target, and it can't be behind Total Cover. The damage has the attack's type."
                          ),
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
  ],
})

export const Level13 = Traits.defineTrait('monk/level-13', {
  name: 'Monk (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(DeflectEnergy),
  ],
})

export const SavingThrowMastery = Traits.defineTrait('monk/disciplined-survivor', {
  name: 'Disciplined Survivor',
  description: 'You have proficiency in **all saving throws**.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      StrengthSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you don't already have the proficiency",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Strength))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      DexteritySave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you don't already have the proficiency",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Dexterity))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      ConstitutionSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you don't already have the proficiency",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Constitution))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      IntelligenceSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you don't already have the proficiency",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Intelligence))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      WisdomSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you don't already have the proficiency",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Wisdom))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      CharismaSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you don't already have the proficiency",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Charisma))
        ) as Expression<boolean>,
      })
    ),
  ],
})

export const Level14 = Traits.defineTrait('monk/level-14', {
  name: 'Monk (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(5), {
        condition: IsUnencumbered,
      })
    ),
    CharacterEffects.gainTrait(SavingThrowMastery),
  ],
})

export const DisciplinedSurvivor = Abilities.defineAbility('monk/disciplined-survivor', {
  name: 'Disciplined Survivor',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  costs: [
    {
      cost: 1,
      resource: FocusPoints,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [SavingThrow],
      },
      effects: [Actions.reroll()],
    }),
  ],
})

export const Level15 = Traits.defineTrait('monk/level-15', {
  name: 'Monk (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const PerfectFocus = Abilities.defineAbility('monk/perfect-focus', {
  name: 'Perfect Focus',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  effects: [
    CharacterEffects.descriptive(
      "When you roll Initiative and don't use **Uncanny Metabolism**, you regain expended Focus Points until you have **4** if you have 3 or fewer."
    ),
  ],
})

export const Level16 = Traits.defineTrait('monk/level-16', {
  name: 'Monk (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('monk/level-17', {
  name: 'Monk (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const Level18 = Traits.defineTrait('monk/level-18', {
  name: 'Monk (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(5), {
        condition: IsUnencumbered,
      })
    ),
  ],
})

export const SuperiorDefense = Abilities.defineAbility('monk/superior-defense', {
  name: 'Superior Defense',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  costs: [
    {
      cost: 3,
      resource: FocusPoints,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.TurnStart,
      },
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Superior Defense', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('It ends early if you have the Incapacitated condition.'),
              CharacterEffects.descriptive('You have Resistance to all damage except Force damage.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Level19 = Traits.defineTrait('monk/level-19', {
  name: 'Monk (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
  ],
})

export const BodyAndMind = Traits.defineTrait('monk/body-and-mind', {
  name: 'Body and Mind',
  description: 'These increases have a maximum of 25.',
  effects: [
    CharacterEffects.modifyCharacteristic(Dexterity, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.modifyCharacteristic(Wisdom, Attributes.modifier(Patches.sum(4))),
  ],
})

export const Level20 = Traits.defineTrait('monk/level-20', {
  name: 'Monk (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(MonkLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(BodyAndMind),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Warrior of Mercy

export const HandOfHarm = Abilities.defineAbility('monk/hand-of-harm', {
  name: 'Hand of Harm',
  universal: false,
  actions: [
    Actions.action({
      description: 'You can use this once per turn.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: FocusPoints,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [UnarmedAttack],
        },
        requirement: 'The attack deals damage.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(NumericExpressions.sum([MartialArtsDie, WisdomModifier.variable]), Necrotic)])],
    }),
  ],
})

export const HandOfHealing = Abilities.defineAbility('monk/hand-of-healing', {
  name: 'Hand of Healing',
  universal: false,
  actions: [
    Actions.action({
      description:
        'When you use your **Flurry of Blows**, you can replace one of the Unarmed Strikes with a use of this feature, without expending a Focus Point for the healing.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        {
          cost: 1,
          resource: FocusPoints,
        },
      ],
      effects: [
        Actions.select({
          range: TouchRange,
          targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy],
          effects: [Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([MartialArtsDie, WisdomModifier.variable]))],
        }),
      ],
    }),
  ],
})

export const ImplementsOfMercy = Traits.defineTrait('monk/implements-of-mercy', {
  name: 'Implements of Mercy',
  effects: [
    CharacterEffects.gainTrait(SkillProficiencies.Insight),
    CharacterEffects.gainTrait(SkillProficiencies.Medicine),
    CharacterEffects.gainTrait(HerbalismKit),
  ],
})

export const PhysiciansTouch = Traits.defineTrait('monk/physicians-touch', {
  name: "Physician's Touch",
  description: 'Your **Hand of Harm** can also poison, and your **Hand of Healing** can also end a condition.',
  effects: [
    CharacterEffects.modifyAbility(
      HandOfHarm,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description: 'You can use this once per turn.',
              class: ActionClass.Free,
              costs: [
                {
                  cost: 1,
                  resource: FocusPoints,
                },
              ],
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                source: {
                  tags: [UnarmedAttack],
                },
                requirement: 'The attack deals damage.',
              },
              effects: [
                Actions.on(ActionRole.Object, [
                  Actions.damage(NumericExpressions.sum([MartialArtsDie, WisdomModifier.variable]), Necrotic),
                  Actions.choose(
                    [
                      {
                        effects: [
                          Actions.condition(Poisoned, {
                            duration: untilEndOfYourNextTurn,
                          }),
                        ],
                      },
                    ],
                    {
                      optional: true,
                    }
                  ),
                ]),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      HandOfHealing,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description:
                'When you use your **Flurry of Blows**, you can replace one of the Unarmed Strikes with a use of this feature, without expending a Focus Point for the healing.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
                {
                  cost: 1,
                  resource: FocusPoints,
                },
              ],
              effects: [
                Actions.select({
                  range: TouchRange,
                  targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy],
                  effects: [
                    Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([MartialArtsDie, WisdomModifier.variable])),
                    Actions.end({
                      filter: [Blinded, Deafened, Paralyzed, Poisoned, Stunned],
                      count: 1,
                      optional: true,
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

export const WarriorOfMercy = Traits.defineTrait('monk/warrior-of-mercy', {
  name: 'Warrior of Mercy',
  description: 'A monk who manipulates the **life force** of others, as both wandering physician and bringer of a swift end.',
  tags: [MonkSubclass],
  effects: [
    CharacterEffects.gainAbility(HandOfHarm),
    CharacterEffects.gainAbility(HandOfHealing),
    CharacterEffects.gainTrait(ImplementsOfMercy),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [CharacterEffects.gainTrait(PhysiciansTouch)]),
  ],
})

export const FlurryOfHealingAndHarm = Abilities.defineAbility('monk/flurry-of-healing-and-harm', {
  name: 'Flurry of Healing and Harm',
  prerequisites: [Traits.traitPrerequisite(WarriorOfMercy), Traits.traitPrerequisite(Level11)],
  resource: {
    size: NumericExpressions.max([1, WisdomModifier.variable]),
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
      name: 'Flurry of Healing',
      class: ActionClass.Free,
      requirement: 'You are using Flurry of Blows.',
      effects: [
        Actions.descriptive(
          'You can replace each of the Unarmed Strikes with a use of **Hand of Healing**, without expending Focus Points for the healing.'
        ),
      ],
    }),
    Actions.action({
      name: 'Flurry of Harm',
      class: ActionClass.Free,
      requirement: 'You deal damage with an Unarmed Strike of Flurry of Blows.',
      effects: [
        Actions.descriptive(
          'You use **Hand of Harm** with that strike without expending a Focus Point for it. You can still use Hand of Harm only once per turn.'
        ),
      ],
    }),
  ],
})

export const HandOfUltimateMercy = Abilities.defineAbility('monk/hand-of-ultimate-mercy', {
  name: 'Hand of Ultimate Mercy',
  prerequisites: [Traits.traitPrerequisite(WarriorOfMercy), Traits.traitPrerequisite(Level17)],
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
      cost: 5,
      resource: FocusPoints,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You touch the corpse of a creature that died within the past 24 hours. If it died with the Blinded, Deafened, Paralyzed, Poisoned, or Stunned condition, it revives with those conditions removed.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: TouchRange,
          effects: [
            Actions.descriptive('It returns to life.'),
            Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(4, 10), WisdomModifier.variable])),
          ],
        }),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Warrior of Shadow

export const ShadowArts = Traits.defineTrait('monk/shadow-arts', {
  name: 'Shadow Arts',
  description: 'You can cast **Darkness** by expending a Focus Point. Wisdom is your spellcasting ability for **Minor Illusion**.',
  effects: [
    CharacterEffects.gainAbility(Spells.Darkness),
    CharacterEffects.modifyAbility(
      Spells.Darkness,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Darkness (Shadow Arts)',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
                {
                  cost: 1,
                  resource: FocusPoints,
                },
              ],
              effects: [
                Actions.descriptive(
                  'You cast the spell without spell components, and you can see within its area. While it persists, you can move its area of Darkness to a space within 60 feet of you at the start of each of your turns.'
                ),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.descriptive('You have **Darkvision** with a range of 60 feet. If you already have Darkvision, its range increases by 60 feet.'),
    CharacterEffects.gainAbility(Spells.MinorIllusion),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const WarriorOfShadow = Traits.defineTrait('monk/warrior-of-shadow', {
  name: 'Warrior of Shadow',
  description: 'A monk who harnesses the power of the **Shadowfell** for stealth and subterfuge.',
  tags: [MonkSubclass],
  effects: [CharacterEffects.gainTrait(ShadowArts)],
})

export const ShadowStep = Abilities.defineAbility('monk/shadow-step', {
  name: 'Shadow Step',
  prerequisites: [Traits.traitPrerequisite(WarriorOfShadow), Traits.traitPrerequisite(Level6)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      requirement: 'You are entirely within Dim Light or Darkness.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.move(MovementType.Teleport, 60),
          Actions.descriptive(
            'You must arrive in an unoccupied space you can see that is also in Dim Light or Darkness. You then have Advantage on the next melee attack you make before the end of the current turn.'
          ),
        ]),
      ],
    }),
  ],
})

export const ImprovedShadowStep = Abilities.defineAbility('monk/improved-shadow-step', {
  name: 'Improved Shadow Step',
  prerequisites: [Traits.traitPrerequisite(WarriorOfShadow), Traits.traitPrerequisite(Level11)],
  costs: [
    {
      cost: 1,
      resource: FocusPoints,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You are using your Shadow Step.',
      effects: [
        Actions.descriptive(
          "You don't have to start and end in Dim Light or Darkness for that use. As part of its Bonus Action, you can make an Unarmed Strike immediately after you teleport."
        ),
      ],
    }),
  ],
})

export const CloakOfShadows = Abilities.defineAbility('monk/cloak-of-shadows', {
  name: 'Cloak of Shadows',
  prerequisites: [Traits.traitPrerequisite(WarriorOfShadow), Traits.traitPrerequisite(Level17)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 3,
      resource: FocusPoints,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      requirement: 'You are entirely within Dim Light or Darkness.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition(Invisible, {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('It ends early if you have the Incapacitated condition or end your turn in Bright Light.'),
              CharacterEffects.descriptive(
                'You can move through occupied spaces as if they were Difficult Terrain. If you end your turn in such a space, you are shunted to the last unoccupied space you were in.'
              ),
              CharacterEffects.descriptive('You can use your Flurry of Blows without expending any Focus Points.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Warrior of the Elements

const ElementTypes = 'Acid, Cold, Fire, Lightning, or Thunder'

export const ManipulateElements = Traits.defineTrait('monk/manipulate-elements', {
  name: 'Manipulate Elements',
  description: 'Wisdom is your spellcasting ability for this spell.',
  effects: [CharacterEffects.gainAbility(Spells.Elementalism)],
})

export const WarriorOfTheElements = Traits.defineTrait('monk/warrior-of-the-elements', {
  name: 'Warrior of the Elements',
  description: 'A monk who briefly tames the energy of the **Elemental Chaos** to empower strikes and bursts of power.',
  tags: [MonkSubclass],
  effects: [CharacterEffects.gainTrait(ManipulateElements)],
})

export const ElementalAttunement = Abilities.defineAbility('monk/elemental-attunement', {
  name: 'Elemental Attunement',
  prerequisites: [Traits.traitPrerequisite(WarriorOfTheElements)],
  costs: [
    {
      cost: 1,
      resource: FocusPoints,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.TurnStart,
      },
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Elemental Attunement', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive('It ends early if you have the Incapacitated condition.'),
              CharacterEffects.descriptive('When you make an Unarmed Strike, your reach is 10 feet greater than normal.'),
              CharacterEffects.descriptive(
                `Your Unarmed Strikes can deal ${ElementTypes} damage, as you choose on each hit, rather than their normal damage type.`
              ),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.HitsWithAttack,
                source: {
                  tags: [UnarmedAttack],
                },
                requirement: 'You dealt one of those damage types, and choose to force the save.',
                effects: [
                  Actions.on(ActionRole.Object, [
                    Actions.test({
                      offense: WisdomSaveDC,
                      defense: StrengthSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.choose(
                            [
                              {
                                effects: [Actions.move(MovementType.Pull, 10)],
                              },
                              {
                                effects: [Actions.move(MovementType.Push, 10)],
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

export const ElementalBurst = Abilities.defineAbility('monk/elemental-burst', {
  name: 'Elemental Burst',
  prerequisites: [Traits.traitPrerequisite(WarriorOfTheElements), Traits.traitPrerequisite(Level6)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 2,
      resource: FocusPoints,
    },
  ],
  actions: [
    Actions.action({
      description: `Choose the damage type: ${ElementTypes}.`,
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 120,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          effects: [
            Actions.test({
              offense: WisdomSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '3 Martial Arts dice',
                      NumericExpressions.sum(
                        Array.from(
                          {
                            length: 3,
                          },
                          () => MartialArtsDie
                        )
                      )
                    ) as Expression<number>
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const StrideOfTheElements = Abilities.defineAbility('monk/stride-of-the-elements', {
  name: 'Stride of the Elements',
  prerequisites: [Traits.traitPrerequisite(WarriorOfTheElements), Traits.traitPrerequisite(Level11)],
  effects: [
    CharacterEffects.descriptive('While your **Elemental Attunement** is active, you also have a Fly Speed and a Swim Speed equal to your Speed.'),
  ],
})

export const ElementalEpitome = Abilities.defineAbility('monk/elemental-epitome', {
  name: 'Elemental Epitome',
  description: 'You gain these benefits while your **Elemental Attunement** is active.',
  prerequisites: [Traits.traitPrerequisite(WarriorOfTheElements), Traits.traitPrerequisite(Level17)],
  effects: [
    CharacterEffects.descriptive(
      `**Damage Resistance:** you have Resistance to ${ElementTypes} damage (your choice). At the start of each of your turns, you can change this choice.`
    ),
    CharacterEffects.descriptive(
      `**Destructive Stride:** when you use your **Step of the Wind**, your Speed increases by 20 feet until the end of the turn. For that duration, any creature of your choice takes damage equal to one roll of your Martial Arts die when you enter a space within 5 feet of it. The damage is ${ElementTypes} (your choice), and a creature can take it only once per turn.`
    ),
    CharacterEffects.descriptive(
      '**Empowered Strikes:** once on each of your turns, you can deal extra damage of the same type when you hit a target with an Unarmed Strike.'
    ),
  ],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      source: { tags: [UnarmedAttack] },
      requirement: 'You use Empowered Strikes.',
      effects: [Actions.on(ActionRole.Object, [Actions.damage(MartialArtsDie)])],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Warrior of the Open Hand

export const WarriorOfTheOpenHand = Traits.defineTrait('monk/warrior-of-the-open-hand', {
  name: 'Warrior of the Open Hand',
  description: 'A master of **unarmed combat**, who pushes and trips opponents and turns energy inward for protection.',
  tags: [MonkSubclass],
  effects: [],
})

export const OpenHandTechnique = Abilities.defineAbility('monk/open-hand-technique', {
  name: 'Open Hand Technique',
  prerequisites: [Traits.traitPrerequisite(WarriorOfTheOpenHand)],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      source: {
        tags: [UnarmedAttack],
      },
      requirement: 'The attack was granted by your Flurry of Blows.',
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.choose(
            [
              {
                label: 'Addle',
                effects: [Actions.descriptive("It can't make Opportunity Attacks until the start of its next turn.")],
              },
              {
                label: 'Push',
                effects: [
                  Actions.test({
                    offense: WisdomSaveDC,
                    defense: StrengthSave,
                    defenderRolls: true,
                    outcomes: {
                      success: [Actions.move(MovementType.Push, 15)],
                      failure: [],
                    },
                  }),
                ],
              },
              {
                label: 'Topple',
                effects: [
                  Actions.test({
                    offense: WisdomSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [Actions.condition(Prone)],
                      failure: [],
                    },
                  }),
                ],
              },
            ],
            {
              optional: true,
            }
          ),
        ]),
      ],
    }),
  ],
})

export const WholenessOfBody = Abilities.defineAbility('monk/wholeness-of-body', {
  name: 'Wholeness of Body',
  prerequisites: [Traits.traitPrerequisite(WarriorOfTheOpenHand), Traits.traitPrerequisite(Level6)],
  resource: {
    size: NumericExpressions.max([1, WisdomModifier.variable]),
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
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(HitPointResourcePool, NumericExpressions.max([1, NumericExpressions.sum([MartialArtsDie, WisdomModifier.variable])])),
        ]),
      ],
    }),
  ],
})

export const FleetStep = Abilities.defineAbility('monk/fleet-step', {
  name: 'Fleet Step',
  prerequisites: [Traits.traitPrerequisite(WarriorOfTheOpenHand), Traits.traitPrerequisite(Level11)],
  effects: [
    CharacterEffects.descriptive(
      'When you take a Bonus Action other than **Step of the Wind**, you can also use Step of the Wind immediately after it.'
    ),
  ],
})

export const QuiveringPalm = Abilities.defineAbility('monk/quivering-palm', {
  name: 'Quivering Palm',
  prerequisites: [Traits.traitPrerequisite(WarriorOfTheOpenHand), Traits.traitPrerequisite(Level17)],
  actions: [
    Actions.action({
      name: 'Start the Vibrations',
      description:
        'You can have only one creature under the effect of this feature at a time, and can end the vibrations harmlessly (no action required).',
      class: ActionClass.Free,
      costs: [
        {
          cost: 4,
          resource: FocusPoints,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [UnarmedAttack],
        },
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Quivering Palm', {
            duration: ActionDurations.days(MonkLevel.variable),
            effects: [CharacterEffects.descriptive('The vibrations are harmless until you end them.')],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'End the Vibrations',
      description:
        'When you take the Attack action on your turn, you can instead forgo one of the attacks to do this. You and the target must be on the same plane of existence.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      requirement: 'The target is affected by your Quivering Palm.',
      effects: [
        Actions.select({
          range: Maths.Infinity,
          effects: [
            Actions.test({
              offense: WisdomSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(10, 12), Force)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const AllMonkEntities = [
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
  MonkSubclass,
  FocusPoints,
  MartialArts,
  UnarmoredDefense,
  MonksFocus,
  FlurryOfBlows,
  PatientDefense,
  StepOfTheWind,
  UnarmoredMovement,
  UncannyMetabolism,
  DeflectAttacks,
  SlowFall,
  ExtraAttack,
  StunningStrike,
  EmpoweredStrikes,
  Evasion,
  AcrobaticMovement,
  HeightenedFocus,
  SelfRestoration,
  DeflectEnergy,
  SavingThrowMastery,
  DisciplinedSurvivor,
  PerfectFocus,
  SuperiorDefense,
  BodyAndMind,
  WarriorOfMercy,
  HandOfHarm,
  HandOfHealing,
  ImplementsOfMercy,
  PhysiciansTouch,
  FlurryOfHealingAndHarm,
  HandOfUltimateMercy,
  WarriorOfShadow,
  ShadowArts,
  ShadowStep,
  ImprovedShadowStep,
  CloakOfShadows,
  WarriorOfTheElements,
  ElementalAttunement,
  ManipulateElements,
  ElementalBurst,
  StrideOfTheElements,
  ElementalEpitome,
  WarriorOfTheOpenHand,
  OpenHandTechnique,
  WholenessOfBody,
  FleetStep,
  QuiveringPalm,
]
