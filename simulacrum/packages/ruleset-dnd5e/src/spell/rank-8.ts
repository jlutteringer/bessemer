import { ActionDurations, Actions, Attributes, CharacterEffects, Abilities } from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRole, TargetType, TouchRange, TriggerEvent, TurnBoundary, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Charmed, Frightened, Prone, Stunned } from '@simulacrum/ruleset-dnd5e/condition'
import { Bludgeoning, Fire, Psychic, Radiant } from '@simulacrum/ruleset-dnd5e/damage-type'
import { HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import {
  Abjuration,
  AnyCreature,
  Conjuration,
  Divination,
  Enchantment,
  Evocation,
  Necromancy,
  Transmutation,
  untilStartOfYourNextTurn,
  Spell,
  Rank8,
  Concentration,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Bard, Cleric, Druid, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import * as Duration from '@simulacrum/ruleset-dnd5e/duration'

const { ConstitutionSave, DexteritySave, IntelligenceSave, MovementSpeed, SpellSaveDC, StrengthSave, WisdomSave } = PlayerCharacteristics

export const AnimalShapes = Abilities.defineAbility('spell/animal-shapes', {
  name: 'Animal Shapes',
  universal: false,
  tags: [Spell, Rank8, Transmutation, Druid],
  actions: [
    Actions.action({
      name: 'Animal Shapes',
      description:
        '**Components:** V, S\n\nThe targets must be willing creatures you can see, and you can be one of them. You can choose a different form for each. On your later turns, you can take a Magic action to transform the targets again.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 30,
          count: Maths.Infinity,
          effects: [
            Actions.descriptive("It gains Temporary Hit Points equal to its Beast form's Hit Points."),
            Actions.condition('Animal Shapes', {
              duration: ActionDurations.hours(24),
              effects: [
                CharacterEffects.descriptive('It shape-shifts into a Large or smaller Beast of your choice with a Challenge Rating of 4 or lower.'),
                CharacterEffects.descriptive(
                  "The Beast's statistics replace its own, except for its creature type, Hit Points, Hit Point Dice, alignment, ability to communicate, and Intelligence, Wisdom, and Charisma scores."
                ),
                CharacterEffects.descriptive(
                  "Its actions are limited by the form's anatomy, and it can't cast spells. Its equipment melds into the form and can't be used."
                ),
                CharacterEffects.descriptive('The transformation ends early if it has no Temporary Hit Points left.'),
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
          ],
        }),
      ],
    }),
  ],
})

export const AntimagicField = Abilities.defineAbility('spell/antimagic-field', {
  name: 'Antimagic Field',
  universal: false,
  tags: [Spell, Rank8, Abjuration, Cleric, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Antimagic Field',
      description:
        "**Components:** V, S, M (iron filings)\n\nAn aura of antimagic surrounds you in a 10-foot Emanation. Dispel Magic has no effect on it, and the auras of different Antimagic Field spells don't nullify each other.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Antimagic Field', {
            duration: [Duration.Concentration, ActionDurations.hours(1)],
            effects: [
              CharacterEffects.descriptive(
                "No one can cast spells, take Magic actions, or create other magical effects in the aura, and those things can't target or otherwise affect anything inside it."
              ),
              CharacterEffects.descriptive("Magical properties of magic items don't work in the aura or on anything inside it."),
              CharacterEffects.descriptive("Areas of effect created by magic can't extend into the aura."),
              CharacterEffects.descriptive(
                'No one can teleport into or out of the aura or use planar travel there, and portals close temporarily while in it.'
              ),
              CharacterEffects.descriptive(
                "Ongoing spells in the aura are suppressed, except those cast by an Artifact or a deity. A suppressed effect doesn't function, but the time still counts against its duration."
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

const awayFromTheTarget = 'It must use its movement on its turns to get as far away from the target as possible by the safest route.'

const towardTheTarget =
  "It must use its movement on its turns to get as close to the target as possible by the safest route. While within 5 feet of the target, it can't willingly move away."

const immuneForAMinute = Actions.descriptive('It is immune to the effect for 1 minute, after which it can be affected again.')

export const AntipathySympathy = Abilities.defineAbility('spell/antipathy-sympathy', {
  name: 'Antipathy/Sympathy',
  universal: false,
  tags: [Spell, Rank8, Enchantment, Bard, Druid, Wizard],
  actions: [
    Actions.action({
      name: 'Antipathy/Sympathy',
      description:
        '**Components:** V, S, M (a mix of vinegar and honey)\n\nThe target must be Huge or smaller. Specify a kind of creature, such as red dragons, goblins, or vampires. Only creatures of that kind are affected, each making the save when it comes within 120 feet of the target.\n\nAn affected creature repeats the save only if it ends its turn more than 120 feet away from the target. A Charmed creature also does so when the target damages it. A creature that succeeds on any of these saves is immune to the effect for 1 minute.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [
        Actions.select({
          range: 60,
          targets: AnyCreature,
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.choose([
              {
                label: 'Antipathy',
                effects: [
                  Actions.select({
                    area: {
                      type: AreaShape.Sphere,
                      radius: 120,
                    },
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: WisdomSave,
                        defenderRolls: true,
                        outcomes: {
                          success: [
                            Actions.condition(Frightened, {
                              duration: [
                                ActionDurations.days(10),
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
                              effects: [CharacterEffects.descriptive(awayFromTheTarget)],
                            }),
                          ],
                          failure: [immuneForAMinute],
                        },
                      }),
                    ],
                  }),
                ],
              },
              {
                label: 'Sympathy',
                effects: [
                  Actions.select({
                    area: {
                      type: AreaShape.Sphere,
                      radius: 120,
                    },
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: WisdomSave,
                        defenderRolls: true,
                        outcomes: {
                          success: [
                            Actions.condition(Charmed, {
                              duration: [
                                ActionDurations.days(10),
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
                                ActionDurations.endsOn(
                                  {
                                    event: TriggerEvent.TakesDamage,
                                  },
                                  {
                                    offense: SpellSaveDC,
                                    defense: WisdomSave,
                                    defenderRolls: true,
                                  }
                                ),
                              ],
                              effects: [CharacterEffects.descriptive(towardTheTarget)],
                            }),
                          ],
                          failure: [immuneForAMinute],
                        },
                      }),
                    ],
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

export const Befuddlement = Abilities.defineAbility('spell/befuddlement', {
  name: 'Befuddlement',
  universal: false,
  tags: [Spell, Rank8, Enchantment, Bard, Druid, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Befuddlement',
      description: '**Components:** V, S, M (a key ring with no keys) · **Duration:** Instantaneous\n\nYou must be able to see the target.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 150,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: IntelligenceSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(10, 12), Psychic),
                  Actions.condition('Befuddlement', {
                    effects: [
                      CharacterEffects.descriptive("It can't cast spells or take the Magic action."),
                      CharacterEffects.descriptive('It repeats the save at the end of every 30 days, ending the effect on a success.'),
                      CharacterEffects.descriptive('Greater Restoration, Heal, or Wish also ends the effect.'),
                    ],
                  }),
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

export const Clone = Abilities.defineAbility('spell/clone', {
  name: 'Clone',
  universal: false,
  tags: [Spell, Rank8, Necromancy, Wizard],
  actions: [
    Actions.action({
      name: 'Clone',
      description:
        "**Range:** Touch · **Components:** V, S, M (a diamond worth 1,000+ GP, which the spell consumes, and a sealable vessel worth 2,000+ GP that is large enough to hold the creature being cloned) · **Duration:** Instantaneous\n\nTouch a creature or at least 1 cubic inch of its flesh. An inert duplicate forms inside the vessel and is fully grown after 120 days, at the creature's age or younger, as you choose. It stays inert and lasts indefinitely while the vessel is undisturbed.\n\nIf the creature dies after the clone is finished, its soul transfers to the clone, provided the soul is free and willing to return. The clone is physically identical and has the same personality, memories, and abilities, but none of the original's equipment. The original remains, if any, become inert and can't be revived.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [],
    }),
  ],
})

export const ControlWeather = Abilities.defineAbility('spell/control-weather', {
  name: 'Control Weather',
  universal: false,
  tags: [Spell, Rank8, Transmutation, Cleric, Druid, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Control Weather',
      description:
        "**Range:** Self · **Components:** V, S, M (burning incense) · **Duration:** Concentration, up to 8 hours\n\nYou control the weather within 5 miles of you. You must be outdoors to cast the spell, and it ends early if you go indoors.\n\nWhen you cast it, change the current precipitation, temperature, and wind, which the DM determines, each by one stage up or down. You can also change the wind's direction. The new conditions take effect after 1d4 × 10 minutes, and you can then change them again. When the spell ends, the weather gradually returns to normal.\n\n- **Precipitation:** 1 clear, 2 light clouds, 3 overcast or ground fog, 4 rain, hail, or snow, 5 torrential rain, driving hail, or blizzard.\n- **Temperature:** 1 heat wave, 2 hot, 3 warm, 4 cool, 5 cold, 6 freezing.\n- **Wind:** 1 calm, 2 moderate wind, 3 strong wind, 4 gale, 5 storm.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [],
    }),
  ],
})

export const Demiplane = Abilities.defineAbility('spell/demiplane', {
  name: 'Demiplane',
  universal: false,
  tags: [Spell, Rank8, Conjuration, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Demiplane',
      description:
        '**Components:** S\n\nYou create a shadowy Medium door on a flat solid surface you can see. It can be opened and closed, and leads to a demiplane: an empty room 30 feet in each dimension, made of wood or stone, as you choose.\n\nWhen the spell ends, the door vanishes. Objects inside the demiplane stay there. So do creatures, unless they choose to be shunted out as the door vanishes, landing Prone in the unoccupied spaces closest to where it was.\n\nEach casting can create a new demiplane or connect to one you made with this spell before. You can also connect to one that another creature made with this spell if you know its nature and contents.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the door',
          range: 60,
          duration: ActionDurations.hours(1),
        }),
      ],
    }),
  ],
})

export const DominateMonster = Abilities.defineAbility('spell/dominate-monster', {
  name: 'Dominate Monster',
  universal: false,
  tags: [Spell, Rank8, Enchantment, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Dominate Monster',
      description:
        '**Components:** V, S · **Duration:** Concentration, up to 1 hour\n\nYou must be able to see the target. It has Advantage on the first save if you or your allies are fighting it.\n\n**Higher-Level Slot:** with a level 9 slot, your Concentration can last up to 8 hours.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 60,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Charmed, {
                    duration: [
                      Duration.Concentration,
                      ActionDurations.hours(1),
                      ActionDurations.endsOn(
                        {
                          event: TriggerEvent.TakesDamage,
                        },
                        {
                          offense: SpellSaveDC,
                          defense: WisdomSave,
                          defenderRolls: true,
                        }
                      ),
                    ],
                    effects: [
                      CharacterEffects.descriptive('You have a telepathic link with it while you are on the same plane of existence.'),
                      CharacterEffects.descriptive(
                        'On your turn, you can give it commands through the link (no action required), such as whom to attack or where to move. It does its best to obey on its turn. When it has finished an order and has no other, it acts as it likes, focusing on protecting itself.'
                      ),
                      CharacterEffects.descriptive('You can command it to take a Reaction, but must take your own Reaction to do so.'),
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

const tremor = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: DexteritySave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.condition(Prone), Actions.descriptive('Its Concentration is broken.')],
    failure: [],
  },
})

export const Earthquake = Abilities.defineAbility('spell/earthquake', {
  name: 'Earthquake',
  universal: false,
  tags: [Spell, Rank8, Transmutation, Cleric, Druid, Sorcerer, Concentration],
  actions: [
    Actions.action({
      name: 'Earthquake',
      description:
        "**Components:** V, S, M (a fractured rock)\n\nThe point must be on the ground, where you can see it. The area is a circle of ground, which becomes Difficult Terrain. The ongoing effect happens at the end of each of your turns, and only creatures on the ground are affected. You can also cause the following:\n\n- **Fissures:** at the end of the turn you cast the spell, 1d6 fissures open where you choose in the area, but not under structures. Each is 1d10 × 10 feet deep and 10 feet wide, and runs from one edge of the area to another. A creature in the same space as a fissure must succeed on a Dexterity saving throw or fall in. On a success, it moves with the fissure's edge as it opens.\n- **Structures:** the tremor deals 50 Bludgeoning damage to each structure in contact with the ground in the area when you cast the spell and at the end of each of your turns. A structure that drops to 0 Hit Points collapses. Each creature within a distance equal to half its height makes a Dexterity saving throw. On a failure, it takes 12d6 Bludgeoning damage, is Prone, and is buried in the rubble, needing a DC 20 Strength (Athletics) check as an action to escape. On a success, it takes half as much damage only.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the tremor',
          range: 500,
          area: {
            type: AreaShape.Sphere,
            radius: 100,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [tremor],
          ongoingEffects: [tremor],
        }),
      ],
    }),
  ],
})

export const Glibness = Abilities.defineAbility('spell/glibness', {
  name: 'Glibness',
  universal: false,
  tags: [Spell, Rank8, Enchantment, Bard, Warlock],
  actions: [
    Actions.action({
      name: 'Glibness',
      description: '**Components:** V',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Glibness', {
            duration: ActionDurations.hours(1),
            effects: [
              CharacterEffects.descriptive('When you make a Charisma check, you can replace the number you roll with a 15.'),
              CharacterEffects.descriptive('Magic that would determine whether you are telling the truth indicates that you are, whatever you say.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const HolyAura = Abilities.defineAbility('spell/holy-aura', {
  name: 'Holy Aura',
  universal: false,
  tags: [Spell, Rank8, Abjuration, Cleric, Concentration],
  actions: [
    Actions.action({
      name: 'Holy Aura',
      description:
        '**Components:** V, S, M (a reliquary worth 1,000+ GP)\n\nYou emit an aura in a 30-foot Emanation that moves with you. You can be one of the chosen creatures. Each benefits only while in the aura.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          count: Maths.Infinity,
          effects: [
            Actions.condition('Holy Aura', {
              duration: [Duration.Concentration, ActionDurations.minutes(1)],
              effects: [
                CharacterEffects.descriptive('It has Advantage on all saving throws.'),
                CharacterEffects.descriptive('Other creatures have Disadvantage on attack rolls against it.'),
              ],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.HitByAttack,
                  source: {
                    tags: [Melee],
                  },
                  requirement: 'The attacker is a Fiend or an Undead.',
                  effects: [
                    Actions.on(ActionRole.Object, [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: ConstitutionSave,
                        defenderRolls: true,
                        outcomes: {
                          success: [
                            Actions.condition(Blinded, {
                              duration: ActionDurations.rounds(1, {
                                boundary: TurnBoundary.TurnEnd,
                                of: ActionRole.Bearer,
                              }),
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
          ],
        }),
      ],
    }),
  ],
})

const incendiarySave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: DexteritySave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.damage(RandomExpressions.dice(10, 8), Fire)],
    failure: [Actions.damage(Actions.half(TestDamage))],
  },
})

export const IncendiaryCloud = Abilities.defineAbility('spell/incendiary-cloud', {
  name: 'Incendiary Cloud',
  universal: false,
  tags: [Spell, Rank8, Conjuration, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Incendiary Cloud',
      description:
        '**Components:** V, S\n\nA swirling cloud of embers and smoke makes the area Heavily Obscured. A strong wind, such as that of Gust of Wind, disperses it and ends the spell. The ongoing effect applies to a creature when the cloud moves into its space and when it enters the cloud or ends its turn there. A creature makes this save only once per turn.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the cloud',
          range: 150,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [incendiarySave],
          ongoingEffects: [incendiarySave],
          actions: [
            Actions.action({
              name: 'Drift',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.TurnStart,
                subject: ActionRole.Self,
              },
              effects: [Actions.on(ActionRole.Bearer, [Actions.descriptive('The cloud moves 10 feet away from you in a direction you choose.')])],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Maze = Abilities.defineAbility('spell/maze', {
  name: 'Maze',
  universal: false,
  tags: [Spell, Rank8, Conjuration, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Maze',
      description: '**Components:** V, S\n\nYou must be able to see the target.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 60,
          effects: [
            Actions.condition('Maze', {
              duration: [Duration.Concentration, ActionDurations.minutes(10)],
              effects: [CharacterEffects.descriptive('It is banished to a labyrinthine demiplane.')],
              actions: [
                Actions.action({
                  name: 'Escape',
                  class: ActionClass.Action,
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                  ],
                  effects: [
                    Actions.descriptive(
                      'The affected creature takes the Study action to make a DC 20 Intelligence (Investigation) check. On a success, it escapes, and the spell ends.'
                    ),
                  ],
                }),
              ],
              endEffects: [Actions.descriptive('It reappears in the space it left or, if that is occupied, in the nearest unoccupied space.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MindBlank = Abilities.defineAbility('spell/mind-blank', {
  name: 'Mind Blank',
  universal: false,
  tags: [Spell, Rank8, Abjuration, Bard, Wizard],
  actions: [
    Actions.action({
      name: 'Mind Blank',
      description: '**Range:** Touch · **Components:** V, S\n\nThe target must be willing.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: TouchRange,
          targets: AnyCreature,
          effects: [
            Actions.condition('Mind Blank', {
              duration: ActionDurations.hours(24),
              effects: [
                CharacterEffects.descriptive('It has Immunity to Psychic damage and the Charmed condition.'),
                CharacterEffects.descriptive(
                  'It is unaffected by anything that would sense its emotions or alignment, read its thoughts, or magically detect its location.'
                ),
                CharacterEffects.descriptive('No spell, not even Wish, can gather information about it, observe it remotely, or control its mind.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const PowerWordStun = Abilities.defineAbility('spell/power-word-stun', {
  name: 'Power Word Stun',
  universal: false,
  tags: [Spell, Rank8, Enchantment, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Power Word Stun',
      description: '**Components:** V · **Duration:** Instantaneous\n\nYou must be able to see the target.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 60,
          effects: [
            Actions.when(
              Expressions.descriptive(
                'the target has 150 Hit Points or fewer',
                Expressions.lessThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 150)
              ),
              [
                Actions.condition(Stunned, {
                  duration: ActionDurations.endsOn(
                    {
                      event: 'TurnEnd',
                    },
                    {
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: ConstitutionSave,
                      defenderRolls: true,
                    }
                  ),
                }),
              ],
              {
                otherwise: [
                  Actions.condition('Power Word Stun', {
                    duration: untilStartOfYourNextTurn,
                    effects: [CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.set(0)))],
                  }),
                ],
              }
            ),
          ],
        }),
      ],
    }),
  ],
})

export const Sunburst = Abilities.defineAbility('spell/sunburst', {
  name: 'Sunburst',
  universal: false,
  tags: [Spell, Rank8, Evocation, Cleric, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Sunburst',
      description:
        '**Components:** V, S, M (a piece of sunstone) · **Duration:** Instantaneous\n\nBrilliant sunlight flashes in the area, dispelling any Darkness there that was created by a spell.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 150,
          area: {
            type: AreaShape.Sphere,
            radius: 60,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(12, 6), Radiant),
                  Actions.condition(Blinded, {
                    duration: [
                      ActionDurations.minutes(1),
                      ActionDurations.endsOn(
                        {
                          event: 'TurnEnd',
                        },
                        {
                          offense: PlayerCharacteristics.SpellSaveDC,
                          defense: ConstitutionSave,
                          defenderRolls: true,
                        }
                      ),
                    ],
                  }),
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

export const Telepathy = Abilities.defineAbility('spell/telepathy', {
  name: 'Telepathy',
  universal: false,
  tags: [Spell, Rank8, Divination, Wizard],
  actions: [
    Actions.action({
      name: 'Telepathy',
      description:
        '**Range:** Unlimited · **Components:** V, S, M (a pair of linked silver rings)\n\nThe target must be willing and familiar to you. It can be anywhere on the same plane of existence as you, and the spell ends if you are no longer on the same plane.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: Maths.Infinity,
          effects: [
            Actions.condition('Telepathy', {
              duration: ActionDurations.hours(24),
              effects: [
                CharacterEffects.descriptive(
                  'You and it can instantly share words, images, sounds, and other sensory messages. It recognizes you as the one it is communicating with.'
                ),
                CharacterEffects.descriptive('It understands the meaning of your words and any sensory messages you send.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Tsunami = Abilities.defineAbility('spell/tsunami', {
  name: 'Tsunami',
  universal: false,
  tags: [Spell, Rank8, Conjuration, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Tsunami',
      description:
        '**Range:** 1 mile · **Components:** V, S\n\nThe wall of water is up to 300 feet long, 300 feet high, and 50 feet thick.\n\nThe ongoing effect happens when the wall moves, to any Huge or smaller creature inside it or whose space it enters. A creature can take this damage only once per round. At the end of each turn the wall moves, its height drops by 50 feet and the damage it deals on later rounds drops by 1d10. The spell ends when its height reaches 0.\n\nA creature caught in the wall can move by swimming, but must succeed on a Strength (Athletics) check against your spell save DC to move at all. A creature that moves out of the wall falls to the ground.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.zone({
          name: 'the wall of water',
          range: 5280,
          area: {
            type: AreaShape.Line,
            length: 300,
            width: 50,
          },
          duration: [Duration.Concentration, ActionDurations.rounds(6)],
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(6, 10), Bludgeoning)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
          ongoingEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(5, 10), Bludgeoning)],
                failure: [],
              },
            }),
          ],
          actions: [
            Actions.action({
              name: 'Advance',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.TurnStart,
                subject: ActionRole.Self,
                requirement: 'The wall has already appeared.',
              },
              effects: [
                Actions.on(ActionRole.Bearer, [Actions.descriptive('The wall moves 50 feet away from you, along with any creatures in it.')]),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const AllRank8Spells = [
  AnimalShapes,
  AntimagicField,
  AntipathySympathy,
  Befuddlement,
  Clone,
  ControlWeather,
  Demiplane,
  DominateMonster,
  Earthquake,
  Glibness,
  HolyAura,
  IncendiaryCloud,
  Maze,
  MindBlank,
  PowerWordStun,
  Sunburst,
  Telepathy,
  Tsunami,
]
