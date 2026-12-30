import { Abilities, Actions, CharacterValues, ActionDurations } from '@simulacrum/ruleset'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ActionRole, MovementType, TurnBoundary } from '@simulacrum/ruleset/action'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { Melee, UnarmedAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Bludgeoning } from '@simulacrum/ruleset-dnd5e/damage-type'
import { Grappled, Prone } from '@simulacrum/ruleset-dnd5e/condition'

const { ArmorClass, DexteritySave, MeleeAttack, StrengthModifier, StrengthSave, StrengthSaveDC } = PlayerCharacteristics

export const UnarmedStrike = Abilities.defineAbility('common/unarmed-strike', {
  name: 'Unarmed Strike',
  description:
    'A punch, kick, head-butt, or similar blow, which you can use in place of any attack with a weapon. You can grapple or shove a target no more than one size larger than you, which chooses whether to save with Strength or Dexterity.',
  actions: [
    Actions.attack({
      name: 'Damage',
      class: ActionClass.Action,
      tags: [UnarmedAttack, Melee],
      range: 5,
      offense: MeleeAttack,
      defense: ArmorClass,
      dice: 1,
      damageType: Bludgeoning,
      potency: StrengthModifier,
    }),
    Actions.action({
      name: 'Grapple',
      description:
        'You need a free hand. As an action, the target can escape with a Strength (Athletics) or Dexterity (Acrobatics) check against the same DC.',
      class: ActionClass.Action,
      tags: [UnarmedAttack, Melee],
      effects: [
        Actions.select({
          range: 5,
          effects: [
            Actions.choose(
              [
                {
                  effects: [
                    Actions.test({
                      offense: StrengthSaveDC,
                      defense: StrengthSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [Actions.condition(Grappled)],
                      },
                    }),
                  ],
                },
                {
                  effects: [
                    Actions.test({
                      offense: StrengthSaveDC,
                      defense: DexteritySave,
                      defenderRolls: true,
                      outcomes: {
                        success: [Actions.condition(Grappled)],
                      },
                    }),
                  ],
                },
              ],
              {
                by: ActionRole.Target,
              }
            ),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Shove',
      class: ActionClass.Action,
      tags: [UnarmedAttack, Melee],
      effects: [
        Actions.select({
          range: 5,
          effects: [
            Actions.choose(
              [
                {
                  effects: [
                    Actions.test({
                      offense: StrengthSaveDC,
                      defense: StrengthSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.choose(
                            [
                              {
                                effects: [Actions.move(MovementType.Push, 5)],
                              },
                              {
                                effects: [Actions.condition(Prone)],
                              },
                            ],
                            {
                              by: ActionRole.Self,
                            }
                          ),
                        ],
                      },
                    }),
                  ],
                },
                {
                  effects: [
                    Actions.test({
                      offense: StrengthSaveDC,
                      defense: DexteritySave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.choose(
                            [
                              {
                                effects: [Actions.move(MovementType.Push, 5)],
                              },
                              {
                                effects: [Actions.condition(Prone)],
                              },
                            ],
                            {
                              by: ActionRole.Self,
                            }
                          ),
                        ],
                      },
                    }),
                  ],
                },
              ],
              {
                by: ActionRole.Target,
              }
            ),
          ],
        }),
      ],
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const OpportunityAttack = Abilities.defineAbility('common/opportunity-attack', {
  name: 'Opportunity Attack',
  actions: [
    Actions.action({
      description:
        'When a creature you can see leaves your reach using its action, Bonus Action, Reaction, or a speed, make one melee attack against it with a weapon or an Unarmed Strike, right before it leaves.',
      class: ActionClass.Reaction,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.Reactions }],
})

export const Dash = Abilities.defineAbility('common/dash', {
  name: 'Dash',
  actions: [
    Actions.action({
      description:
        'You gain extra movement for the current turn equal to your Speed, after applying any modifiers. With a Speed of 30 feet, for example, you can move up to 60 feet on your turn. If you have a special speed, such as a Fly Speed, you can use it instead.',
      class: ActionClass.Action,
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Stride, PlayerCharacteristics.MovementSpeed.variable)])],
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.Actions }],
})

export const Disengage = Abilities.defineAbility('common/disengage', {
  name: 'Disengage',
  actions: [
    Actions.action({
      description: "You move carefully: your movement doesn't provoke Opportunity Attacks for the rest of the current turn.",
      class: ActionClass.Action,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Dodge = Abilities.defineAbility('common/dodge', {
  name: 'Dodge',
  actions: [
    Actions.action({
      description:
        'You focus entirely on avoiding attacks. Attack rolls against you have Disadvantage if you can see the attacker, and you make Dexterity saving throws with Advantage.\n\nYou lose these benefits if you have the [Incapacitated](condition-tag:incapacitated) condition or your Speed is 0.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [Actions.condition('Dodge', { duration: ActionDurations.rounds(1, { boundary: TurnBoundary.TurnStart }) })]),
      ],
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.Actions }],
})

export const Help = Abilities.defineAbility('common/help', {
  name: 'Help',
  actions: [
    Actions.action({
      description:
        "Do one of the following. Either benefit is lost at the start of your next turn if it isn't used.\n\n- **Assist a check:** choose a skill or tool you're proficient with and an ally close enough for you to help. It has Advantage on its next ability check with that skill or tool.\n- **Assist an attack:** distract an enemy within 5 feet of you. The next attack roll by one of your allies against it has Advantage.\n- **First aid:** make a DC 10 Wisdom (Medicine) check to stabilize a creature with 0 Hit Points.",
      class: ActionClass.Action,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Hide = Abilities.defineAbility('common/hide', {
  name: 'Hide',
  actions: [
    Actions.action({
      description:
        "While Heavily Obscured or behind Three-Quarters or Total Cover, and out of every enemy's line of sight, make a **DC 15 Dexterity (Stealth)** check. On a success you have the [Invisible](condition-tag:invisible) condition, and your total is the DC to find you with a Wisdom (Perception) check.\n\nThe condition ends when you make a sound louder than a whisper, an enemy finds you, you make an attack roll, or you cast a spell with a Verbal component.",
      class: ActionClass.Action,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Influence = Abilities.defineAbility('common/influence', {
  name: 'Influence',
  actions: [
    Actions.action({
      description:
        "Urge a monster to do something. It simply does what suits it and refuses what repels it. If it's hesitant, make a check against DC 15 or its Intelligence score, whichever is higher: Charisma (Deception, Intimidation, Performance, or Persuasion) or, for a Beast or Monstrosity, Wisdom (Animal Handling). You have Advantage if it's Friendly, or Disadvantage if it's Hostile. On a failure you must wait 24 hours before urging it the same way again.",
      class: ActionClass.Action,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Magic = Abilities.defineAbility('common/magic', {
  name: 'Magic',
  actions: [
    Actions.action({
      description:
        'Cast a spell with a casting time of an action, or use a feature or magic item that needs a Magic action. For a casting time of 1 minute or longer, take this action on each turn of the casting and keep Concentration; if it breaks, the spell fails without using a spell slot.',
      class: ActionClass.Action,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Ready = Abilities.defineAbility('common/ready', {
  name: 'Ready',
  actions: [
    Actions.action({
      description:
        'Choose a perceivable trigger and an action, or a move of up to your Speed, to take in response. When the trigger occurs before the start of your next turn, you can use your Reaction to respond right after it, or ignore it.\n\nTo ready a spell with a casting time of an action, you cast it now and hold its energy with Concentration until you release it. The spell slot is used even if your Concentration breaks and the spell is lost.',
      class: ActionClass.Action,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Search = Abilities.defineAbility('common/search', {
  name: 'Search',
  actions: [
    Actions.action({
      description:
        "Make a Wisdom check to notice something that isn't obvious: Insight for a creature's state of mind, Medicine for an ailment or cause of death, Perception for something concealed, or Survival for tracks or food.",
      class: ActionClass.Action,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Study = Abilities.defineAbility('common/study', {
  name: 'Study',
  actions: [
    Actions.action({
      description:
        'Make an Intelligence check to recall or work out something important: Arcana for magic and the planes, History for past events and peoples, Investigation for traps, ciphers, and gadgets, Nature for terrain, plants, and beasts, or Religion for deities, rites, and the undead.',
      class: ActionClass.Action,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Utilize = Abilities.defineAbility('common/utilize', {
  name: 'Utilize',
  actions: [Actions.action({ description: 'Use a nonmagical object that needs an action to use.', class: ActionClass.Action })],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const HitPointDice = Abilities.defineAbility('common/hit-point-dice', {
  name: 'Hit Point Dice',
  resource: { size: CharacterValues.Level, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] },
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      description:
        'When you finish a **Short Rest**, you can spend any number of Hit Point Dice. For each one, roll it and add your Constitution modifier; you regain that many Hit Points (minimum of 1).\n\nYou have one die per level, of the size your class gives, and regain them all when you finish a Long Rest.',
      class: ActionClass.Activity,
      annotation: 'Short Rest',
    }),
  ],
})

export const AllCommonAbilities = [
  UnarmedStrike,
  OpportunityAttack,
  Dash,
  Disengage,
  Dodge,
  Help,
  Hide,
  Influence,
  Magic,
  Ready,
  Search,
  Study,
  Utilize,
  HitPointDice,
]
