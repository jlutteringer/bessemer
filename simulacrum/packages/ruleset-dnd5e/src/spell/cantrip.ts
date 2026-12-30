import { ActionDurations, Actions, CharacterEffects, CharacterValues, Abilities } from '@simulacrum/ruleset'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRole, AttackRange, ModifyTarget, MovementType, TargetType, TouchRange, TriggerEvent, TurnBoundary } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as Creatures from '@simulacrum/ruleset/creature'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Charmed } from '@simulacrum/ruleset-dnd5e/condition'
import { Acid, Cold, Fire, Force, Lightning, Necrotic, Piercing, Poison, Psychic, Radiant, Thunder } from '@simulacrum/ruleset-dnd5e/damage-type'
import {
  Abjuration,
  AnyCreature,
  CantripDice,
  Conjuration,
  Divination,
  Enchantment,
  Evocation,
  Illusion,
  Necromancy,
  Transmutation,
  untilEndOfYourNextTurn,
  untilStartOfYourNextTurn,
  Spell,
  Cantrip,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Bard, Cleric, Druid, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { Concentration } from '@simulacrum/ruleset-dnd5e/duration'
import * as SpellCommon from '@simulacrum/ruleset-dnd5e/spell/spell-common'

const { ConstitutionSave, DexteritySave, IntelligenceSave, MovementSpeed, SpellAttack, SpellcastingModifier, WisdomSave } = PlayerCharacteristics

const upToOneMinute = [Concentration, ActionDurations.minutes(1)]

const CreatureOrObject = [TargetType.Creature, TargetType.Object]

export const AcidSplash = Abilities.defineAbility('spell/acid-splash', {
  name: 'Acid Splash',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Acid Splash',
      description: '**Components:** V, S · **Duration:** Instantaneous',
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
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d6 (2d6 at level 5, 3d6 at level 11, 4d6 at level 17)', RandomExpressions.dice(CantripDice, 6)),
                    Acid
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

export const BladeWard = Abilities.defineAbility('spell/blade-ward', {
  name: 'Blade Ward',
  universal: false,
  tags: [Spell, Cantrip, Abjuration, Bard, Sorcerer, Warlock, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Blade Ward',
      description: '**Components:** V, S',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Blade Ward', {
            duration: upToOneMinute,
            effects: [CharacterEffects.descriptive('Whenever a creature makes an attack roll against you, it subtracts 1d4 from the roll.')],
          }),
        ]),
      ],
    }),
  ],
})

