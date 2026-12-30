import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  Loadout,
  Tags,
  Traits,
  CharacterValues,
} from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import {
  ActionChoiceOptionProps,
  ActionRelation,
  ActionRole,
  ModifyTarget,
  MovementType,
  TriggerEvent,
  TurnBoundary,
} from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee } from '@simulacrum/ruleset-dnd5e/action-tag'
import { IsUnarmored, IsWearingHeavyArmor } from '@simulacrum/ruleset-dnd5e/armor'
import { ArmorBase } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Frightened } from '@simulacrum/ruleset-dnd5e/condition'
import { Necrotic, Radiant } from '@simulacrum/ruleset-dnd5e/damage-type'
import { WeaponMasteryLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { HitPointResourcePool, TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { Class } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { RoundingMode } from '@bessemer/cornerstone/math'

const {
  ArmorClass,
  BarbarianLevel,
  Constitution,
  ConstitutionModifier,
  DexterityModifier,
  MovementSpeed,
  Strength,
  StrengthSave,
  StrengthSaveDC,
  WisdomSave,
} = PlayerCharacteristics

const RageDamage = Expressions.descriptive(
  '(Rage Damage)',
  NumericExpressions.sum([
    2,
    NumericExpressions.sum([
      NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BarbarianLevel.variable, -8])])]),
      NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BarbarianLevel.variable, -15])])]),
    ]),
  ])
) as Expression<number>

const RageDamageDice = RandomExpressions.dice(RageDamage, 6)

const untilStartOfYourNextTurn = ActionDurations.rounds(1, { boundary: TurnBoundary.TurnStart })

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('barbarian/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.AnimalHandling,
      SkillProficiencies.Athletics,
      SkillProficiencies.Intimidation,
      SkillProficiencies.Nature,
      SkillProficiencies.Perception,
      SkillProficiencies.Survival,
    ],
  },
})

export const UnarmoredDefense = Traits.defineTrait('barbarian/unarmored-defense', {
  name: 'Unarmored Defense',
  description: 'You can use a Shield and still gain this benefit.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([10, DexterityModifier.variable, ConstitutionModifier.variable])), {
        combinability: ArmorBase,
        condition: IsUnarmored,
      })
    ),
  ],
})

export const WeaponMastery = Traits.defineTrait('barbarian/weapon-mastery', {
  name: 'Weapon Mastery',
  description:
    'You can use the mastery properties of the kinds of Simple or Martial **Melee** weapons you choose. Whenever you finish a Long Rest, you can change one of those choices.',
  effects: [CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {}), CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {})],
})

export const BarbarianSubclass = Tags.defineTraitTag('barbarian/subclass', { name: 'Barbarian Subclass' })

export const SelectBarbarianSubclass = CharacterOptions.selectTraitOption('barbarian/select-subclass', {
  name: 'Barbarian Subclass',
  filter: { tags: [BarbarianSubclass] },
})

export const CoreTraits = Traits.defineTrait('barbarian/core-traits', {
  name: 'Barbarian Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Strength),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Constitution),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.MartialWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainTrait(Proficiencies.MediumArmor),
    CharacterEffects.gainTrait(Proficiencies.Shields),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('barbarian/level-1', {
  name: 'Barbarian',
  description:
    "A fierce warrior fueled by a primal **Rage**, shrugging off blows and fighting with savage strength.\n\n**Primary Ability:** Strength\n\n**Hit Point Die:** d12 per Barbarian level\n\n**Starting Equipment:** Greataxe, 4 Handaxes, Explorer's Pack, and 15 GP; or 75 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([Expressions.equals([CharacterValues.Level, 1]), Expressions.and([Expressions.greaterThanOrEqual(Strength.variable, 13)])]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.conditional(
      Expressions.and([Expressions.not(Expressions.equals([CharacterValues.Level, 1])), Expressions.not(Traits.traitPrerequisite(CoreTraits))]),
      [CharacterEffects.gainTrait(Proficiencies.MartialWeapons), CharacterEffects.gainTrait(Proficiencies.Shields)]
    ),
    CharacterEffects.gainTrait(UnarmoredDefense),
    CharacterEffects.gainTrait(WeaponMastery),
  ],
})

