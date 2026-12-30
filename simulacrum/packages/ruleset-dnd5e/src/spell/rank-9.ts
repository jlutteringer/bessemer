import { ActionDurations, Actions, CharacterEffects, Abilities } from '@simulacrum/ruleset'
import { Maths } from '@bessemer/cornerstone'
import { Expressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRole, TargetType, TestDamage, TouchRange, TriggerEvent, TurnBoundary } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Charmed, Deafened, Frightened, Paralyzed, Poisoned, Restrained, Stunned, Unconscious } from '@simulacrum/ruleset-dnd5e/condition'
import { Acid, Bludgeoning, Cold, Fire, Lightning, Poison, Psychic, Thunder } from '@simulacrum/ruleset-dnd5e/damage-type'
import { HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import {
  Abjuration,
  AnyCreature,
  Conjuration,
  Divination,
  Enchantment,
  Evocation,
  Illusion,
  Necromancy,
  Transmutation,
  Spell,
  Rank9,
  Concentration,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Bard, Cleric, Druid, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import * as Duration from '@simulacrum/ruleset-dnd5e/duration'

const { ConstitutionSave, DexteritySave, WisdomSave } = PlayerCharacteristics

const oneMile = 5280

const allHitPoints = Actions.gainResource(
  HitPointResourcePool,
  Expressions.descriptive<number>('all its', Expressions.variable<number>('missing-hit-points'))
)

export const AstralProjection = Abilities.defineAbility('spell/astral-projection', {
  name: 'Astral Projection',
  universal: false,
  tags: [Spell, Rank9, Necromancy, Cleric, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Astral Projection',
      description:
        "**Components:** V, S, M (for each of the spell's targets, one jacinth worth 1,000+ GP and one silver bar worth 100+ GP, all of which the spell consumes) · **Duration:** Until dispelled\n\nYou and the willing targets project your astral bodies into the Astral Plane; everything below applies to you too. The spell ends instantly if you are already on that plane, and ends for everyone if you take a Magic action to dismiss it.\n\n- **Astral form:** it replicates the target's body, game statistics, and possessions, and can travel through the Astral Plane. A silvery cord trails from between its shoulder blades, fading from view after 1 foot. If an effect that says it cuts the cord does so, both the body and the astral form die.\n- **Leaving the plane:** the moment an astral form leaves the Astral Plane, the target's body and possessions travel along the cord, and it re-enters its body on the new plane.\n- **Separate harm:** damage and other effects on the astral form don't affect the body, and vice versa. If either drops to 0 Hit Points, the spell ends for that target.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [
        Actions.select({
          range: 10,
          count: 8,
          effects: [
            Actions.condition('Astral Projection', {
              duration: ActionDurations.unlimited(),
              effects: [
                CharacterEffects.descriptive(
                  "Its body stays behind in suspended animation: it is Unconscious, doesn't need food or air, and doesn't age."
                ),
                CharacterEffects.descriptive('It acts through its astral form.'),
              ],
              endEffects: [Actions.descriptive("If it isn't dead, it reappears in its body and leaves suspended animation.")],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Foresight = Abilities.defineAbility('spell/foresight', {
  name: 'Foresight',
  universal: false,
  tags: [Spell, Rank9, Divination, Bard, Druid, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Foresight',
      description:
        '**Range:** Touch · **Components:** V, S, M (a hummingbird feather)\n\nThe target must be willing. The spell ends early if you cast it again.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.select({
          range: TouchRange,
          targets: AnyCreature,
          effects: [
            Actions.condition('Foresight', {
              duration: ActionDurations.hours(8),
              effects: [
                CharacterEffects.descriptive('It has Advantage on D20 Tests.'),
                CharacterEffects.descriptive('Other creatures have Disadvantage on attack rolls against it.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Gate = Abilities.defineAbility('spell/gate', {
  name: 'Gate',
  universal: false,
  tags: [Spell, Rank9, Conjuration, Cleric, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Gate',
      description:
        '**Components:** V, S, M (a diamond worth 5,000+ GP)\n\nThe portal links an unoccupied space you can see to a precise location on a different plane of existence, which is visible through it. It is a circular opening 5 to 20 feet in diameter, facing any direction you choose. It has a front and a back on each plane. Anything that moves through its front is instantly transported to the other plane, appearing in the unoccupied space nearest to the portal. Deities and other planar rulers can prevent such portals from opening in their presence or their domains.\n\nWhen you cast the spell, you can speak the name of a specific creature (not a pseudonym, title, or nickname). If it is on a different plane from yours, the portal opens next to it and transports it to the nearest unoccupied space on your side. You gain no special power over it, and it acts as the DM sees fit.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the portal',
          range: 60,
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
        }),
      ],
    }),
  ],
})

export const Imprisonment = Abilities.defineAbility('spell/imprisonment', {
  name: 'Imprisonment',
  universal: false,
  tags: [Spell, Rank9, Abjuration, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Imprisonment',
      description:
        '**Components:** V, S, M (a statuette of the target worth 5,000+ GP) · **Duration:** Until dispelled\n\nYou must be able to see the target. When you cast the spell, specify an observable action that will end it, such as someone making a particular offering or defeating a specific monster. The DM must agree that it has a high likelihood of happening within the next decade.\n\nDispel Magic can end the spell only if cast with a level 9 slot on either the prison or the component used to create it.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Imprisonment', {
                    duration: ActionDurations.unlimited(),
                    effects: [
                      CharacterEffects.descriptive("It doesn't need to breathe, eat, or drink, and doesn't age."),
                      CharacterEffects.descriptive("Divination spells can't locate or perceive it, and it can't teleport."),
                    ],
                  }),
                  Actions.choose([
                    {
                      label: 'Burial',
                      effects: [
                        Actions.descriptive(
                          'It is entombed beneath the earth in a globe of magical force just large enough to hold it. Nothing can pass into or out of the globe.'
                        ),
                      ],
                    },
                    {
                      label: 'Chaining',
                      effects: [
                        Actions.condition(Restrained, {
                          duration: ActionDurations.unlimited(),
                          effects: [
                            CharacterEffects.descriptive("Chains rooted in the ground hold it in place, and it can't be moved by any means."),
                          ],
                        }),
                      ],
                    },
                    {
                      label: 'Hedged Prison',
                      effects: [
                        Actions.descriptive(
                          'It is trapped in a demiplane warded against teleportation and planar travel, such as a labyrinth, cage, or tower of your choice.'
                        ),
                      ],
                    },
                    {
                      label: 'Minimus Containment',
                      effects: [
                        Actions.descriptive(
                          'It becomes 1 inch tall and is trapped inside an indestructible gemstone or similar object. Light can pass through, so it can see out and others can see in, but nothing else can by any means.'
                        ),
                      ],
                    },
                    {
                      label: 'Slumber',
                      effects: [
                        Actions.condition(Unconscious, {
                          duration: ActionDurations.unlimited(),
                          effects: [CharacterEffects.descriptive("It can't be awoken.")],
                        }),
                      ],
                    },
                  ]),
                ],
                failure: [Actions.descriptive('It is immune to this spell for the next 24 hours.')],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MassHeal = Abilities.defineAbility('spell/mass-heal', {
  name: 'Mass Heal',
  universal: false,
  tags: [Spell, Rank9, Abjuration, Cleric],
  actions: [
    Actions.action({
      name: 'Mass Heal',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nYou restore up to 700 Hit Points in total, divided as you choose among creatures you can see. You can be one of them.',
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
          count: Maths.Infinity,
          effects: [
            Actions.gainResource(
              HitPointResourcePool,
              Expressions.descriptive<number>('its share of the', Expressions.variable<number>('mass-heal-share'))
            ),
            Actions.end({
              filter: [Blinded, Deafened, Poisoned],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MeteorSwarm = Abilities.defineAbility('spell/meteor-swarm', {
  name: 'Meteor Swarm',
  universal: false,
  tags: [Spell, Rank9, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Meteor Swarm',
      description:
        "**Range:** 1 mile · **Components:** V, S · **Duration:** Instantaneous\n\nChoose four different points you can see within range, each the center of its own Sphere. A creature in more than one Sphere is affected only once.\n\nA nonmagical object in the area that isn't being worn or carried also takes the damage, and starts burning if it's flammable.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: oneMile,
          area: {
            type: AreaShape.Sphere,
            radius: 40,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(20, 6), Fire), Actions.damage(RandomExpressions.dice(20, 6), Bludgeoning)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const PowerWordHeal = Abilities.defineAbility('spell/power-word-heal', {
  name: 'Power Word Heal',
  universal: false,
  tags: [Spell, Rank9, Enchantment, Bard, Cleric],
  actions: [
    Actions.action({
      name: 'Power Word Heal',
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
          targets: AnyCreature,
          effects: [
            allHitPoints,
            Actions.end({
              filter: [Charmed, Frightened, Paralyzed, Poisoned, Stunned],
            }),
            Actions.descriptive('If it is Prone, it can use its Reaction to stand up.'),
          ],
        }),
      ],
    }),
  ],
})

export const PowerWordKill = Abilities.defineAbility('spell/power-word-kill', {
  name: 'Power Word Kill',
  universal: false,
  tags: [Spell, Rank9, Enchantment, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Power Word Kill',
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
                'the target has 100 Hit Points or fewer',
                Expressions.lessThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 100)
              ),
              [Actions.descriptive('It dies.')],
              {
                otherwise: [Actions.damage(RandomExpressions.dice(12, 12), Psychic)],
              }
            ),
          ],
        }),
      ],
    }),
  ],
})

export const PrismaticWall = Abilities.defineAbility('spell/prismatic-wall', {
  name: 'Prismatic Wall',
  universal: false,
  tags: [Spell, Rank9, Abjuration, Bard, Wizard],
  actions: [
    Actions.action({
      name: 'Prismatic Wall',
      description:
        "**Components:** V, S\n\nA shimmering, opaque, vertical wall of light is centered on the point: up to 90 feet long, 30 feet high, and 1 inch thick, or a globe up to 30 feet in diameter. If you place it in a creature's space, the spell ends instantly without effect. It sheds Bright Light within 100 feet and Dim Light for 100 feet more.\n\nYou and creatures you designate when you cast the spell can pass through and be near the wall without harm.\n\nThe wall has AC 10 and seven layers. A creature that reaches into or passes through it does so one layer at a time, making a save for each. The layers can be destroyed one at a time, in order from red to violet, by the means given for each, and a destroyed layer is gone for the duration. Antimagic Field has no effect on the wall, and Dispel Magic can affect only the violet layer.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the wall',
          range: 60,
          duration: ActionDurations.minutes(10),
          actions: [
            Actions.action({
              name: 'Blinding Light',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.TurnStart,
                subject: {
                  targets: ['Ally', 'Enemy'],
                },
                requirement: 'It can see the wall and is within 20 feet of it. This also happens when it moves within 20 feet.',
              },
              effects: [
                Actions.on(ActionRole.Subject, [
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: ConstitutionSave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.condition(Blinded, {
                          duration: ActionDurations.minutes(1),
                        }),
                      ],
                      failure: [],
                    },
                  }),
                ]),
              ],
            }),
            Actions.action({
              name: 'Prismatic Layers',
              class: ActionClass.Free,
              requirement: 'A creature reaches into or passes through the wall.',
              effects: [
                Actions.on(ActionRole.Subject, [
                  Actions.descriptive(
                    "**Red.** Nonmagical ranged attacks can't pass through this layer. It is destroyed if it takes at least 25 Cold damage."
                  ),
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [Actions.damage(RandomExpressions.dice(12, 6), Fire)],
                      failure: [Actions.damage(Actions.half(TestDamage))],
                    },
                  }),
                  Actions.descriptive(
                    "**Orange.** Magical ranged attacks can't pass through this layer. It is destroyed by a strong wind, such as that of Gust of Wind."
                  ),
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [Actions.damage(RandomExpressions.dice(12, 6), Acid)],
                      failure: [Actions.damage(Actions.half(TestDamage))],
                    },
                  }),
                  Actions.descriptive('**Yellow.** This layer is destroyed if it takes at least 60 Force damage.'),
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [Actions.damage(RandomExpressions.dice(12, 6), Lightning)],
                      failure: [Actions.damage(Actions.half(TestDamage))],
                    },
                  }),
                  Actions.descriptive(
                    '**Green.** This layer is destroyed by Passwall, or another spell of equal or greater level that can open a portal on a solid surface.'
                  ),
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [Actions.damage(RandomExpressions.dice(12, 6), Poison)],
                      failure: [Actions.damage(Actions.half(TestDamage))],
                    },
                  }),
                  Actions.descriptive('**Blue.** This layer is destroyed if it takes at least 25 Fire damage.'),
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [Actions.damage(RandomExpressions.dice(12, 6), Cold)],
                      failure: [Actions.damage(Actions.half(TestDamage))],
                    },
                  }),
                  Actions.descriptive(
                    "**Indigo.** Spells can't be cast through this layer. It is destroyed by Bright Light shed by the Daylight spell."
                  ),
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.condition(Restrained, {
                          effects: [
                            CharacterEffects.descriptive(
                              'It makes a Constitution saving throw at the end of each of its turns until it has three successes or three failures, not necessarily in a row. On the third success, the condition ends. On the third failure, it is Petrified until freed by an effect such as Greater Restoration.'
                            ),
                          ],
                        }),
                      ],
                      failure: [],
                    },
                  }),
                  Actions.descriptive('**Violet.** This layer is destroyed by Dispel Magic.'),
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.condition(Blinded, {
                          duration: ActionDurations.rounds(1, {
                            boundary: TurnBoundary.TurnStart,
                          }),
                          endEffects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: WisdomSave,
                              defenderRolls: true,
                              outcomes: {
                                success: [Actions.descriptive("It teleports to another plane of existence (DM's choice).")],
                                failure: [],
                              },
                            }),
                          ],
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
})

