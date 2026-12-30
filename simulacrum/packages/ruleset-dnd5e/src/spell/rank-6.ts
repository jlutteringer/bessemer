import { ActionDurations, Actions, Attributes, CharacterEffects, Creatures, Abilities } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRole, MovementType, PreviousTargets, TargetType, TouchRange, TriggerEvent, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, Ranged } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Charmed, Deafened, Frightened, Poisoned, Restrained, Stunned, Unconscious } from '@simulacrum/ruleset-dnd5e/condition'
import { Fiend, Humanoid } from '@simulacrum/ruleset-dnd5e/creature-type'
import { Cold, Fire, Force, Lightning, Necrotic, Piercing, Psychic, Radiant, Slashing } from '@simulacrum/ruleset-dnd5e/damage-type'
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
  untilStartOfYourNextTurn,
  Spell,
  Rank6,
  Concentration,
  Ritual,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Bard, Cleric, Druid, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import * as Duration from '@simulacrum/ruleset-dnd5e/duration'
import { HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'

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
  SpellAttack,
  Strength,
  Wisdom,
  WisdomSave,
} = PlayerCharacteristics

const untilEndOfItsNextTurn = ActionDurations.rounds(1, { boundary: 'TurnEnd', of: ActionRole.Bearer })

const speedBecomesZero = CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.set(0)))