export const Rage = Abilities.defineAbility('barbarian/rage', {
  name: 'Rage',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  effects: [
    CharacterEffects.descriptive(
      '**Rage Damage:** while your Rage is active, when you deal damage with a Strength-based attack using a weapon or an Unarmed Strike, you gain a **+2** bonus to the damage.'
    ),
  ],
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
      name: 'Enter Rage',
      class: ActionClass.Action,
      requirement: "You aren't wearing Heavy armor.",
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Rage', {
            duration: [
              ActionDurations.upkeep(
                Actions.action({
                  name: 'Extend Rage',
                  class: ActionClass.Action,
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.BonusActions,
                    },
                  ],
                })
              ),
              ActionDurations.minutes(10),
            ],
            effects: [
              CharacterEffects.descriptive('You have Resistance to Bludgeoning, Piercing, and Slashing damage.'),
              CharacterEffects.descriptive('You gain your Rage Damage bonus.'),
              CharacterEffects.descriptive('You have Advantage on Strength checks and Strength saving throws.'),
              CharacterEffects.descriptive("You can't maintain Concentration or cast spells."),
              CharacterEffects.descriptive('Making an attack roll against an enemy, or forcing an enemy to make a saving throw, also extends it.'),
              CharacterEffects.descriptive('It ends early if you don Heavy armor or have the Incapacitated condition.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Level2 = Traits.defineTrait('barbarian/level-2', {
  name: 'Barbarian (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
  ],
})

export const DangerSense = Abilities.defineAbility('barbarian/danger-sense', {
  name: 'Danger Sense',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  effects: [CharacterEffects.descriptive('You have **Advantage** on Dexterity saving throws unless you have the Incapacitated condition.')],
})

export const RecklessAttack = Abilities.defineAbility('barbarian/reckless-attack', {
  name: 'Reckless Attack',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  actions: [
    Actions.action({
      name: 'Attack Recklessly',
      class: ActionClass.Free,
      requirement: 'You are making your first attack roll on your turn.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Reckless Attack', {
            duration: untilStartOfYourNextTurn,
            effects: [
              CharacterEffects.descriptive('You have Advantage on attack rolls using Strength.'),
              CharacterEffects.descriptive('Attack rolls against you have Advantage.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const PrimalKnowledge = Traits.defineTrait('barbarian/primal-knowledge', {
  name: 'Primal Knowledge',
  effects: [
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.descriptive(
      'While your Rage is active, you can make any Acrobatics, Intimidation, Perception, Stealth, or Survival check as a **Strength** check.'
    ),
  ],
})

export const Level3 = Traits.defineTrait('barbarian/level-3', {
  name: 'Barbarian (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainCharacterOption(SelectBarbarianSubclass),
    CharacterEffects.gainTrait(PrimalKnowledge),
    CharacterEffects.modifyResourcePool(
      Rage.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const Level4 = Traits.defineTrait('barbarian/level-4', {
  name: 'Barbarian (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {}),
  ],
})

export const FastMovement = Traits.defineTrait('barbarian/fast-movement', {
  name: 'Fast Movement',
  effects: [
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(10), {
        condition: Expressions.descriptive("you aren't wearing Heavy armor", Expressions.not(IsWearingHeavyArmor)) as Expression<boolean>,
      })
    ),
  ],
})

export const Level5 = Traits.defineTrait('barbarian/level-5', {
  name: 'Barbarian (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainTrait(FastMovement),
  ],
})

export const ExtraAttack = Abilities.defineAbility('barbarian/extra-attack', {
  name: 'Extra Attack',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  effects: [CharacterEffects.descriptive('You can attack **twice**, instead of once, whenever you take the Attack action on your turn.')],
})

export const Level6 = Traits.defineTrait('barbarian/level-6', {
  name: 'Barbarian (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.modifyResourcePool(
      Rage.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const Level7 = Traits.defineTrait('barbarian/level-7', {
  name: 'Barbarian (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
  ],
})

export const FeralInstinct = Abilities.defineAbility('barbarian/feral-instinct', {
  name: 'Feral Instinct',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  effects: [CharacterEffects.descriptive('You have **Advantage** on Initiative rolls.')],
})

export const InstinctivePounce = Abilities.defineAbility('barbarian/instinctive-pounce', {
  name: 'Instinctive Pounce',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  effects: [CharacterEffects.descriptive('As part of the Bonus Action you take to enter your Rage, you can move up to **half your Speed**.')],
})

export const Level8 = Traits.defineTrait('barbarian/level-8', {
  name: 'Barbarian (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level9 = Traits.defineTrait('barbarian/level-9', {
  name: 'Barbarian (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.modifyAbility(
      Rage,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              '**Rage Damage:** while your Rage is active, when you deal damage with a Strength-based attack using a weapon or an Unarmed Strike, you gain a **+3** bonus to the damage.'
            ),
          ]),
        })
      )
    ),
  ],
})

