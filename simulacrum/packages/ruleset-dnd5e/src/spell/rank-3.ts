import { ActionDurations, Actions, Attributes, CharacterEffects, Creatures, Abilities } from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, MovementType, TargetType, TestDamage, TouchRange, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, Ranged, UnarmedAttack, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Charmed, Frightened, Incapacitated, Paralyzed, Poisoned, Prone } from '@simulacrum/ruleset-dnd5e/condition'
import { Beast, Fey, Undead } from '@simulacrum/ruleset-dnd5e/creature-type'
import { Acid, Bludgeoning, Cold, Fire, Force, Lightning, Necrotic, Radiant, Slashing } from '@simulacrum/ruleset-dnd5e/damage-type'
import {
  Abjuration,
  AnyCreature,
  Conjuration,
  Divination,
  Evocation,
  Illusion,
  Necromancy,
  Transmutation,
  Spell,
  Rank3,
  Concentration,
  Ritual,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Bard, Cleric, Druid, Paladin, Ranger, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Duration from '@simulacrum/ruleset-dnd5e/duration'

const {
  ArmorClass,
  Charisma,
  Constitution,
  ConstitutionSave,
  Dexterity,
  DexteritySave,
  HitPoints,
  Intelligence,
  MeleeAttack,
  MovementSpeed,
  SpellAttack,
  Strength,
  StrengthSave,
  Wisdom,
  WisdomSave,
} = PlayerCharacteristics

const speedBecomesZero = CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.set(0)))

const vitality = Actions.select({
  range: 30,
  targets: AnyCreature,
  effects: [Actions.gainResource(HitPointResourcePool, RandomExpressions.dice(2, 6))],
})

const lightningStrike = Actions.select({
  range: Maths.Infinity,
  area: {
    type: AreaShape.Sphere,
    radius: 5,
  },
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellSaveDC,
      defense: DexteritySave,
      defenderRolls: true,
      outcomes: {
        success: [Actions.damage(RandomExpressions.dice(3, 10), Lightning)],
        failure: [Actions.damage(Actions.half(TestDamage))],
      },
    }),
  ],
})

const drainingTouch = Actions.select({
  range: TouchRange,
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellAttack,
      defense: PlayerCharacteristics.ArmorClass,
      outcomes: {
        success: [
          Actions.damage(RandomExpressions.dice(3, 6), Necrotic),
          Actions.on(ActionRole.Self, [
            Actions.gainResource(HitPointResourcePool, Expressions.descriptive('half the damage dealt as', Actions.half(TestDamage))),
          ]),
        ],
        failure: [],
      },
    }),
  ],
})

