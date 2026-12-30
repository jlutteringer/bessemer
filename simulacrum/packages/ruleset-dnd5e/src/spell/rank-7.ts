import { ActionDurations, Actions, CharacterEffects, Creatures, Abilities } from '@simulacrum/ruleset'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, MovementType, TargetType, TouchRange, TriggerEvent, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Deafened, Frightened, Incapacitated, Invisible, Stunned, Unconscious } from '@simulacrum/ruleset-dnd5e/condition'
import { Fire, Force, Necrotic, Radiant } from '@simulacrum/ruleset-dnd5e/damage-type'
import { HitPointResourcePool, TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import {
  Abjuration,
  AnyCreature,
  Conjuration,
  Enchantment,
  Evocation,
  Illusion,
  Necromancy,
  Transmutation,
  Spell,
  Rank7,
  Concentration,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Bard, Cleric, Druid, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import * as Duration from '@simulacrum/ruleset-dnd5e/duration'

const { CharismaSave, ConstitutionSave, DexteritySave, WisdomSave } = PlayerCharacteristics

const celestialLight = Actions.choose([
  {
    label: 'Healing Light',
    effects: [
      Actions.gainResource(
        HitPointResourcePool,
        NumericExpressions.sum([RandomExpressions.dice(4, 12), PlayerCharacteristics.SpellcastingModifier.variable])
      ),
    ],
  },
  {
    label: 'Searing Light',
    effects: [
      Actions.test({
        offense: PlayerCharacteristics.SpellSaveDC,
        defense: DexteritySave,
        defenderRolls: true,
        outcomes: {
          success: [Actions.damage(RandomExpressions.dice(6, 12), Radiant)],
          failure: [Actions.damage(Actions.half(TestDamage))],
        },
      }),
    ],
  },
])

export const ConjureCelestial = Abilities.defineAbility('spell/conjure-celestial', {
  name: 'Conjure Celestial',
  universal: false,
  tags: [Spell, Rank7, Conjuration, Cleric, Concentration],
  actions: [
    Actions.action({
      name: 'Conjure Celestial',
      description:
        '**Components:** V, S\n\nA spirit appears as a pillar of light: a Cylinder with a 10-foot radius, 40 feet high, filled with Bright Light. Choose a light for each creature in it that you can see. When you move on your turn, you can also move the Cylinder up to 30 feet.\n\nAfter it appears, you can bathe a creature you can see in one of the lights whenever the Cylinder moves into its space and whenever it enters the Cylinder or ends its turn there. A creature can be affected only once per turn.\n\n**Higher-Level Slot:** +1d12 healing and damage per slot level above 7.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the pillar',
          range: 90,
          area: {
            type: AreaShape.Cylinder,
            radius: 10,
            height: 40,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          immediateEffects: [celestialLight],
          ongoingEffects: [celestialLight],
        }),
      ],
    }),
  ],
})