const brutalStrikeOptions: Array<ActionChoiceOptionProps> = [
  {
    label: 'Forceful Blow',
    effects: [
      Actions.move(MovementType.Push, 15),
      Actions.descriptive('You can then move up to half your Speed straight toward it without provoking Opportunity Attacks.'),
    ],
  },
  {
    label: 'Hamstring Blow',
    effects: [
      Actions.condition('Hamstring Blow', {
        duration: untilStartOfYourNextTurn,
        effects: [Actions.bonus(MovementSpeed, -15), CharacterEffects.descriptive('Only the most recent Hamstring Blow affects a target.')],
      }),
    ],
  },
]

const improvedBrutalStrikeOptions: Array<ActionChoiceOptionProps> = [
  ...brutalStrikeOptions,
  {
    label: 'Staggering Blow',
    effects: [
      Actions.descriptive(
        "It has Disadvantage on the next saving throw it makes, and it can't make Opportunity Attacks until the start of your next turn."
      ),
    ],
  },
  {
    label: 'Sundering Blow',
    effects: [
      Actions.descriptive(
        'The next attack roll another creature makes against it before the start of your next turn gains a +5 bonus. An attack roll can gain only one Sundering Blow bonus.'
      ),
    ],
  },
]

export const BrutalStrike = Abilities.defineAbility('barbarian/brutal-strike', {
  name: 'Brutal Strike',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  actions: [
    Actions.action({
      description:
        "If you use **Reckless Attack**, you can forgo any Advantage on one Strength-based attack roll of your choice on your turn, which mustn't have Disadvantage. The extra damage on a hit has the same type as the weapon or Unarmed Strike.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You gave up all Advantage on this roll.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(1, 10)), Actions.choose(brutalStrikeOptions)])],
    }),
  ],
})

export const Level10 = Traits.defineTrait('barbarian/level-10', {
  name: 'Barbarian (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {}),
  ],
})

export const Level11 = Traits.defineTrait('barbarian/level-11', {
  name: 'Barbarian (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
  ],
})

export const RelentlessRage = Abilities.defineAbility('barbarian/relentless-rage', {
  name: 'Relentless Rage',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  effects: [
    CharacterEffects.descriptive(
      "If you drop to 0 Hit Points while your Rage is active and don't die outright, you can make a **DC 10 Constitution** saving throw. On a success, your Hit Points instead change to **twice your Barbarian level**."
    ),
    CharacterEffects.descriptive(
      'The DC increases by 5 each time you use this feature after the first, and resets to 10 when you finish a Short or Long Rest.'
    ),
  ],
})

export const Level12 = Traits.defineTrait('barbarian/level-12', {
  name: 'Barbarian (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.modifyResourcePool(
      Rage.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const ImprovedBrutalStrike = Traits.defineTrait('barbarian/improved-brutal-strike', {
  name: 'Improved Brutal Strike',
  description: 'Your Brutal Strike gains two more effects to choose from: **Staggering Blow** and **Sundering Blow**.',
  effects: [
    CharacterEffects.modifyAbility(
      BrutalStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description:
                "If you use **Reckless Attack**, you can forgo any Advantage on one Strength-based attack roll of your choice on your turn, which mustn't have Disadvantage. The extra damage on a hit has the same type as the weapon or Unarmed Strike.",
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You gave up all Advantage on this roll.',
              },
              effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(1, 10)), Actions.choose(improvedBrutalStrikeOptions)])],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Level13 = Traits.defineTrait('barbarian/level-13', {
  name: 'Barbarian (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainTrait(ImprovedBrutalStrike),
  ],
})