export const AnimateDead = Abilities.defineAbility('spell/animate-dead', {
  name: 'Animate Dead',
  universal: false,
  tags: [Spell, Rank3, Necromancy, Cleric, Wizard],
  actions: [
    Actions.action({
      name: 'Animate Dead',
      description:
        '**Range:** 10 feet · **Components:** V, S, M (a drop of blood, a piece of flesh, and a pinch of bone dust) · **Duration:** Instantaneous\n\nTurn a pile of bones or the corpse of a Medium or Small Humanoid within range into an Undead creature: bones become a Skeleton, a corpse a Zombie.\n\nAs a Bonus Action on each of your turns, you can mentally command any of your creations within 60 feet of you, giving all those you command the same order. Decide its action and movement for its next turn, or give a general command such as guarding a room, which it follows until the task is done. Without orders, it takes the Dodge action and moves only to avoid harm.\n\nYou control it for 24 hours. To keep control for another 24 hours, cast this spell again before that time ends; such a casting renews your control over up to four creatures animated with this spell instead of making a new one.\n\n**Higher-Level Slot:** You animate or keep control of two more Undead per slot level above 3, each from a different corpse or pile of bones.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const AuraOfVitality = Abilities.defineAbility('spell/aura-of-vitality', {
  name: 'Aura of Vitality',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Cleric, Druid, Paladin, Concentration],
  actions: [
    Actions.action({
      name: 'Aura of Vitality',
      description:
        '**Components:** V\n\nAn aura surrounds you in a 30-foot Emanation. You can heal one creature in it when you create it and again at the start of each of your turns.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        vitality,
        Actions.on(ActionRole.Self, [
          Actions.condition('Aura of Vitality', {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnStart,
                effects: [vitality],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const BeaconOfHope = Abilities.defineAbility('spell/beacon-of-hope', {
  name: 'Beacon of Hope',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Cleric, Concentration],
  actions: [
    Actions.action({
      name: 'Beacon of Hope',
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
          range: 30,
          count: Maths.Infinity,
          targets: AnyCreature,
          effects: [
            Actions.condition('Beacon of Hope', {
              duration: [Duration.Concentration, ActionDurations.minutes(1)],
              effects: [
                CharacterEffects.descriptive(
                  'It has Advantage on Wisdom saving throws and Death Saving Throws, and any healing restores the maximum number of Hit Points possible.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const BestowCurse = Abilities.defineAbility('spell/bestow-curse', {
  name: 'Bestow Curse',
  universal: false,
  tags: [Spell, Rank3, Necromancy, Bard, Cleric, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Bestow Curse',
      description:
        "**Range:** Touch · **Components:** V, S\n\n**Higher-Level Slot:** With a level 4 slot, you can concentrate on the spell for up to 10 minutes. With a level 5 or higher slot it doesn't need Concentration and lasts 8 hours (level 5-6), 24 hours (level 7-8), or until dispelled (level 9).",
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
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Bestow Curse', {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                    effects: [CharacterEffects.descriptive('It is cursed, suffering one of the following effects of your choice.')],
                  }),
                  Actions.choose([
                    {
                      effects: [
                        Actions.descriptive('Choose one ability. It has Disadvantage on ability checks and saving throws made with that ability.'),
                      ],
                    },
                    {
                      effects: [Actions.descriptive('It has Disadvantage on attack rolls against you.')],
                    },
                    {
                      effects: [
                        Actions.descriptive('At the start of each of its turns in combat, it makes another save.'),
                        Actions.test({
                          offense: PlayerCharacteristics.SpellSaveDC,
                          defense: WisdomSave,
                          defenderRolls: true,
                          outcomes: {
                            success: [Actions.descriptive('It must take the Dodge action on that turn.')],
                            failure: [],
                          },
                        }),
                      ],
                    },
                    {
                      effects: [
                        Actions.descriptive('Whenever you deal damage to it with an attack roll or a spell, it takes an extra 1d8 Necrotic damage.'),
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
    }),
  ],
})

export const BlindingSmite = Abilities.defineAbility('spell/blinding-smite', {
  name: 'Blinding Smite',
  universal: false,
  tags: [Spell, Rank3, Evocation, Paladin],
  actions: [
    Actions.action({
      name: 'Blinding Smite',
      description: '**Range:** Self · **Components:** V\n\n**Higher-Level Slot:** +1d8 damage per slot level above 3.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You hit a creature with a Melee weapon or an Unarmed Strike, and cast this immediately afterward',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(RandomExpressions.dice(3, 8), Radiant),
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
        ]),
      ],
    }),
  ],
})

export const Blink = Abilities.defineAbility('spell/blink', {
  name: 'Blink',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Blink',
      description:
        "**Components:** V, S\n\nWhile on the Ethereal Plane, you can see the plane you left in shades of gray, out to 60 feet. You can affect and be affected only by other creatures on the Ethereal Plane, and creatures elsewhere can't perceive you without a special ability that lets them.\n\nYou return at the start of your next turn, or when the spell ends if you are still there, to an unoccupied space you can see within 10 feet of the space you left (or the nearest one if there is none).",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Blink', {
            duration: ActionDurations.minutes(1),
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnEnd,
                effects: [
                  Actions.descriptive(
                    'Roll 1d6. On a 4-6, you vanish to the Ethereal Plane, or the spell ends instantly if you are already on that plane.'
                  ),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const CallLightning = Abilities.defineAbility('spell/call-lightning', {
  name: 'Call Lightning',
  universal: false,
  tags: [Spell, Rank3, Conjuration, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Call Lightning',
      description:
        '**Range:** 120 feet · **Components:** V, S\n\nA storm cloud appears at a point you can see above yourself within range: a Cylinder 10 feet tall with a 60-foot radius. Lightning strikes a point you can see under it when you cast the spell, and each later strike can hit the same point or a different one.\n\nIf you cast this outdoors in a storm, you take control of that storm instead of creating a cloud, and the damage increases by 1d10.\n\n**Higher-Level Slot:** +1d10 damage per slot level above 3.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        lightningStrike,
        Actions.on(ActionRole.Self, [
          Actions.condition('Call Lightning', {
            duration: [Duration.Concentration, ActionDurations.minutes(10)],
            actions: [
              Actions.action({
                name: 'Call Down Lightning',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [lightningStrike],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Clairvoyance = Abilities.defineAbility('spell/clairvoyance', {
  name: 'Clairvoyance',
  universal: false,
  tags: [Spell, Rank3, Divination, Bard, Cleric, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Clairvoyance',
      description:
        '**Range:** 1 mile · **Components:** V, S, M (a focus worth 100+ GP, either a jeweled horn for hearing or a glass eye for seeing) · **Duration:** Concentration, up to 10 minutes\n\nCreate an Invisible, intangible, invulnerable sensor within range, in a place you have visited or seen before or in an obvious spot you have not, such as behind a door or around a corner. It stays there for the duration.\n\nChoose seeing or hearing when you cast the spell. You can use that sense through the sensor as if you were in its space, and switch between the two as a Bonus Action. A creature that can see the sensor, such as one with Truesight, sees a glowing orb about the size of your fist.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [],
    }),
  ],
})

export const ConjureAnimals = Abilities.defineAbility('spell/conjure-animals', {
  name: 'Conjure Animals',
  universal: false,
  tags: [Spell, Rank3, Conjuration, Druid, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Conjure Animals',
      description:
        '**Components:** V, S\n\nA Large pack of spectral, intangible animals, of a form you choose, appears in a space you can see. When you move on your turn, you can also move the pack up to 30 feet to an unoccupied space you can see.\n\n**Higher-Level Slot:** +1d10 damage per slot level above 3.',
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
            name: 'the pack',
            effects: [CharacterEffects.descriptive('You have Advantage on Strength saving throws while within 5 feet of the pack.')],
            actions: [
              Actions.action({
                name: 'Attack with the Pack',
                class: ActionClass.Free,
                requirement:
                  'The pack moves within 10 feet of a creature you can see, or a creature you can see enters a space within 10 feet of the pack or ends its turn there. A creature makes this save only once per turn',
                effects: [
                  Actions.select({
                    range: 10,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: DexteritySave,
                        defenderRolls: true,
                        outcomes: {
                          success: [Actions.damage(RandomExpressions.dice(3, 10), Slashing)],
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

export const ConjureBarrage = Abilities.defineAbility('spell/conjure-barrage', {
  name: 'Conjure Barrage',
  universal: false,
  tags: [Spell, Rank3, Conjuration, Ranger],
  actions: [
    Actions.action({
      name: 'Conjure Barrage',
      description:
        '**Components:** V, S, M (a Melee or Ranged weapon worth at least 1 CP) · **Duration:** Instantaneous\n\nSpectral copies of the weapon, or of its ammunition, fly forward and vanish. You choose which creatures you can see are affected.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 3.',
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
            type: AreaShape.Cone,
            length: 60,
          },
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(5, 8), Force)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Counterspell = Abilities.defineAbility('spell/counterspell', {
  name: 'Counterspell',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Counterspell',
      description: '**Range:** 60 feet · **Components:** S · **Duration:** Instantaneous',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
      ],
      trigger: {
        event: TriggerEvent.UsesAction,
        subject: {
          range: 60,
        },
        requirement: 'You see it casting a spell with Verbal, Somatic, or Material components',
      },
      effects: [
        Actions.on(ActionRole.Subject, [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.descriptive(
                  "The spell has no effect, and the action, Bonus Action, or Reaction used to cast it is wasted. If it was cast with a spell slot, the slot isn't expended."
                ),
              ],
              failure: [],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const CreateFoodAndWater = Abilities.defineAbility('spell/create-food-and-water', {
  name: 'Create Food and Water',
  universal: false,
  tags: [Spell, Rank3, Conjuration, Cleric, Paladin],
  actions: [
    Actions.action({
      name: 'Create Food and Water',
      description:
        '**Range:** 30 feet · **Components:** V, S · **Duration:** Instantaneous\n\nCreate 45 pounds of food and 30 gallons of clean, fresh water on the ground or in containers within range. The food is bland but nourishing, looks like any food you choose, and spoils after 24 hours if uneaten.',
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

export const CrusadersMantle = Abilities.defineAbility('spell/crusaders-mantle', {
  name: "Crusader's Mantle",
  universal: false,
  tags: [Spell, Rank3, Evocation, Paladin, Concentration],
  actions: [
    Actions.action({
      name: "Crusader's Mantle",
      description: '**Components:** V\n\nA magical aura surrounds you in a 30-foot Emanation.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition("Crusader's Mantle", {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.HitsWithAttack,
                subject: {
                  range: 30,
                  targets: [ActionRelation.Origin, ActionRelation.Ally],
                },
                source: {
                  tags: [[WeaponAttack, UnarmedAttack]],
                },
                effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(1, 4), Radiant)])],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Daylight = Abilities.defineAbility('spell/daylight', {
  name: 'Daylight',
  universal: false,
  tags: [Spell, Rank3, Evocation, Cleric, Druid, Paladin, Ranger, Sorcerer],
  actions: [
    Actions.action({
      name: 'Daylight',
      description:
        "**Components:** V, S\n\nThe area is Bright Light, and sheds Dim Light for another 60 feet. This light is sunlight.\n\nInstead of a point, you can cast the spell on an object that isn't being worn or carried. The sunlight then fills a 60-foot Emanation from it, and is blocked while something opaque covers the object.\n\nIf any of the spell's area overlaps Darkness created by a spell of level 3 or lower, that spell is dispelled.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the sunlight',
          range: 60,
          area: {
            type: AreaShape.Sphere,
            radius: 60,
          },
          duration: ActionDurations.hours(1),
        }),
      ],
    }),
  ],
})

export const DispelMagic = Abilities.defineAbility('spell/dispel-magic', {
  name: 'Dispel Magic',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Bard, Cleric, Druid, Paladin, Ranger, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Dispel Magic',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nYou can also target a magical effect.\n\n**Higher-Level Slot:** You automatically end a spell on the target if its level is no higher than the level of the slot you use.',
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
          targets: AnyCreature,
          types: [TargetType.Creature, TargetType.Object, TargetType.Zone],
          effects: [
            Actions.descriptive('Any ongoing spell of level 3 or lower on it ends.'),
            Actions.descriptive(
              "For each ongoing spell of level 4 or higher on it, make an ability check using your spellcasting ability (DC 10 plus the spell's level). On a success, that spell ends."
            ),
          ],
        }),
      ],
    }),
  ],
})

export const ElementalWeapon = Abilities.defineAbility('spell/elemental-weapon', {
  name: 'Elemental Weapon',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Druid, Paladin, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Elemental Weapon',
      description:
        '**Range:** Touch · **Components:** V, S\n\nThe target must be a nonmagical weapon. Choose Acid, Cold, Fire, Lightning, or Thunder.\n\n**Higher-Level Slot:** The bonus becomes +2 and the extra damage 2d4 with a level 5-6 slot, or +3 and 3d4 with a level 7 or higher slot.',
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
          types: [TargetType.Object],
          effects: [
            Actions.condition('Elemental Weapon', {
              duration: [Duration.Concentration, ActionDurations.hours(1)],
              effects: [
                CharacterEffects.descriptive(
                  'It is a magic weapon with a +1 bonus to attack rolls, and deals an extra 1d4 damage of the chosen type when it hits.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Fear = Abilities.defineAbility('spell/fear', {
  name: 'Fear',
  universal: false,
  tags: [Spell, Rank3, Illusion, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Fear',
      description: '**Components:** V, S, M (a white feather)',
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
            type: AreaShape.Cone,
            length: 30,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.descriptive('It drops whatever it is holding.'),
                  Actions.condition(Frightened, {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                    effects: [
                      CharacterEffects.descriptive(
                        'On each of its turns it takes the Dash action and moves away from you by the safest route, unless it has nowhere to go.'
                      ),
                    ],
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.TurnEnd,
                        requirement: "It doesn't have line of sight to you",
                        effects: [
                          Actions.test({
                            offense: PlayerCharacteristics.SpellSaveDC,
                            defense: WisdomSave,
                            defenderRolls: true,
                            outcomes: {
                              success: [],
                              failure: [Actions.expire()],
                            },
                          }),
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

export const FeignDeath = Abilities.defineAbility('spell/feign-death', {
  name: 'Feign Death',
  universal: false,
  tags: [Spell, Rank3, Necromancy, Bard, Cleric, Druid, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Feign Death',
      description: '**Range:** Touch · **Components:** V, S, M (a pinch of graveyard dirt)\n\nThe target must be willing.',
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
            Actions.condition('Feign Death', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive(
                  'It appears dead to outward inspection and to spells that determine its status. It has Resistance to all damage except Psychic and Immunity to the Poisoned condition.'
                ),
                speedBecomesZero,
              ],
            }),
            Actions.condition(Blinded, {
              duration: ActionDurations.hours(1),
            }),
            Actions.condition(Incapacitated, {
              duration: ActionDurations.hours(1),
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Fireball = Abilities.defineAbility('spell/fireball', {
  name: 'Fireball',
  universal: false,
  tags: [Spell, Rank3, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Fireball',
      description:
        "**Components:** V, S, M (a ball of bat guano and sulfur) · **Duration:** Instantaneous\n\nFlammable objects in the area that aren't being worn or carried start burning.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 3.",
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
                success: [Actions.damage(RandomExpressions.dice(8, 6), Fire)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Fly = Abilities.defineAbility('spell/fly', {
  name: 'Fly',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Fly',
      description:
        '**Range:** Touch · **Components:** V, S, M (a feather)\n\nThe target must be willing.\n\n**Higher-Level Slot:** One more target per slot level above 3.',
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
            Actions.condition('Fly', {
              duration: [Duration.Concentration, ActionDurations.minutes(10)],
              effects: [CharacterEffects.descriptive('It has a Fly Speed of 60 feet and can hover.')],
              endEffects: [Actions.descriptive('If it is still aloft, it falls unless it can stop the fall.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const GaseousForm = Abilities.defineAbility('spell/gaseous-form', {
  name: 'Gaseous Form',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Gaseous Form',
      description:
        '**Range:** Touch · **Components:** V, S, M (a bit of gauze)\n\nThe target must be willing. It shape-shifts into a misty cloud along with everything it is wearing and carrying.\n\n**Higher-Level Slot:** One more target per slot level above 3.',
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
            Actions.condition('Gaseous Form', {
              duration: [Duration.Concentration, ActionDurations.hours(1)],
              effects: [
                CharacterEffects.descriptive(
                  "Its only movement is a Fly Speed of 10 feet, and it can hover. It can enter and occupy another creature's space and pass through narrow openings, but treats liquids as solid surfaces."
                ),
                CharacterEffects.descriptive(
                  'It has Resistance to Bludgeoning, Piercing, and Slashing damage, Immunity to the Prone condition, and Advantage on Strength, Dexterity, and Constitution saving throws.'
                ),
                CharacterEffects.descriptive(
                  "It can't talk, manipulate objects, attack, or cast spells, and nothing it was carrying or holding can be dropped, used, or interacted with."
                ),
                CharacterEffects.descriptive('The spell ends on it if it drops to 0 Hit Points.'),
              ],
              actions: [
                Actions.action({
                  name: 'End Gaseous Form',
                  class: ActionClass.Action,
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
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

export const GlyphOfWarding = Abilities.defineAbility('spell/glyph-of-warding', {
  name: 'Glyph of Warding',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Bard, Cleric, Wizard],
  actions: [
    Actions.action({
      name: 'Glyph of Warding',
      description:
        '**Range:** Touch · **Components:** V, S, M (powdered diamond worth 200+ GP, which the spell consumes) · **Duration:** Until dispelled or triggered\n\nInscribe a glyph up to 10 feet in diameter on a surface, or hidden inside an object that can be closed, such as a book or chest. If the surface or object is moved more than 10 feet from where you cast the spell, the glyph breaks and the spell ends without triggering. Noticing the glyph takes a successful Wisdom (Perception) check against your spell save DC.\n\n**Trigger:** you decide what sets the glyph off, such as touching or stepping on it, coming within a certain distance, opening the object, or seeing the glyph. You can limit it to certain types of creature and exempt others, such as those who speak a password. The spell ends once it is triggered.\n\nChoose an explosive rune or a spell glyph when you inscribe it.\n\n**Spell Glyph:** as part of the casting, cast a prepared spell of level 3 or lower that targets a single creature or an area. It has no immediate effect, and takes effect when the glyph is triggered, targeting the triggering creature or centered on it. Hostile creatures, harmful objects, or traps it creates appear as close as possible to the intruder and attack it. If it requires Concentration, it lasts for its full duration.\n\n**Higher-Level Slot:** An explosive rune deals +1d8 damage per slot level above 3. A spell glyph can store a spell of up to the level of the slot you use.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [
        Actions.zone({
          name: 'the glyph',
          range: TouchRange,
          duration: ActionDurations.unlimited(),
          actions: [
            Actions.action({
              name: 'Explosive Rune',
              class: ActionClass.Free,
              requirement: 'The glyph is an explosive rune and its trigger occurs',
              effects: [
                Actions.select({
                  from: ActionRole.Bearer,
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
                          Actions.damage(
                            RandomExpressions.dice(5, 8),
                            Expressions.descriptive<DamageType>('Acid, Cold, Fire, Lightning, or Thunder (chosen when you create the glyph)', Fire)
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
        }),
      ],
    }),
  ],
})

export const Haste = Abilities.defineAbility('spell/haste', {
  name: 'Haste',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Haste',
      description: '**Components:** V, S, M (a shaving of licorice root)\n\nThe target must be willing, and you must be able to see it.',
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
          targets: AnyCreature,
          effects: [
            Actions.condition('Haste', {
              duration: [Duration.Concentration, ActionDurations.minutes(1)],
              effects: [
                CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.multiply(2))),
                Actions.bonus(ArmorClass, 2),
                CharacterEffects.descriptive(
                  'It has Advantage on Dexterity saving throws, and an additional action on each of its turns that it can use only to take the Attack (one attack only), Dash, Disengage, Hide, or Utilize action.'
                ),
              ],
              endEffects: [
                Actions.condition(Incapacitated, {
                  duration: ActionDurations.rounds(1, {
                    boundary: 'TurnEnd',
                    of: ActionRole.Bearer,
                  }),
                  effects: [speedBecomesZero],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const HungerOfHadar = Abilities.defineAbility('spell/hunger-of-hadar', {
  name: 'Hunger of Hadar',
  universal: false,
  tags: [Spell, Rank3, Conjuration, Warlock, Concentration],
  actions: [
    Actions.action({
      name: 'Hunger of Hadar',
      description:
        '**Components:** V, S, M (a pickled tentacle)\n\nThe Sphere is filled with Darkness that no light, magical or otherwise, can illuminate, and is Difficult Terrain. Its whispers and slurping can be heard up to 30 feet away. Only creatures fully inside it are Blinded.\n\nA creature takes the Cold damage when it starts its turn in the area, and makes the save when it ends its turn there.\n\n**Higher-Level Slot:** +1d6 Cold or Acid damage (your choice) per slot level above 3.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the Sphere',
          range: 150,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          ongoingEffects: [
            Actions.condition(Blinded),
            Actions.damage(RandomExpressions.dice(2, 6), Cold),
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(2, 6), Acid)],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const HypnoticPattern = Abilities.defineAbility('spell/hypnotic-pattern', {
  name: 'Hypnotic Pattern',
  universal: false,
  tags: [Spell, Rank3, Illusion, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Hypnotic Pattern',
      description:
        '**Components:** S, M (a pinch of confetti) · **Duration:** Concentration, up to 1 minute\n\nThe pattern appears for a moment and affects only creatures that can see it.',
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
            type: AreaShape.Cube,
            size: 30,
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
                      Duration.Concentration,
                      ActionDurations.minutes(1),
                      ActionDurations.endsOn({
                        event: TriggerEvent.TakesDamage,
                      }),
                    ],
                    effects: [
                      speedBecomesZero,
                      CharacterEffects.descriptive('The spell also ends on it if someone else uses an action to shake it out of its stupor.'),
                    ],
                  }),
                  Actions.condition(Incapacitated, {
                    duration: ActionDurations.while(Charmed),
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

export const LeomundsTinyHut = Abilities.defineAbility('spell/leomunds-tiny-hut', {
  name: "Leomund's Tiny Hut",
  universal: false,
  tags: [Spell, Rank3, Evocation, Bard, Wizard, Ritual],
  actions: [
    Actions.action({
      name: "Leomund's Tiny Hut",
      description:
        "**Range:** Self · **Components:** V, S, M (a crystal bead) · **Duration:** 8 hours\n\nA stationary 10-foot Emanation springs up around you. The spell fails if it isn't big enough to fully contain every creature in its area.\n\n- Creatures and objects inside when you cast the spell can pass through it freely; all others are barred.\n- Spells of level 3 or lower can't be cast through it, and their effects can't extend into it.\n- The air inside is comfortable and dry whatever the weather, and you can command the interior to have Dim Light or Darkness (no action required).\n- It is opaque from outside, in any color you choose, and transparent from inside.\n\nThe spell ends early if you leave the Emanation or cast it again.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const LightningArrow = Abilities.defineAbility('spell/lightning-arrow', {
  name: 'Lightning Arrow',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Ranger],
  actions: [
    Actions.action({
      name: 'Lightning Arrow',
      description:
        '**Range:** Self · **Components:** V, S · **Duration:** Instantaneous\n\nYou cast this immediately after the attack hits or misses. The weapon or ammunition turns into a lightning bolt, then returns to its normal form.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 3, for both effects.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      trigger: {
        event: TriggerEvent.Attacks,
        source: {
          tags: [Ranged, WeaponAttack],
        },
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(RandomExpressions.dice(4, 8), Lightning),
          Actions.descriptive("It takes only half as much if the attack missed. This replaces the attack's own damage and other effects."),
        ]),
        Actions.select({
          from: ActionRole.Object,
          area: {
            type: AreaShape.Sphere,
            radius: 10,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(2, 8), Lightning)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const LightningBolt = Abilities.defineAbility('spell/lightning-bolt', {
  name: 'Lightning Bolt',
  universal: false,
  tags: [Spell, Rank3, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Lightning Bolt',
      description:
        '**Components:** V, S, M (a bit of fur and a crystal rod) · **Duration:** Instantaneous\n\nThe Line is 100 feet long and 5 feet wide, in a direction you choose.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 3.',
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
            type: AreaShape.Line,
            length: 100,
            width: 5,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(8, 6), Lightning)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MagicCircle = Abilities.defineAbility('spell/magic-circle', {
  name: 'Magic Circle',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Cleric, Paladin, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Magic Circle',
      description:
        "**Components:** V, S, M (salt and powdered silver worth 100+ GP, which the spell consumes)\n\nThe Cylinder has a 10-foot radius and is 20 feet tall, centered on a point on the ground you can see. Choose one or more creature types: Celestials, Elementals, Fey, Fiends, or Undead. For a creature of a chosen type:\n\n- It can't willingly enter the Cylinder by nonmagical means, and must succeed on a Charisma saving throw to enter using teleportation or interplanar travel.\n- It has Disadvantage on attack rolls against targets inside the Cylinder.\n- Targets inside can't be possessed by it or gain the Charmed or Frightened condition from it.\n\nYou can instead make the circle work in reverse, keeping such creatures in and protecting targets outside.\n\n**Higher-Level Slot:** Lasts 1 more hour per slot level above 3.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.zone({
          name: 'the circle',
          range: 10,
          area: {
            type: AreaShape.Cylinder,
            radius: 10,
            height: 20,
          },
          duration: ActionDurations.hours(1),
        }),
      ],
    }),
  ],
})

export const MajorImage = Abilities.defineAbility('spell/major-image', {
  name: 'Major Image',
  universal: false,
  tags: [Spell, Rank3, Illusion, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Major Image',
      description:
        "**Range:** 120 feet · **Components:** V, S, M (a bit of fleece) · **Duration:** Concentration, up to 10 minutes\n\nCreate the image of an object, creature, or other visible phenomenon, no larger than a 20-foot Cube, at a spot you can see within range. It seems real, with fitting sounds, smells, and temperature, but can't deal damage or cause conditions.\n\nWhile you are within range of the illusion, you can take a Magic action to move it to any other spot within range, altering its appearance so its movement looks natural. You can also have it make different sounds at different times, even holding a conversation.\n\nThings pass through the image, so physical contact reveals it as an illusion. So does a Study action with a successful Intelligence (Investigation) check against your spell save DC. A creature that knows the truth can see through the image, and its other sensory qualities become faint to it.\n\n**Higher-Level Slot:** With a level 4 or higher slot, the spell lasts until dispelled and needs no Concentration.",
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

export const MassHealingWord = Abilities.defineAbility('spell/mass-healing-word', {
  name: 'Mass Healing Word',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Bard, Cleric],
  actions: [
    Actions.action({
      name: 'Mass Healing Word',
      description:
        '**Components:** V · **Duration:** Instantaneous\n\nYou must be able to see each target. You can be one of them.\n\n**Higher-Level Slot:** +1d4 healing per slot level above 3.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: 60,
          count: 6,
          effects: [
            Actions.gainResource(
              HitPointResourcePool,
              NumericExpressions.sum([RandomExpressions.dice(2, 4), PlayerCharacteristics.SpellcastingModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
})

export const MeldIntoStone = Abilities.defineAbility('spell/meld-into-stone', {
  name: 'Meld into Stone',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Cleric, Druid, Ranger, Ritual],
  actions: [
    Actions.action({
      name: 'Meld into Stone',
      description:
        "**Range:** Touch · **Components:** V, S\n\nStep into a stone object or surface you touch that is large enough to contain your body, merging with it along with your equipment. No nonmagical sense can detect you there.\n\nMinor damage to the stone doesn't harm you. If it is partly destroyed or reshaped so that you no longer fit, it expels you and deals 6d6 Force damage to you. If it is completely destroyed or turned into another substance, it expels you and deals 50 Force damage to you. When expelled, you land in the unoccupied space closest to where you entered and have the [Prone](condition-tag:prone) condition.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Meld into Stone', {
            duration: ActionDurations.hours(8),
            effects: [
              CharacterEffects.descriptive(
                "You can't see outside the stone, and have Disadvantage on Wisdom (Perception) checks to hear sounds outside it. You stay aware of the passage of time and can cast spells on yourself."
              ),
              CharacterEffects.descriptive(
                "You can't move, except to spend 5 feet of movement to leave the stone where you entered it, which ends the spell."
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Nondetection = Abilities.defineAbility('spell/nondetection', {
  name: 'Nondetection',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Bard, Ranger, Wizard],
  actions: [
    Actions.action({
      name: 'Nondetection',
      description:
        '**Range:** Touch · **Components:** V, S, M (a pinch of diamond dust worth 25+ GP, which the spell consumes)\n\nThe target is a willing creature, or a place or object no larger than 10 feet in any dimension.',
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
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.condition('Nondetection', {
              duration: ActionDurations.hours(8),
              effects: [CharacterEffects.descriptive("It can't be targeted by Divination spells or perceived through magical scrying sensors.")],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const PhantomSteed = Abilities.defineAbility('spell/phantom-steed', {
  name: 'Phantom Steed',
  universal: false,
  tags: [Spell, Rank3, Illusion, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Phantom Steed',
      description:
        '**Components:** V, S\n\nA Large, quasi-real, horselike creature appears on the ground in a space you choose. You decide how it looks. It has a saddle, bit, and bridle, which vanish if carried more than 10 feet away from it.\n\nYou or a creature you choose can ride it. It uses the Riding Horse stat block, except for its Speed, and can travel 13 miles in an hour.\n\nWhen the spell ends, the steed fades, giving its rider 1 minute to dismount. The spell ends early if the steed takes any damage.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.conjure({
          range: 30,
          duration: ActionDurations.hours(1),
          creature: Creatures.buildCreatureRecord({
            name: 'the steed',
            tags: [Beast],
            characteristics: {
              [ArmorClass.id]: 11,
              [HitPoints.id]: 13,
              [MovementSpeed.id]: 100,
              [Strength.id]: 16,
              [Dexterity.id]: 13,
              [Constitution.id]: 12,
              [Intelligence.id]: 2,
              [Wisdom.id]: 11,
              [Charisma.id]: 7,
              [MeleeAttack.id]: 5,
            },
            actions: [
              Actions.attack({
                name: 'Hooves',
                class: ActionClass.Action,
                tags: [Melee],
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                range: 5,
                offense: MeleeAttack,
                defense: ArmorClass,
                dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 3]),
                damageType: Bludgeoning,
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const PlantGrowth = Abilities.defineAbility('spell/plant-growth', {
  name: 'Plant Growth',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Bard, Druid, Ranger],
  actions: [
    Actions.action({
      name: 'Plant Growth',
      description:
        '**Range:** 150 feet · **Components:** V, S · **Duration:** Instantaneous\n\nThe casting time you use decides the effect.\n\n- **Overgrowth:** normal plants in a 100-foot-radius Sphere centered on a point within range become thick and overgrown. Moving through the area costs 4 feet of movement for every 1 foot. You can exclude areas of any size within it.\n- **Enrichment:** plants within half a mile of a point within range are enriched for 365 days, yielding twice the normal amount of food when harvested. They can benefit from only one Plant Growth per year.',
      class: ActionClass.Activity,
      costs: [],
      annotation: 'Action (Overgrowth) or 8 hours (Enrichment)',
      effects: [],
    }),
  ],
})

export const ProtectionFromEnergy = Abilities.defineAbility('spell/protection-from-energy', {
  name: 'Protection from Energy',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Cleric, Druid, Ranger, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Protection from Energy',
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
            Actions.condition('Protection from Energy', {
              duration: [Duration.Concentration, ActionDurations.hours(1)],
              effects: [
                CharacterEffects.descriptive('It has Resistance to one damage type of your choice: Acid, Cold, Fire, Lightning, or Thunder.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const RemoveCurse = Abilities.defineAbility('spell/remove-curse', {
  name: 'Remove Curse',
  universal: false,
  tags: [Spell, Rank3, Abjuration, Cleric, Paladin, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Remove Curse',
      description: '**Range:** Touch · **Components:** V, S · **Duration:** Instantaneous',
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
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.descriptive(
              "All curses affecting it end. A cursed magic item stays cursed, but its owner's Attunement to it is broken, so it can be removed or discarded."
            ),
          ],
        }),
      ],
    }),
  ],
})

export const Revivify = Abilities.defineAbility('spell/revivify', {
  name: 'Revivify',
  universal: false,
  tags: [Spell, Rank3, Necromancy, Cleric, Druid, Paladin, Ranger],
  actions: [
    Actions.action({
      name: 'Revivify',
      description:
        "**Range:** Touch · **Components:** V, S, M (a diamond worth 300+ GP, which the spell consumes) · **Duration:** Instantaneous\n\nThe target must have died within the last minute, and not of old age. It returns to life, but the spell doesn't restore missing body parts.",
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
          effects: [Actions.gainResource(HitPointResourcePool, 1)],
        }),
      ],
    }),
  ],
})

export const Sending = Abilities.defineAbility('spell/sending', {
  name: 'Sending',
  universal: false,
  tags: [Spell, Rank3, Divination, Bard, Cleric, Wizard],
  actions: [
    Actions.action({
      name: 'Sending',
      description:
        '**Range:** Unlimited · **Components:** V, S, M (a copper wire) · **Duration:** Instantaneous\n\nSend a message of 25 words or fewer to a creature you have met, or one described to you by someone who has met it. The target hears it in its mind, understands its meaning, recognizes you if it knows you, and can answer in the same way immediately.\n\nThe message can cross any distance and even reach other planes, though a target on a different plane than you has a 5 percent chance not to receive it. You know if the delivery fails.\n\nA creature that receives your message can block you from reaching it with this spell for 8 hours. If you try during that time, you learn you are blocked and the spell fails.',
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

export const SleetStorm = Abilities.defineAbility('spell/sleet-storm', {
  name: 'Sleet Storm',
  universal: false,
  tags: [Spell, Rank3, Conjuration, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Sleet Storm',
      description:
        '**Components:** V, S, M (a miniature umbrella)\n\nThe Cylinder has a 20-foot radius and is 40 feet tall. It is Heavily Obscured, its ground is Difficult Terrain, and exposed flames in it are doused.\n\nA creature makes the save when it enters the Cylinder for the first time on a turn or starts its turn there.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the sleet',
          range: 150,
          area: {
            type: AreaShape.Cylinder,
            radius: 20,
            height: 40,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          ongoingEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.condition(Prone), Actions.descriptive('It loses Concentration.')],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Slow = Abilities.defineAbility('spell/slow', {
  name: 'Slow',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Bard, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Slow',
      description: '**Components:** V, S, M (a drop of molasses) · **Duration:** Concentration, up to 1 minute',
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
            type: AreaShape.Cube,
            size: 40,
          },
          count: 6,
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Slow', {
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
                    effects: [
                      CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.multiply(0.5))),
                      Actions.bonus(ArmorClass, -2),
                      CharacterEffects.descriptive(
                        "It takes a −2 penalty to Dexterity saving throws and can't take Reactions. On its turns it can take either an action or a Bonus Action, not both, and can make only one attack if it takes the Attack action."
                      ),
                      CharacterEffects.descriptive('If it casts a spell with a Somatic component, the spell has a 25 percent chance to fail.'),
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

export const SpeakWithDead = Abilities.defineAbility('spell/speak-with-dead', {
  name: 'Speak with Dead',
  universal: false,
  tags: [Spell, Rank3, Necromancy, Bard, Cleric, Wizard],
  actions: [
    Actions.action({
      name: 'Speak with Dead',
      description:
        "**Range:** 10 feet · **Components:** V, S, M (burning incense) · **Duration:** 10 minutes\n\nChoose a corpse within range and ask it up to five questions while the spell lasts. It must have a mouth. The spell fails if the creature was Undead when it died, or if its corpse was the target of this spell within the past 10 days.\n\nThe corpse knows only what it knew in life, including its languages. Its answers are usually brief, cryptic, or repetitive, and it needn't be truthful if you are antagonistic toward it or it recognizes you as an enemy. Only its animating spirit returns, not its soul, so it can't learn anything new, understand what has happened since it died, or speculate about the future.",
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

export const SpeakWithPlants = Abilities.defineAbility('spell/speak-with-plants', {
  name: 'Speak with Plants',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Bard, Druid, Ranger],
  actions: [
    Actions.action({
      name: 'Speak with Plants',
      description:
        "**Range:** Self · **Components:** V, S · **Duration:** 10 minutes\n\nPlants in an immobile 30-foot Emanation gain limited sentience, letting them communicate with you and follow simple commands. You can question them about events in the area within the past day, such as creatures that passed and the weather. They can move their branches, tendrils, and stalks for you, but can't uproot themselves.\n\nYou can turn Difficult Terrain caused by plants into ordinary terrain for the duration, or ordinary terrain where plants are present into Difficult Terrain. You can communicate with a Plant creature in the area as if you shared a language.",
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

export const SpiritGuardians = Abilities.defineAbility('spell/spirit-guardians', {
  name: 'Spirit Guardians',
  universal: false,
  tags: [Spell, Rank3, Conjuration, Cleric, Concentration],
  actions: [
    Actions.action({
      name: 'Spirit Guardians',
      description:
        '**Components:** V, S, M (a prayer scroll)\n\nSpirits flit around you in a 15-foot Emanation: angelic or fey (your choice) if you are good or neutral, fiendish if you are evil. When you cast the spell, you can designate creatures that are unaffected by it.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 3.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Spirit Guardians', {
            duration: [Duration.Concentration, ActionDurations.minutes(10)],
            effects: [
              CharacterEffects.descriptive("Any creature you didn't exempt has its Speed halved in the Emanation."),
              CharacterEffects.descriptive(
                'Such a creature also makes the save below when the Emanation enters its space and when it enters the Emanation, but only once per turn.'
              ),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnEnd,
                subject: {
                  range: 15,
                },
                effects: [
                  Actions.on(ActionRole.Subject, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: WisdomSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.damage(
                            RandomExpressions.dice(3, 8),
                            Expressions.descriptive<DamageType>('Radiant (if you are good or neutral) or Necrotic (if you are evil) type', Radiant)
                          ),
                        ],
                        failure: [Actions.damage(Actions.half(TestDamage))],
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

export const StinkingCloud = Abilities.defineAbility('spell/stinking-cloud', {
  name: 'Stinking Cloud',
  universal: false,
  tags: [Spell, Rank3, Conjuration, Bard, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Stinking Cloud',
      description:
        '**Components:** V, S, M (a rotten egg)\n\nThe cloud is Heavily Obscured, and a strong wind (such as the one from Gust of Wind) disperses it. A creature makes the save when it starts its turn in the cloud.',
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
          range: 90,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          ongoingEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Poisoned, {
                    duration: ActionDurations.until(GameTimeUnit.Turn),
                    effects: [CharacterEffects.descriptive("It can't take an action or a Bonus Action.")],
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

export const SummonFey = Abilities.defineAbility('spell/summon-fey', {
  name: 'Summon Fey',
  universal: false,
  tags: [Spell, Rank3, Conjuration, Druid, Ranger, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Summon Fey',
      description:
        '**Components:** V, S, M (a gilded flower worth 300+ GP)\n\nA Small Fey spirit appears in a space you can see, resembling a Fey creature of your choice. Choose its mood when you cast the spell, which decides the effect of its Fey Step: Fuming, Mirthful, or Tricksy.\n\nIt is an ally to you and your allies. In combat it shares your Initiative count and acts right after you. It obeys your verbal commands (no action required); without any, it takes the Dodge action and moves only to avoid danger. It disappears when it drops to 0 Hit Points. Its attacks and saves use your spell attack modifier and spell save DC, and its Proficiency Bonus equals yours.\n\n**Higher-Level Slot:** Per slot level above 3, the spirit gains +1 Armor Class, +10 Hit Points, and +1 damage. Its number of attacks is half the slot level, rounded down.',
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
            name: 'the Fey spirit',
            tags: [Fey],
            characteristics: {
              [ArmorClass.id]: 15,
              [HitPoints.id]: 30,
              [MovementSpeed.id]: 30,
              [Strength.id]: 13,
              [Dexterity.id]: 16,
              [Constitution.id]: 14,
              [Intelligence.id]: 14,
              [Wisdom.id]: 11,
              [Charisma.id]: 16,
            },
            effects: [
              CharacterEffects.descriptive(
                'It has a Fly Speed of 30 feet, Immunity to the Charmed condition, Darkvision (60 feet), and Passive Perception 10. It speaks Sylvan and understands the languages you know.'
              ),
              CharacterEffects.descriptive('Multiattack: it makes one Fey Blade attack with its action, or more with a higher-level slot.'),
            ],
            actions: [
              Actions.attack({
                name: 'Fey Blade',
                class: ActionClass.Action,
                tags: [Melee],
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                range: 5,
                offense: SpellAttack,
                defense: ArmorClass,
                dice: NumericExpressions.sum([RandomExpressions.dice(2, 6), 6]),
                damageType: Force,
              }),
              Actions.action({
                name: 'Fey Step',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [
                  Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Teleport, 30)]),
                  Actions.choose([
                    {
                      label: 'Fuming',
                      effects: [Actions.descriptive('The spirit has Advantage on the next attack roll it makes before the end of this turn.')],
                    },
                    {
                      label: 'Mirthful',
                      effects: [
                        Actions.select({
                          from: ActionRole.Bearer,
                          range: 10,
                          effects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: WisdomSave,
                              defenderRolls: true,
                              outcomes: {
                                success: [
                                  Actions.condition(Charmed, {
                                    duration: [
                                      ActionDurations.minutes(1),
                                      ActionDurations.endsOn({
                                        event: TriggerEvent.TakesDamage,
                                      }),
                                    ],
                                    effects: [CharacterEffects.descriptive('You and the spirit are both the charmer.')],
                                  }),
                                ],
                                failure: [],
                              },
                            }),
                          ],
                        }),
                      ],
                    },
                    {
                      label: 'Tricksy',
                      effects: [
                        Actions.descriptive(
                          'The spirit fills a 10-foot Cube within 5 feet of it with magical Darkness, which lasts until the end of its next turn.'
                        ),
                      ],
                    },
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

export const SummonUndead = Abilities.defineAbility('spell/summon-undead', {
  name: 'Summon Undead',
  universal: false,
  tags: [Spell, Rank3, Necromancy, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Summon Undead',
      description:
        '**Range:** 90 feet · **Components:** V, S, M (a gilded skull worth 300+ GP)\n\nA Medium Undead spirit of the form you choose appears in a space you can see. It is an ally to you and your allies. In combat it shares your Initiative count and acts right after you. It obeys your verbal commands (no action required); without any, it takes the Dodge action and moves only to avoid danger. It disappears when it drops to 0 Hit Points. Its attacks and saves use your spell attack modifier and spell save DC, and its Proficiency Bonus equals yours.\n\nWhatever its form, the spirit has Immunity to Necrotic and Poison damage and to the Exhaustion, Frightened, Paralyzed, and Poisoned conditions. It has Darkvision (60 feet) and Passive Perception 10, and understands the languages you know. With Multiattack it makes one attack with its action, or more with a higher-level slot.\n\n**Higher-Level Slot:** Per slot level above 3, the spirit gains +1 Armor Class, +10 Hit Points, and +1 damage. Its number of attacks is half the slot level, rounded down.',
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
            label: 'Ghostly',
            effects: [
              Actions.conjure({
                range: 90,
                duration: [Duration.Concentration, ActionDurations.hours(1)],
                creature: Creatures.buildCreatureRecord({
                  name: 'the ghostly spirit',
                  tags: [Undead],
                  characteristics: {
                    [ArmorClass.id]: 14,
                    [HitPoints.id]: 30,
                    [MovementSpeed.id]: 30,
                    [Strength.id]: 12,
                    [Dexterity.id]: 16,
                    [Constitution.id]: 15,
                    [Intelligence.id]: 4,
                    [Wisdom.id]: 10,
                    [Charisma.id]: 9,
                  },
                  effects: [
                    CharacterEffects.descriptive('It has a Fly Speed of 40 feet and can hover.'),
                    CharacterEffects.descriptive(
                      'It can move through creatures and objects as if they were Difficult Terrain. If it ends its turn inside an object, it is shunted to the nearest unoccupied space and takes 1d10 Force damage for every 5 feet traveled.'
                    ),
                  ],
                  actions: [
                    Actions.attack({
                      name: 'Deathly Touch',
                      class: ActionClass.Action,
                      tags: [Melee],
                      costs: [
                        {
                          cost: 1,
                          resource: ActionEconomy.Actions,
                        },
                      ],
                      range: 5,
                      offense: SpellAttack,
                      defense: ArmorClass,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 6]),
                      damageType: Necrotic,
                      outcomes: {
                        success: [
                          Actions.condition(Frightened, {
                            duration: ActionDurations.rounds(1, {
                              boundary: 'TurnEnd',
                              of: ActionRole.Bearer,
                            }),
                          }),
                        ],
                      },
                    }),
                  ],
                }),
              }),
            ],
          },
          {
            label: 'Putrid',
            effects: [
              Actions.conjure({
                range: 90,
                duration: [Duration.Concentration, ActionDurations.hours(1)],
                creature: Creatures.buildCreatureRecord({
                  name: 'the putrid spirit',
                  tags: [Undead],
                  characteristics: {
                    [ArmorClass.id]: 14,
                    [HitPoints.id]: 30,
                    [MovementSpeed.id]: 30,
                    [Strength.id]: 12,
                    [Dexterity.id]: 16,
                    [Constitution.id]: 15,
                    [Intelligence.id]: 4,
                    [Wisdom.id]: 10,
                    [Charisma.id]: 9,
                  },
                  effects: [],
                  actions: [
                    Actions.action({
                      name: 'Festering Aura',
                      class: ActionClass.Free,
                      requirement: 'A creature other than you starts its turn within 5 feet of the spirit',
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
                                  Actions.condition(Poisoned, {
                                    duration: ActionDurations.rounds(1, {
                                      boundary: 'TurnStart',
                                      of: ActionRole.Bearer,
                                    }),
                                  }),
                                ],
                                failure: [],
                              },
                            }),
                          ],
                        }),
                      ],
                    }),
                    Actions.attack({
                      name: 'Rotting Claw',
                      class: ActionClass.Action,
                      tags: [Melee],
                      costs: [
                        {
                          cost: 1,
                          resource: ActionEconomy.Actions,
                        },
                      ],
                      range: 5,
                      offense: SpellAttack,
                      defense: ArmorClass,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 6), 6]),
                      damageType: Slashing,
                      outcomes: {
                        success: [
                          Actions.when(Actions.hasCondition(Poisoned), [
                            Actions.condition(Paralyzed, {
                              duration: ActionDurations.rounds(1, {
                                boundary: 'TurnEnd',
                                of: ActionRole.Bearer,
                              }),
                            }),
                          ]),
                        ],
                      },
                    }),
                  ],
                }),
              }),
            ],
          },
          {
            label: 'Skeletal',
            effects: [
              Actions.conjure({
                range: 90,
                duration: [Duration.Concentration, ActionDurations.hours(1)],
                creature: Creatures.buildCreatureRecord({
                  name: 'the skeletal spirit',
                  tags: [Undead],
                  characteristics: {
                    [ArmorClass.id]: 14,
                    [HitPoints.id]: 20,
                    [MovementSpeed.id]: 30,
                    [Strength.id]: 12,
                    [Dexterity.id]: 16,
                    [Constitution.id]: 15,
                    [Intelligence.id]: 4,
                    [Wisdom.id]: 10,
                    [Charisma.id]: 9,
                  },
                  effects: [],
                  actions: [
                    Actions.attack({
                      name: 'Grave Bolt',
                      class: ActionClass.Action,
                      tags: [Ranged],
                      costs: [
                        {
                          cost: 1,
                          resource: ActionEconomy.Actions,
                        },
                      ],
                      range: 150,
                      offense: SpellAttack,
                      defense: ArmorClass,
                      dice: NumericExpressions.sum([RandomExpressions.dice(2, 4), 6]),
                      damageType: Necrotic,
                    }),
                  ],
                }),
              }),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const Tongues = Abilities.defineAbility('spell/tongues', {
  name: 'Tongues',
  universal: false,
  tags: [Spell, Rank3, Divination, Bard, Cleric, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Tongues',
      description: '**Range:** Touch · **Components:** V, M (a miniature ziggurat)',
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
            Actions.condition('Tongues', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive(
                  'It understands any spoken or signed language it hears or sees. When it speaks or signs, any creature that knows at least one language and can hear or see it understands.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const VampiricTouch = Abilities.defineAbility('spell/vampiric-touch', {
  name: 'Vampiric Touch',
  universal: false,
  tags: [Spell, Rank3, Necromancy, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Vampiric Touch',
      description:
        '**Components:** V, S\n\nThis is a melee spell attack. Later attacks can target the same creature or a different one.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 3.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        drainingTouch,
        Actions.on(ActionRole.Self, [
          Actions.condition('Vampiric Touch', {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            actions: [
              Actions.action({
                name: 'Repeat the Attack',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [drainingTouch],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const WaterBreathing = Abilities.defineAbility('spell/water-breathing', {
  name: 'Water Breathing',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Druid, Ranger, Sorcerer, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Water Breathing',
      description: '**Components:** V, S, M (a short reed)\n\nThe targets must be willing. You can be one of them.',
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
          count: 10,
          effects: [
            Actions.condition('Water Breathing', {
              duration: ActionDurations.hours(24),
              effects: [CharacterEffects.descriptive('It can breathe underwater, as well as in its normal way.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const WaterWalk = Abilities.defineAbility('spell/water-walk', {
  name: 'Water Walk',
  universal: false,
  tags: [Spell, Rank3, Transmutation, Cleric, Druid, Ranger, Sorcerer, Ritual],
  actions: [
    Actions.action({
      name: 'Water Walk',
      description: '**Components:** V, S, M (a piece of cork)\n\nThe targets must be willing. You can be one of them.',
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
          count: 10,
          effects: [
            Actions.condition('Water Walk', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive(
                  'It can cross any liquid surface, such as water, acid, mud, snow, quicksand, or lava, as if it were harmless solid ground, though the heat of molten lava can still damage it.'
                ),
                CharacterEffects.descriptive(
                  'It must take a Bonus Action to pass from the surface into the liquid or back, but if it falls into the liquid, it passes through the surface.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const WindWall = Abilities.defineAbility('spell/wind-wall', {
  name: 'Wind Wall',
  universal: false,
  tags: [Spell, Rank3, Evocation, Druid, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Wind Wall',
      description:
        "**Components:** V, S, M (a fan and a feather)\n\nThe wall rises from the ground and can be up to 50 feet long, 15 feet high, and 1 foot thick, in any shape that makes one continuous path along the ground.\n\n- It keeps fog, smoke, and other gases at bay, and creatures in gaseous form can't pass through it.\n- Small or smaller flying creatures or objects can't pass through it, and loose, lightweight materials brought into it fly upward.\n- Arrows, bolts, and other ordinary projectiles fired at targets behind it are deflected and miss automatically. Boulders hurled by Giants or siege engines and similar projectiles are unaffected.",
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
            length: 50,
            width: 1,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(4, 8), Bludgeoning)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const AllRank3Spells = [
  AnimateDead,
  AuraOfVitality,
  BeaconOfHope,
  BestowCurse,
  BlindingSmite,
  Blink,
  CallLightning,
  Clairvoyance,
  ConjureAnimals,
  ConjureBarrage,
  Counterspell,
  CreateFoodAndWater,
  CrusadersMantle,
  Daylight,
  DispelMagic,
  ElementalWeapon,
  Fear,
  FeignDeath,
  Fireball,
  Fly,
  GaseousForm,
  GlyphOfWarding,
  Haste,
  HungerOfHadar,
  HypnoticPattern,
  LeomundsTinyHut,
  LightningArrow,
  LightningBolt,
  MagicCircle,
  MajorImage,
  MassHealingWord,
  MeldIntoStone,
  Nondetection,
  PhantomSteed,
  PlantGrowth,
  ProtectionFromEnergy,
  RemoveCurse,
  Revivify,
  Sending,
  SleetStorm,
  Slow,
  SpeakWithDead,
  SpeakWithPlants,
  SpiritGuardians,
  StinkingCloud,
  SummonFey,
  SummonUndead,
  Tongues,
  VampiricTouch,
  WaterBreathing,
  WaterWalk,
  WindWall,
]