export const Shapechange = Abilities.defineAbility('spell/shapechange', {
  name: 'Shapechange',
  universal: false,
  tags: [Spell, Rank9, Transmutation, Druid, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Shapechange',
      description:
        '**Components:** V, S, M (a jade circlet worth 1,500+ GP)\n\nThe form must be a creature of a sort you have seen before, with a Challenge Rating no higher than your level or Challenge Rating, and not a Construct or an Undead.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.descriptive("When you shape-shift, you gain Temporary Hit Points equal to the form's Hit Points."),
          Actions.condition('Shapechange', {
            duration: [Duration.Concentration, ActionDurations.hours(1)],
            effects: [
              CharacterEffects.descriptive(
                "The form's stat block replaces your game statistics, but you keep your creature type, alignment, personality, Intelligence, Wisdom, and Charisma scores, Hit Points, Hit Point Dice, proficiencies, and ability to communicate. You also keep the Spellcasting feature if you have it."
              ),
              CharacterEffects.descriptive(
                'You decide whether your equipment drops to the ground or changes in size and shape to fit the form while you are in it.'
              ),
              CharacterEffects.descriptive('The spell ends early if you have no Temporary Hit Points left.'),
            ],
            actions: [
              Actions.action({
                name: 'Change Form',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [Actions.descriptive('You shape-shift into a different eligible form.')],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const StormOfVengeance = Abilities.defineAbility('spell/storm-of-vengeance', {
  name: 'Storm of Vengeance',
  universal: false,
  tags: [Spell, Rank9, Conjuration, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Storm of Vengeance',
      description:
        '**Range:** 1 mile · **Components:** V, S\n\nA churning storm cloud spreads over the area, affecting what is beneath it. The turns below count from the one on which you cast the spell.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the storm',
          range: oneMile,
          area: {
            type: AreaShape.Sphere,
            radius: 300,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(2, 6), Thunder),
                  Actions.condition(Deafened, {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                  }),
                ],
                failure: [],
              },
            }),
          ],
          actions: [
            Actions.action({
              name: 'Turn 2: Acidic Rain',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.TurnStart,
                subject: ActionRole.Self,
              },
              effects: [
                Actions.select({
                  from: ActionRole.Bearer,
                  area: {
                    type: AreaShape.Sphere,
                    radius: 300,
                  },
                  types: [TargetType.Creature, TargetType.Object],
                  effects: [Actions.damage(RandomExpressions.dice(4, 6), Acid)],
                }),
              ],
            }),
            Actions.action({
              name: 'Turn 3: Lightning',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.TurnStart,
                subject: ActionRole.Self,
              },
              effects: [
                Actions.select({
                  from: ActionRole.Bearer,
                  range: 300,
                  count: 6,
                  types: [TargetType.Creature, TargetType.Object],
                  effects: [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: DexteritySave,
                      defenderRolls: true,
                      outcomes: {
                        success: [Actions.damage(RandomExpressions.dice(10, 6), Lightning)],
                        failure: [Actions.damage(Actions.half(TestDamage))],
                      },
                    }),
                  ],
                }),
              ],
            }),
            Actions.action({
              name: 'Turn 4: Hail',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.TurnStart,
                subject: ActionRole.Self,
              },
              effects: [
                Actions.select({
                  from: ActionRole.Bearer,
                  area: {
                    type: AreaShape.Sphere,
                    radius: 300,
                  },
                  types: [TargetType.Creature],
                  effects: [Actions.damage(RandomExpressions.dice(2, 6), Bludgeoning)],
                }),
              ],
            }),
            Actions.action({
              name: 'Turns 5–10: Gusts and Freezing Rain',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.TurnStart,
                subject: ActionRole.Self,
              },
              effects: [
                Actions.select({
                  from: ActionRole.Bearer,
                  area: {
                    type: AreaShape.Sphere,
                    radius: 300,
                  },
                  types: [TargetType.Creature],
                  effects: [Actions.damage(RandomExpressions.dice(1, 6), Cold)],
                }),
                Actions.descriptive(
                  'Until the spell ends, the area is Difficult Terrain and Heavily Obscured, ranged attacks with weapons are impossible there, and strong wind blows through it.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const TimeStop = Abilities.defineAbility('spell/time-stop', {
  name: 'Time Stop',
  universal: false,
  tags: [Spell, Rank9, Transmutation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Time Stop',
      description:
        '**Range:** Self · **Components:** V · **Duration:** Instantaneous\n\nNo time passes for other creatures while you take 1d4 + 1 turns in a row, during which you can use actions and move as normal.\n\nThe spell ends if an action you use during this period, or an effect you create during it, affects a creature other than you or an object being worn or carried by someone else. It also ends if you move more than 1,000 feet from where you cast it.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [],
    }),
  ],
})

export const TruePolymorph = Abilities.defineAbility('spell/true-polymorph', {
  name: 'True Polymorph',
  universal: false,
  tags: [Spell, Rank9, Transmutation, Bard, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'True Polymorph',
      description:
        '**Components:** V, S, M (a drop of mercury, a dollop of gum arabic, and a wisp of smoke)\n\nYou must be able to see the target. An object must be nonmagical and neither worn nor carried. Only an unwilling creature makes the save.\n\nThe transformation ends early if the target dies or is destroyed. If you maintain Concentration for the full duration, it lasts until dispelled.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.choose([
          {
            label: 'Creature',
            effects: [
              Actions.select({
                range: 30,
                targets: AnyCreature,
                effects: [
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: WisdomSave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.choose([
                          {
                            effects: [
                              Actions.condition('Creature into Creature', {
                                duration: [Duration.Concentration, ActionDurations.hours(1)],
                                effects: [
                                  CharacterEffects.descriptive(
                                    'It becomes any kind of creature you choose with a Challenge Rating no higher than its own Challenge Rating or level.'
                                  ),
                                  CharacterEffects.descriptive(
                                    "The new form's stat block replaces its game statistics, but it keeps its Hit Points, Hit Point Dice, alignment, and personality."
                                  ),
                                  CharacterEffects.descriptive(
                                    "It gains Temporary Hit Points equal to the new form's Hit Points. The spell ends early on it if it has none left."
                                  ),
                                  CharacterEffects.descriptive("Its actions are limited by the form's anatomy, and it can't speak or cast spells."),
                                  CharacterEffects.descriptive("Its gear melds into the form, and it can't use or otherwise benefit from any of it."),
                                ],
                              }),
                            ],
                          },
                          {
                            effects: [
                              Actions.condition('Creature into Object', {
                                duration: [Duration.Concentration, ActionDurations.hours(1)],
                                effects: [
                                  CharacterEffects.descriptive(
                                    'It becomes a nonmagical object no larger than its own size, along with whatever it is wearing and carrying.'
                                  ),
                                  CharacterEffects.descriptive(
                                    "Its statistics become the object's. When the spell ends and it returns to normal, it has no memory of its time in this form."
                                  ),
                                ],
                              }),
                            ],
                          },
                        ]),
                      ],
                      failure: [],
                    },
                  }),
                ],
              }),
            ],
          },
          {
            label: 'Object',
            effects: [
              Actions.select({
                range: 30,
                types: [TargetType.Object],
                effects: [
                  Actions.condition('Object into Creature', {
                    duration: [Duration.Concentration, ActionDurations.hours(1)],
                    effects: [
                      CharacterEffects.descriptive(
                        "It becomes any kind of creature with a Challenge Rating of 9 or lower that is no larger than the object's size."
                      ),
                      CharacterEffects.descriptive(
                        'It is Friendly to you and your allies. In combat, it takes its turns immediately after yours and obeys your commands.'
                      ),
                      CharacterEffects.descriptive(
                        'If the spell lasts more than an hour, you no longer control it. It might stay Friendly to you, depending on how you have treated it.'
                      ),
                    ],
                  }),
                ],
              }),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const TrueResurrection = Abilities.defineAbility('spell/true-resurrection', {
  name: 'True Resurrection',
  universal: false,
  tags: [Spell, Rank9, Necromancy, Cleric, Druid],
  actions: [
    Actions.action({
      name: 'True Resurrection',
      description:
        "**Range:** Touch · **Components:** V, S, M (diamonds worth 25,000+ GP, which the spell consumes) · **Duration:** Instantaneous\n\nThe target must have been dead for no longer than 200 years and have died of anything except old age. If its body no longer exists, the spell can provide a new one: you must speak the creature's name, and it appears in an unoccupied space you choose within 10 feet of you.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [
        Actions.select({
          range: TouchRange,
          effects: [
            Actions.descriptive('It returns to life.'),
            allHitPoints,
            Actions.descriptive(
              'Its wounds close, any poison is neutralized, magical contagions are cured, curses that affected it when it died are lifted, and damaged or missing organs and limbs are replaced.'
            ),
            Actions.descriptive('If it was Undead, it is restored to its non-Undead form.'),
          ],
        }),
      ],
    }),
  ],
})

export const Weird = Abilities.defineAbility('spell/weird', {
  name: 'Weird',
  universal: false,
  tags: [Spell, Rank9, Illusion, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Weird',
      description: '**Components:** V, S',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 120,
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          count: Maths.Infinity,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(10, 10), Psychic),
                  Actions.condition(Frightened, {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.TurnEnd,
                        effects: [
                          Actions.test({
                            offense: PlayerCharacteristics.SpellSaveDC,
                            defense: WisdomSave,
                            defenderRolls: true,
                            outcomes: {
                              success: [Actions.damage(RandomExpressions.dice(5, 10), Psychic)],
                              failure: [Actions.expire()],
                            },
                          }),
                        ],
                      }),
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

export const Wish = Abilities.defineAbility('spell/wish', {
  name: 'Wish',
  universal: false,
  tags: [Spell, Rank9, Conjuration, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Wish',
      description:
        "**Range:** Self · **Components:** V · **Duration:** Instantaneous\n\nYou alter reality by speaking aloud.\n\n**Reshaping reality:** state your wish to the DM as precisely as possible. The greater the wish, the likelier it is that something goes wrong: the spell might fail, achieve only part of what you want, or have an unforeseen consequence because of your wording. For example, wishing a villain dead might move you to a time when they no longer live, and wishing for a Legendary magic item or an Artifact might transport you to its owner. A wish that affects a whole community, region, or world is likely to attract powerful foes, and a god's servants might step in against one that affects their god. A wish that would undo the multiverse, threaten the City of Sigil, or affect the Lady of Pain fails.\n\n**Stress:** using Wish for anything other than duplicating a spell weakens you.\n\n- Until you finish a Long Rest, you take 1d10 Necrotic damage per level of each spell you cast. This damage can't be reduced or prevented in any way.\n- Your Strength score becomes 3 for 2d4 days. Each of those days that you spend resting, with nothing more than light activity, shortens the remaining time by 2 days.\n- There is a 33 percent chance that you can never cast Wish again.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.choose([
          {
            label: 'Duplicate a Spell',
            effects: [
              Actions.descriptive(
                "You produce the effect of any other spell of level 8 or lower. It simply takes effect, and you don't need to meet its requirements, including costly components."
              ),
            ],
          },
          {
            label: 'Object Creation',
            effects: [
              Actions.descriptive(
                "You create one object worth up to 25,000 GP that isn't a magic item. It is no more than 300 feet in any dimension and appears in an unoccupied space you can see on the ground."
              ),
            ],
          },
          {
            label: 'Instant Health',
            effects: [
              Actions.descriptive(
                'You and up to twenty creatures you can see regain all Hit Points, and all effects on them that are listed in the Greater Restoration spell end.'
              ),
            ],
          },
          {
            label: 'Resistance',
            effects: [Actions.descriptive('Up to ten creatures you can see permanently gain Resistance to one damage type of your choice.')],
          },
          {
            label: 'Spell Immunity',
            effects: [Actions.descriptive('Up to ten creatures you can see are immune to a single spell or other magical effect for 8 hours.')],
          },
          {
            label: 'Sudden Learning',
            effects: [
              Actions.descriptive(
                "You replace one of your feats with another you are eligible for, losing the old feat's benefits and gaining the new one's. You can't replace a feat that is a prerequisite for any of your other feats or features."
              ),
            ],
          },
          {
            label: 'Roll Redo',
            effects: [
              Actions.descriptive(
                'You undo a single recent event by forcing a reroll of any die roll made within the last round, including your last turn. You can give the reroll Advantage or Disadvantage, and you choose whether to use it or the original roll.'
              ),
            ],
          },
          {
            label: 'Reshape Reality',
            effects: [Actions.descriptive('You wish for something else. The DM has great latitude in what happens.')],
          },
        ]),
      ],
    }),
  ],
})

export const AllRank9Spells = [
  AstralProjection,
  Foresight,
  Gate,
  Imprisonment,
  MassHeal,
  MeteorSwarm,
  PowerWordHeal,
  PowerWordKill,
  PrismaticWall,
  Shapechange,
  StormOfVengeance,
  TimeStop,
  TruePolymorph,
  TrueResurrection,
  Weird,
  Wish,
]