export const Level14 = Traits.defineTrait('barbarian/level-14', {
  name: 'Barbarian (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
  ],
})

export const Level15 = Traits.defineTrait('barbarian/level-15', {
  name: 'Barbarian (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.modifyAbility(
      Rage,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Enter Rage',
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 1,
                  resource: Rage.resource,
                },
              ],
              class: ActionClass.Action,
              requirement: "You aren't wearing Heavy armor.",
              effects: [
                Actions.on(ActionRole.Self, [
                  Actions.condition('Rage', {
                    duration: ActionDurations.minutes(10),
                    effects: [
                      CharacterEffects.descriptive('You have Resistance to Bludgeoning, Piercing, and Slashing damage.'),
                      CharacterEffects.descriptive('You gain your Rage Damage bonus.'),
                      CharacterEffects.descriptive('You have Advantage on Strength checks and Strength saving throws.'),
                      CharacterEffects.descriptive("You can't maintain Concentration or cast spells."),
                      CharacterEffects.descriptive('It ends early if you don Heavy armor or have the Unconscious condition.'),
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

export const PersistentRage = Abilities.defineAbility('barbarian/persistent-rage', {
  name: 'Persistent Rage',
  description:
    'Your Rage lasts for **10 minutes** without needing to be extended, and being Incapacitated no longer ends it unless you are Unconscious.',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  resource: { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] },
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      name: 'Regain Rage',
      class: ActionClass.Free,
      requirement: 'You are rolling Initiative.',
      effects: [Actions.descriptive('You regain all expended uses of Rage.')],
    }),
  ],
})

export const Level16 = Traits.defineTrait('barbarian/level-16', {
  name: 'Barbarian (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.modifyAbility(
      Rage,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              '**Rage Damage:** while your Rage is active, when you deal damage with a Strength-based attack using a weapon or an Unarmed Strike, you gain a **+4** bonus to the damage.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const GreaterBrutalStrike = Traits.defineTrait('barbarian/greater-brutal-strike', {
  name: 'Improved Brutal Strike (2d10)',
  description: "Your Brutal Strike's extra damage increases to **2d10**, and you can use **two different effects** with it.",
  effects: [
    CharacterEffects.modifyAbility(
      BrutalStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description:
                "If you use **Reckless Attack**, you can forgo any Advantage on one Strength-based attack roll of your choice on your turn, which mustn't have Disadvantage. The extra damage on a hit has the same type as the weapon or Unarmed Strike.",
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You gave up all Advantage on this roll.',
              },
              effects: [
                Actions.on(ActionRole.Object, [
                  Actions.damage(RandomExpressions.dice(2, 10)),
                  Actions.descriptive('You can use up to two different effects from those below.'),
                  Actions.choose(improvedBrutalStrikeOptions),
                ]),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Level17 = Traits.defineTrait('barbarian/level-17', {
  name: 'Barbarian (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainTrait(GreaterBrutalStrike),
    CharacterEffects.modifyResourcePool(
      Rage.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const Level18 = Traits.defineTrait('barbarian/level-18', {
  name: 'Barbarian (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
  ],
})

export const IndomitableMight = Abilities.defineAbility('barbarian/indomitable-might', {
  name: 'Indomitable Might',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  effects: [
    CharacterEffects.descriptive(
      'If your total for a Strength check or Strength saving throw is less than your **Strength score**, you can use that score in place of the total.'
    ),
  ],
})

export const Level19 = Traits.defineTrait('barbarian/level-19', {
  name: 'Barbarian (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
  ],
})

export const PrimalChampion = Traits.defineTrait('barbarian/primal-champion', {
  name: 'Primal Champion',
  description: 'These increases have a maximum of 25.',
  effects: [
    CharacterEffects.modifyCharacteristic(Strength, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.modifyCharacteristic(Constitution, Attributes.modifier(Patches.sum(4))),
  ],
})

export const Level20 = Traits.defineTrait('barbarian/level-20', {
  name: 'Barbarian (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BarbarianLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.gainTrait(PrimalChampion),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Path of the Berserker

export const PathOfTheBerserker = Traits.defineTrait('barbarian/path-of-the-berserker', {
  name: 'Path of the Berserker',
  description: 'A barbarian who channels Rage into **untrammeled fury**, thrilling in the chaos of battle.',
  tags: [BarbarianSubclass],
  effects: [],
})

export const Frenzy = Abilities.defineAbility('barbarian/frenzy', {
  name: 'Frenzy',
  description: 'The extra damage has the same type as the weapon or Unarmed Strike.',
  prerequisites: [Traits.traitPrerequisite(PathOfTheBerserker)],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      requirement: 'Your Rage is active, you used Reckless Attack, and this is the first target you hit on your turn with a Strength-based attack.',
      effects: [Actions.on(ActionRole.Object, [Actions.damage(RageDamageDice)])],
    }),
  ],
})

export const MindlessRage = Abilities.defineAbility('barbarian/mindless-rage', {
  name: 'Mindless Rage',
  prerequisites: [Traits.traitPrerequisite(PathOfTheBerserker), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      'You have **Immunity** to the Charmed and Frightened conditions while your Rage is active. If you have either condition when you enter your Rage, it ends on you.'
    ),
  ],
})

export const Retaliation = Abilities.defineAbility('barbarian/retaliation', {
  name: 'Retaliation',
  prerequisites: [Traits.traitPrerequisite(PathOfTheBerserker), Traits.traitPrerequisite(Level10)],
  costs: [{ cost: 1, resource: ActionEconomy.Reactions }],
  actions: [
    Actions.action({
      description: 'The attack can use a weapon or an Unarmed Strike.',
      class: ActionClass.Reaction,
      trigger: { event: TriggerEvent.TakesDamage, requirement: 'The damage is from a creature within 5 feet of you.' },
      effects: [Actions.on(ActionRole.Object, [Actions.useAttack({ tags: [Melee] })])],
    }),
  ],
})

export const IntimidatingPresence = Abilities.defineAbility('barbarian/intimidating-presence', {
  name: 'Intimidating Presence',
  prerequisites: [Traits.traitPrerequisite(PathOfTheBerserker), Traits.traitPrerequisite(Level14)],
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
      class: ActionClass.Action,
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          count: Maths.Infinity,
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: StrengthSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Frightened, {
                    duration: [
                      ActionDurations.minutes(1),
                      ActionDurations.endsOn(
                        {
                          event: TriggerEvent.TurnEnd,
                        },
                        {
                          offense: StrengthSaveDC,
                          defense: WisdomSave,
                          defenderRolls: true,
                        }
                      ),
                    ],
                  }),
                ],
              },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Restore Intimidating Presence',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: Rage.resource,
        },
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Path of the Wild Heart

export const AspectOfTheWildsLoadout = Loadout.defineLoadoutType('barbarian/aspect-of-the-wilds', { name: 'Aspect of the Wilds' })

export const AnimalSpeaker = Traits.defineTrait('barbarian/animal-speaker', {
  name: 'Animal Speaker',
  description: 'You can cast these spells only as **Rituals**. Wisdom is your spellcasting ability for them.',
  effects: [CharacterEffects.gainAbility(Spells.BeastSense), CharacterEffects.gainAbility(Spells.SpeakWithAnimals)],
})

export const AspectOfTheWilds = Traits.defineTrait('barbarian/aspect-of-the-wilds', {
  name: 'Aspect of the Wilds',
  description: 'You gain the Owl, Panther, or Salmon aspect. Whenever you finish a Long Rest, you can change your choice.',
  effects: [CharacterEffects.gainLoadoutSlot(AspectOfTheWildsLoadout, {})],
})

export const NatureSpeaker = Traits.defineTrait('barbarian/nature-speaker', {
  name: 'Nature Speaker',
  description: 'You can cast this spell only as a **Ritual**. Wisdom is your spellcasting ability for it.',
  effects: [CharacterEffects.gainAbility(Spells.CommuneWithNature)],
})

export const PathOfTheWildHeart = Traits.defineTrait('barbarian/path-of-the-wild-heart', {
  name: 'Path of the Wild Heart',
  description: 'A barbarian who is **kin to animals**, speaking with them and drawing on their might.',
  tags: [BarbarianSubclass],
  effects: [
    CharacterEffects.gainTrait(AnimalSpeaker),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [CharacterEffects.gainTrait(AspectOfTheWilds)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [CharacterEffects.gainTrait(NatureSpeaker)]),
  ],
})

export const RageOfTheWilds = Abilities.defineAbility('barbarian/rage-of-the-wilds', {
  name: 'Rage of the Wilds',
  description: 'Whenever you activate your Rage, you gain one of these options of your choice.',
  prerequisites: [Traits.traitPrerequisite(PathOfTheWildHeart)],
  effects: [
    CharacterEffects.descriptive(
      '**Bear:** while your Rage is active, you have Resistance to every damage type except Force, Necrotic, Psychic, and Radiant.'
    ),
    CharacterEffects.descriptive(
      '**Eagle:** you can take the Disengage and Dash actions as part of the Bonus Action that activates your Rage. While your Rage is active, you can take a Bonus Action to take both of those actions.'
    ),
    CharacterEffects.descriptive(
      '**Wolf:** while your Rage is active, your allies have Advantage on attack rolls against any enemy of yours within 5 feet of you.'
    ),
  ],
})

export const OwlAspect = Abilities.defineAbility('barbarian/aspect-of-the-wilds/owl', {
  name: 'Owl',
  loadout: AspectOfTheWildsLoadout,
  prerequisites: [Traits.traitPrerequisite(AspectOfTheWilds)],
  effects: [
    CharacterEffects.descriptive('You have **Darkvision** with a range of 60 feet. If you already have Darkvision, its range increases by 60 feet.'),
  ],
})

export const PantherAspect = Abilities.defineAbility('barbarian/aspect-of-the-wilds/panther', {
  name: 'Panther',
  loadout: AspectOfTheWildsLoadout,
  prerequisites: [Traits.traitPrerequisite(AspectOfTheWilds)],
  effects: [CharacterEffects.descriptive('You have a **Climb Speed** equal to your Speed.')],
})

export const SalmonAspect = Abilities.defineAbility('barbarian/aspect-of-the-wilds/salmon', {
  name: 'Salmon',
  loadout: AspectOfTheWildsLoadout,
  prerequisites: [Traits.traitPrerequisite(AspectOfTheWilds)],
  effects: [CharacterEffects.descriptive('You have a **Swim Speed** equal to your Speed.')],
})

export const PowerOfTheWilds = Abilities.defineAbility('barbarian/power-of-the-wilds', {
  name: 'Power of the Wilds',
  description: 'Whenever you activate your Rage, you gain one of these options of your choice.',
  prerequisites: [Traits.traitPrerequisite(PathOfTheWildHeart), Traits.traitPrerequisite(Level14)],
  effects: [
    CharacterEffects.descriptive("**Falcon:** while your Rage is active, you have a Fly Speed equal to your Speed if you aren't wearing any armor."),
    CharacterEffects.descriptive(
      '**Lion:** while your Rage is active, any of your enemies within 5 feet of you have Disadvantage on attack rolls against targets other than you or another Barbarian who has this option active.'
    ),
    CharacterEffects.descriptive(
      '**Ram:** while your Rage is active, when you hit a Large or smaller creature with a melee attack, you can give it the Prone condition.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Path of the World Tree

export const PathOfTheWorldTree = Traits.defineTrait('barbarian/path-of-the-world-tree', {
  name: 'Path of the World Tree',
  description: 'A barbarian whose Rage connects to the cosmic tree **Yggdrasil**, drawing on it for vitality and travel between places.',
  tags: [BarbarianSubclass],
  effects: [],
})

export const VitalityOfTheTree = Abilities.defineAbility('barbarian/vitality-of-the-tree', {
  name: 'Vitality of the Tree',
  prerequisites: [Traits.traitPrerequisite(PathOfTheWorldTree)],
  actions: [
    Actions.action({
      name: 'Vitality Surge',
      class: ActionClass.Free,
      requirement: 'You are activating your Rage.',
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, BarbarianLevel.variable)])],
    }),
    Actions.action({
      name: 'Life-Giving Force',
      description: 'Any Temporary Hit Points from **Life-Giving Force** that remain when your Rage ends vanish.',
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.TurnStart, requirement: 'Your Rage is active.' },
      effects: [Actions.select({ range: 10, effects: [Actions.gainResource(TemporaryHitPointResourcePool, RageDamageDice)] })],
    }),
  ],
})

export const BranchesOfTheTree = Abilities.defineAbility('barbarian/branches-of-the-tree', {
  name: 'Branches of the Tree',
  prerequisites: [Traits.traitPrerequisite(PathOfTheWorldTree), Traits.traitPrerequisite(Level6)],
  costs: [{ cost: 1, resource: ActionEconomy.Reactions }],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TurnStart,
        subject: { range: 30 },
        requirement: 'You can see the creature, and your Rage is active.',
      },
      effects: [
        Actions.on(ActionRole.Subject, [
          Actions.test({
            offense: StrengthSaveDC,
            defense: StrengthSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.move(MovementType.Teleport, null, { destination: { within: 5, of: ActionRole.Self } }),
                Actions.descriptive(
                  'The space must be unoccupied and one you can see; otherwise use the nearest such space. You can then reduce its Speed to 0 until the end of the current turn.'
                ),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const BatteringRoots = Abilities.defineAbility('barbarian/battering-roots', {
  name: 'Battering Roots',
  prerequisites: [Traits.traitPrerequisite(PathOfTheWorldTree), Traits.traitPrerequisite(Level10)],
  effects: [
    CharacterEffects.descriptive(
      'During your turn, your reach is **10 feet greater** with any Melee weapon that has the Heavy or Versatile property.'
    ),
    CharacterEffects.descriptive(
      "When you hit with such a weapon on your turn, you can activate the **Push** or **Topple** mastery property in addition to a different mastery property you're using with it."
    ),
  ],
})

export const TravelAlongTheTree = Abilities.defineAbility('barbarian/travel-along-the-tree', {
  name: 'Travel along the Tree',
  prerequisites: [Traits.traitPrerequisite(PathOfTheWorldTree), Traits.traitPrerequisite(Level14)],
  costs: [{ cost: 1, resource: ActionEconomy.BonusActions }],
  actions: [
    Actions.action({
      description:
        'You can also teleport this way when you activate your Rage, without another Bonus Action.\n\nOnce per Rage, you can increase the range to **150 feet**. You can then also bring up to six willing creatures within 10 feet of you, each teleporting to an unoccupied space of your choice within 10 feet of your destination.',
      class: ActionClass.Action,
      requirement: 'Your Rage is active.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.move(MovementType.Teleport, 60),
          Actions.descriptive('You must arrive in an unoccupied space you can see.'),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Path of the Zealot

export const WarriorOfTheGods = Abilities.defineAbility('barbarian/warrior-of-the-gods', {
  name: 'Warrior of the Gods',
  universal: false,
  resource: { size: 4, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] },
  costs: [{ cost: 1, resource: ActionEconomy.BonusActions }, { cost: 1 }],
  actions: [
    Actions.action({
      name: 'Heal Yourself',
      description: 'You have a pool of **d12s**. You can expend any number of them at once, regaining Hit Points equal to their total.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(
            HitPointResourcePool,
            Expressions.descriptive('1d12 per expended die', RandomExpressions.dice(1, 12)) as Expression<number>
          ),
        ]),
      ],
    }),
  ],
})

export const PathOfTheZealot = Traits.defineTrait('barbarian/path-of-the-zealot', {
  name: 'Path of the Zealot',
  description: 'A barbarian who rages in **ecstatic union with a god**, infused with divine power.',
  tags: [BarbarianSubclass],
  effects: [
    CharacterEffects.gainAbility(WarriorOfTheGods),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [
      CharacterEffects.modifyResourcePool(
        WarriorOfTheGods.resource,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(1),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level12), [
      CharacterEffects.modifyResourcePool(
        WarriorOfTheGods.resource,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(1),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.modifyResourcePool(
        WarriorOfTheGods.resource,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(1),
          })
        )
      ),
    ]),
  ],
})

const divineFuryDamage = NumericExpressions.sum([
  RandomExpressions.dice(1, 6),
  NumericExpressions.round(NumericExpressions.multiply([BarbarianLevel.variable, 1 / 2]), 0, RoundingMode.Floor),
])

export const DivineFury = Abilities.defineAbility('barbarian/divine-fury', {
  name: 'Divine Fury',
  prerequisites: [Traits.traitPrerequisite(PathOfTheZealot)],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      requirement: 'Your Rage is active, and this is the first creature you hit on your turn with a weapon or an Unarmed Strike.',
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.choose([{ effects: [Actions.damage(divineFuryDamage, Necrotic)] }, { effects: [Actions.damage(divineFuryDamage, Radiant)] }]),
        ]),
      ],
    }),
  ],
})

export const FanaticalFocus = Abilities.defineAbility('barbarian/fanatical-focus', {
  name: 'Fanatical Focus',
  prerequisites: [Traits.traitPrerequisite(PathOfTheZealot), Traits.traitPrerequisite(Level6)],
  actions: [
    Actions.action({
      description: 'You can use this once per active Rage. You must use the new roll.',
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.FailsTest, tests: [SavingThrow], requirement: 'Your Rage is active.' },
      effects: [Actions.reroll(), Actions.modify(ModifyTarget.Roll, RageDamage)],
    }),
  ],
})