export const DelayedBlastFireball = Abilities.defineAbility('spell/delayed-blast-fireball', {
  name: 'Delayed Blast Fireball',
  universal: false,
  tags: [Spell, Rank7, Evocation, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Delayed Blast Fireball',
      description:
        "**Components:** V, S, M (a ball of bat guano and sulfur)\n\nA glowing bead hangs at the chosen point and explodes when the spell ends. The damage below is the base; it increases by 1d6 whenever your turn ends and the spell hasn't ended.\n\nA creature that touches the bead before then makes a Dexterity saving throw. On a failure, the spell ends and the bead explodes. On a success, the creature can throw the bead up to 40 feet; if it enters a creature's space or hits a solid object, the spell ends and the bead explodes.\n\nFlammable objects in the explosion that aren't being worn or carried start burning.\n\n**Higher-Level Slot:** +1d6 base damage per slot level above 7.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: "the bead's blast area",
          range: 150,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          endEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(12, 6), Fire)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const DivineWord = Abilities.defineAbility('spell/divine-word', {
  name: 'Divine Word',
  universal: false,
  tags: [Spell, Rank7, Evocation, Cleric],
  actions: [
    Actions.action({
      name: 'Divine Word',
      description: '**Range:** 30 feet · **Components:** V · **Duration:** Instantaneous',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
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
              defense: CharismaSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.descriptive('It suffers an effect based on its current Hit Points.'),
                  Actions.when(Expressions.lessThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 20), [Actions.descriptive('it dies.')]),
                  Actions.when(
                    Expressions.and([
                      Expressions.greaterThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 21),
                      Expressions.lessThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 30),
                    ]),
                    [
                      Actions.condition(Blinded, {
                        duration: ActionDurations.hours(1),
                      }),
                      Actions.condition(Deafened, {
                        duration: ActionDurations.hours(1),
                      }),
                      Actions.condition(Stunned, {
                        duration: ActionDurations.hours(1),
                      }),
                    ]
                  ),
                  Actions.when(
                    Expressions.and([
                      Expressions.greaterThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 31),
                      Expressions.lessThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 40),
                    ]),
                    [
                      Actions.condition(Blinded, {
                        duration: ActionDurations.minutes(10),
                      }),
                      Actions.condition(Deafened, {
                        duration: ActionDurations.minutes(10),
                      }),
                    ]
                  ),
                  Actions.when(
                    Expressions.and([
                      Expressions.greaterThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 41),
                      Expressions.lessThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 50),
                    ]),
                    [
                      Actions.condition(Deafened, {
                        duration: ActionDurations.minutes(1),
                      }),
                    ]
                  ),
                  Actions.descriptive(
                    "Whatever its Hit Points, a Celestial, Elemental, Fey, or Fiend is forced back to its plane of origin (if it isn't there already) and can't return for 24 hours by any means short of a Wish spell."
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

export const Etherealness = Abilities.defineAbility('spell/etherealness', {
  name: 'Etherealness',
  universal: false,
  tags: [Spell, Rank7, Conjuration, Bard, Cleric, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Etherealness',
      description:
        "**Range:** Self · **Components:** V, S · **Duration:** Up to 8 hours\n\nYou step into the Border Ethereal, where the Ethereal Plane overlaps your current plane. You can move in any direction there, though moving up or down costs an extra foot of movement per foot. You can see the plane you left in shades of gray, out to 60 feet.\n\nYou can affect and be affected only by creatures, objects, and effects on the Ethereal Plane. Creatures elsewhere can't perceive or interact with you without a feature that lets them.\n\nWhen the spell ends, you return to the plane you left at the corresponding spot. If it is occupied, you are shunted to the nearest unoccupied space and take Force damage equal to twice the number of feet you are moved.\n\nThe spell ends instantly if you cast it on the Ethereal Plane or a plane that doesn't border it, such as an Outer Plane.\n\n**Higher-Level Slot:** You can target up to three willing creatures (including yourself) per slot level above 7. They must be within 10 feet of you when you cast it.",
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

export const FingerOfDeath = Abilities.defineAbility('spell/finger-of-death', {
  name: 'Finger of Death',
  universal: false,
  tags: [Spell, Rank7, Necromancy, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Finger of Death',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nYou must be able to see the target. A Humanoid killed by this spell rises at the start of your next turn as a Zombie that follows your verbal orders.',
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
                success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(7, 8), 30]), Necrotic)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const FireStorm = Abilities.defineAbility('spell/fire-storm', {
  name: 'Fire Storm',
  universal: false,
  tags: [Spell, Rank7, Evocation, Cleric, Druid, Sorcerer],
  actions: [
    Actions.action({
      name: 'Fire Storm',
      description:
        "**Components:** V, S · **Duration:** Instantaneous\n\nThe area is up to ten such Cubes arranged as you like, each contiguous with at least one other. Flammable objects in it that aren't being worn or carried start burning.",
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
            type: AreaShape.Cube,
            size: 10,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(7, 10), Fire)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Forcecage = Abilities.defineAbility('spell/forcecage', {
  name: 'Forcecage',
  universal: false,
  tags: [Spell, Rank7, Evocation, Bard, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Forcecage',
      description:
        "**Range:** 100 feet · **Components:** V, S, M (ruby dust worth 1,500+ GP, which the spell consumes) · **Duration:** Concentration, up to 1 hour\n\nAn immobile, Invisible, Cube-shaped prison of magical force appears around an area you choose within range. It is one of the following:\n\n- **Cage:** up to 20 feet on a side, made of bars 1/2 inch in diameter and 1/2 inch apart.\n- **Box:** up to 10 feet on a side, a solid barrier that blocks all matter and any spells cast into or out of the area.\n\nCreatures completely inside the area are trapped. Those only partly inside, or too large to fit, are pushed away from its center until they are completely outside.\n\nA creature inside can't leave by nonmagical means. If it tries to use teleportation or interplanar travel, it must first make a Charisma saving throw. On a success it can use that magic to leave; on a failure it stays, and the spell or effect is wasted. The prison extends into the Ethereal Plane, blocking ethereal travel.\n\nDispel Magic can't dispel this spell.",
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

export const MirageArcane = Abilities.defineAbility('spell/mirage-arcane', {
  name: 'Mirage Arcane',
  universal: false,
  tags: [Spell, Rank7, Illusion, Bard, Druid, Wizard],
  actions: [
    Actions.action({
      name: 'Mirage Arcane',
      description:
        "**Range:** Sight · **Components:** V, S · **Duration:** 10 days\n\nMake terrain in an area up to 1 mile square look, sound, smell, and feel like some other sort of terrain, such as a road like a swamp or a precipice like a gentle slope. You can also alter how structures look or add them where there are none. The spell doesn't disguise, conceal, or add creatures.\n\nThe illusion can be touched, so it can turn clear ground into Difficult Terrain (or the reverse) or otherwise impede movement. Any piece of it removed from the area disappears immediately.\n\nA creature with Truesight sees the terrain's true form, but all other elements of the illusion remain, so it can still physically interact with it.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [],
    }),
  ],
})

export const MordenkainensMagnificentMansion = Abilities.defineAbility('spell/mordenkainens-magnificent-mansion', {
  name: "Mordenkainen's Magnificent Mansion",
  universal: false,
  tags: [Spell, Rank7, Conjuration, Bard, Wizard],
  actions: [
    Actions.action({
      name: "Mordenkainen's Magnificent Mansion",
      description:
        "**Range:** 300 feet · **Components:** V, S, M (a miniature door worth 15+ GP) · **Duration:** 24 hours\n\nA shimmering door, 5 feet wide and 10 feet tall, appears within range and leads to an extradimensional dwelling. You and any creatures you designate when you cast the spell can enter while the door is open. You can open or close it (no action required) while within 30 feet of it. It is imperceptible while closed.\n\nThe dwelling has clean, fresh, warm air and any floor plan you like, up to 50 contiguous 10-foot Cubes, furnished and decorated as you choose. It holds enough food for a nine-course banquet for up to 100 people. Objects created by the spell dissipate into smoke if removed.\n\nA staff of 100 near-transparent servants, who look and dress as you decide, attends all who enter. They are invulnerable, obey your commands, and can perform any task a human could, but they can't attack, directly harm another creature, or leave the dwelling.\n\nWhen the spell ends, any creatures or objects left inside are expelled into the unoccupied spaces nearest the entrance.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

const swordAttack = Actions.select({
  from: ActionRole.Bearer,
  range: 5,
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellAttack,
      defense: PlayerCharacteristics.ArmorClass,
      outcomes: {
        success: [
          Actions.damage(NumericExpressions.sum([RandomExpressions.dice(4, 12), PlayerCharacteristics.SpellcastingModifier.variable]), Force),
        ],
        failure: [],
      },
    }),
  ],
})

export const MordenkainensSword = Abilities.defineAbility('spell/mordenkainens-sword', {
  name: "Mordenkainen's Sword",
  universal: false,
  tags: [Spell, Rank7, Evocation, Bard, Wizard, Concentration],
  actions: [
    Actions.action({
      name: "Mordenkainen's Sword",
      description:
        '**Components:** V, S, M (a miniature sword worth 250+ GP)\n\nYou make its attacks, which are melee spell attacks. On your later turns, you can move it to a spot you can see and attack the same target or a different one.',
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
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the spectral sword',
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
                effects: [Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 30)]), swordAttack],
              }),
            ],
          }),
          onCreate: [swordAttack],
        }),
      ],
    }),
  ],
})

export const PlaneShift = Abilities.defineAbility('spell/plane-shift', {
  name: 'Plane Shift',
  universal: false,
  tags: [Spell, Rank7, Conjuration, Cleric, Druid, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Plane Shift',
      description:
        "**Range:** Touch · **Components:** V, S, M (a forked, metal rod worth 250+ GP and attuned to a plane of existence) · **Duration:** Instantaneous\n\nYou and up to eight willing creatures who link hands in a circle are transported to a different plane of existence. Name a destination in general terms, such as a city or palace on that plane, and you appear in or near it, as the DM determines.\n\nIf you know the sigil sequence of a teleportation circle on another plane, the spell can take you to it instead. Creatures that don't fit in the circle appear in the closest unoccupied spaces next to it.",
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

export const PowerWordFortify = Abilities.defineAbility('spell/power-word-fortify', {
  name: 'Power Word Fortify',
  universal: false,
  tags: [Spell, Rank7, Enchantment, Bard, Cleric],
  actions: [
    Actions.action({
      name: 'Power Word Fortify',
      description:
        '**Components:** V · **Duration:** Instantaneous\n\nYou must be able to see the targets. You divide the 120 Temporary Hit Points among them. You can be one of them.',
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
          count: 6,
          effects: [Actions.gainResource(TemporaryHitPointResourcePool, Expressions.descriptive('a share of 120', 120))],
        }),
      ],
    }),
  ],
})

export const PrismaticSpray = Abilities.defineAbility('spell/prismatic-spray', {
  name: 'Prismatic Spray',
  universal: false,
  tags: [Spell, Rank7, Evocation, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Prismatic Spray',
      description:
        "**Components:** V, S · **Duration:** Instantaneous\n\nRoll 1d8 for each target to see which ray strikes it.\n\n- **1, Red:** 12d6 Fire damage.\n- **2, Orange:** 12d6 Acid damage.\n- **3, Yellow:** 12d6 Lightning damage.\n- **4, Green:** 12d6 Poison damage.\n- **5, Blue:** 12d6 Cold damage.\n- **6, Indigo:** the target has the [Restrained](condition-tag:restrained) condition and makes a Constitution saving throw at the end of each of its turns. Three successes end the condition. Three failures give it the [Petrified](condition-tag:petrified) condition until it is freed by an effect like Greater Restoration. They need not be consecutive.\n- **7, Violet:** the target has the [Blinded](condition-tag:blinded) condition and makes a Wisdom saving throw at the start of your next turn. The condition ends either way, but on a failure the target also teleports to another plane of existence (DM's choice).\n- **8, Special:** the target is struck by two rays. Roll twice, rerolling any 8.",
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
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.descriptive('It suffers the full effect of its ray.')],
                failure: [Actions.descriptive('It takes half damage from rays 1-5, and rays 6 and 7 have no effect on it.')],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ProjectImage = Abilities.defineAbility('spell/project-image', {
  name: 'Project Image',
  universal: false,
  tags: [Spell, Rank7, Illusion, Bard, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Project Image',
      description:
        '**Range:** 500 miles · **Components:** V, S, M (a statuette of yourself worth 5+ GP) · **Duration:** Concentration, up to 1 day\n\nAn illusory copy of yourself appears at any location within range that you have seen before, whatever lies in between. It looks and sounds like you but is intangible. If it takes any damage, it disappears and the spell ends.\n\nYou can see through its eyes and hear through its ears as if you were in its space. As a Magic action, you can move it up to 60 feet and make it gesture, speak, and behave however you choose, mimicking your mannerisms perfectly.\n\nThings pass through the image, so physical contact reveals it as an illusion. So does a Study action with a successful Intelligence (Investigation) check against your spell save DC. A creature that knows the truth can see through the image, and any noise it makes sounds hollow to it.',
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

export const Regenerate = Abilities.defineAbility('spell/regenerate', {
  name: 'Regenerate',
  universal: false,
  tags: [Spell, Rank7, Transmutation, Bard, Cleric, Druid],
  actions: [
    Actions.action({
      name: 'Regenerate',
      description: '**Range:** Touch · **Components:** V, S, M (a prayer wheel)',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.select({
          range: TouchRange,
          targets: AnyCreature,
          effects: [
            Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(4, 8), 15])),
            Actions.condition('Regenerate', {
              duration: ActionDurations.hours(1),
              effects: [CharacterEffects.descriptive('Any severed body parts regrow after 2 minutes.')],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.TurnStart,
                  effects: [Actions.gainResource(HitPointResourcePool, 1)],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Resurrection = Abilities.defineAbility('spell/resurrection', {
  name: 'Resurrection',
  universal: false,
  tags: [Spell, Rank7, Necromancy, Bard, Cleric],
  actions: [
    Actions.action({
      name: 'Resurrection',
      description:
        "**Range:** Touch · **Components:** V, S, M (a diamond worth 1,000+ GP, which the spell consumes) · **Duration:** Instantaneous\n\nRevive a creature that has been dead for no more than a century, didn't die of old age, and wasn't Undead when it died.\n\nIf it has been dead for 365 days or longer, the spell taxes you: until you finish a Long Rest, you can't cast spells again and have Disadvantage on D20 Tests.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [
        Actions.select({
          range: TouchRange,
          effects: [
            Actions.descriptive(
              'It returns to life with all its Hit Points. Its mortal wounds close, missing body parts are restored, and any poisons that affected it when it died are neutralized.'
            ),
            Actions.descriptive(
              'It takes a −4 penalty to D20 Tests. Each time it finishes a Long Rest, the penalty is reduced by 1 until it becomes 0.'
            ),
          ],
        }),
      ],
    }),
  ],
})

export const ReverseGravity = Abilities.defineAbility('spell/reverse-gravity', {
  name: 'Reverse Gravity',
  universal: false,
  tags: [Spell, Rank7, Transmutation, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Reverse Gravity',
      description:
        "**Components:** V, S, M (a lodestone and iron filings)\n\nThe Cylinder has a 50-foot radius and is 100 feet high. Creatures and objects in it that aren't anchored to the ground fall upward to its top. A creature can make the save only if there is a fixed object it can reach.\n\nCreatures and objects that hit a ceiling or an anchored object on the way strike it as in a normal fall. Those that reach the top without striking anything hover there for the duration. When the spell ends, everything affected falls back down.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the area',
          range: 100,
          area: {
            type: AreaShape.Cylinder,
            radius: 50,
            height: 100,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.descriptive('It falls upward.')],
                failure: [Actions.descriptive('It grabs a fixed object and avoids the fall.')],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Sequester = Abilities.defineAbility('spell/sequester', {
  name: 'Sequester',
  universal: false,
  tags: [Spell, Rank7, Transmutation, Wizard],
  actions: [
    Actions.action({
      name: 'Sequester',
      description:
        '**Range:** Touch · **Components:** V, S, M (gem dust worth 5,000+ GP, which the spell consumes) · **Duration:** Until dispelled\n\nThe target is an object or a willing creature. You can set a condition that ends the spell early, such as "after 1,000 years". It can be anything you choose, but must occur or be visible within 1 mile of the target. The spell also ends if the target takes any damage.',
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
            Actions.condition(Invisible, {
              duration: ActionDurations.endsOn({
                event: TriggerEvent.TakesDamage,
              }),
              effects: [CharacterEffects.descriptive("It can't be targeted by Divination spells, detected by magic, or viewed remotely with magic.")],
            }),
            Actions.descriptive('If it is a creature, it enters suspended animation:'),
            Actions.condition(Unconscious, {
              duration: ActionDurations.endsOn({
                event: TriggerEvent.TakesDamage,
              }),
              effects: [CharacterEffects.descriptive("It doesn't age and doesn't need food, water, or air.")],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Simulacrum = Abilities.defineAbility('spell/simulacrum', {
  name: 'Simulacrum',
  universal: false,
  tags: [Spell, Rank7, Illusion, Wizard],
  actions: [
    Actions.action({
      name: 'Simulacrum',
      description:
        "**Range:** Touch · **Components:** V, S, M (powdered ruby worth 1,500+ GP, which the spell consumes) · **Duration:** Until dispelled\n\nCreate a simulacrum of one Beast or Humanoid that stays within 10 feet of you for the entire casting. You finish by touching both the creature and a pile of ice or snow of the same size, which becomes the simulacrum.\n\nThe simulacrum is a creature with the original's game statistics at the time of casting, except that it is a Construct, has half the Hit Point maximum, and can't cast this spell. It is Friendly to you and creatures you designate, obeys your commands, and acts on your turn in combat. It can't gain levels or take Short or Long Rests.\n\nIts Hit Points can be restored only by repairing it as you take a Long Rest, during which it must stay within 5 feet of you and you expend components worth 100 GP per Hit Point restored.\n\nIt lasts until it drops to 0 Hit Points, when it reverts to snow and melts away. If you cast this spell again, any simulacrum you created with it is instantly destroyed.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '12 hours',
      effects: [],
    }),
  ],
})

export const Symbol = Abilities.defineAbility('spell/symbol', {
  name: 'Symbol',
  universal: false,
  tags: [Spell, Rank7, Abjuration, Bard, Cleric, Druid, Wizard],
  actions: [
    Actions.action({
      name: 'Symbol',
      description:
        '**Range:** Touch · **Components:** V, S, M (powdered diamond worth 1,000+ GP, which the spell consumes) · **Duration:** Until dispelled or triggered\n\nInscribe a harmful glyph up to 10 feet in diameter on a surface, or inside an object that can be closed, such as a book or chest. If the object is moved more than 10 feet from where you cast the spell, the glyph breaks and the spell ends without triggering. Noticing the glyph takes a successful Wisdom (Perception) check against your spell save DC.\n\n**Trigger:** you decide what sets the glyph off, such as touching or stepping on it, coming within a certain distance, opening the object, or seeing the glyph. You can limit it to certain types of creature and exempt others, such as those who speak a password.\n\nOnce triggered, the glyph fills a 60-foot-radius Sphere with Dim Light for 10 minutes, after which the spell ends. Its effect, chosen when you inscribe it, targets each creature in the Sphere when it activates, and each that enters the Sphere for the first time on a turn or ends its turn there. A creature is targeted only once per turn.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.zone({
          name: 'the glyph',
          range: TouchRange,
          duration: ActionDurations.unlimited(),
          actions: [
            Actions.action({
              name: 'Activate',
              class: ActionClass.Free,
              requirement: "The glyph's trigger occurs",
              effects: [
                Actions.choose([
                  {
                    label: 'Death',
                    effects: [
                      Actions.select({
                        from: ActionRole.Bearer,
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
                              success: [Actions.damage(RandomExpressions.dice(10, 10), Necrotic)],
                              failure: [Actions.damage(Actions.half(TestDamage))],
                            },
                          }),
                        ],
                      }),
                    ],
                  },
                  {
                    label: 'Discord',
                    effects: [
                      Actions.select({
                        from: ActionRole.Bearer,
                        area: {
                          type: AreaShape.Sphere,
                          radius: 60,
                        },
                        effects: [
                          Actions.test({
                            offense: PlayerCharacteristics.SpellSaveDC,
                            defense: WisdomSave,
                            defenderRolls: true,
                            outcomes: {
                              success: [
                                Actions.condition('Discord', {
                                  duration: ActionDurations.minutes(1),
                                  effects: [
                                    CharacterEffects.descriptive(
                                      "It argues with other creatures, can't communicate meaningfully, and has Disadvantage on attack rolls and ability checks."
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
                  },
                  {
                    label: 'Fear',
                    effects: [
                      Actions.select({
                        from: ActionRole.Bearer,
                        area: {
                          type: AreaShape.Sphere,
                          radius: 60,
                        },
                        effects: [
                          Actions.test({
                            offense: PlayerCharacteristics.SpellSaveDC,
                            defense: WisdomSave,
                            defenderRolls: true,
                            outcomes: {
                              success: [
                                Actions.condition(Frightened, {
                                  duration: ActionDurations.minutes(1),
                                  effects: [
                                    CharacterEffects.descriptive('It must move at least 30 feet away from the glyph on each of its turns, if able.'),
                                  ],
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
                    label: 'Pain',
                    effects: [
                      Actions.select({
                        from: ActionRole.Bearer,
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
                                Actions.condition(Incapacitated, {
                                  duration: ActionDurations.minutes(1),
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
                    label: 'Sleep',
                    effects: [
                      Actions.select({
                        from: ActionRole.Bearer,
                        area: {
                          type: AreaShape.Sphere,
                          radius: 60,
                        },
                        effects: [
                          Actions.test({
                            offense: PlayerCharacteristics.SpellSaveDC,
                            defense: WisdomSave,
                            defenderRolls: true,
                            outcomes: {
                              success: [
                                Actions.condition(Unconscious, {
                                  duration: [
                                    ActionDurations.minutes(10),
                                    ActionDurations.endsOn({
                                      event: TriggerEvent.TakesDamage,
                                    }),
                                  ],
                                  effects: [CharacterEffects.descriptive('It also awakens if someone takes an action to shake it awake.')],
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
                    label: 'Stunning',
                    effects: [
                      Actions.select({
                        from: ActionRole.Bearer,
                        area: {
                          type: AreaShape.Sphere,
                          radius: 60,
                        },
                        effects: [
                          Actions.test({
                            offense: PlayerCharacteristics.SpellSaveDC,
                            defense: WisdomSave,
                            defenderRolls: true,
                            outcomes: {
                              success: [
                                Actions.condition(Stunned, {
                                  duration: ActionDurations.minutes(1),
                                }),
                              ],
                              failure: [],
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
    }),
  ],
})

export const Teleport = Abilities.defineAbility('spell/teleport', {
  name: 'Teleport',
  universal: false,
  tags: [Spell, Rank7, Conjuration, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Teleport',
      description:
        "**Range:** 10 feet · **Components:** V · **Duration:** Instantaneous\n\nYou and up to eight willing creatures that you can see within range, or a single object that you can see within range, are instantly transported to a destination you select. An object must be Large or smaller, and can't be held or carried by an unwilling creature. The destination must be known to you and on the same plane of existence. The DM rolls 1d100 to see how you arrive:\n\n| Familiarity | Mishap | Similar Area | Off Target | On Target |\n| --- | --- | --- | --- | --- |\n| Permanent circle | - | - | - | 01-00 |\n| Linked object | - | - | - | 01-00 |\n| Very familiar | 01-05 | 06-13 | 14-24 | 25-00 |\n| Seen casually | 01-33 | 34-43 | 44-53 | 54-00 |\n| Viewed once or described | 01-43 | 44-53 | 54-73 | 74-00 |\n| False destination | 01-50 | 51-00 | - | - |\n\n**Familiarity:**\n\n- **Permanent circle:** a permanent teleportation circle whose sigil sequence you know.\n- **Linked object:** you possess an object taken from the destination within the last six months.\n- **Very familiar:** a place you have visited often, have carefully studied, or can see when you cast the spell.\n- **Seen casually:** a place you have seen more than once but don't know well.\n- **Viewed once or described:** a place you have seen once, possibly using magic, or know only from someone's description.\n- **False destination:** a place that doesn't exist, such as an illusion you scried or a location that is gone.\n\n**Outcome:**\n\n- **Mishap:** each teleporting creature (or the object) takes 3d10 Force damage, and the DM rolls on the table again. Several mishaps can occur, dealing damage each time.\n- **Similar Area:** you appear in the closest place that looks or feels similar to the destination.\n- **Off Target:** you appear 2d12 miles from the destination in a random direction. Roll 1d8: 1, east; 2, southeast; 3, south; 4, southwest; 5, west; 6, northwest; 7, north; 8, northeast.\n- **On Target:** you appear where you intended.",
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

export const AllRank7Spells = [
  ConjureCelestial,
  DelayedBlastFireball,
  DivineWord,
  Etherealness,
  FingerOfDeath,
  FireStorm,
  Forcecage,
  MirageArcane,
  MordenkainensMagnificentMansion,
  MordenkainensSword,
  PlaneShift,
  PowerWordFortify,
  PrismaticSpray,
  ProjectImage,
  Regenerate,
  Resurrection,
  ReverseGravity,
  Sequester,
  Simulacrum,
  Symbol,
  Teleport,
]
