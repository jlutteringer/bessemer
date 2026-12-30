import { Abilities, ActionDurations, Actions, CharacterOptions, ResourcePools, Tags } from '@simulacrum/ruleset'
import { NumericExpressions, Expressions, RandomExpressions, Expression } from '@bessemer/cornerstone/expression'
import { ActionRole, ModifyTarget, MovementType, TriggerEvent, TurnBoundary } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Frightened, Prone } from '@simulacrum/ruleset-dnd5e/condition'
import { TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import { AttackRoll } from '@simulacrum/ruleset-dnd5e/test-tag'
import { RoundingMode } from '@bessemer/cornerstone/math'

const { ArmorClass, FighterLevel, FinesseModifier, ManeuverSaveDC, StrengthSave, WisdomSave } = PlayerCharacteristics

export const Maneuver = Tags.defineAbilityTag('maneuver', { name: 'Maneuver' })

export const SelectManeuver = CharacterOptions.selectAbilityOption('maneuver/select', {
  name: 'Maneuvers',
  filter: { tags: [Maneuver] },
})

export const SuperiorityDice = ResourcePools.defineResourcePool('maneuver/superiority-dice', {
  name: 'Superiority Dice',
  description: 'These dice are d8s, d10s from Fighter level 10, and d12s from level 18.',
  size: 4,
  refresh: [
    { period: GameTimeUnit.ShortRest, amount: RelativeAmount.All },
    { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
  ],
})

const SuperiorityDie = Expressions.descriptive(
  '1 Superiority Die',
  NumericExpressions.sum([
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, 0])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -9])])]),
        ]),
      ]),
      8
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -9])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -17])])]),
        ]),
      ]),
      10
    ),
    RandomExpressions.dice(NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -17])])]), 12),
  ])
) as Expression<number>

const onHit = { event: TriggerEvent.HitsWithAttack }

const extraDamage = Actions.damage(SuperiorityDie)

const untilStartOfNextTurn = ActionDurations.rounds(1, { boundary: TurnBoundary.TurnStart })

const untilEndOfNextTurn = ActionDurations.rounds(1, { boundary: TurnBoundary.TurnEnd })

const armorClassBonus = Actions.condition('Evasive', {
  duration: untilStartOfNextTurn,
  effects: [Actions.bonus(ArmorClass, SuperiorityDie)],
})

export const Ambush = Abilities.defineAbility('maneuver/ambush', {
  name: 'Ambush',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description: "When you make a Dexterity (Stealth) check or an Initiative roll, add the die to it. You can't do so while Incapacitated.",
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      effects: [],
    }),
  ],
})

export const BaitAndSwitch = Abilities.defineAbility('maneuver/bait-and-switch', {
  name: 'Bait and Switch',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description:
        "Swap places with a willing creature within 5 feet of you that isn't Incapacitated, spending at least 5 feet of movement. This doesn't provoke Opportunity Attacks. You or that creature, as you choose, gains the bonus.",
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      effects: [
        Actions.choose([
          {
            effects: [Actions.on(ActionRole.Self, [armorClassBonus])],
          },
          {
            effects: [
              Actions.select({
                range: 5,
                targets: ['Ally'],
                effects: [armorClassBonus],
              }),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const CommandersStrike = Abilities.defineAbility('maneuver/commanders-strike', {
  name: "Commander's Strike",
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description:
        'When you take the Attack action on your turn, give up one of your attacks to direct a willing companion who can see or hear you. It can immediately use its Reaction to make one attack with a weapon or an Unarmed Strike, adding the die to the damage on a hit.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      effects: [],
    }),
  ],
})

export const CommandingPresence = Abilities.defineAbility('maneuver/commanding-presence', {
  name: 'Commanding Presence',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description: 'When you make a Charisma (Intimidation, Performance, or Persuasion) check, add the die to it.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      effects: [],
    }),
  ],
})

export const DisarmingAttack = Abilities.defineAbility('maneuver/disarming-attack', {
  name: 'Disarming Attack',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: onHit,
      effects: [
        Actions.on(ActionRole.Object, [
          extraDamage,
          Actions.test({
            offense: ManeuverSaveDC,
            defense: StrengthSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.descriptive("It drops one object of your choice that it's holding, which lands in its space.")],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const DistractingStrike = Abilities.defineAbility('maneuver/distracting-strike', {
  name: 'Distracting Strike',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: onHit,
      effects: [
        Actions.on(ActionRole.Object, [
          extraDamage,
          Actions.descriptive('The next attack roll against it by someone other than you has Advantage, if made before the start of your next turn.'),
        ]),
      ],
    }),
  ],
})

export const EvasiveFootwork = Abilities.defineAbility('maneuver/evasive-footwork', {
  name: 'Evasive Footwork',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description: 'You take the Disengage action.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      effects: [Actions.on(ActionRole.Self, [armorClassBonus])],
    }),
  ],
})

export const FeintingAttack = Abilities.defineAbility('maneuver/feinting-attack', {
  name: 'Feinting Attack',
  universal: false,
  tags: [Maneuver],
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
          resource: SuperiorityDice,
        },
      ],
      effects: [
        Actions.select({
          range: 5,
          effects: [
            Actions.descriptive('You have Advantage on your next attack roll against it this turn. If that attack hits, add the die to its damage.'),
          ],
        }),
      ],
    }),
  ],
})