export const ChillTouch = Abilities.defineAbility('spell/chill-touch', {
  name: 'Chill Touch',
  universal: false,
  tags: [Spell, Cantrip, Necromancy, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Chill Touch',
      description: '**Range:** Touch · **Components:** V, S · **Duration:** Instantaneous\n\nThis is a melee spell attack.',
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
          types: CreatureOrObject,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)', RandomExpressions.dice(CantripDice, 10)),
                    Necrotic
                  ),
                  Actions.condition('Chill Touch', {
                    duration: untilEndOfYourNextTurn,
                    effects: [CharacterEffects.descriptive("It can't regain Hit Points.")],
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

export const DancingLights = Abilities.defineAbility('spell/dancing-lights', {
  name: 'Dancing Lights',
  universal: false,
  tags: [Spell, Cantrip, Illusion, Bard, Sorcerer, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Dancing Lights',
      description:
        '**Range:** 120 feet · **Components:** V, S, M (a bit of phosphorus)\n\nYou create up to four hovering lights the size of a torch within range, which look like torches, lanterns, or glowing orbs. You can instead combine all four into one glowing, vaguely humanlike Medium form. Each light sheds Dim Light in a 10-foot radius.\n\nEach light must be within 20 feet of another one, and a light vanishes if it goes beyond the range.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Dancing Lights', {
            duration: upToOneMinute,
            actions: [
              Actions.action({
                name: 'Move the Lights',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [Actions.descriptive('You move the lights up to 60 feet to a space within range.')],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Druidcraft = Abilities.defineAbility('spell/druidcraft', {
  name: 'Druidcraft',
  universal: false,
  tags: [Spell, Cantrip, Transmutation, Druid],
  actions: [
    Actions.action({
      name: 'Druidcraft',
      description: '**Range:** 30 feet · **Components:** V, S · **Duration:** Instantaneous\n\nYou create one of these effects within range.',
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
            label: 'Weather Sensor',
            effects: [
              Actions.descriptive(
                'A Tiny, harmless sensory effect predicts the weather at your location for the next 24 hours, such as a golden orb for clear skies or falling snowflakes for snow. It persists for 1 round.'
              ),
            ],
          },
          {
            label: 'Bloom',
            effects: [Actions.descriptive('A flower blossoms, a seed pod opens, or a leaf bud blooms at once.')],
          },
          {
            label: 'Sensory Effect',
            effects: [
              Actions.descriptive(
                'You create a harmless sensory effect that fits in a 5-foot Cube, such as falling leaves, a gentle breeze, animal sounds, or a faint smell of skunk.'
              ),
            ],
          },
          {
            label: 'Fire Play',
            effects: [Actions.descriptive('You light or snuff out a candle, a torch, or a campfire.')],
          },
        ]),
      ],
    }),
  ],
})

export const EldritchBlast = Abilities.defineAbility('spell/eldritch-blast', {
  name: 'Eldritch Blast',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Warlock],
  actions: [
    Actions.action({
      name: 'Eldritch Blast',
      description: '**Components:** V, S · **Duration:** Instantaneous\n\nEach choice of target is one beam, with its own ranged spell attack roll.',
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
          types: CreatureOrObject,
          count: Expressions.descriptive('1 (2 at level 5, 3 at level 11, 4 at level 17)', CantripDice),
          repeats: true,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(1, 10), Force)],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Elementalism = Abilities.defineAbility('spell/elementalism', {
  name: 'Elementalism',
  universal: false,
  tags: [Spell, Cantrip, Transmutation, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Elementalism',
      description: '**Range:** 30 feet · **Components:** V, S · **Duration:** Instantaneous\n\nYou create one of these effects within range.',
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
            label: 'Beckon Air',
            effects: [
              Actions.descriptive(
                "A breeze in a 5-foot Cube ripples cloth, stirs dust, rustles leaves, and closes open doors and shutters. Doors and shutters that someone or something holds open aren't affected."
              ),
            ],
          },
          {
            label: 'Beckon Earth',
            effects: [
              Actions.descriptive(
                'A thin layer of dust or sand covers surfaces in a 5-foot-square area, or a single word appears in your handwriting in a patch of dirt or sand.'
              ),
            ],
          },
          {
            label: 'Beckon Fire',
            effects: [
              Actions.descriptive(
                "A thin cloud of harmless embers and scented smoke fills a 5-foot Cube, in a color and scent you choose. The embers can light candles, torches, or lamps there, and the smoke's scent lingers for 1 minute."
              ),
            ],
          },
          {
            label: 'Beckon Water',
            effects: [
              Actions.descriptive(
                'A cool mist lightly dampens creatures and objects in a 5-foot Cube. Or you create 1 cup of clean water in an open container or on a surface, which evaporates in 1 minute.'
              ),
            ],
          },
          {
            label: 'Sculpt Element',
            effects: [
              Actions.descriptive(
                'Dirt, sand, fire, smoke, mist, or water that fits in a 1-foot Cube takes a crude shape, such as that of a creature, for 1 hour.'
              ),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const FireBolt = Abilities.defineAbility('spell/fire-bolt', {
  name: 'Fire Bolt',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Fire Bolt',
      description:
        "**Components:** V, S · **Duration:** Instantaneous\n\nThis is a ranged spell attack. A flammable object it hits starts burning if it isn't being worn or carried.",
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
          types: CreatureOrObject,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)', RandomExpressions.dice(CantripDice, 10)),
                    Fire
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

export const Friends = Abilities.defineAbility('spell/friends', {
  name: 'Friends',
  universal: false,
  tags: [Spell, Cantrip, Enchantment, Bard, Sorcerer, Warlock, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Friends',
      description:
        "**Components:** S, M (some makeup) · **Duration:** Concentration, up to 1 minute\n\nYou must be able to see the target. It automatically succeeds on the save if it isn't a Humanoid, if you're fighting it, or if you have cast this spell on it within the past 24 hours.\n\nThe spell also ends early if you make an attack roll, deal damage, or force anyone to make a saving throw. When it ends, the target knows you Charmed it.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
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
                      Concentration,
                      ActionDurations.minutes(1),
                      ActionDurations.endsOn({
                        event: TriggerEvent.TakesDamage,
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

export const Guidance = Abilities.defineAbility('spell/guidance', {
  name: 'Guidance',
  universal: false,
  tags: [Spell, Cantrip, Divination, Cleric, Druid, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Guidance',
      description: '**Range:** Touch · **Components:** V, S\n\nThe target must be willing. Choose a skill when you cast the spell.',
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
            Actions.condition('Guidance', {
              duration: upToOneMinute,
              effects: [CharacterEffects.descriptive('It adds 1d4 to any ability check using the chosen skill.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Light = Abilities.defineAbility('spell/light', {
  name: 'Light',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Bard, Cleric, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Light',
      description:
        '**Range:** Touch · **Components:** V, M (a firefly or phosphorescent moss)\n\nThe object must be Large or smaller and not worn or carried by someone else. The light can have any color, and covering the object with something opaque blocks it. The spell ends if you cast it again.',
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
            Actions.condition('Light', {
              duration: ActionDurations.hours(1),
              effects: [CharacterEffects.descriptive('It sheds Bright Light in a 20-foot radius and Dim Light for an additional 20 feet.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MageHand = Abilities.defineAbility('spell/mage-hand', {
  name: 'Mage Hand',
  universal: false,
  tags: [Spell, Cantrip, Conjuration, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Mage Hand',
      description:
        '**Components:** V, S\n\nThe hand floats at the point where it appears. You can use it right away to do one of these things: manipulate an object, open an unlocked door or container, stow an item in or retrieve one from an open container, or pour out a vial.\n\nIt vanishes if it is ever more than 30 feet from you or if you cast this spell again.',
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
          duration: ActionDurations.minutes(1),
          creature: Creatures.buildCreatureRecord({
            name: 'the spectral hand',
            effects: [CharacterEffects.descriptive("It can't attack, activate magic items, or carry more than 10 pounds.")],
            actions: [
              Actions.action({
                name: 'Control the Hand',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.on(ActionRole.Bearer, [
                    Actions.move(MovementType.Move, 30),
                    Actions.descriptive('You use it again as you did when you cast the spell. You can do this on your later turns.'),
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

export const Mending = Abilities.defineAbility('spell/mending', {
  name: 'Mending',
  universal: false,
  tags: [Spell, Cantrip, Transmutation, Bard, Cleric, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Mending',
      description: '**Range:** Touch · **Components:** V, S, M (two lodestones) · **Duration:** Instantaneous',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.select({
          range: TouchRange,
          types: [TargetType.Object],
          effects: [
            Actions.descriptive(
              "You repair a single break or tear in it, such as a broken chain link or a torn cloak, leaving no trace of the damage. The break or tear can be no larger than 1 foot in any dimension. This can physically repair a magic item but can't restore its magic."
            ),
          ],
        }),
      ],
    }),
  ],
})

export const Message = Abilities.defineAbility('spell/message', {
  name: 'Message',
  universal: false,
  tags: [Spell, Cantrip, Transmutation, Bard, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Message',
      description:
        "**Components:** S, M (a copper wire) · **Duration:** 1 round\n\nYou can cast this through solid objects if you're familiar with the target and know it is beyond the barrier. Magical silence; 1 foot of stone, metal, or wood; or a thin sheet of lead blocks the spell.",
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
            Actions.descriptive('You point toward it and whisper a message that only it hears. It can reply in a whisper that only you hear.'),
          ],
        }),
      ],
    }),
  ],
})

export const MindSliver = Abilities.defineAbility('spell/mind-sliver', {
  name: 'Mind Sliver',
  universal: false,
  tags: [Spell, Cantrip, Enchantment, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Mind Sliver',
      description: '**Components:** V · **Duration:** 1 round\n\nYou must be able to see the target.',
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
              defense: IntelligenceSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d6 (2d6 at level 5, 3d6 at level 11, 4d6 at level 17)', RandomExpressions.dice(CantripDice, 6)),
                    Psychic
                  ),
                  Actions.condition('Mind Sliver', {
                    duration: untilEndOfYourNextTurn,
                    effects: [CharacterEffects.descriptive('It subtracts 1d4 from the next saving throw it makes.')],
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

export const MinorIllusion = Abilities.defineAbility('spell/minor-illusion', {
  name: 'Minor Illusion',
  universal: false,
  tags: [Spell, Cantrip, Illusion, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Minor Illusion',
      description:
        '**Range:** 30 feet · **Components:** S, M (a bit of fleece) · **Duration:** 1 minute\n\nYou create a sound or an image of an object within range. It ends if you cast this spell again.\n\nA creature that takes the Study action to examine it recognizes the illusion with a successful Intelligence (Investigation) check against your spell save DC, and the illusion then becomes faint to that creature.',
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
            label: 'Sound',
            effects: [
              Actions.descriptive(
                "It can be as quiet as a whisper or as loud as a scream: your voice, someone else's, a lion's roar, a beating of drums, or anything else you choose. It continues throughout the duration, or you make separate sounds at different times."
              ),
            ],
          },
          {
            label: 'Image',
            effects: [
              Actions.descriptive(
                "It can be no larger than a 5-foot Cube, such as a chair, muddy footprints, or a small chest, and it can't create sound, light, smell, or any other sensory effect. Things pass through it, so physical interaction reveals it as an illusion."
              ),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const PoisonSpray = Abilities.defineAbility('spell/poison-spray', {
  name: 'Poison Spray',
  universal: false,
  tags: [Spell, Cantrip, Necromancy, Druid, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Poison Spray',
      description: '**Components:** V, S · **Duration:** Instantaneous\n\nThis is a ranged spell attack.',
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
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d12 (2d12 at level 5, 3d12 at level 11, 4d12 at level 17)', RandomExpressions.dice(CantripDice, 12)),
                    Poison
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

export const Prestidigitation = Abilities.defineAbility('spell/prestidigitation', {
  name: 'Prestidigitation',
  universal: false,
  tags: [Spell, Cantrip, Transmutation, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Prestidigitation',
      description:
        '**Range:** 10 feet · **Components:** V, S · **Duration:** Up to 1 hour\n\nYou create one of these effects within range. If you cast this spell multiple times, you can have up to three of its non-instantaneous effects active at a time.',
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
            label: 'Sensory Effect',
            effects: [
              Actions.descriptive(
                'You create an instantaneous, harmless sensory effect, such as a shower of sparks, a puff of wind, faint music, or an odd odor.'
              ),
            ],
          },
          {
            label: 'Fire Play',
            effects: [Actions.descriptive('You instantaneously light or snuff out a candle, a torch, or a small campfire.')],
          },
          {
            label: 'Clean or Soil',
            effects: [Actions.descriptive('You instantaneously clean or soil an object no larger than 1 cubic foot.')],
          },
          {
            label: 'Minor Sensation',
            effects: [Actions.descriptive('You chill, warm, or flavor up to 1 cubic foot of nonliving material for 1 hour.')],
          },
          {
            label: 'Magic Mark',
            effects: [Actions.descriptive('A color, a small mark, or a symbol appears on an object or a surface for 1 hour.')],
          },
          {
            label: 'Minor Creation',
            effects: [
              Actions.descriptive(
                "You create a nonmagical trinket or an illusory image that fits in your hand. It lasts until the end of your next turn. A trinket can't deal damage and is worth nothing."
              ),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const ProduceFlame = Abilities.defineAbility('spell/produce-flame', {
  name: 'Produce Flame',
  universal: false,
  tags: [Spell, Cantrip, Conjuration, Druid],
  actions: [
    Actions.action({
      name: 'Produce Flame',
      description:
        '**Components:** V, S\n\nA flame appears in your hand. It gives off no heat and ignites nothing. The attack to hurl it is a ranged spell attack. The spell ends if you cast it again.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Produce Flame', {
            duration: ActionDurations.minutes(10),
            effects: [CharacterEffects.descriptive('The flame sheds Bright Light in a 20-foot radius and Dim Light for an additional 20 feet.')],
            actions: [
              Actions.action({
                name: 'Hurl Fire',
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
                    types: CreatureOrObject,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [
                            Actions.damage(
                              Expressions.descriptive(
                                '1d8 (2d8 at level 5, 3d8 at level 11, 4d8 at level 17)',
                                RandomExpressions.dice(CantripDice, 8)
                              ),
                              Fire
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
        ]),
      ],
    }),
  ],
})

export const RayOfFrost = Abilities.defineAbility('spell/ray-of-frost', {
  name: 'Ray of Frost',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Ray of Frost',
      description: '**Components:** V, S · **Duration:** Instantaneous\n\nThis is a ranged spell attack.',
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
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d8 (2d8 at level 5, 3d8 at level 11, 4d8 at level 17)', RandomExpressions.dice(CantripDice, 8)),
                    Cold
                  ),
                  Actions.condition('Ray of Frost', {
                    duration: untilStartOfYourNextTurn,
                    effects: [Actions.bonus(MovementSpeed, -10)],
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

export const Resistance = Abilities.defineAbility('spell/resistance', {
  name: 'Resistance',
  universal: false,
  tags: [Spell, Cantrip, Abjuration, Cleric, Druid, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Resistance',
      description:
        '**Range:** Touch · **Components:** V, S\n\nThe target must be willing. Choose a damage type when you cast the spell: Acid, Bludgeoning, Cold, Fire, Lightning, Necrotic, Piercing, Poison, Radiant, Slashing, or Thunder. A creature can benefit from this spell only once per turn.',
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
            Actions.condition('Resistance', {
              duration: upToOneMinute,
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.TakesDamage,
                  requirement: "The damage is of the chosen type, and the spell hasn't already reduced damage to it this turn.",
                  effects: [Actions.modify(ModifyTarget.Damage, Actions.negative(RandomExpressions.dice(1, 4)))],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SacredFlame = Abilities.defineAbility('spell/sacred-flame', {
  name: 'Sacred Flame',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Cleric],
  actions: [
    Actions.action({
      name: 'Sacred Flame',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nYou must be able to see the target. It gains no benefit from Half Cover or Three-Quarters Cover for the save.',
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
                  Actions.damage(
                    Expressions.descriptive('1d8 (2d8 at level 5, 3d8 at level 11, 4d8 at level 17)', RandomExpressions.dice(CantripDice, 8)),
                    Radiant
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

export const Shillelagh = Abilities.defineAbility('spell/shillelagh', {
  name: 'Shillelagh',
  universal: false,
  tags: [Spell, Cantrip, Transmutation, Druid],
  actions: [
    Actions.action({
      name: 'Shillelagh',
      description:
        "**Components:** V, S, M (mistletoe)\n\nNature magic imbues a Club or Quarterstaff you are holding. The spell ends early if you cast it again or let go of the weapon.\n\n**Cantrip Upgrade:** The weapon's damage die becomes a d10 at level 5, a d12 at level 11, and 2d6 at level 17.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Shillelagh', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive(
                'For melee attacks with the weapon, you can use your spellcasting ability instead of Strength for the attack and damage rolls.'
              ),
              CharacterEffects.descriptive("The weapon's damage die becomes a d8."),
              CharacterEffects.descriptive("The attack's damage can be Force or the weapon's normal type, as you choose."),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const ShockingGrasp = Abilities.defineAbility('spell/shocking-grasp', {
  name: 'Shocking Grasp',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Shocking Grasp',
      description: '**Range:** Touch · **Components:** V, S · **Duration:** Instantaneous\n\nThis is a melee spell attack.',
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
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d8 (2d8 at level 5, 3d8 at level 11, 4d8 at level 17)', RandomExpressions.dice(CantripDice, 8)),
                    Lightning
                  ),
                  Actions.condition('Shocking Grasp', {
                    duration: ActionDurations.rounds(1, {
                      boundary: TurnBoundary.TurnStart,
                      of: ActionRole.Bearer,
                    }),
                    effects: [CharacterEffects.descriptive("It can't make Opportunity Attacks.")],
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

const SorcerousBurstType = Expressions.descriptive(
  'a type you choose: Acid, Cold, Fire, Lightning, Poison, Psychic, or Thunder',
  Expressions.variable('chosen-damage-type')
) as Expression<DamageType>

export const SorcerousBurst = Abilities.defineAbility('spell/sorcerous-burst', {
  name: 'Sorcerous Burst',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Sorcerer],
  actions: [
    Actions.action({
      name: 'Sorcerous Burst',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nThis is a ranged spell attack. If you roll an 8 on a d8 for this spell, you can roll another d8 and add it to the damage. The most d8s you can add this way in one casting equals your spellcasting ability modifier.',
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
          types: CreatureOrObject,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d8 (2d8 at level 5, 3d8 at level 11, 4d8 at level 17)', RandomExpressions.dice(CantripDice, 8)),
                    SorcerousBurstType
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

export const SpareTheDyingRange = Expressions.descriptive(
  '15 (30 at level 5, 60 at level 11, 120 at level 17)',
  NumericExpressions.sum([
    15,
    NumericExpressions.multiply([15, NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([CharacterValues.Level, -4])])])]),
    NumericExpressions.multiply([30, NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([CharacterValues.Level, -10])])])]),
    NumericExpressions.multiply([60, NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([CharacterValues.Level, -16])])])]),
  ])
)

export const SpareTheDying = Abilities.defineAbility('spell/spare-the-dying', {
  name: 'Spare the Dying',
  universal: false,
  tags: [Spell, Cantrip, Necromancy, Cleric, Druid],
  actions: [
    Actions.action({
      name: 'Spare the Dying',
      description: '**Range:** 15 feet · **Components:** V, S · **Duration:** Instantaneous\n\nThe target must have 0 Hit Points and not be dead.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: SpareTheDyingRange,
          effects: [Actions.descriptive('It becomes Stable.')],
        }),
      ],
    }),
  ],
})

export const StarryWisp = Abilities.defineAbility('spell/starry-wisp', {
  name: 'Starry Wisp',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Bard, Druid],
  actions: [
    Actions.action({
      name: 'Starry Wisp',
      description: '**Components:** V, S · **Duration:** Instantaneous\n\nThis is a ranged spell attack.',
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
          types: CreatureOrObject,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d8 (2d8 at level 5, 3d8 at level 11, 4d8 at level 17)', RandomExpressions.dice(CantripDice, 8)),
                    Radiant
                  ),
                  Actions.condition('Starry Wisp', {
                    duration: untilEndOfYourNextTurn,
                    effects: [
                      CharacterEffects.descriptive(
                        "It emits Dim Light in a 10-foot radius and can't benefit from the [Invisible](condition-tag:invisible) condition."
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

export const Thaumaturgy = Abilities.defineAbility('spell/thaumaturgy', {
  name: 'Thaumaturgy',
  universal: false,
  tags: [Spell, Cantrip, Transmutation, Cleric],
  actions: [
    Actions.action({
      name: 'Thaumaturgy',
      description:
        '**Range:** 30 feet · **Components:** V · **Duration:** Up to 1 minute\n\nYou create one of these effects within range. If you cast this spell multiple times, you can have up to three of its 1-minute effects active at a time.',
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
            label: 'Altered Eyes',
            effects: [Actions.descriptive('You change the appearance of your eyes for 1 minute.')],
          },
          {
            label: 'Booming Voice',
            effects: [
              Actions.descriptive(
                'Your voice is up to three times as loud as normal for 1 minute, and you have Advantage on Charisma (Intimidation) checks for that time.'
              ),
            ],
          },
          {
            label: 'Fire Play',
            effects: [Actions.descriptive('Flames flicker, brighten, dim, or change color for 1 minute.')],
          },
          {
            label: 'Invisible Hand',
            effects: [Actions.descriptive('An unlocked door or window instantaneously flies open or slams shut.')],
          },
          {
            label: 'Phantom Sound',
            effects: [
              Actions.descriptive(
                'An instantaneous sound, such as thunder, the cry of a raven, or ominous whispers, comes from a point you choose within range.'
              ),
            ],
          },
          {
            label: 'Tremors',
            effects: [Actions.descriptive('Harmless tremors shake the ground for 1 minute.')],
          },
        ]),
      ],
    }),
  ],
})

export const ThornWhip = Abilities.defineAbility('spell/thorn-whip', {
  name: 'Thorn Whip',
  universal: false,
  tags: [Spell, Cantrip, Transmutation, Druid],
  actions: [
    Actions.action({
      name: 'Thorn Whip',
      description: '**Components:** V, S, M (the stem of a thorny plant) · **Duration:** Instantaneous\n\nThis is a melee spell attack.',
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
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d6 (2d6 at level 5, 3d6 at level 11, 4d6 at level 17)', RandomExpressions.dice(CantripDice, 6)),
                    Piercing
                  ),
                  Actions.descriptive('If it is Large or smaller, you can also pull it:'),
                  Actions.move(MovementType.Pull, 10),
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

export const Thunderclap = Abilities.defineAbility('spell/thunderclap', {
  name: 'Thunderclap',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Bard, Druid, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Thunderclap',
      description: '**Components:** S · **Duration:** Instantaneous\n\nThe thunderous sound can be heard up to 100 feet away.',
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
            radius: 5,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d6 (2d6 at level 5, 3d6 at level 11, 4d6 at level 17)', RandomExpressions.dice(CantripDice, 6)),
                    Thunder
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

export const TollTheDead = Abilities.defineAbility('spell/toll-the-dead', {
  name: 'Toll the Dead',
  universal: false,
  tags: [Spell, Cantrip, Necromancy, Cleric, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Toll the Dead',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nYou must be able to see the target. The chime of a mournful bell is audible within 10 feet of it.',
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
                  Actions.damage(
                    Expressions.descriptive('1d8 (2d8 at level 5, 3d8 at level 11, 4d8 at level 17)', RandomExpressions.dice(CantripDice, 8)),
                    Necrotic
                  ),
                  Actions.descriptive('If it is missing any of its Hit Points, the damage dice are d12s instead of d8s.'),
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

export const TrueStrike = Abilities.defineAbility('spell/true-strike', {
  name: 'True Strike',
  universal: false,
  tags: [Spell, Cantrip, Divination, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'True Strike',
      description:
        "**Range:** Self · **Components:** S, M (a weapon with which you have proficiency and that is worth 1+ CP) · **Duration:** Instantaneous\n\nYou make the attack with the weapon used in the casting, using your spellcasting ability instead of Strength or Dexterity for the attack and damage rolls. The attack's damage can be Radiant or the weapon's normal type, as you choose.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: AttackRange,
          effects: [
            Actions.useAttack(
              {
                tags: [WeaponAttack],
              },
              {
                offense: SpellAttack,
                potency: SpellcastingModifier,
                outcomes: {
                  success: [
                    Actions.damage(
                      Expressions.descriptive(
                        '1d6 (from level 5; 2d6 from level 11, 3d6 from level 17)',
                        RandomExpressions.dice(
                          NumericExpressions.sum([
                            NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([CharacterValues.Level, -4])])]),
                            NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([CharacterValues.Level, -10])])]),
                            NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([CharacterValues.Level, -16])])]),
                          ]),
                          6
                        )
                      ),
                      Radiant
                    ),
                  ],
                },
              }
            ),
          ],
        }),
      ],
    }),
  ],
})

export const ViciousMockery = Abilities.defineAbility('spell/vicious-mockery', {
  name: 'Vicious Mockery',
  universal: false,
  tags: [Spell, Cantrip, Enchantment, Bard],
  actions: [
    Actions.action({
      name: 'Vicious Mockery',
      description: '**Components:** V · **Duration:** Instantaneous\n\nYou must be able to see or hear the target.',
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
                  Actions.damage(
                    Expressions.descriptive('1d6 (2d6 at level 5, 3d6 at level 11, 4d6 at level 17)', RandomExpressions.dice(CantripDice, 6)),
                    Psychic
                  ),
                  Actions.condition('Vicious Mockery', {
                    duration: ActionDurations.rounds(1, {
                      boundary: TurnBoundary.TurnEnd,
                      of: ActionRole.Bearer,
                    }),
                    effects: [CharacterEffects.descriptive('It has Disadvantage on the next attack roll it makes.')],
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

export const WordOfRadiance = Abilities.defineAbility('spell/word-of-radiance', {
  name: 'Word of Radiance',
  universal: false,
  tags: [Spell, Cantrip, Evocation, Cleric],
  actions: [
    Actions.action({
      name: 'Word of Radiance',
      description:
        '**Components:** V, M (a sunburst token) · **Duration:** Instantaneous\n\nIt affects only creatures of your choice that you can see.',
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
            radius: 5,
          },
          targets: ['Enemy'],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive('1d6 (2d6 at level 5, 3d6 at level 11, 4d6 at level 17)', RandomExpressions.dice(CantripDice, 6)),
                    Radiant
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

export const AllCantrips = [
  AcidSplash,
  BladeWard,
  ChillTouch,
  DancingLights,
  Druidcraft,
  EldritchBlast,
  Elementalism,
  FireBolt,
  Friends,
  Guidance,
  Light,
  MageHand,
  Mending,
  Message,
  MindSliver,
  MinorIllusion,
  PoisonSpray,
  Prestidigitation,
  ProduceFlame,
  RayOfFrost,
  Resistance,
  SacredFlame,
  Shillelagh,
  ShockingGrasp,
  SorcerousBurst,
  SpareTheDying,
  StarryWisp,
  Thaumaturgy,
  ThornWhip,
  Thunderclap,
  TollTheDead,
  TrueStrike,
  ViciousMockery,
  WordOfRadiance,
]