export const ZealousPresence = Abilities.defineAbility('barbarian/zealous-presence', {
  name: 'Zealous Presence',
  prerequisites: [Traits.traitPrerequisite(PathOfTheZealot), Traits.traitPrerequisite(Level10)],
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
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 60,
          count: 10,
          effects: [
            Actions.condition('Zealous Presence', {
              duration: untilStartOfYourNextTurn,
              effects: [CharacterEffects.descriptive('Advantage on attack rolls and saving throws.')],
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Restore Zealous Presence',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: Rage.resource,
        },
      ],
    }),
  ],
})

export const RageOfTheGods = Abilities.defineAbility('barbarian/rage-of-the-gods', {
  name: 'Rage of the Gods',
  prerequisites: [Traits.traitPrerequisite(PathOfTheZealot), Traits.traitPrerequisite(Level14)],
  resource: { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] },
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      description: 'You assume the form of a divine warrior.',
      class: ActionClass.Free,
      requirement: 'You are activating your Rage.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Divine Warrior', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('It ends early if you drop to 0 Hit Points.'),
              CharacterEffects.descriptive('You have a Fly Speed equal to your Speed and can hover.'),
              CharacterEffects.descriptive('You have Resistance to Necrotic, Psychic, and Radiant damage.'),
            ],
            actions: [
              Actions.action({
                name: 'Revivification',
                class: ActionClass.Reaction,
                costs: [
                  { cost: 1, resource: ActionEconomy.Reactions },
                  { cost: 1, resource: Rage.resource },
                ],
                trigger: {
                  event: TriggerEvent.TakesDamage,
                  subject: { targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy], range: 30 },
                  requirement: 'It would drop to 0 Hit Points.',
                },
                effects: [Actions.descriptive('Its Hit Points instead change to a number equal to your Barbarian level.')],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const AllBarbarianEntities = [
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
  BarbarianSubclass,
  Rage,
  UnarmoredDefense,
  WeaponMastery,
  DangerSense,
  RecklessAttack,
  PrimalKnowledge,
  ExtraAttack,
  FastMovement,
  FeralInstinct,
  InstinctivePounce,
  BrutalStrike,
  RelentlessRage,
  ImprovedBrutalStrike,
  PersistentRage,
  GreaterBrutalStrike,
  IndomitableMight,
  PrimalChampion,
  PathOfTheBerserker,
  Frenzy,
  MindlessRage,
  Retaliation,
  IntimidatingPresence,
  PathOfTheWildHeart,
  AnimalSpeaker,
  RageOfTheWilds,
  AspectOfTheWildsLoadout,
  AspectOfTheWilds,
  OwlAspect,
  PantherAspect,
  SalmonAspect,
  NatureSpeaker,
  PowerOfTheWilds,
  PathOfTheWorldTree,
  VitalityOfTheTree,
  BranchesOfTheTree,
  BatteringRoots,
  TravelAlongTheTree,
  PathOfTheZealot,
  DivineFury,
  WarriorOfTheGods,
  FanaticalFocus,
  ZealousPresence,
  RageOfTheGods,
]