export const GoadingAttack = Abilities.defineAbility('maneuver/goading-attack', {
  name: 'Goading Attack',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: onHit,
      effects: [
        Actions.on(ActionRole.Object, [
          extraDamage,
          Actions.test({
            offense: ManeuverSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.descriptive('It has Disadvantage on attack rolls against targets other than you until the end of your next turn.')],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const LungingAttack = Abilities.defineAbility('maneuver/lunging-attack', {
  name: 'Lunging Attack',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description:
        'You take the Dash action. If you move at least 5 feet in a straight line right before hitting with a melee attack of the Attack action this turn, add the die to its damage.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      effects: [],
    }),
  ],
})

export const ManeuveringAttack = Abilities.defineAbility('maneuver/maneuvering-attack', {
  name: 'Maneuvering Attack',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description:
        'Choose a willing creature who can see or hear you. It can use its Reaction to move up to half its Speed without provoking an Opportunity Attack from the target.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: onHit,
      effects: [Actions.on(ActionRole.Object, [extraDamage])],
    }),
  ],
})

export const MenacingAttack = Abilities.defineAbility('maneuver/menacing-attack', {
  name: 'Menacing Attack',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: onHit,
      effects: [
        Actions.on(ActionRole.Object, [
          extraDamage,
          Actions.test({
            offense: ManeuverSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Frightened, {
                  duration: untilEndOfNextTurn,
                }),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const Parry = Abilities.defineAbility('maneuver/parry', {
  name: 'Parry',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: {
        event: TriggerEvent.TakesDamage,
        source: {
          tags: [Melee],
        },
      },
      effects: [Actions.modify(ModifyTarget.Damage, Actions.negative(NumericExpressions.sum([SuperiorityDie, FinesseModifier.variable])))],
    }),
  ],
})

export const PrecisionAttack = Abilities.defineAbility('maneuver/precision-attack', {
  name: 'Precision Attack',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [AttackRoll],
      },
      effects: [Actions.modify(ModifyTarget.Roll, SuperiorityDie)],
    }),
  ],
})

export const PushingAttack = Abilities.defineAbility('maneuver/pushing-attack', {
  name: 'Pushing Attack',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: onHit,
      effects: [
        Actions.on(ActionRole.Object, [
          extraDamage,
          Actions.descriptive('If it is Large or smaller:'),
          Actions.test({
            offense: ManeuverSaveDC,
            defense: StrengthSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.move(MovementType.Push, 15)],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const Rally = Abilities.defineAbility('maneuver/rally', {
  name: 'Rally',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description: 'The ally must be able to see or hear you.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      effects: [
        Actions.select({
          range: 30,
          targets: ['Ally'],
          effects: [
            Actions.gainResource(
              TemporaryHitPointResourcePool,
              NumericExpressions.sum([
                SuperiorityDie,
                NumericExpressions.round(NumericExpressions.multiply([FighterLevel.variable, 1 / 2]), 0, RoundingMode.Floor),
              ])
            ),
          ],
        }),
      ],
    }),
  ],
})

export const Riposte = Abilities.defineAbility('maneuver/riposte', {
  name: 'Riposte',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: {
        event: TriggerEvent.MissedByAttack,
        source: {
          tags: [Melee],
        },
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.useAttack(
            {
              tags: [Melee],
            },
            {
              damageBonus: SuperiorityDie,
            }
          ),
        ]),
      ],
    }),
  ],
})

export const SweepingAttack = Abilities.defineAbility('maneuver/sweeping-attack', {
  name: 'Sweeping Attack',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description: 'The second creature must be within your reach. The damage has the same type as the original attack.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [Melee],
        },
      },
      effects: [
        Actions.select({
          from: ActionRole.Object,
          range: 5,
          effects: [Actions.descriptive('If the original attack roll would hit it, it takes damage equal to the Superiority Die roll.')],
        }),
      ],
    }),
  ],
})

export const TacticalAssessment = Abilities.defineAbility('maneuver/tactical-assessment', {
  name: 'Tactical Assessment',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      description: 'When you make an Intelligence (History or Investigation) check or a Wisdom (Insight) check, add the die to it.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      effects: [],
    }),
  ],
})

export const TripAttack = Abilities.defineAbility('maneuver/trip-attack', {
  name: 'Trip Attack',
  universal: false,
  tags: [Maneuver],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SuperiorityDice,
        },
      ],
      trigger: onHit,
      effects: [
        Actions.on(ActionRole.Object, [
          extraDamage,
          Actions.descriptive('If it is Large or smaller:'),
          Actions.test({
            offense: ManeuverSaveDC,
            defense: StrengthSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.condition(Prone)],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const AllManeuvers = [
  Ambush,
  BaitAndSwitch,
  CommandersStrike,
  CommandingPresence,
  DisarmingAttack,
  DistractingStrike,
  EvasiveFootwork,
  FeintingAttack,
  GoadingAttack,
  LungingAttack,
  ManeuveringAttack,
  MenacingAttack,
  Parry,
  PrecisionAttack,
  PushingAttack,
  Rally,
  Riposte,
  SweepingAttack,
  TacticalAssessment,
  TripAttack,
]

export const AllManeuverEntities = [Maneuver, SuperiorityDice, ...AllManeuvers]