export const ArcaneGate = Abilities.defineAbility('spell/arcane-gate', {
  name: 'Arcane Gate',
  universal: false,
  tags: [Spell, Rank6, Conjuration, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Arcane Gate',
      description:
        '**Range:** 500 feet · **Components:** V, S · **Duration:** Concentration, up to 10 minutes\n\nChoose two Large, unoccupied spaces on the ground that you can see: one within range and the other within 10 feet of you. A circular portal opens in each, a glowing ring filled with mist that blocks sight. The portals hover inches off the ground, perpendicular to it.\n\nEach portal is open on only one side, which you choose. Anything entering the open side of one exits from the open side of the other as if they were adjacent. As a Bonus Action, you can change the facing of the open sides.',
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

export const BladeBarrier = Abilities.defineAbility('spell/blade-barrier', {
  name: 'Blade Barrier',
  universal: false,
  tags: [Spell, Rank6, Evocation, Cleric, Concentration],
  actions: [
    Actions.action({
      name: 'Blade Barrier',
      description:
        "**Components:** V, S\n\nThe wall is straight, up to 100 feet long, 20 feet high, and 5 feet thick, or a ring up to 60 feet in diameter, 20 feet high, and 5 feet thick. It provides Three-Quarters Cover, and its space is Difficult Terrain.\n\nAfter the wall appears, a creature makes the save when it enters the wall's space or ends its turn there. It makes the save only once per turn.",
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
          range: 90,
          area: {
            type: AreaShape.Line,
            length: 100,
            width: 5,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(6, 10), Force)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
          ongoingEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(6, 10), Force)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ChainLightning = Abilities.defineAbility('spell/chain-lightning', {
  name: 'Chain Lightning',
  universal: false,
  tags: [Spell, Rank6, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Chain Lightning',
      description:
        '**Components:** V, S, M (three silver pins) · **Duration:** Instantaneous\n\nYou must be able to see the first target. A bolt leaps from it to each of the others.\n\n**Higher-Level Slot:** One more bolt leaps from the first target to another target per slot level above 6.',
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
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(10, 8), Lightning)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
            Actions.select({
              range: 30,
              count: 3,
              types: [TargetType.Creature, TargetType.Object],
              previous: PreviousTargets.Exclude,
              effects: [
                Actions.test({
                  offense: PlayerCharacteristics.SpellSaveDC,
                  defense: DexteritySave,
                  defenderRolls: true,
                  outcomes: {
                    success: [Actions.damage(RandomExpressions.dice(10, 8), Lightning)],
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
})

export const CircleOfDeath = Abilities.defineAbility('spell/circle-of-death', {
  name: 'Circle of Death',
  universal: false,
  tags: [Spell, Rank6, Necromancy, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Circle of Death',
      description:
        '**Components:** V, S, M (the powder of a crushed black pearl worth 500+ GP) · **Duration:** Instantaneous\n\n**Higher-Level Slot:** +2d8 damage per slot level above 6.',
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

const feySpiritAttack = Actions.select({
  from: ActionRole.Bearer,
  range: 5,
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellAttack,
      defense: PlayerCharacteristics.ArmorClass,
      outcomes: {
        success: [
          Actions.damage(NumericExpressions.sum([RandomExpressions.dice(3, 12), PlayerCharacteristics.SpellcastingModifier.variable]), Psychic),
          Actions.condition(Frightened, {
            duration: untilStartOfYourNextTurn,
            effects: [CharacterEffects.descriptive('You and the spirit are both the source of its fear.')],
          }),
        ],
        failure: [],
      },
    }),
  ],
})

export const ConjureFey = Abilities.defineAbility('spell/conjure-fey', {
  name: 'Conjure Fey',
  universal: false,
  tags: [Spell, Rank6, Conjuration, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Conjure Fey',
      description:
        '**Components:** V, S\n\nA Medium spirit that looks like a Fey creature of your choice appears in a space you can see. You make its attacks, which are melee spell attacks. On your later turns, you can teleport it to an unoccupied space you can see and attack again.\n\n**Higher-Level Slot:** +2d12 damage per slot level above 6.',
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
            name: 'the spirit',
            actions: [
              Actions.action({
                name: 'Move and Attack',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Teleport, 30)]), feySpiritAttack],
              }),
            ],
          }),
          onCreate: [feySpiritAttack],
        }),
      ],
    }),
  ],
})

export const Contingency = Abilities.defineAbility('spell/contingency', {
  name: 'Contingency',
  universal: false,
  tags: [Spell, Rank6, Abjuration, Wizard],
  actions: [
    Actions.action({
      name: 'Contingency',
      description:
        "**Range:** Self · **Components:** V, S, M (a gem-encrusted statuette of yourself worth 1,500+ GP) · **Duration:** 10 days\n\nChoose a spell of level 5 or lower that you can cast, that has a casting time of an action, and that can target you. You cast it as part of casting Contingency, expending slots for both, but it doesn't take effect yet. Instead, describe a trigger, such as being engulfed in water for Water Breathing.\n\nThe chosen spell takes effect immediately after the trigger first occurs, whether or not you want it to, and then Contingency ends. It affects only you, even if it can normally target others.\n\nYou can use only one Contingency at a time; casting the spell again ends the other. Contingency also ends if its material component is ever not on your person.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [],
    }),
  ],
})

export const CreateUndead = Abilities.defineAbility('spell/create-undead', {
  name: 'Create Undead',
  universal: false,
  tags: [Spell, Rank6, Necromancy, Cleric, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Create Undead',
      description:
        '**Range:** 10 feet · **Components:** V, S, M (one 150+ GP black onyx stone for each corpse) · **Duration:** Instantaneous\n\nYou can cast this spell only at night. Up to three corpses of Medium or Small Humanoids within range become Ghouls under your control.\n\nAs a Bonus Action on each of your turns, you can mentally command any of your creations within 120 feet of you, giving all those you command the same order. Decide its action and movement for its next turn, or give a general command such as guarding a place, which it follows until the task is done. Without orders, it takes the Dodge action and moves only to avoid harm.\n\nYou control it for 24 hours. To keep control for another 24 hours, cast this spell on it before that time ends; such a casting renews your control over up to three creatures animated with this spell instead of making new ones.\n\n**Higher-Level Slot:** You animate or keep control of four Ghouls (level 7); five Ghouls, or two Ghasts or Wights (level 8); or six Ghouls, three Ghasts or Wights, or two Mummies (level 9).',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const Disintegrate = Abilities.defineAbility('spell/disintegrate', {
  name: 'Disintegrate',
  universal: false,
  tags: [Spell, Rank6, Transmutation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Disintegrate',
      description:
        '**Components:** V, S, M (a lodestone and dust) · **Duration:** Instantaneous\n\nYou must be able to see the target. Instead of a creature, you can target a nonmagical object or a creation of magical force, such as a Wall of Force. The spell automatically disintegrates it if it is Large or smaller, or a 10-foot-Cube portion of it if it is Huge or larger.\n\n**Higher-Level Slot:** +3d6 damage per slot level above 6.',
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
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(NumericExpressions.sum([RandomExpressions.dice(10, 6), 40]), Force),
                  Actions.descriptive(
                    'If this damage reduces it to 0 Hit Points, it and everything nonmagical it is wearing and carrying turn to gray dust. Only a True Resurrection or Wish spell can revive it.'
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
})

export const DrawmijsInstantSummons = Abilities.defineAbility('spell/drawmijs-instant-summons', {
  name: "Drawmij's Instant Summons",
  universal: false,
  tags: [Spell, Rank6, Conjuration, Wizard, Ritual],
  actions: [
    Actions.action({
      name: "Drawmij's Instant Summons",
      description:
        "**Range:** Touch · **Components:** V, S, M (a sapphire worth 1,000+ GP) · **Duration:** Until dispelled\n\nTouch the sapphire and an object that weighs 10 pounds or less and is no longer than 6 feet. The spell leaves an Invisible mark on the object and invisibly inscribes its name on the sapphire. Each casting needs a different sapphire.\n\nAfterward, you can take a Magic action to speak the object's name and crush the sapphire. The object appears in your hand from any distance or plane, and the spell ends. If another creature is holding or carrying the object, it isn't transported, but you learn who that creature is and where it is.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

const eyebite = Actions.select({
  range: 60,
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellSaveDC,
      defense: WisdomSave,
      defenderRolls: true,
      outcomes: {
        success: [
          Actions.choose([
            {
              label: 'Asleep',
              effects: [
                Actions.condition(Unconscious, {
                  duration: [
                    Duration.Concentration,
                    ActionDurations.minutes(1),
                    ActionDurations.endsOn({
                      event: TriggerEvent.TakesDamage,
                    }),
                  ],
                  effects: [CharacterEffects.descriptive('It also wakes up if another creature takes an action to shake it awake.')],
                }),
              ],
            },
            {
              label: 'Panicked',
              effects: [
                Actions.condition(Frightened, {
                  duration: [Duration.Concentration, ActionDurations.minutes(1)],
                  effects: [
                    CharacterEffects.descriptive(
                      "On each of its turns, it must take the Dash action and move away from you by the safest and shortest route. This ends if it moves to a space at least 60 feet from you where it can't see you."
                    ),
                  ],
                }),
              ],
            },
            {
              label: 'Sickened',
              effects: [
                Actions.condition(Poisoned, {
                  duration: [Duration.Concentration, ActionDurations.minutes(1)],
                }),
              ],
            },
          ]),
        ],
        failure: [],
      },
    }),
  ],
})

export const Eyebite = Abilities.defineAbility('spell/eyebite', {
  name: 'Eyebite',
  universal: false,
  tags: [Spell, Rank6, Necromancy, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Eyebite',
      description:
        "**Components:** V, S\n\nYour eyes become an inky void. You must be able to see each target, and can't target a creature again once it has succeeded on a save against this casting.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        eyebite,
        Actions.on(ActionRole.Self, [
          Actions.condition('Eyebite', {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            actions: [
              Actions.action({
                name: 'Target Another Creature',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [eyebite],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const FindThePath = Abilities.defineAbility('spell/find-the-path', {
  name: 'Find the Path',
  universal: false,
  tags: [Spell, Rank6, Divination, Bard, Cleric, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Find the Path',
      description:
        '**Range:** Self · **Components:** V, S, M (a set of divination tools, such as cards or runes, worth 100+ GP) · **Duration:** Concentration, up to 1 day\n\nYou sense the most direct physical route to a location you name and are familiar with. The spell fails if you name a destination on another plane, one that moves, or one that is unspecific, such as "a green dragon\'s lair".\n\nWhile you are on the same plane as the destination, you know how far away it is and in what direction. Whenever you face a choice of paths on the way, you know which is the most direct.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const FleshToStone = Abilities.defineAbility('spell/flesh-to-stone', {
  name: 'Flesh to Stone',
  universal: false,
  tags: [Spell, Rank6, Transmutation, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Flesh to Stone',
      description:
        '**Components:** V, S, M (a cockatrice feather)\n\nYou must be able to see the target. Constructs automatically succeed on the save.\n\nIf you concentrate on the spell for its entire duration, a Petrified target stays that way until the condition is ended by Greater Restoration or similar magic.',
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
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Restrained, {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                    effects: [
                      CharacterEffects.descriptive(
                        'It makes another Constitution save at the end of each of its turns. Three successes end the spell; three failures leave it with the Petrified condition for the duration. They need not be consecutive.'
                      ),
                    ],
                  }),
                ],
                failure: [
                  Actions.condition('Flesh to Stone', {
                    duration: untilStartOfYourNextTurn,
                    effects: [speedBecomesZero],
                  }),
                ],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Forbiddance = Abilities.defineAbility('spell/forbiddance', {
  name: 'Forbiddance',
  universal: false,
  tags: [Spell, Rank6, Abjuration, Cleric, Ritual],
  actions: [
    Actions.action({
      name: 'Forbiddance',
      description:
        "**Range:** Touch · **Components:** V, S, M (ruby dust worth 1,000+ GP)\n\nWard up to 40,000 square feet of floor space to a height of 30 feet. Creatures can't teleport into the area or enter it through portals, such as those of the Gate spell, and it can't be reached by planar travel, including by way of the Astral Plane, Ethereal Plane, Feywild, Shadowfell, or the Plane Shift spell.\n\nChoose one or more creature types when you cast the spell: Aberrations, Celestials, Elementals, Fey, Fiends, or Undead. The ward damages creatures of those types. You can set a password; a creature that speaks it as it enters takes no damage.\n\nThe area can't overlap that of another Forbiddance. If you cast the spell every day for 30 days in the same location, it lasts until dispelled, and the last casting consumes the Material components.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [
        Actions.zone({
          name: 'the ward',
          range: TouchRange,
          duration: ActionDurations.days(1),
          actions: [
            Actions.action({
              name: 'Ward Damage',
              class: ActionClass.Free,
              requirement: 'A creature of a chosen type enters the area for the first time on a turn or ends its turn there',
              effects: [
                Actions.damage(
                  RandomExpressions.dice(5, 10),
                  Expressions.descriptive<DamageType>('Radiant or Necrotic type (your choice when you cast the spell)', Radiant)
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const GlobeOfInvulnerability = Abilities.defineAbility('spell/globe-of-invulnerability', {
  name: 'Globe of Invulnerability',
  universal: false,
  tags: [Spell, Rank6, Abjuration, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Globe of Invulnerability',
      description:
        "**Range:** Self · **Components:** V, S, M (a glass bead) · **Duration:** Concentration, up to 1 minute\n\nAn immobile barrier appears in a 10-foot Emanation around you. A spell of level 5 or lower cast from outside can't affect anything inside: it can target creatures and objects there but has no effect on them, and its area excludes the area within the barrier.\n\n**Higher-Level Slot:** The barrier blocks spells of 1 level higher per slot level above 6.",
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

export const GuardsAndWards = Abilities.defineAbility('spell/guards-and-wards', {
  name: 'Guards and Wards',
  universal: false,
  tags: [Spell, Rank6, Abjuration, Bard, Wizard],
  actions: [
    Actions.action({
      name: 'Guards and Wards',
      description:
        '**Range:** Touch · **Components:** V, S, M (a silver rod worth 10+ GP) · **Duration:** 24 hours\n\nWard up to 2,500 square feet of floor space, up to 20 feet tall, shaped as one 50-foot square, one hundred contiguous 5-foot squares, or twenty-five contiguous 10-foot squares. You can name individuals who are unaffected, and set a password that makes anyone who speaks it aloud within 5 feet of the area immune.\n\nThe ward has these effects:\n\n- **Corridors:** fog leaves all corridors Heavily Obscured. At each branch or intersection, a creature other than you has a 50 percent chance of believing it is going the opposite way from the one it chooses.\n- **Doors:** all doors are magically locked, as with Arcane Lock. You can also hide up to ten doors behind an illusion of plain wall.\n- **Stairs:** webs fill all stairs from top to bottom, as with Web, and regrow 10 minutes after being destroyed.\n- **Other Spell Effect:** place one of the following: Dancing Lights in four corridors, with a simple program they repeat; Magic Mouth in two locations; Stinking Cloud in two locations, whose vapors return within 10 minutes if dispersed; Gust of Wind blowing continuously in one corridor or room; or Suggestion in one 5-foot square, received mentally by any creature that enters it.\n\nDispel Magic has no effect on the spell itself, but can dispel each of these effects. The spell ends if all four are dispelled. If you cast it on the same area every day for 365 days, it lasts until all its effects are dispelled.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [],
    }),
  ],
})

export const Harm = Abilities.defineAbility('spell/harm', {
  name: 'Harm',
  universal: false,
  tags: [Spell, Rank6, Necromancy, Cleric],
  actions: [
    Actions.action({
      name: 'Harm',
      description:
        "**Components:** V, S · **Duration:** Instantaneous\n\nYou must be able to see the target. The spell can't reduce its Hit Point maximum below 1.",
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
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(14, 6), Necrotic),
                  Actions.descriptive('Its Hit Point maximum is reduced by the amount of Necrotic damage it took.'),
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

export const Heal = Abilities.defineAbility('spell/heal', {
  name: 'Heal',
  universal: false,
  tags: [Spell, Rank6, Abjuration, Cleric, Druid],
  actions: [
    Actions.action({
      name: 'Heal',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nYou must be able to see the target.\n\n**Higher-Level Slot:** +10 healing per slot level above 6.',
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
            Actions.gainResource(HitPointResourcePool, 70),
            Actions.end({
              filter: [Blinded, Deafened, Poisoned],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const HeroesFeast = Abilities.defineAbility('spell/heroes-feast', {
  name: "Heroes' Feast",
  universal: false,
  tags: [Spell, Rank6, Conjuration, Bard, Cleric, Druid],
  actions: [
    Actions.action({
      name: "Heroes' Feast",
      description:
        '**Range:** Self · **Components:** V, S, M (a gem-encrusted bowl worth 1,000+ GP, which the spell consumes) · **Duration:** Instantaneous\n\nA feast appears on a surface in an unoccupied 10-foot Cube next to you. It takes 1 hour to eat and disappears at the end of that time, when its benefits set in. Up to twelve creatures can partake. You can be one of them.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [
        Actions.select({
          range: 10,
          count: 12,
          effects: [
            Actions.condition("Heroes' Feast", {
              duration: ActionDurations.hours(24),
              effects: [
                Actions.bonus(HitPoints, RandomExpressions.dice(2, 10)),
                CharacterEffects.descriptive(
                  'That raises its Hit Point maximum, and it also gains the same number of Hit Points. It has Resistance to Poison damage and Immunity to the Frightened and Poisoned conditions.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MagicJar = Abilities.defineAbility('spell/magic-jar', {
  name: 'Magic Jar',
  universal: false,
  tags: [Spell, Rank6, Necromancy, Wizard],
  actions: [
    Actions.action({
      name: 'Magic Jar',
      description:
        "**Components:** V, S, M (a gem, crystal, or reliquary worth 500+ GP) · **Duration:** Until dispelled\n\nYour body falls into a catatonic state as your soul enters the container used as the Material component. While in it, you are aware of your surroundings as if in its space, but you can't move or take Reactions, and your only action is to project your soul up to 100 feet, either to possess a Humanoid or to return to your living body, which ends the spell.\n\n**Possession:** you control the body. Its Hit Points, Hit Point Dice, Strength, Dexterity, Constitution, Speed, and senses replace yours; you otherwise keep your game statistics. The creature's soul can perceive from the container with its own senses, but can't move and is Incapacitated.\n\n**Host's death:** if the host body dies while you are in it, the creature dies, and you make a Charisma saving throw against your own spell save DC. On a success you return to the container if it is within 100 feet of you; otherwise you die.\n\n**End:** if the container is destroyed or the spell ends, your soul returns to your body, or you die if your body is dead or more than 100 feet away. Another creature's soul in a destroyed container returns to its body if that is alive and within 100 feet; otherwise that creature dies. The container is destroyed when the spell ends.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Magic Jar', {
            duration: ActionDurations.unlimited(),
            actions: [
              Actions.action({
                name: 'Possess a Humanoid',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.select({
                    range: 100,
                    filter: [Humanoid],
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: CharismaSave,
                        defenderRolls: true,
                        outcomes: {
                          success: [Actions.descriptive('Your soul enters its body, and its soul is trapped in the container.')],
                          failure: [Actions.descriptive("You can't try to possess it again for 24 hours.")],
                        },
                      }),
                    ],
                  }),
                  Actions.descriptive(
                    "Your soul must be in the container, and you must be able to see the target. Creatures warded by Protection from Evil and Good or Magic Circle can't be possessed."
                  ),
                ],
              }),
              Actions.action({
                name: 'Return to the Container',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.descriptive(
                    "While possessing a body within 100 feet of the container, you return to the container, and the host's soul returns to its body."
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

export const MassSuggestion = Abilities.defineAbility('spell/mass-suggestion', {
  name: 'Mass Suggestion',
  universal: false,
  tags: [Spell, Rank6, Enchantment, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Mass Suggestion',
      description:
        "**Components:** V, M (a snake's tongue)\n\nSuggest a course of activity in no more than 25 words. You must be able to see the targets, and they must be able to hear and understand you. The suggestion must sound achievable and not involve anything that would obviously deal damage to any of the targets or their allies.\n\n**Higher-Level Slot:** Lasts 10 days (level 7), 30 days (level 8), or 366 days (level 9).",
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
          count: 12,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Charmed, {
                    duration: ActionDurations.hours(24),
                    effects: [
                      CharacterEffects.descriptive(
                        'It pursues the suggestion to the best of its ability. The spell ends on it early if it completes the activity, or if you or your allies deal damage to it.'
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

export const MoveEarth = Abilities.defineAbility('spell/move-earth', {
  name: 'Move Earth',
  universal: false,
  tags: [Spell, Rank6, Transmutation, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Move Earth',
      description:
        "**Range:** 120 feet · **Components:** V, S, M (a miniature shovel) · **Duration:** Concentration, up to 2 hours\n\nChoose an area of terrain within range, no larger than 40 feet on a side. You can reshape the dirt, sand, or clay in it: raise or lower its elevation, make or fill a trench, raise or flatten a wall, or form a pillar. No change can exceed half the area's largest dimension, so a 40-foot square allows up to 20 feet up or down. The changes take 10 minutes to complete, too slowly to usually trap or injure creatures there.\n\nAfter every 10 minutes of Concentration, you can choose a new area within range.\n\nThe spell can't manipulate natural stone or stone construction. Rocks and structures shift with the terrain, and a structure left unstable might collapse. It doesn't affect plant growth directly; moved earth carries its plants along.",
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

export const OtilukesFreezingSphere = Abilities.defineAbility('spell/otilukes-freezing-sphere', {
  name: "Otiluke's Freezing Sphere",
  universal: false,
  tags: [Spell, Rank6, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: "Otiluke's Freezing Sphere",
      description:
        "**Components:** V, S, M (a miniature crystal sphere) · **Duration:** Instantaneous\n\nIf the globe strikes a body of water, it freezes a 30-foot-square area to a depth of 6 inches for 1 minute. Creatures swimming on the surface there are trapped and have the [Restrained](condition-tag:restrained) condition. A trapped creature can take an action to break free with a Strength (Athletics) check against your spell save DC.\n\nInstead of firing the globe, you can keep it in your hand, the size of a sling bullet and cool to the touch. You or a creature you give it to can throw it up to 40 feet or hurl it with a sling (at the sling's normal range). It shatters on impact with the same effect as the spell. You can also set it down without shattering it. If it hasn't shattered after 1 minute, it explodes.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 6.",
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
            type: AreaShape.Sphere,
            radius: 60,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(10, 6), Cold)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const OttosIrresistibleDance = Abilities.defineAbility('spell/ottos-irresistible-dance', {
  name: "Otto's Irresistible Dance",
  universal: false,
  tags: [Spell, Rank6, Enchantment, Bard, Wizard, Concentration],
  actions: [
    Actions.action({
      name: "Otto's Irresistible Dance",
      description: '**Components:** V\n\nYou must be able to see the target.',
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
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                    effects: [
                      CharacterEffects.descriptive(
                        'It must use all its movement to dance in place. It has Disadvantage on Dexterity saving throws and attack rolls, and other creatures have Advantage on attack rolls against it.'
                      ),
                    ],
                    actions: [
                      Actions.action({
                        name: 'Collect Itself',
                        class: ActionClass.Action,
                        costs: [
                          {
                            cost: 1,
                            resource: ActionEconomy.Actions,
                          },
                        ],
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
                failure: [
                  Actions.condition('Dancing', {
                    duration: untilEndOfItsNextTurn,
                    effects: [CharacterEffects.descriptive('It must spend all its movement on that turn to dance in place.')],
                  }),
                ],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const PlanarAlly = Abilities.defineAbility('spell/planar-ally', {
  name: 'Planar Ally',
  universal: false,
  tags: [Spell, Rank6, Conjuration, Cleric],
  actions: [
    Actions.action({
      name: 'Planar Ally',
      description:
        "**Range:** 60 feet · **Components:** V, S · **Duration:** Instantaneous\n\nAsk an otherworldly being you know, such as a god or demon prince, for aid. It sends a Celestial, Elemental, or Fiend loyal to it, which appears in an unoccupied space within range. You can request a specific creature by name, though you might get another anyway (DM's choice).\n\nThe creature isn't compelled to do anything. You can ask it for a service in exchange for payment, and must be able to communicate with it to bargain. Payment might be gold or magic items donated to a temple, a sacrifice, treasure, or a quest you undertake.\n\n- A task of minutes costs 100 GP per minute, one of hours 1,000 GP per hour, and one of days (up to 10) 10,000 GP per day. The DM can adjust this to the circumstances.\n- A task aligned with the creature's ethos might cost half as much or nothing. Nonhazardous tasks typically cost half, while especially dangerous ones might cost more. Creatures rarely accept tasks that seem suicidal.\n\nWhen the task or agreed time is done, the creature reports back to you if possible and returns to its home plane. If you can't agree on a price, it returns immediately.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [],
    }),
  ],
})

export const ProgrammedIllusion = Abilities.defineAbility('spell/programmed-illusion', {
  name: 'Programmed Illusion',
  universal: false,
  tags: [Spell, Rank6, Illusion, Bard, Wizard],
  actions: [
    Actions.action({
      name: 'Programmed Illusion',
      description:
        '**Range:** 120 feet · **Components:** V, S, M (jade dust worth 25+ GP) · **Duration:** Until dispelled\n\nCreate an illusion of an object, creature, or other visible phenomenon within range, no larger than a 30-foot Cube. It is imperceptible until a trigger you specify occurs, then performs as you scripted when casting, with sounds, for up to 5 minutes. Afterward it disappears and lies dormant for 10 minutes, after which it can be activated again.\n\nThe trigger can be as general or detailed as you like, but must be based on something visible or audible within 30 feet of the area.\n\nThings pass through the image, so physical contact reveals it as an illusion. So does a Study action with a successful Intelligence (Investigation) check against your spell save DC. A creature that knows the truth can see through the image, and any noise it makes sounds hollow to it.',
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

export const SummonFiend = Abilities.defineAbility('spell/summon-fiend', {
  name: 'Summon Fiend',
  universal: false,
  tags: [Spell, Rank6, Conjuration, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Summon Fiend',
      description:
        '**Range:** 90 feet · **Components:** V, S, M (a bloody vial worth 600+ GP)\n\nA Large Fiend spirit of the type you choose appears in a space you can see. It is an ally to you and your allies. In combat it shares your Initiative count and acts right after you. It obeys your verbal commands (no action required); without any, it takes the Dodge action and moves only to avoid danger. It disappears when it drops to 0 Hit Points. Its attacks and saves use your spell attack modifier and spell save DC, and its Proficiency Bonus equals yours.\n\nWhatever its type, the spirit has Resistance to Fire damage, Immunity to Poison damage and the Poisoned condition, and Advantage on saving throws against spells and other magical effects. It has Darkvision (60 feet) and Passive Perception 10, and knows Abyssal and Infernal, with Telepathy (60 feet). With Multiattack it makes three attacks with its action, or more with a higher-level slot.\n\n**Higher-Level Slot:** Per slot level above 6, the spirit gains +1 Armor Class, +15 Hit Points, and +1 damage, including for Death Throes. Its number of attacks is half the slot level, rounded down.',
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
            label: 'Demon',
            effects: [
              Actions.conjure({
                range: 90,
                duration: [Duration.Concentration, ActionDurations.hours(1)],
                creature: Creatures.buildCreatureRecord({
                  name: 'the demon spirit',
                  tags: [Fiend],
                  characteristics: {
                    [ArmorClass.id]: 18,
                    [HitPoints.id]: 50,
                    [MovementSpeed.id]: 40,
                    [Strength.id]: 13,
                    [Dexterity.id]: 16,
                    [Constitution.id]: 15,
                    [Intelligence.id]: 10,
                    [Wisdom.id]: 10,
                    [Charisma.id]: 16,
                  },
                  effects: [CharacterEffects.descriptive('It has a Climb Speed of 40 feet.')],
                  actions: [
                    Actions.attack({
                      class: ActionClass.Action,
                      costs: [
                        {
                          cost: 1,
                          resource: ActionEconomy.Actions,
                        },
                      ],
                      offense: SpellAttack,
                      defense: ArmorClass,
                      name: 'Bite',
                      tags: [Melee],
                      range: 5,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 12), 9]),
                      damageType: Necrotic,
                    }),
                    Actions.action({
                      name: 'Death Throes',
                      class: ActionClass.Free,
                      requirement: 'The spirit drops to 0 Hit Points or the spell ends',
                      effects: [
                        Actions.select({
                          from: ActionRole.Bearer,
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
                                success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(2, 10), 6]), Fire)],
                                failure: [Actions.damage(Actions.half(TestDamage))],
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
          },
          {
            label: 'Devil',
            effects: [
              Actions.conjure({
                range: 90,
                duration: [Duration.Concentration, ActionDurations.hours(1)],
                creature: Creatures.buildCreatureRecord({
                  name: 'the devil spirit',
                  tags: [Fiend],
                  characteristics: {
                    [ArmorClass.id]: 18,
                    [HitPoints.id]: 40,
                    [MovementSpeed.id]: 40,
                    [Strength.id]: 13,
                    [Dexterity.id]: 16,
                    [Constitution.id]: 15,
                    [Intelligence.id]: 10,
                    [Wisdom.id]: 10,
                    [Charisma.id]: 16,
                  },
                  effects: [CharacterEffects.descriptive("It has a Fly Speed of 60 feet, and magical Darkness doesn't impede its Darkvision.")],
                  actions: [
                    Actions.attack({
                      class: ActionClass.Action,
                      costs: [
                        {
                          cost: 1,
                          resource: ActionEconomy.Actions,
                        },
                      ],
                      offense: SpellAttack,
                      defense: ArmorClass,
                      name: 'Fiery Strike (Melee)',
                      tags: [Melee],
                      range: 5,
                      dice: NumericExpressions.sum([RandomExpressions.dice(2, 6), 9]),
                      damageType: Fire,
                    }),
                    Actions.attack({
                      class: ActionClass.Action,
                      costs: [
                        {
                          cost: 1,
                          resource: ActionEconomy.Actions,
                        },
                      ],
                      offense: SpellAttack,
                      defense: ArmorClass,
                      name: 'Fiery Strike (Ranged)',
                      tags: [Ranged],
                      range: 150,
                      dice: NumericExpressions.sum([RandomExpressions.dice(2, 6), 9]),
                      damageType: Fire,
                    }),
                  ],
                }),
              }),
            ],
          },
          {
            label: 'Yugoloth',
            effects: [
              Actions.conjure({
                range: 90,
                duration: [Duration.Concentration, ActionDurations.hours(1)],
                creature: Creatures.buildCreatureRecord({
                  name: 'the yugoloth spirit',
                  tags: [Fiend],
                  characteristics: {
                    [ArmorClass.id]: 18,
                    [HitPoints.id]: 60,
                    [MovementSpeed.id]: 40,
                    [Strength.id]: 13,
                    [Dexterity.id]: 16,
                    [Constitution.id]: 15,
                    [Intelligence.id]: 10,
                    [Wisdom.id]: 10,
                    [Charisma.id]: 16,
                  },
                  effects: [],
                  actions: [
                    Actions.attack({
                      class: ActionClass.Action,
                      costs: [
                        {
                          cost: 1,
                          resource: ActionEconomy.Actions,
                        },
                      ],
                      offense: SpellAttack,
                      defense: ArmorClass,
                      name: 'Claws',
                      tags: [Melee],
                      range: 5,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 9]),
                      damageType: Slashing,
                      effects: [
                        Actions.descriptive('Hit or miss, the spirit can then immediately teleport up to 30 feet to an unoccupied space it can see.'),
                      ],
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

const sunbeamLine = Actions.select({
  area: {
    type: AreaShape.Line,
    length: 60,
    width: 5,
  },
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellSaveDC,
      defense: ConstitutionSave,
      defenderRolls: true,
      outcomes: {
        success: [
          Actions.damage(RandomExpressions.dice(6, 8), Radiant),
          Actions.condition(Blinded, {
            duration: untilStartOfYourNextTurn,
          }),
        ],
        failure: [Actions.damage(Actions.half(TestDamage))],
      },
    }),
  ],
})

export const Sunbeam = Abilities.defineAbility('spell/sunbeam', {
  name: 'Sunbeam',
  universal: false,
  tags: [Spell, Rank6, Evocation, Cleric, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Sunbeam',
      description: '**Components:** V, S, M (a magnifying glass)\n\nEach Line is 60 feet long and 5 feet wide.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        sunbeamLine,
        Actions.on(ActionRole.Self, [
          Actions.condition('Sunbeam', {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            effects: [
              CharacterEffects.descriptive(
                'A mote above you sheds Bright Light in a 30-foot radius and Dim Light for an additional 30 feet. This light is sunlight.'
              ),
            ],
            actions: [
              Actions.action({
                name: 'New Line of Radiance',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [sunbeamLine],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const TashasBubblingCauldron = Abilities.defineAbility('spell/tashas-bubbling-cauldron', {
  name: "Tasha's Bubbling Cauldron",
  universal: false,
  tags: [Spell, Rank6, Conjuration, Warlock, Wizard],
  actions: [
    Actions.action({
      name: "Tasha's Bubbling Cauldron",
      description:
        "**Range:** 5 feet · **Components:** V, S, M (a gilded ladle worth 500+ GP) · **Duration:** 10 minutes\n\nA cauldron of bubbling liquid appears in an unoccupied space on the ground within range. It can't be moved, and disappears with its liquid when the spell ends.\n\nThe liquid duplicates a Common or Uncommon potion of your choice, such as a Potion of Healing. As a Bonus Action, you or an ally can reach in and withdraw one such potion, in a vial that disappears once the potion is consumed. The cauldron produces a number of potions equal to your spellcasting ability modifier (minimum 1); when the last is withdrawn, it disappears and the spell ends.\n\nPotions from the cauldron that haven't been consumed disappear when you cast this spell again.",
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

export const TransportViaPlants = Abilities.defineAbility('spell/transport-via-plants', {
  name: 'Transport via Plants',
  universal: false,
  tags: [Spell, Rank6, Conjuration, Druid],
  actions: [
    Actions.action({
      name: 'Transport via Plants',
      description:
        '**Range:** 10 feet · **Components:** V, S · **Duration:** 1 minute\n\nLink a Large or larger inanimate plant within range to another plant at any distance on the same plane, which you must have seen or touched at least once before. For the duration, any creature can step into the target plant and exit from the destination plant by using 5 feet of movement.',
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

export const TrueSeeing = Abilities.defineAbility('spell/true-seeing', {
  name: 'True Seeing',
  universal: false,
  tags: [Spell, Rank6, Divination, Bard, Cleric, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'True Seeing',
      description:
        '**Range:** Touch · **Components:** V, S, M (mushroom powder worth 25+ GP, which the spell consumes)\n\nThe target must be willing.',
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
            Actions.condition('True Seeing', {
              duration: ActionDurations.hours(1),
              effects: [CharacterEffects.descriptive('It has Truesight with a range of 120 feet.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const WallOfIce = Abilities.defineAbility('spell/wall-of-ice', {
  name: 'Wall of Ice',
  universal: false,
  tags: [Spell, Rank6, Evocation, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Wall of Ice',
      description:
        "**Components:** V, S, M (a piece of quartz)\n\nThe wall appears on a solid surface and is 1 foot thick. Make it a hemispherical dome or a globe with a radius of up to 10 feet, or a flat surface of ten 10-foot-square panels, each contiguous with another.\n\nIf it cuts through a creature's space when it appears, the creature is pushed to one side of the wall (you choose which) and makes the first save below.\n\nThe wall can be damaged and breached. It has AC 12 and 30 Hit Points per 10-foot section, Immunity to Cold, Poison, and Psychic damage, and Vulnerability to Fire damage. A section reduced to 0 Hit Points is destroyed and leaves a sheet of frigid air in its space.\n\n**Higher-Level Slot:** The wall deals +2d6 damage when it appears, and the frigid air +1d6, per slot level above 6.",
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
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(10, 6), Cold)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
          actions: [
            Actions.action({
              name: 'Frigid Air',
              class: ActionClass.Free,
              requirement: 'A creature moves through the sheet of frigid air for the first time on a turn',
              effects: [
                Actions.test({
                  offense: PlayerCharacteristics.SpellSaveDC,
                  defense: ConstitutionSave,
                  defenderRolls: true,
                  outcomes: {
                    success: [Actions.damage(RandomExpressions.dice(5, 6), Cold)],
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
})

export const WallOfThorns = Abilities.defineAbility('spell/wall-of-thorns', {
  name: 'Wall of Thorns',
  universal: false,
  tags: [Spell, Rank6, Conjuration, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Wall of Thorns',
      description:
        '**Components:** V, S, M (a handful of thorns)\n\nThe wall appears on a solid surface. It is up to 60 feet long, 10 feet high, and 5 feet thick, or a circle with a 20-foot diameter that is up to 20 feet high and 5 feet thick. It blocks line of sight, and moving through it costs 4 feet of movement for every 1 foot.\n\nThe ongoing save is made the first time a creature enters a space in the wall on a turn or when it ends its turn there, only once per turn.\n\n**Higher-Level Slot:** +1d8 damage of both types per slot level above 6.',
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
            width: 5,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(7, 8), Piercing)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
          ongoingEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(7, 8), Slashing)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const WindWalk = Abilities.defineAbility('spell/wind-walk', {
  name: 'Wind Walk',
  universal: false,
  tags: [Spell, Rank6, Transmutation, Druid],
  actions: [
    Actions.action({
      name: 'Wind Walk',
      description:
        '**Components:** V, S, M (a candle)\n\nThe targets are you and up to ten willing creatures of your choice, who take on gaseous forms that look like wisps of cloud.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.select({
          range: 30,
          count: 11,
          effects: [
            Actions.condition('Wind Walk', {
              duration: ActionDurations.hours(8),
              effects: [
                CharacterEffects.descriptive(
                  'In cloud form, it has a Fly Speed of 300 feet and can hover, Immunity to the Prone condition, and Resistance to Bludgeoning, Piercing, and Slashing damage. The only actions it can take are the Dash action and the Magic action to revert.'
                ),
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
                  effects: [
                    Actions.choose(
                      [
                        {
                          label: 'Revert',
                          effects: [
                            Actions.descriptive('In cloud form, it begins to return to its normal form, which takes 1 minute.'),
                            Actions.condition(Stunned, {
                              duration: ActionDurations.minutes(1),
                            }),
                          ],
                        },
                        {
                          label: 'Return to Cloud Form',
                          effects: [Actions.descriptive('In its normal form, it begins to turn back into a cloud, which takes 1 minute.')],
                        },
                      ],
                      {
                        by: ActionRole.Bearer,
                      }
                    ),
                  ],
                }),
              ],
              endEffects: [
                Actions.descriptive(
                  "If it is flying in cloud form, it descends 60 feet per round for 1 minute until it lands safely. If it still hasn't landed after that, it falls the remaining distance."
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

const recall = Actions.descriptive('Teleports to the nearest unoccupied space to the spot you designated in your sanctuary.')

export const WordOfRecall = Abilities.defineAbility('spell/word-of-recall', {
  name: 'Word of Recall',
  universal: false,
  tags: [Spell, Rank6, Conjuration, Cleric],
  actions: [
    Actions.action({
      name: 'Word of Recall',
      description:
        '**Range:** 5 feet · **Components:** V · **Duration:** Instantaneous\n\nThe other creatures must be willing. You designate a location, such as a temple, as your sanctuary by casting this spell there. If you cast it without having prepared a sanctuary, it has no effect.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [recall]),
        Actions.select({
          range: 5,
          count: 5,
          effects: [recall],
        }),
      ],
    }),
  ],
})

export const AllRank6Spells = [
  ArcaneGate,
  BladeBarrier,
  ChainLightning,
  CircleOfDeath,
  ConjureFey,
  Contingency,
  CreateUndead,
  Disintegrate,
  DrawmijsInstantSummons,
  Eyebite,
  FindThePath,
  FleshToStone,
  Forbiddance,
  GlobeOfInvulnerability,
  GuardsAndWards,
  Harm,
  Heal,
  HeroesFeast,
  MagicJar,
  MassSuggestion,
  MoveEarth,
  OtilukesFreezingSphere,
  OttosIrresistibleDance,
  PlanarAlly,
  ProgrammedIllusion,
  SummonFiend,
  Sunbeam,
  TashasBubblingCauldron,
  TransportViaPlants,
  TrueSeeing,
  WallOfIce,
  WallOfThorns,
  WindWalk,
  WordOfRecall,
]
