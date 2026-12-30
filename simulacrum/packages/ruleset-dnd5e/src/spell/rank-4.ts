import { ActionDurations, Actions, CharacterEffects, Creatures, Abilities } from '@simulacrum/ruleset'
import { Maths } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { Ability } from '@simulacrum/ruleset/ability'
import { ActionRelation, ActionRole, MovementType, TargetType, TouchRange, TriggerEvent, TurnBoundary, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, Ranged } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Charmed, Grappled, Incapacitated, Invisible, Poisoned, Restrained, Stunned } from '@simulacrum/ruleset-dnd5e/condition'
import { Aberration, Beast, Construct, Elemental } from '@simulacrum/ruleset-dnd5e/creature-type'
import {
  Acid,
  Bludgeoning,
  Cold,
  Fire,
  Force,
  Lightning,
  Necrotic,
  Piercing,
  Poison,
  Psychic,
  Radiant,
  Slashing,
} from '@simulacrum/ruleset-dnd5e/damage-type'
import { TemporaryHitPointResourcePool, HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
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
  untilEndOfYourNextTurn,
  Spell,
  Rank4,
  Concentration,
  Ritual,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Bard, Cleric, Druid, Paladin, Ranger, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import * as Duration from '@simulacrum/ruleset-dnd5e/duration'

const {
  ArmorClass,
  Charisma,
  CharismaSave,
  Constitution,
  ConstitutionSave,
  Dexterity,
  DexteritySave,
  HitPoints,
  Intelligence,
  MovementSpeed,
  Strength,
  StrengthSave,
  Wisdom,
  WisdomSave,
} = PlayerCharacteristics

const twoAttacks = CharacterEffects.descriptive(
  "Multiattack: it makes a number of attacks equal to half the spell's level, rounded down (two at level 4)."
)

export const ArcaneEye = Abilities.defineAbility('spell/arcane-eye', {
  name: 'Arcane Eye',
  universal: false,
  tags: [Spell, Rank4, Divination, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Arcane Eye',
      description: '**Components:** V, S, M (a bit of bat fur)',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 30,
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the eye',
            effects: [
              CharacterEffects.descriptive('It is Invisible and invulnerable, and it hovers.'),
              CharacterEffects.descriptive(
                'You mentally see what it sees. It can look in every direction and has Darkvision with a range of 30 feet.'
              ),
              CharacterEffects.descriptive('Solid barriers block its movement, but it can pass through an opening as small as 1 inch in diameter.'),
            ],
            actions: [
              Actions.action({
                name: 'Move the Eye',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 30)])],
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const AuraOfLife = Abilities.defineAbility('spell/aura-of-life', {
  name: 'Aura of Life',
  universal: false,
  tags: [Spell, Rank4, Abjuration, Cleric, Paladin, Concentration],
  actions: [
    Actions.action({
      name: 'Aura of Life',
      description: '**Components:** V\n\nThe aura is a 30-foot Emanation.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Aura of Life', {
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          effects: [
            CharacterEffects.descriptive(
              "While in the aura, you and your allies have Resistance to Necrotic damage, and your Hit Point maximums can't be reduced."
            ),
          ],
          triggers: [
            Actions.trigger({
              event: TriggerEvent.TurnStart,
              subject: {
                targets: [ActionRelation.Ally],
                range: 30,
              },
              requirement: 'The ally has 0 Hit Points.',
              effects: [Actions.on(ActionRole.Subject, [Actions.gainResource(HitPointResourcePool, 1)])],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const AuraOfPurity = Abilities.defineAbility('spell/aura-of-purity', {
  name: 'Aura of Purity',
  universal: false,
  tags: [Spell, Rank4, Abjuration, Cleric, Paladin, Concentration],
  actions: [
    Actions.action({
      name: 'Aura of Purity',
      description: '**Components:** V\n\nThe aura is a 30-foot Emanation.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Aura of Purity', {
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          effects: [
            CharacterEffects.descriptive('While in the aura, you and your allies have Resistance to Poison damage.'),
            CharacterEffects.descriptive(
              'You and your allies there also have Advantage on saving throws to avoid or end effects that include the Blinded, Charmed, Deafened, Frightened, Paralyzed, Poisoned, or Stunned condition.'
            ),
          ],
        }),
      ],
    }),
  ],
})

export const Banishment = Abilities.defineAbility('spell/banishment', {
  name: 'Banishment',
  universal: false,
  tags: [Spell, Rank4, Abjuration, Cleric, Paladin, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Banishment',
      description:
        '**Components:** V, S, M (a pentacle)\n\nYou must be able to see the target.\n\n**Higher-Level Slot:** One additional target per slot level above 4.',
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
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: CharismaSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Incapacitated, {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                    effects: [CharacterEffects.descriptive('It is on a harmless demiplane.')],
                    endEffects: [
                      Actions.descriptive('It reappears in the space it left, or in the nearest unoccupied space if that one is occupied.'),
                      Actions.descriptive(
                        "If the spell lasted the full minute and the target is an Aberration, a Celestial, an Elemental, a Fey, or a Fiend, it doesn't return. It goes to a random location on a plane associated with its creature type, chosen by the DM."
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

export const Blight = Abilities.defineAbility('spell/blight', {
  name: 'Blight',
  universal: false,
  tags: [Spell, Rank4, Necromancy, Druid, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Blight',
      description:
        "**Components:** V, S · **Duration:** Instantaneous\n\nYou must be able to see the target. A Plant creature automatically fails the save.\n\nYou can instead target a nonmagical plant that isn't a creature, such as a tree or shrub. It withers and dies without a save.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 4.",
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
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(8, 8), Necrotic)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const CharmMonster = Abilities.defineAbility('spell/charm-monster', {
  name: 'Charm Monster',
  universal: false,
  tags: [Spell, Rank4, Enchantment, Bard, Druid, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Charm Monster',
      description:
        '**Components:** V, S\n\nYou must be able to see the target, which has Advantage on the save if you or your allies are fighting it.\n\n**Higher-Level Slot:** One additional target per slot level above 4.',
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
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Charmed, {
                    duration: ActionDurations.hours(1),
                    effects: [CharacterEffects.descriptive('It is Friendly to you. The condition ends early if you or your allies damage it.')],
                    endEffects: [Actions.descriptive('It knows it was Charmed by you.')],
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

export const Compulsion = Abilities.defineAbility('spell/compulsion', {
  name: 'Compulsion',
  universal: false,
  tags: [Spell, Rank4, Enchantment, Bard, Concentration],
  actions: [
    Actions.action({
      name: 'Compulsion',
      description: '**Components:** V, S\n\nYou must be able to see the targets.',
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
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Charmed, {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                  }),
                ],
                failure: [],
              },
            }),
          ],
        }),
        Actions.condition('Compulsion', {
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          actions: [
            Actions.action({
              name: 'Compel',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              effects: [
                Actions.descriptive(
                  'You designate a direction horizontal to you. On its next turn, each target Charmed by the spell must use as much of its movement as possible to move that way, taking the safest route. After moving in this way, it repeats the save, ending the spell on itself on a success.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Confusion = Abilities.defineAbility('spell/confusion', {
  name: 'Confusion',
  universal: false,
  tags: [Spell, Rank4, Enchantment, Bard, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Confusion',
      description:
        "**Components:** V, S, M (three nut shells) · **Duration:** Concentration, up to 1 minute\n\nThe 1d10 roll determines what a confused target does on its turn:\n\n- **1:** It takes no action and uses all its movement to move in a random direction (1d4: north, east, south, or west).\n- **2–6:** It doesn't move or take actions.\n- **7–8:** It doesn't move, and it takes the Attack action to make one melee attack against a random creature within reach. If there is none, it takes no action.\n- **9–10:** It chooses its behavior.\n\n**Higher-Level Slot:** +5 feet to the radius per slot level above 4.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 90,
          area: {
            type: AreaShape.Sphere,
            radius: 10,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Confusion', {
                    duration: [
                      Duration.Concentration,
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
                    effects: [CharacterEffects.descriptive("It can't take Bonus Actions or Reactions.")],
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.TurnStart,
                        effects: [Actions.descriptive('It rolls 1d10 for its behavior that turn.')],
                      }),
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

export const ConjureMinorElementals = Abilities.defineAbility('spell/conjure-minor-elementals', {
  name: 'Conjure Minor Elementals',
  universal: false,
  tags: [Spell, Rank4, Conjuration, Druid, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Conjure Minor Elementals',
      description:
        '**Components:** V, S\n\nElemental spirits flit around you in a 15-foot Emanation. You choose the damage type when you make each attack.\n\n**Higher-Level Slot:** +2d8 damage per slot level above 4.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Conjure Minor Elementals', {
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          effects: [CharacterEffects.descriptive('The ground in the Emanation is Difficult Terrain for your enemies.')],
          triggers: [
            Actions.trigger({
              event: TriggerEvent.HitsWithAttack,
              requirement: 'The creature you hit is in the Emanation.',
              effects: [
                Actions.on(ActionRole.Object, [
                  Actions.damage(
                    RandomExpressions.dice(2, 8),
                    Expressions.descriptive('your choice: Acid, Cold, Fire, or Lightning', Acid) as Expression<DamageType>
                  ),
                ]),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ConjureWoodlandBeings = Abilities.defineAbility('spell/conjure-woodland-beings', {
  name: 'Conjure Woodland Beings',
  universal: false,
  tags: [Spell, Rank4, Conjuration, Druid, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Conjure Woodland Beings',
      description:
        '**Components:** V, S\n\nNature spirits flit around you in a 10-foot Emanation. You can also force the save when the Emanation enters the space of a creature you can see, or when such a creature enters the Emanation. A creature makes the save only once per turn.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 5.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Conjure Woodland Beings', {
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          triggers: [
            Actions.trigger({
              event: TriggerEvent.TurnEnd,
              subject: {
                targets: [ActionRelation.Ally, ActionRelation.Enemy],
                range: 10,
              },
              requirement: 'You can see the creature and choose to force the save.',
              effects: [
                Actions.on(ActionRole.Subject, [
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: WisdomSave,
                    defenderRolls: true,
                    outcomes: {
                      success: [Actions.damage(RandomExpressions.dice(5, 8), Force)],
                      failure: [Actions.damage(Actions.half(TestDamage))],
                    },
                  }),
                ]),
              ],
            }),
          ],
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
          ],
        }),
      ],
    }),
  ],
})

export const ControlWater = Abilities.defineAbility('spell/control-water', {
  name: 'Control Water',
  universal: false,
  tags: [Spell, Rank4, Transmutation, Cleric, Druid, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Control Water',
      description:
        '**Range:** 300 feet · **Components:** V, S, M (a mixture of water and dust)\n\nYou control the water in a Cube up to 100 feet on a side. An effect lasts until you choose a different one or the spell ends.',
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
            label: 'Flood',
            effects: [
              Actions.descriptive('The level of all standing water in the area rises by up to 20 feet.'),
              Actions.descriptive(
                'In a large body of water, you instead create a 20-foot-tall wave that crosses the area and crashes, repeating at the start of your next turn while the effect lasts. It carries Huge or smaller vehicles in its path to the other side, and any it strikes have a 25 percent chance of capsizing.'
              ),
            ],
          },
          {
            label: 'Part Water',
            effects: [
              Actions.descriptive(
                'A trench opens across the area with a wall of water on either side. When the effect ends, the water fills it again over the course of the next round.'
              ),
            ],
          },
          {
            label: 'Redirect Flow',
            effects: [
              Actions.descriptive(
                'Flowing water in the area moves in the direction you choose, even over obstacles or up walls. Beyond the area, it flows as the terrain dictates.'
              ),
            ],
          },
          {
            label: 'Whirlpool',
            effects: [
              Actions.descriptive(
                'The area must be at least 50 feet square and 25 feet deep. A whirlpool forms in its center, 5 feet wide at the base, up to 50 feet wide at the top, and 25 feet tall. Creatures in the water within 25 feet of it are pulled 10 feet toward it.'
              ),
              Actions.zone({
                name: 'the whirlpool',
                range: 300,
                area: {
                  type: AreaShape.Cylinder,
                  radius: 25,
                  height: 25,
                },
                duration: [Duration.Concentration, ActionDurations.minutes(10)],
                ongoingEffects: [
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: StrengthSave,
                    defenderRolls: true,
                    outcomes: {
                      success: [Actions.damage(RandomExpressions.dice(2, 8), Bludgeoning)],
                      failure: [Actions.damage(Actions.half(TestDamage))],
                    },
                  }),
                ],
              }),
              Actions.descriptive(
                'A creature makes the save when it enters the whirlpool for the first time on a turn or ends its turn there. It can swim away only by first taking an action to succeed on a Strength (Athletics) check against your spell save DC.'
              ),
            ],
          },
        ]),
        Actions.condition('Control Water', {
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          actions: [
            Actions.action({
              name: 'Change the Water',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
              ],
              effects: [Actions.descriptive('On a later turn, you repeat the same effect or choose a different one.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const DeathWard = Abilities.defineAbility('spell/death-ward', {
  name: 'Death Ward',
  universal: false,
  tags: [Spell, Rank4, Abjuration, Cleric, Paladin],
  actions: [
    Actions.action({
      name: 'Death Ward',
      description: '**Range:** Touch · **Components:** V, S',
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
            Actions.condition('Death Ward', {
              duration: ActionDurations.hours(8),
              effects: [
                CharacterEffects.descriptive('The first time it would drop to 0 Hit Points, it drops to 1 Hit Point instead, and the spell ends.'),
                CharacterEffects.descriptive(
                  'If an effect would kill it instantly without dealing damage, that effect is negated against it, and the spell ends.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const DimensionDoor = Abilities.defineAbility('spell/dimension-door', {
  name: 'Dimension Door',
  universal: false,
  tags: [Spell, Rank4, Conjuration, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Dimension Door',
      description:
        '**Range:** 500 feet · **Components:** V · **Duration:** Instantaneous\n\nYou arrive exactly at a spot you can see, visualize, or describe by distance and direction. A passenger must be willing and within 5 feet of you when you teleport.\n\nIf you or your passenger would arrive in a space occupied by a creature or completely filled by objects, you and any passenger each take 4d6 Force damage, and the teleportation fails.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.move(MovementType.Teleport, 500),
        Actions.choose(
          [
            {
              effects: [
                Actions.select({
                  range: 5,
                  effects: [
                    Actions.move(MovementType.Teleport, null, {
                      destination: {
                        within: 5,
                        of: ActionRole.Self,
                      },
                    }),
                  ],
                }),
              ],
            },
          ],
          {
            optional: true,
          }
        ),
      ],
    }),
  ],
})

export const DivinationSpell = Abilities.defineAbility('spell/divination', {
  name: 'Divination',
  universal: false,
  tags: [Spell, Rank4, Divination, Cleric, Druid, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Divination',
      description:
        "**Range:** Self · **Components:** V, S, M (incense worth 25+ GP, which the spell consumes) · **Duration:** Instantaneous\n\nAsk a god or a god's servants one question about a specific goal, event, or activity to occur within 7 days. The DM gives a truthful reply, perhaps a short phrase or cryptic rhyme. It doesn't account for circumstances that might change the answer, such as other spells being cast.\n\nEach casting after the first before you finish a Long Rest has a cumulative 25 percent chance of getting no answer.",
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

const commandDominated =
  "You have a telepathic link with it while you're on the same plane. On your turn, you can use the link to give it commands (no action required), which it does its best to obey on its turn. After completing an order, it acts and moves as it likes, focusing on protecting itself."

export const DominateBeast = Abilities.defineAbility('spell/dominate-beast', {
  name: 'Dominate Beast',
  universal: false,
  tags: [Spell, Rank4, Enchantment, Druid, Ranger, Sorcerer, Concentration],
  actions: [
    Actions.action({
      name: 'Dominate Beast',
      description:
        '**Components:** V, S · **Duration:** Concentration, up to 1 minute\n\nYou must be able to see the target, which has Advantage on the first save if you or your allies are fighting it.\n\n**Higher-Level Slot:** Your Concentration can last up to 10 minutes with a level 5 slot, 1 hour with a level 6 slot, or 8 hours with a level 7+ slot.',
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
          filter: [Beast],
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
                      ActionDurations.minutes(1),
                      ActionDurations.endsOn(
                        {
                          event: TriggerEvent.TakesDamage,
                        },
                        {
                          offense: PlayerCharacteristics.SpellSaveDC,
                          defense: WisdomSave,
                          defenderRolls: true,
                        }
                      ),
                    ],
                    effects: [
                      CharacterEffects.descriptive(commandDominated),
                      CharacterEffects.descriptive('You can command it to take a Reaction, but you must take your own Reaction to do so.'),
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

const tentacleSave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: StrengthSave,
  defenderRolls: true,
  outcomes: {
    success: [
      Actions.damage(RandomExpressions.dice(3, 6), Bludgeoning),
      Actions.condition(Restrained, {
        duration: [Duration.Concentration, ActionDurations.minutes(1)],
        actions: [
          Actions.action({
            name: 'Break Free',
            class: ActionClass.Action,
            costs: [
              {
                cost: 1,
                resource: ActionEconomy.Actions,
              },
            ],
            effects: [Actions.descriptive('A successful Strength (Athletics) check against your spell save DC ends the condition.')],
          }),
        ],
      }),
    ],
    failure: [],
  },
})

export const EvardsBlackTentacles = Abilities.defineAbility('spell/evards-black-tentacles', {
  name: "Evard's Black Tentacles",
  universal: false,
  tags: [Spell, Rank4, Conjuration, Wizard, Concentration],
  actions: [
    Actions.action({
      name: "Evard's Black Tentacles",
      description:
        '**Components:** V, S, M (a tentacle)\n\nThe tentacles fill a 20-foot square on ground that you can see, which is Difficult Terrain. The ongoing save is made by a creature that enters the area or ends its turn there, and only once per turn.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the tentacles',
          range: 90,
          area: {
            type: AreaShape.Cube,
            size: 20,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [tentacleSave],
          ongoingEffects: [tentacleSave],
        }),
      ],
    }),
  ],
})

export const Fabricate = Abilities.defineAbility('spell/fabricate', {
  name: 'Fabricate',
  universal: false,
  tags: [Spell, Rank4, Transmutation, Wizard],
  actions: [
    Actions.action({
      name: 'Fabricate',
      description:
        "**Range:** 120 feet · **Components:** V, S · **Duration:** Instantaneous\n\nTurn raw materials you can see within range into a product of the same material, such as a wooden bridge from a clump of trees or rope from a patch of hemp. With enough material, the object can be Large or smaller (within a 10-foot Cube or eight connected 5-foot Cubes), or Medium or smaller (within a 5-foot Cube) if it is metal, stone, or another mineral substance. Its quality matches that of the raw materials.\n\nThe spell can't create creatures or magic items. Items that need a high degree of skill, such as weapons and armor, require proficiency with the Artisan's Tools used to craft them.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [],
    }),
  ],
})

export const FireShield = Abilities.defineAbility('spell/fire-shield', {
  name: 'Fire Shield',
  universal: false,
  tags: [Spell, Rank4, Evocation, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Fire Shield',
      description:
        '**Components:** V, S, M (a bit of phosphorus or a firefly)\n\nFlames wreathe your body, shedding Bright Light in a 10-foot radius and Dim Light for another 10 feet.',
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
            label: 'Warm Shield',
            effects: [
              Actions.condition('Warm Shield', {
                duration: ActionDurations.minutes(10),
                effects: [CharacterEffects.descriptive('You have Resistance to Cold damage.')],
                triggers: [
                  Actions.trigger({
                    event: TriggerEvent.HitByAttack,
                    object: {
                      targets: [ActionRelation.Ally, ActionRelation.Enemy],
                      range: 5,
                    },
                    source: {
                      tags: [Melee],
                    },
                    effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(2, 8), Fire)])],
                  }),
                ],
              }),
            ],
          },
          {
            label: 'Chill Shield',
            effects: [
              Actions.condition('Chill Shield', {
                duration: ActionDurations.minutes(10),
                effects: [CharacterEffects.descriptive('You have Resistance to Fire damage.')],
                triggers: [
                  Actions.trigger({
                    event: TriggerEvent.HitByAttack,
                    object: {
                      targets: [ActionRelation.Ally, ActionRelation.Enemy],
                      range: 5,
                    },
                    source: {
                      tags: [Melee],
                    },
                    effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(2, 8), Cold)])],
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

export const FountOfMoonlight = Abilities.defineAbility('spell/fount-of-moonlight', {
  name: 'Fount of Moonlight',
  universal: false,
  tags: [Spell, Rank4, Evocation, Bard, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Fount of Moonlight',
      description: '**Components:** V, S\n\nYour body sheds Bright Light in a 20-foot radius and Dim Light for another 20 feet.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Fount of Moonlight', {
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          effects: [CharacterEffects.descriptive('You have Resistance to Radiant damage.')],
          triggers: [
            Actions.trigger({
              event: TriggerEvent.HitsWithAttack,
              source: {
                tags: [Melee],
              },
              effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(2, 6), Radiant)])],
            }),
          ],
          actions: [
            Actions.action({
              name: 'Blinding Light',
              class: ActionClass.Reaction,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Reactions,
                },
              ],
              trigger: {
                event: TriggerEvent.TakesDamage,
                requirement: 'The damage is from a creature you can see within 60 feet of yourself.',
              },
              effects: [
                Actions.on(ActionRole.Object, [
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: ConstitutionSave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.condition(Blinded, {
                          duration: untilEndOfYourNextTurn,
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

export const FreedomOfMovement = Abilities.defineAbility('spell/freedom-of-movement', {
  name: 'Freedom of Movement',
  universal: false,
  tags: [Spell, Rank4, Abjuration, Bard, Cleric, Druid, Ranger],
  actions: [
    Actions.action({
      name: 'Freedom of Movement',
      description:
        '**Range:** Touch · **Components:** V, S, M (a leather strap)\n\nThe target must be willing.\n\n**Higher-Level Slot:** One additional target per slot level above 4.',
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
            Actions.condition('Freedom of Movement', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive(
                  "Difficult Terrain doesn't affect its movement, and spells and other magical effects can't reduce its Speed or give it the Paralyzed or Restrained condition."
                ),
                CharacterEffects.descriptive('It has a Swim Speed equal to its Speed.'),
                CharacterEffects.descriptive(
                  'It can spend 5 feet of movement to automatically escape from nonmagical restraints, such as manacles or a creature Grappling it.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const GiantInsect = Abilities.defineAbility('spell/giant-insect', {
  name: 'Giant Insect',
  universal: false,
  tags: [Spell, Rank4, Conjuration, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Giant Insect',
      description:
        "**Components:** V, S\n\nChoose a centipede, spider, or wasp when you cast the spell. The creature is an ally to you and your allies. It shares your Initiative count, takes its turn right after yours, and obeys your verbal commands (no action required). Without any, it takes the Dodge action and moves only to avoid danger. It disappears when it drops to 0 Hit Points or the spell ends.\n\n**Higher-Level Slot:** The insect's AC and the Piercing damage of Poison Jab and Bludgeoning damage of Web Bolt increase by 1, and its Hit Points by 10, per slot level above 4. It makes three attacks from level 6 and four from level 8.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 60,
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          creature: Creatures.buildCreatureRecord({
            name: 'the giant insect',
            tags: [Beast],
            characteristics: {
              [ArmorClass.id]: 15,
              [HitPoints.id]: 70,
              [MovementSpeed.id]: 40,
              [Strength.id]: 17,
              [Dexterity.id]: 13,
              [Constitution.id]: 15,
              [Intelligence.id]: 4,
              [Wisdom.id]: 14,
              [Charisma.id]: 3,
            },
            effects: [
              CharacterEffects.descriptive(
                'Large Beast, Unaligned. It has a Climb Speed of 40 feet and, as a wasp, a Fly Speed of 40 feet. Darkvision 60 feet, Passive Perception 12. It understands the languages you know.'
              ),
              CharacterEffects.descriptive('Spider Climb: it can climb difficult surfaces, including along ceilings, without an ability check.'),
              twoAttacks,
            ],
            actions: [
              Actions.action({
                name: 'Poison Jab',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                tags: [Melee],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 10,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [
                            Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 6), 7]), Piercing),
                            Actions.damage(RandomExpressions.dice(1, 4), Poison),
                          ],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Web Bolt (Spider only)',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                tags: [Ranged],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 60,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [
                            Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 10), 7]), Bludgeoning),
                            Actions.descriptive("Its Speed is reduced to 0 until the start of the insect's next turn."),
                          ],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Venomous Spew (Centipede only)',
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
                            Actions.condition(Poisoned, {
                              effects: [CharacterEffects.descriptive("This lasts until the start of the insect's next turn.")],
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
          }),
        }),
      ],
    }),
  ],
})

export const GraspingVine = Abilities.defineAbility('spell/grasping-vine', {
  name: 'Grasping Vine',
  universal: false,
  tags: [Spell, Rank4, Conjuration, Druid, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Grasping Vine',
      description:
        '**Components:** V, S\n\nThe vine sprouts from a surface in a space that you can see. It can grapple only one creature at a time, and you can make it release a creature (no action required).\n\n**Higher-Level Slot:** The vine can grapple one more creature at a time per slot level above 4.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 60,
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the vine',
            actions: [
              Actions.action({
                name: 'Lash',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                tags: [Melee],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 30,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [
                            Actions.damage(RandomExpressions.dice(4, 8), Bludgeoning),
                            Actions.descriptive('It is pulled up to 30 feet toward the vine.'),
                            Actions.condition(Grappled, {
                              duration: [Duration.Concentration, ActionDurations.minutes(1)],
                              effects: [
                                CharacterEffects.descriptive(
                                  'This applies only to a Huge or smaller creature. The escape DC equals your spell save DC.'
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
          }),
          onCreate: [Actions.descriptive('You make the Lash attack as part of casting the spell, and can repeat it on your later turns.')],
        }),
      ],
    }),
  ],
})

export const GreaterInvisibility = Abilities.defineAbility('spell/greater-invisibility', {
  name: 'Greater Invisibility',
  universal: false,
  tags: [Spell, Rank4, Illusion, Bard, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Greater Invisibility',
      description: '**Range:** Touch · **Components:** V, S',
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
            Actions.condition(Invisible, {
              duration: [Duration.Concentration, ActionDurations.minutes(1)],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const GuardianOfFaith = Abilities.defineAbility('spell/guardian-of-faith', {
  name: 'Guardian of Faith',
  universal: false,
  tags: [Spell, Rank4, Conjuration, Cleric],
  actions: [
    Actions.action({
      name: 'Guardian of Faith',
      description:
        '**Components:** V\n\nThe guardian appears in a space you can see, in a form that suits your deity or pantheon. An enemy also makes the save when it moves to a space within 10 feet of the guardian for the first time on a turn.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 30,
          duration: ActionDurations.hours(8),
          creature: Creatures.buildCreatureRecord({
            name: 'the guardian',
            effects: [
              CharacterEffects.descriptive('It is Large, hovers, occupies its space, and is invulnerable.'),
              CharacterEffects.descriptive('It vanishes when it has dealt a total of 60 damage.'),
            ],
            actions: [
              Actions.action({
                name: 'Holy Wrath',
                class: ActionClass.Free,
                trigger: {
                  event: TriggerEvent.TurnStart,
                  subject: {
                    targets: [ActionRelation.Enemy],
                    range: 10,
                  },
                  requirement: 'The enemy is that close to the guardian.',
                },
                effects: [
                  Actions.on(ActionRole.Subject, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: DexteritySave,
                      defenderRolls: true,
                      outcomes: {
                        success: [Actions.damage(20, Radiant)],
                        failure: [Actions.damage(Actions.half(TestDamage))],
                      },
                    }),
                  ]),
                ],
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const HallucinatoryTerrain = Abilities.defineAbility('spell/hallucinatory-terrain', {
  name: 'Hallucinatory Terrain',
  universal: false,
  tags: [Spell, Rank4, Illusion, Bard, Druid, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Hallucinatory Terrain',
      description:
        "**Components:** V, S, M (a mushroom)\n\nNatural terrain in the area looks, sounds, and smells like another sort of natural terrain, such as a meadow in place of a pond or a gentle slope in place of a precipice. Manufactured structures, equipment, and creatures there don't change.\n\nThe terrain still feels the same, so creatures entering the area are likely to notice the illusion. If the difference isn't obvious by touch, a creature can take the Study action to make an Intelligence (Investigation) check against your spell save DC to disbelieve it. A creature that sees through it sees a vague image over the real terrain.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [
        Actions.zone({
          name: 'the illusory terrain',
          range: 300,
          area: {
            type: AreaShape.Cube,
            size: 150,
          },
          duration: ActionDurations.hours(24),
        }),
      ],
    }),
  ],
})

export const IceStorm = Abilities.defineAbility('spell/ice-storm', {
  name: 'Ice Storm',
  universal: false,
  tags: [Spell, Rank4, Evocation, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Ice Storm',
      description:
        '**Components:** V, S, M (a mitten) · **Duration:** Instantaneous\n\nThe Cylinder has a 20-foot radius and is 40 feet high. The ground in it is Difficult Terrain until the end of your next turn.\n\n**Higher-Level Slot:** +1d10 Bludgeoning damage per slot level above 4.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 300,
          area: {
            type: AreaShape.Cylinder,
            radius: 20,
            height: 40,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(2, 10), Bludgeoning), Actions.damage(RandomExpressions.dice(4, 6), Cold)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const LeomundsSecretChest = Abilities.defineAbility('spell/leomunds-secret-chest', {
  name: "Leomund's Secret Chest",
  universal: false,
  tags: [Spell, Rank4, Conjuration, Wizard],
  actions: [
    Actions.action({
      name: "Leomund's Secret Chest",
      description:
        '**Range:** Touch · **Components:** V, S, M (a chest, 3 feet by 2 feet by 2 feet, constructed from rare materials worth 5,000+ GP, and a Tiny replica of the chest made from the same materials worth 50+ GP) · **Duration:** Until dispelled\n\nTouch the chest and its replica to hide the chest and its contents on the Ethereal Plane. It can hold up to 12 cubic feet of nonliving material.\n\nAfter 60 days, there is a cumulative 5 percent chance at the end of each day that the spell ends. It also ends if you cast it again or the replica is destroyed. If the chest is on the Ethereal Plane at that point, it stays there for you or someone else to find.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition("Leomund's Secret Chest", {
          duration: ActionDurations.unlimited(),
          actions: [
            Actions.action({
              name: 'Recall the Chest',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
              ],
              effects: [
                Actions.descriptive(
                  'While the chest is on the Ethereal Plane, you touch the replica. The chest appears in an unoccupied space on the ground within 5 feet of you.'
                ),
              ],
            }),
            Actions.action({
              name: 'Send the Chest Back',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
              ],
              effects: [Actions.descriptive('You touch the chest and the replica to return the chest to the Ethereal Plane.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const LocateCreature = Abilities.defineAbility('spell/locate-creature', {
  name: 'Locate Creature',
  universal: false,
  tags: [Spell, Rank4, Divination, Bard, Cleric, Druid, Paladin, Ranger, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Locate Creature',
      description:
        "**Components:** V, S, M (fur from a bloodhound)\n\nDescribe or name a creature familiar to you. It can be a specific creature you know or the nearest one of a kind you have seen up close (within 30 feet) at least once.\n\nThe spell doesn't locate a creature that is in a different form, such as under a Flesh to Stone or Polymorph spell, or one with any thickness of lead blocking a direct path between you.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Locate Creature', {
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          effects: [
            CharacterEffects.descriptive(
              "You sense the direction to the creature's location while it is within 1,000 feet of you, and the direction of its movement if it is moving."
            ),
          ],
        }),
      ],
    }),
  ],
})

export const MordenkainensFaithfulHound = Abilities.defineAbility('spell/mordenkainens-faithful-hound', {
  name: "Mordenkainen's Faithful Hound",
  universal: false,
  tags: [Spell, Rank4, Conjuration, Wizard],
  actions: [
    Actions.action({
      name: "Mordenkainen's Faithful Hound",
      description:
        '**Components:** V, S, M (a silver whistle)\n\nThe hound appears in a space you can see. The spell ends early if you and the hound are more than 300 feet apart.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 30,
          duration: ActionDurations.hours(8),
          creature: Creatures.buildCreatureRecord({
            name: 'the hound',
            effects: [
              CharacterEffects.descriptive('Only you can see it, and it is intangible and invulnerable. It has Truesight with a range of 30 feet.'),
              CharacterEffects.descriptive(
                'It barks loudly when a Small or larger creature comes within 30 feet of it without first speaking the password you set when casting the spell.'
              ),
            ],
            actions: [
              Actions.action({
                name: 'Bite',
                class: ActionClass.Free,
                trigger: {
                  event: TriggerEvent.TurnStart,
                  subject: ActionRole.Self,
                },
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 5,
                    targets: [ActionRelation.Enemy],
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: DexteritySave,
                        defenderRolls: true,
                        outcomes: {
                          success: [Actions.damage(RandomExpressions.dice(4, 8), Force)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Move the Hound',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 30)])],
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const MordenkainensPrivateSanctum = Abilities.defineAbility('spell/mordenkainens-private-sanctum', {
  name: "Mordenkainen's Private Sanctum",
  universal: false,
  tags: [Spell, Rank4, Abjuration, Wizard],
  actions: [
    Actions.action({
      name: "Mordenkainen's Private Sanctum",
      description:
        "**Components:** V, S, M (a thin sheet of lead)\n\nThe Cube can be as small as 5 feet or as large as 100 feet on each side. Choose any of these properties when you cast the spell:\n\n- Sound can't pass through the edge of the area.\n- The edge of the area looks dark and foggy, which blocks vision through it, including Darkvision.\n- Sensors created by Divination spells can't appear in the area or pass through its edge.\n- Creatures in the area can't be targeted by Divination spells.\n- Nothing can teleport into or out of the area.\n- Planar travel is blocked within the area.\n\nCasting the spell on the same spot every day for 365 days makes it last until dispelled.\n\n**Higher-Level Slot:** +100 feet to the size of the Cube per slot level above 4.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [
        Actions.zone({
          name: 'the sanctum',
          range: 120,
          area: {
            type: AreaShape.Cube,
            size: 100,
          },
          duration: ActionDurations.hours(24),
        }),
      ],
    }),
  ],
})

export const OtilukesResilientSphere = Abilities.defineAbility('spell/otilukes-resilient-sphere', {
  name: "Otiluke's Resilient Sphere",
  universal: false,
  tags: [Spell, Rank4, Abjuration, Wizard, Concentration],
  actions: [
    Actions.action({
      name: "Otiluke's Resilient Sphere",
      description:
        '**Components:** V, S, M (a glass sphere)\n\nThe target must be Large or smaller. Only an unwilling creature makes the save; anything else is enclosed automatically.',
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
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Resilient Sphere', {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                    effects: [
                      CharacterEffects.descriptive(
                        'It is enclosed in a weightless sphere just large enough to contain it. Nothing can pass through the barrier in either direction, including objects, energy, and spell effects, though a creature inside can breathe.'
                      ),
                      CharacterEffects.descriptive(
                        "The sphere is immune to all damage. Attacks and effects from outside can't damage what is inside, and a creature inside can't damage anything outside."
                      ),
                      CharacterEffects.descriptive(
                        'Other creatures can pick up and move the sphere. A Disintegrate spell targeting it destroys it without harming anything inside.'
                      ),
                    ],
                    actions: [
                      Actions.action({
                        name: 'Roll the Sphere',
                        class: ActionClass.Action,
                        costs: [
                          {
                            cost: 1,
                            resource: ActionEconomy.Actions,
                          },
                        ],
                        effects: [
                          Actions.descriptive(
                            "The enclosed creature pushes against the walls, rolling the sphere at up to half the creature's Speed."
                          ),
                        ],
                      }),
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

export const PhantasmalKiller = Abilities.defineAbility('spell/phantasmal-killer', {
  name: 'Phantasmal Killer',
  universal: false,
  tags: [Spell, Rank4, Illusion, Bard, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Phantasmal Killer',
      description:
        '**Components:** V, S · **Duration:** Concentration, up to 1 minute\n\nYou must be able to see the target. Only it sees the illusion of its deepest fears.\n\n**Higher-Level Slot:** +1d10 damage per slot level above 4.',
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
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(4, 10), Psychic),
                  Actions.condition('Phantasmal Killer', {
                    duration: [
                      Duration.Concentration,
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
                    effects: [CharacterEffects.descriptive('It has Disadvantage on ability checks and attack rolls.')],
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.FailsSave,
                        effects: [Actions.damage(RandomExpressions.dice(4, 10), Psychic)],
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

export const Polymorph = Abilities.defineAbility('spell/polymorph', {
  name: 'Polymorph',
  universal: false,
  tags: [Spell, Rank4, Transmutation, Bard, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Polymorph',
      description:
        "**Components:** V, S, M (a caterpillar cocoon)\n\nYou must be able to see the target. Choose any Beast with a Challenge Rating no higher than the target's (or than its level, if it has no Challenge Rating).",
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
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.gainResource(
                    TemporaryHitPointResourcePool,
                    Expressions.descriptive("the Beast form's Hit Points in", 0) as Expression<number>
                  ),
                  Actions.condition('Polymorph', {
                    duration: [Duration.Concentration, ActionDurations.hours(1)],
                    effects: [
                      CharacterEffects.descriptive(
                        "It shape-shifts into the Beast. The Beast's stat block replaces its game statistics, but it keeps its alignment, personality, creature type, Hit Points, and Hit Point Dice."
                      ),
                      CharacterEffects.descriptive('The spell ends early on it if it has no Temporary Hit Points left.'),
                      CharacterEffects.descriptive(
                        "Its actions are limited by the anatomy of the new form, and it can't speak or cast spells. Its gear melds into the form and can't be used or give any benefit."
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

export const StaggeringSmite = Abilities.defineAbility('spell/staggering-smite', {
  name: 'Staggering Smite',
  universal: false,
  tags: [Spell, Rank4, Enchantment, Paladin],
  actions: [
    Actions.action({
      name: 'Staggering Smite',
      description:
        '**Range:** Self · **Components:** V · **Duration:** Instantaneous\n\nThe damage is extra damage from the attack. You cast the spell immediately after the hit.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 4.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You hit a creature with a Melee weapon or an Unarmed Strike.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(RandomExpressions.dice(4, 6), Psychic),
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Stunned, {
                  duration: untilEndOfYourNextTurn,
                }),
              ],
              failure: [],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const StoneShape = Abilities.defineAbility('spell/stone-shape', {
  name: 'Stone Shape',
  universal: false,
  tags: [Spell, Rank4, Transmutation, Cleric, Druid, Wizard],
  actions: [
    Actions.action({
      name: 'Stone Shape',
      description:
        "**Range:** Touch · **Components:** V, S, M (soft clay) · **Duration:** Instantaneous\n\nTouch a stone object of Medium size or smaller, or a section of stone no more than 5 feet in any dimension, and form it into any shape you like. You could make a weapon, statue, or coffer, open a small passage through a wall 5 feet thick, or seal a stone door shut.\n\nThe object can have up to two hinges and a latch, but finer mechanical detail isn't possible.",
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

export const Stoneskin = Abilities.defineAbility('spell/stoneskin', {
  name: 'Stoneskin',
  universal: false,
  tags: [Spell, Rank4, Transmutation, Druid, Ranger, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Stoneskin',
      description: '**Range:** Touch · **Components:** V, S, M (diamond dust worth 100+ GP, which the spell consumes)\n\nThe target must be willing.',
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
            Actions.condition('Stoneskin', {
              duration: [Duration.Concentration, ActionDurations.hours(1)],
              effects: [CharacterEffects.descriptive('It has Resistance to Bludgeoning, Piercing, and Slashing damage.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SummonAberration = Abilities.defineAbility('spell/summon-aberration', {
  name: 'Summon Aberration',
  universal: false,
  tags: [Spell, Rank4, Conjuration, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Summon Aberration',
      description:
        "**Components:** V, S, M (a pickled tentacle and an eyeball in a platinum-inlaid vial worth 400+ GP)\n\nChoose Beholderkin, Mind Flayer, or Slaad when you cast the spell. The creature is an ally to you and your allies. It shares your Initiative count, takes its turn right after yours, and obeys your verbal commands (no action required). Without any, it takes the Dodge action and moves only to avoid danger. It disappears when it drops to 0 Hit Points or the spell ends.\n\n**Higher-Level Slot:** The spirit's AC and the damage of its attacks (not Whispering Aura) increase by 1, and its Hit Points by 10, per slot level above 4. It makes three attacks from level 6 and four from level 8.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 90,
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the aberrant spirit',
            tags: [Aberration],
            characteristics: {
              [ArmorClass.id]: 15,
              [HitPoints.id]: 40,
              [MovementSpeed.id]: 30,
              [Strength.id]: 16,
              [Dexterity.id]: 10,
              [Constitution.id]: 15,
              [Intelligence.id]: 16,
              [Wisdom.id]: 10,
              [Charisma.id]: 6,
            },
            effects: [
              CharacterEffects.descriptive(
                'Medium Aberration, Neutral. As a Beholderkin, it has a Fly Speed of 30 feet and can hover. Immunity to Psychic damage. Darkvision 60 feet, Passive Perception 10. It speaks Deep Speech and understands the languages you know.'
              ),
              twoAttacks,
            ],
            actions: [
              Actions.action({
                name: 'Regeneration (Slaad only)',
                class: ActionClass.Free,
                trigger: {
                  event: TriggerEvent.TurnStart,
                  subject: ActionRole.Bearer,
                  requirement: 'It has at least 1 Hit Point.',
                },
                effects: [Actions.on(ActionRole.Bearer, [Actions.gainResource(HitPointResourcePool, 5)])],
              }),
              Actions.action({
                name: 'Whispering Aura (Mind Flayer only)',
                class: ActionClass.Free,
                trigger: {
                  event: TriggerEvent.TurnStart,
                  subject: ActionRole.Bearer,
                  requirement: "It doesn't have the Incapacitated condition.",
                },
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    area: {
                      type: AreaShape.Sphere,
                      radius: 5,
                    },
                    effects: [
                      Actions.descriptive('You are unaffected.'),
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: WisdomSave,
                        defenderRolls: true,
                        outcomes: {
                          success: [Actions.damage(RandomExpressions.dice(2, 6), Psychic)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Claw (Slaad only)',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                tags: [Melee],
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
                            Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 10), 7]), Slashing),
                            Actions.descriptive("It can't regain Hit Points until the start of the spirit's next turn."),
                          ],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Eye Ray (Beholderkin only)',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                tags: [Ranged],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 150,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 8), 7]), Psychic)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Psychic Slam (Mind Flayer only)',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                tags: [Melee],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 5,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 8), 7]), Psychic)],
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

export const SummonConstruct = Abilities.defineAbility('spell/summon-construct', {
  name: 'Summon Construct',
  universal: false,
  tags: [Spell, Rank4, Conjuration, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Summon Construct',
      description:
        "**Components:** V, S, M (a lockbox worth 400+ GP)\n\nChoose Clay, Metal, or Stone when you cast the spell. The creature is an ally to you and your allies. It shares your Initiative count, takes its turn right after yours, and obeys your verbal commands (no action required). Without any, it takes the Dodge action and moves only to avoid danger. It disappears when it drops to 0 Hit Points or the spell ends.\n\n**Higher-Level Slot:** The spirit's AC and Slam damage increase by 1, and its Hit Points by 15, per slot level above 4. It makes three attacks from level 6 and four from level 8.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 90,
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the construct spirit',
            tags: [Construct],
            characteristics: {
              [ArmorClass.id]: 17,
              [HitPoints.id]: 40,
              [MovementSpeed.id]: 30,
              [Strength.id]: 18,
              [Dexterity.id]: 10,
              [Constitution.id]: 18,
              [Intelligence.id]: 14,
              [Wisdom.id]: 11,
              [Charisma.id]: 5,
            },
            effects: [
              CharacterEffects.descriptive(
                'Medium Construct, Neutral. Resistance to Poison damage. Immunity to the Charmed, Exhaustion, Frightened, Paralyzed, and Poisoned conditions. Darkvision 60 feet, Passive Perception 10. It understands the languages you know.'
              ),
              twoAttacks,
            ],
            actions: [
              Actions.action({
                name: 'Heated Body (Metal only)',
                class: ActionClass.Free,
                trigger: {
                  event: TriggerEvent.HitByAttack,
                  subject: ActionRole.Bearer,
                  source: {
                    tags: [Melee],
                  },
                },
                effects: [
                  Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(1, 10), Fire)]),
                  Actions.descriptive('A creature that starts its turn in a grapple with the spirit takes the same damage.'),
                ],
              }),
              Actions.action({
                name: 'Stony Lethargy (Stone only)',
                class: ActionClass.Free,
                trigger: {
                  event: TriggerEvent.TurnStart,
                  subject: {
                    targets: [ActionRelation.Ally, ActionRelation.Enemy],
                    range: 10,
                  },
                  requirement: 'The creature is that close to the spirit, which can see it and chooses to target it.',
                },
                effects: [
                  Actions.on(ActionRole.Subject, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: WisdomSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.condition('Stony Lethargy', {
                            duration: ActionDurations.rounds(1, {
                              boundary: TurnBoundary.TurnStart,
                              of: ActionRole.Bearer,
                            }),
                            effects: [CharacterEffects.descriptive("It can't make Opportunity Attacks, and its Speed is halved.")],
                          }),
                        ],
                        failure: [],
                      },
                    }),
                  ]),
                ],
              }),
              Actions.action({
                name: 'Slam',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                tags: [Melee],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 5,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 8), 8]), Bludgeoning)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Berserk Lashing (Clay only)',
                class: ActionClass.Reaction,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Reactions,
                  },
                ],
                trigger: {
                  event: TriggerEvent.TakesDamage,
                  subject: ActionRole.Bearer,
                  requirement: 'The damage is from a creature.',
                },
                effects: [
                  Actions.descriptive(
                    'The spirit makes a Slam attack against that creature if possible, or moves up to half its Speed toward it without provoking Opportunity Attacks.'
                  ),
                ],
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const SummonElemental = Abilities.defineAbility('spell/summon-elemental', {
  name: 'Summon Elemental',
  universal: false,
  tags: [Spell, Rank4, Conjuration, Druid, Ranger, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Summon Elemental',
      description:
        "**Components:** V, S, M (air, a pebble, ash, and water inside a gold-inlaid vial worth 400+ GP)\n\nChoose Air, Earth, Fire, or Water when you cast the spell. The creature is an ally to you and your allies. It shares your Initiative count, takes its turn right after yours, and obeys your verbal commands (no action required). Without any, it takes the Dodge action and moves only to avoid danger. It disappears when it drops to 0 Hit Points or the spell ends.\n\n**Higher-Level Slot:** The spirit's AC and Slam damage increase by 1, and its Hit Points by 10, per slot level above 4. It makes three attacks from level 6 and four from level 8.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 90,
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the elemental spirit',
            tags: [Elemental],
            characteristics: {
              [ArmorClass.id]: 15,
              [HitPoints.id]: 50,
              [MovementSpeed.id]: 40,
              [Strength.id]: 18,
              [Dexterity.id]: 15,
              [Constitution.id]: 17,
              [Intelligence.id]: 4,
              [Wisdom.id]: 10,
              [Charisma.id]: 16,
            },
            effects: [
              CharacterEffects.descriptive(
                'Medium Elemental, Neutral. Its other Speeds are Burrow 40 feet (Earth), Fly 40 feet with hovering (Air), or Swim 40 feet (Water).'
              ),
              CharacterEffects.descriptive(
                'Resistance to Lightning and Thunder (Air), Piercing and Slashing (Earth), or Acid (Water) damage. Immunity to Poison damage, to Fire damage (Fire), and to the Exhaustion, Paralyzed, Petrified, and Poisoned conditions.'
              ),
              CharacterEffects.descriptive('Darkvision 60 feet, Passive Perception 10. It speaks Primordial and understands the languages you know.'),
              CharacterEffects.descriptive(
                'Amorphous Form (Air, Fire, and Water only): it can move through a space as narrow as 1 inch wide without it counting as Difficult Terrain.'
              ),
              twoAttacks,
            ],
            actions: [
              Actions.action({
                name: 'Slam',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                tags: [Melee],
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
                              NumericExpressions.sum([RandomExpressions.dice(1, 10), 8]),
                              Expressions.descriptive(
                                'its element: Lightning (Air), Bludgeoning (Earth), Fire (Fire), or Cold (Water)',
                                Lightning
                              ) as Expression<DamageType>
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

export const VitriolicSphere = Abilities.defineAbility('spell/vitriolic-sphere', {
  name: 'Vitriolic Sphere',
  universal: false,
  tags: [Spell, Rank4, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Vitriolic Sphere',
      description:
        '**Components:** V, S, M (a drop of bile) · **Duration:** Instantaneous\n\n**Higher-Level Slot:** +2d4 initial damage per slot level above 4.',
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
            radius: 20,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(10, 4), Acid),
                  Actions.condition('Vitriolic Sphere', {
                    duration: ActionDurations.rounds(1, {
                      boundary: TurnBoundary.TurnEnd,
                      of: ActionRole.Bearer,
                    }),
                    endEffects: [Actions.damage(RandomExpressions.dice(5, 4), Acid)],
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

export const WallOfFire = Abilities.defineAbility('spell/wall-of-fire', {
  name: 'Wall of Fire',
  universal: false,
  tags: [Spell, Rank4, Evocation, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Wall of Fire',
      description:
        '**Components:** V, S, M (a piece of charcoal)\n\nThe wall stands on a solid surface, is opaque, and is up to 60 feet long, 20 feet high, and 1 foot thick. It can instead be a ring up to 20 feet in diameter, 20 feet high, and 1 foot thick.\n\nYou choose one side of the wall when you cast the spell. The ongoing damage applies to a creature that ends its turn within 10 feet of that side or inside the wall, or that enters the wall for the first time on a turn. The other side deals no damage.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 4.',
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
          range: 120,
          area: {
            type: AreaShape.Line,
            length: 60,
            width: 1,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(5, 8), Fire)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
          ongoingEffects: [Actions.damage(RandomExpressions.dice(5, 8), Fire)],
        }),
      ],
    }),
  ],
})

export const AllRank4Spells: Array<Ability> = [
  ArcaneEye,
  AuraOfLife,
  AuraOfPurity,
  Banishment,
  Blight,
  CharmMonster,
  Compulsion,
  Confusion,
  ConjureMinorElementals,
  ConjureWoodlandBeings,
  ControlWater,
  DeathWard,
  DimensionDoor,
  DivinationSpell,
  DominateBeast,
  EvardsBlackTentacles,
  Fabricate,
  FireShield,
  FountOfMoonlight,
  FreedomOfMovement,
  GiantInsect,
  GraspingVine,
  GreaterInvisibility,
  GuardianOfFaith,
  HallucinatoryTerrain,
  IceStorm,
  LeomundsSecretChest,
  LocateCreature,
  MordenkainensFaithfulHound,
  MordenkainensPrivateSanctum,
  OtilukesResilientSphere,
  PhantasmalKiller,
  Polymorph,
  StaggeringSmite,
  StoneShape,
  Stoneskin,
  SummonAberration,
  SummonConstruct,
  SummonElemental,
  VitriolicSphere,
  WallOfFire,
]
