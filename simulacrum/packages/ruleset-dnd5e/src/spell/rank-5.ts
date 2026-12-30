import { ActionDurations, Actions, CharacterEffects, Creatures, Abilities } from '@simulacrum/ruleset'
import { Maths } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { Ability } from '@simulacrum/ruleset/ability'
import { ActionRelation, ActionRole, AttackRange, MovementType, TouchRange, TriggerEvent, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, Ranged, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import {
  Blinded,
  Charmed,
  Deafened,
  Grappled,
  Incapacitated,
  Invisible,
  Paralyzed,
  Petrified,
  Poisoned,
  Prone,
  Restrained,
} from '@simulacrum/ruleset-dnd5e/condition'
import { Celestial, Construct, Dragon, Humanoid } from '@simulacrum/ruleset-dnd5e/creature-type'
import {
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
  Thunder,
} from '@simulacrum/ruleset-dnd5e/damage-type'
import { HitPointResourcePool, TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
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
  Rank5,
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
  IntelligenceSave,
  MovementSpeed,
  SpellcastingModifier,
  SpellSaveDC,
  Strength,
  StrengthSave,
  Wisdom,
  WisdomSave,
} = PlayerCharacteristics

const twoAttacks = CharacterEffects.descriptive(
  "Multiattack: it makes a number of attacks equal to half the spell's level, rounded down (two at level 5)."
)

export const AnimateObjects = Abilities.defineAbility('spell/animate-objects', {
  name: 'Animate Objects',
  universal: false,
  tags: [Spell, Rank5, Transmutation, Bard, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Animate Objects',
      description:
        "**Components:** V, S\n\nChoose nonmagical objects within range that aren't being worn or carried, fixed to a surface, or Gargantuan. The number of objects is up to your spellcasting ability modifier, and a Large one counts as two and a Huge one as three.\n\nEach becomes a Construct under your control and an ally to you and your allies. It shares your Initiative count and takes its turn right after yours. Without a command, it takes the Dodge action and moves only to avoid harm. At 0 Hit Points it reverts to its object form, and any remaining damage carries over to that form.\n\n**Higher-Level Slot:** +1d4 (Medium or smaller), +1d6 (Large), or +1d12 (Huge) Slam damage per slot level above 5.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 120,
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the animated object',
            tags: [Construct],
            characteristics: {
              [ArmorClass.id]: 15,
              [HitPoints.id]: Expressions.descriptive('10 (Medium or smaller), 20 (Large), or 40 (Huge)', 10) as Expression<number>,
              [MovementSpeed.id]: 30,
              [Strength.id]: 16,
              [Dexterity.id]: 10,
              [Constitution.id]: 10,
              [Intelligence.id]: 3,
              [Wisdom.id]: 3,
              [Charisma.id]: 1,
            },
            effects: [
              CharacterEffects.descriptive(
                'Construct, Unaligned. Immunity to Poison and Psychic damage and to the Charmed, Exhaustion, Frightened, Paralyzed, and Poisoned conditions. Blindsight 30 feet, Passive Perception 6. It understands the languages you know.'
              ),
            ],
            actions: [
              Actions.action({
                name: 'Slam (Medium or smaller)',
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
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 4), 3]), Force)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Slam (Large)',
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
                              NumericExpressions.sum([
                                NumericExpressions.sum([RandomExpressions.dice(2, 6), 3]),
                                PlayerCharacteristics.SpellcastingModifier.variable,
                              ]),
                              Force
                            ),
                          ],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Slam (Huge)',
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
                              NumericExpressions.sum([
                                NumericExpressions.sum([RandomExpressions.dice(2, 12), 3]),
                                PlayerCharacteristics.SpellcastingModifier.variable,
                              ]),
                              Force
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
        Actions.condition('Animate Objects', {
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          actions: [
            Actions.action({
              name: 'Command',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              effects: [
                Actions.descriptive(
                  'You mentally command any of the creatures within 500 feet of you, giving the same command to each one you choose.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const AntilifeShell = Abilities.defineAbility('spell/antilife-shell', {
  name: 'Antilife Shell',
  universal: false,
  tags: [Spell, Rank5, Abjuration, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Antilife Shell',
      description: '**Components:** V, S\n\nThe aura is a 10-foot Emanation.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Antilife Shell', {
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          effects: [
            CharacterEffects.descriptive(
              "Creatures other than Constructs and Undead can't pass or reach through the aura. They can still cast spells or make attacks with Ranged or Reach weapons through it."
            ),
            CharacterEffects.descriptive('The spell ends if you move so that an affected creature is forced to pass through the barrier.'),
          ],
        }),
      ],
    }),
  ],
})

export const Awaken = Abilities.defineAbility('spell/awaken', {
  name: 'Awaken',
  universal: false,
  tags: [Spell, Rank5, Transmutation, Bard, Druid],
  actions: [
    Actions.action({
      name: 'Awaken',
      description:
        "**Range:** Touch · **Components:** V, S, M (an agate worth 1,000+ GP, which the spell consumes) · **Duration:** Instantaneous\n\nThe target must be a Beast or Plant creature with an Intelligence of 3 or less, or a natural plant that isn't a creature. A natural plant becomes a Plant creature that can move its limbs, roots, vines, and so on, with senses similar to a human's. The DM chooses its statistics, such as those of the Awakened Shrub or Awakened Tree.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '8 hours',
      effects: [
        Actions.select({
          range: TouchRange,
          effects: [
            Actions.descriptive('It gains an Intelligence of 10 and the ability to speak one language you know.'),
            Actions.condition(Charmed, {
              duration: ActionDurations.days(30),
              effects: [CharacterEffects.descriptive('The condition ends early if you or your allies deal damage to it.')],
              endEffects: [Actions.descriptive('It chooses its attitude toward you.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const BanishingSmite = Abilities.defineAbility('spell/banishing-smite', {
  name: 'Banishing Smite',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Paladin, Concentration],
  actions: [
    Actions.action({
      name: 'Banishing Smite',
      description:
        '**Range:** Self · **Components:** V\n\nThe damage is extra damage from the attack. You cast the spell immediately after the hit. The target makes the save only if the attack reduces it to 50 Hit Points or fewer.',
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
          Actions.damage(RandomExpressions.dice(5, 10), Force),
          Actions.when(Expressions.lessThanOrEqual(Actions.resourceAmount(HitPointResourcePool), 50), [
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
                    ],
                  }),
                ],
                failure: [],
              },
            }),
          ]),
        ]),
      ],
    }),
  ],
})

export const BigbysHand = Abilities.defineAbility('spell/bigbys-hand', {
  name: "Bigby's Hand",
  universal: false,
  tags: [Spell, Rank5, Evocation, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: "Bigby's Hand",
      description:
        '**Components:** V, S, M (an eggshell and a glove)\n\nThe hand appears in a space you can see.\n\n**Higher-Level Slot:** +2d8 Clenched Fist damage and +2d6 Grasping Hand damage per slot level above 5.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.conjure({
          range: 120,
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the hand',
            characteristics: {
              [ArmorClass.id]: 20,
              [HitPoints.id]: Expressions.descriptive('your maximum number of', HitPoints.variable) as Expression<number>,
            },
            effects: [
              CharacterEffects.descriptive(
                "It is a Large object of shimmering force that doesn't occupy its space. The spell ends if it drops to 0 Hit Points."
              ),
            ],
            actions: [
              Actions.action({
                name: 'Command the Hand',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [
                  Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 60)]),
                  Actions.choose([
                    {
                      label: 'Clenched Fist',
                      effects: [
                        Actions.select({
                          from: ActionRole.Bearer,
                          range: 5,
                          effects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellAttack,
                              defense: PlayerCharacteristics.ArmorClass,
                              outcomes: {
                                success: [Actions.damage(RandomExpressions.dice(5, 8), Force)],
                                failure: [],
                              },
                            }),
                          ],
                        }),
                      ],
                    },
                    {
                      label: 'Forceful Hand',
                      effects: [
                        Actions.select({
                          from: ActionRole.Bearer,
                          range: 5,
                          effects: [
                            Actions.descriptive('The target must be Huge or smaller.'),
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: StrengthSave,
                              defenderRolls: true,
                              outcomes: {
                                success: [
                                  Actions.move(
                                    MovementType.Push,
                                    NumericExpressions.sum([5, NumericExpressions.multiply([5, SpellcastingModifier.variable])])
                                  ),
                                  Actions.descriptive('The hand moves with it, remaining within 5 feet of it.'),
                                ],
                                failure: [],
                              },
                            }),
                          ],
                        }),
                      ],
                    },
                    {
                      label: 'Grasping Hand',
                      effects: [
                        Actions.select({
                          from: ActionRole.Bearer,
                          range: 5,
                          effects: [
                            Actions.descriptive('The target must be Huge or smaller.'),
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: DexteritySave,
                              defenderRolls: true,
                              outcomes: {
                                success: [
                                  Actions.condition(Grappled, {
                                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                                    effects: [CharacterEffects.descriptive('The escape DC equals your spell save DC.')],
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
                      label: 'Interposing Hand',
                      effects: [
                        Actions.descriptive(
                          'The hand grants you Half Cover against attacks and other effects that originate from its space or pass through it, and its space is Difficult Terrain for your enemies.'
                        ),
                      ],
                    },
                  ]),
                ],
              }),
              Actions.action({
                name: 'Crush',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                requirement: 'The hand is grappling the target.',
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 5,
                    effects: [
                      Actions.damage(
                        NumericExpressions.sum([RandomExpressions.dice(4, 6), PlayerCharacteristics.SpellcastingModifier.variable]),
                        Bludgeoning
                      ),
                    ],
                  }),
                ],
              }),
            ],
          }),
          onCreate: [Actions.descriptive('You use Command the Hand as part of casting the spell, and can use it again on your later turns.')],
        }),
      ],
    }),
  ],
})

export const CircleOfPower = Abilities.defineAbility('spell/circle-of-power', {
  name: 'Circle of Power',
  universal: false,
  tags: [Spell, Rank5, Abjuration, Cleric, Paladin, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Circle of Power',
      description: '**Components:** V\n\nThe aura is a 30-foot Emanation.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Circle of Power', {
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          effects: [
            CharacterEffects.descriptive(
              'While in the aura, you and your allies have Advantage on saving throws against spells and other magical effects. If such an effect allows a save to take only half damage, a creature in the aura that succeeds takes no damage.'
            ),
          ],
        }),
      ],
    }),
  ],
})

const cloudkillSave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: ConstitutionSave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.damage(RandomExpressions.dice(5, 8), Poison)],
    failure: [Actions.damage(Actions.half(TestDamage))],
  },
})

export const Cloudkill = Abilities.defineAbility('spell/cloudkill', {
  name: 'Cloudkill',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Cloudkill',
      description:
        "**Components:** V, S\n\nThe fog is Heavily Obscured, and it moves 10 feet away from you at the start of each of your turns. Strong wind, such as from Gust of Wind, disperses it and ends the spell.\n\nThe ongoing save is made when the fog moves into a creature's space, or when a creature enters the fog or ends its turn there. A creature makes the save only once per turn.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 5.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the fog',
          range: 120,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          immediateEffects: [cloudkillSave],
          ongoingEffects: [cloudkillSave],
        }),
      ],
    }),
  ],
})

export const Commune = Abilities.defineAbility('spell/commune', {
  name: 'Commune',
  universal: false,
  tags: [Spell, Rank5, Divination, Cleric, Ritual],
  actions: [
    Actions.action({
      name: 'Commune',
      description:
        '**Range:** Self · **Components:** V, S, M (incense) · **Duration:** 1 minute\n\nAsk a deity or divine proxy up to three yes-or-no questions before the spell ends, and receive a correct answer to each. The answer might be "unclear" if the matter is beyond the deity\'s knowledge. If one word could mislead or go against the deity\'s interests, the DM might answer with a short phrase.\n\nEach casting after the first before you finish a Long Rest has a cumulative 25 percent chance of getting no answer.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const CommuneWithNature = Abilities.defineAbility('spell/commune-with-nature', {
  name: 'Commune with Nature',
  universal: false,
  tags: [Spell, Rank5, Divination, Druid, Ranger, Ritual],
  actions: [
    Actions.action({
      name: 'Commune with Nature',
      description:
        "**Range:** Self · **Components:** V, S · **Duration:** Instantaneous\n\nNature spirits tell you about the area within 3 miles of you outdoors, or within 300 feet in caves and other natural underground settings. The spell doesn't work where construction has replaced nature, such as in castles and settlements. Learn three of these facts about the area:\n\n- Locations of settlements\n- Locations of portals to other planes of existence\n- Location of one Celestial, Elemental, Fey, Fiend, or Undead of Challenge Rating 10+ (DM's choice)\n- The most prevalent kind of plant, mineral, or Beast (you choose which)\n- Locations of bodies of water",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const ConeOfCold = Abilities.defineAbility('spell/cone-of-cold', {
  name: 'Cone of Cold',
  universal: false,
  tags: [Spell, Rank5, Evocation, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Cone of Cold',
      description:
        '**Components:** V, S, M (a small crystal or glass cone) · **Duration:** Instantaneous\n\nA creature killed by this spell becomes a frozen statue until it thaws.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 5.',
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
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(8, 8), Cold)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

const elementalDamage = Expressions.descriptive("the spirit's type", Lightning) as Expression<DamageType>

export const ConjureElemental = Abilities.defineAbility('spell/conjure-elemental', {
  name: 'Conjure Elemental',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Druid, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Conjure Elemental',
      description:
        "**Components:** V, S\n\nChoose the spirit's element, which determines its damage type: air (Lightning), earth (Thunder), fire (Fire), or water (Cold). You can also force the save when a creature you can see enters the spirit's space.\n\n**Higher-Level Slot:** +2d8 damage per slot level above 5.",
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
            name: 'the elemental spirit',
            effects: [CharacterEffects.descriptive('It is Large and intangible.')],
            actions: [
              Actions.action({
                name: 'Engulf',
                class: ActionClass.Free,
                trigger: {
                  event: TriggerEvent.TurnStart,
                  subject: {
                    targets: [ActionRelation.Ally, ActionRelation.Enemy],
                    range: 5,
                  },
                  requirement:
                    'The creature is that close to the spirit, you can see it, the spirit has no creature Restrained, and you choose to force the save.',
                },
                effects: [
                  Actions.on(ActionRole.Subject, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: DexteritySave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.damage(RandomExpressions.dice(8, 8), elementalDamage),
                          Actions.condition(Restrained, {
                            duration: [
                              Duration.Concentration,
                              ActionDurations.minutes(10),
                              ActionDurations.endsOn(
                                {
                                  event: TriggerEvent.TurnStart,
                                },
                                {
                                  offense: SpellSaveDC,
                                  defense: DexteritySave,
                                  defenderRolls: true,
                                }
                              ),
                            ],
                            triggers: [
                              Actions.trigger({
                                event: TriggerEvent.FailsSave,
                                effects: [Actions.damage(RandomExpressions.dice(4, 8), elementalDamage)],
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
        }),
      ],
    }),
  ],
})

export const ConjureVolley = Abilities.defineAbility('spell/conjure-volley', {
  name: 'Conjure Volley',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Ranger],
  actions: [
    Actions.action({
      name: 'Conjure Volley',
      description:
        '**Components:** V, S, M (a Melee or Ranged weapon worth at least 1 CP) · **Duration:** Instantaneous\n\nHundreds of spectral copies of the weapon (or its ammunition) fall in a Cylinder with a 40-foot radius that is 20 feet high. You must be able to see the targets.',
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
            type: AreaShape.Cylinder,
            radius: 40,
            height: 20,
          },
          count: Maths.Infinity,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(8, 8), Force)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ContactOtherPlane = Abilities.defineAbility('spell/contact-other-plane', {
  name: 'Contact Other Plane',
  universal: false,
  tags: [Spell, Rank5, Divination, Warlock, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Contact Other Plane',
      description:
        '**Range:** Self · **Components:** V · **Duration:** 1 minute\n\nYou contact a demigod, the spirit of a long-dead sage, or another knowledgeable entity from another plane, and make a **DC 15 Intelligence** saving throw.\n\n- **Failure:** You take 6d6 Psychic damage and have the [Incapacitated](condition-tag:incapacitated) condition until you finish a Long Rest. A Greater Restoration spell cast on you ends this effect.\n- **Success:** You can ask the entity up to five questions before the spell ends. The DM answers each with one word, such as "yes," "no," "maybe," "never," "irrelevant," or "unclear" (if the entity doesn\'t know), or with a short phrase if one word would be misleading.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const Contagion = Abilities.defineAbility('spell/contagion', {
  name: 'Contagion',
  universal: false,
  tags: [Spell, Rank5, Necromancy, Cleric, Druid],
  actions: [
    Actions.action({
      name: 'Contagion',
      description: '**Range:** Touch · **Components:** V, S\n\nChoose one ability when you cast the spell.',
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
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(11, 8), Necrotic),
                  Actions.condition(Poisoned, {
                    duration: ActionDurations.days(7),
                    effects: [
                      CharacterEffects.descriptive('It has Disadvantage on saving throws made with the chosen ability.'),
                      CharacterEffects.descriptive(
                        'Whenever it receives an effect that would end the Poisoned condition, it must succeed on a Constitution saving throw, or the condition does not end.'
                      ),
                    ],
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.TurnEnd,
                        requirement: 'It has fewer than three successes and fewer than three failures.',
                        effects: [
                          Actions.test({
                            offense: PlayerCharacteristics.SpellSaveDC,
                            defense: ConstitutionSave,
                            defenderRolls: true,
                            outcomes: {
                              success: [
                                Actions.descriptive('After three failures, it stops repeating the save, and the spell lasts for 7 days on it.'),
                              ],
                              failure: [Actions.descriptive('After three successes, the spell ends on it.')],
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

export const Creation = Abilities.defineAbility('spell/creation', {
  name: 'Creation',
  universal: false,
  tags: [Spell, Rank5, Illusion, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Creation',
      description:
        '**Range:** 30 feet · **Components:** V, S, M (a paintbrush) · **Duration:** Special\n\nShape shadow material into an object of vegetable matter (soft goods, rope, wood, and the like) or mineral matter (stone, crystal, metal, and the like). It must fit in a 5-foot Cube and have a form and material you have seen. Its material sets how long it lasts, using the shortest duration if it has several:\n\n- **Vegetable matter:** 24 hours\n- **Stone or crystal:** 12 hours\n- **Precious metals:** 1 hour\n- **Gems:** 10 minutes\n- **Adamantine or mithral:** 1 minute\n\nA spell that uses the object as a Material component fails.\n\n**Higher-Level Slot:** +5 feet to the Cube per slot level above 5.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const DestructiveWave = Abilities.defineAbility('spell/destructive-wave', {
  name: 'Destructive Wave',
  universal: false,
  tags: [Spell, Rank5, Evocation, Paladin],
  actions: [
    Actions.action({
      name: 'Destructive Wave',
      description: '**Components:** V · **Duration:** Instantaneous',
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
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(5, 6), Thunder),
                  Actions.damage(
                    RandomExpressions.dice(5, 6),
                    Expressions.descriptive('your choice: Radiant or Necrotic', Radiant) as Expression<DamageType>
                  ),
                  Actions.condition(Prone),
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

export const DispelEvilAndGood = Abilities.defineAbility('spell/dispel-evil-and-good', {
  name: 'Dispel Evil and Good',
  universal: false,
  tags: [Spell, Rank5, Abjuration, Cleric, Paladin, Concentration],
  actions: [
    Actions.action({
      name: 'Dispel Evil and Good',
      description:
        '**Components:** V, S, M (powdered silver and iron)\n\nThe spell concerns Celestials, Elementals, Fey, Fiends, and Undead. Using either action ends it early.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Dispel Evil and Good', {
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          effects: [CharacterEffects.descriptive('Creatures of those types have Disadvantage on attack rolls against you.')],
          actions: [
            Actions.action({
              name: 'Break Enchantment',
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
                  effects: [Actions.descriptive('It is no longer possessed, Charmed, or Frightened by creatures of those types.')],
                }),
                Actions.expire(),
              ],
            }),
            Actions.action({
              name: 'Dismissal',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
              ],
              effects: [
                Actions.select({
                  range: 5,
                  effects: [
                    Actions.descriptive('It must be a creature you can see of one of those types.'),
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: CharismaSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.descriptive(
                            "It is sent back to its home plane if it isn't there already. If they aren't on their home plane, Undead are sent to the Shadowfell, and Fey to the Feywild."
                          ),
                        ],
                        failure: [],
                      },
                    }),
                  ],
                }),
                Actions.expire(),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const DominatePerson = Abilities.defineAbility('spell/dominate-person', {
  name: 'Dominate Person',
  universal: false,
  tags: [Spell, Rank5, Enchantment, Bard, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Dominate Person',
      description:
        '**Components:** V, S · **Duration:** Concentration, up to 1 minute\n\nYou must be able to see the target, which has Advantage on the first save if you or your allies are fighting it.\n\n**Higher-Level Slot:** Your Concentration can last up to 10 minutes with a level 6 slot, 1 hour with a level 7 slot, or 8 hours with a level 8+ slot.',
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
          filter: [Humanoid],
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
                          offense: SpellSaveDC,
                          defense: WisdomSave,
                          defenderRolls: true,
                        }
                      ),
                    ],
                    effects: [
                      CharacterEffects.descriptive(
                        "You have a telepathic link with it while you're on the same plane. On your turn, you can use the link to give it commands (no action required), which it does its best to obey on its turn. After completing an order, it acts and moves as it likes, focusing on protecting itself."
                      ),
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

export const Dream = Abilities.defineAbility('spell/dream', {
  name: 'Dream',
  universal: false,
  tags: [Spell, Rank5, Illusion, Bard, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Dream',
      description:
        "**Range:** Special · **Components:** V, S, M (a handful of sand) · **Duration:** 8 hours\n\nTarget a creature you know on the same plane of existence. You or a willing creature you touch enters a trance as a dream messenger, which is Incapacitated and has a Speed of 0 until it chooses to emerge, ending the spell.\n\nWhile the target is asleep, the messenger appears in its dreams, can converse with it, and can shape the dream's landscapes, objects, and other images. The target recalls the dream perfectly upon waking. If the target is awake when you cast the spell, the messenger knows it, and can end the trance (and the spell) or wait for the target to sleep.\n\nYou can make the messenger terrifying. It can then deliver a message of no more than ten words before the target makes the save.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.choose(
          [
            {
              effects: [
                Actions.select({
                  range: Maths.Infinity,
                  effects: [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: WisdomSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.descriptive('It gains no benefit from its rest. When it wakes up:'),
                          Actions.damage(RandomExpressions.dice(3, 6), Psychic),
                        ],
                        failure: [],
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

export const FlameStrike = Abilities.defineAbility('spell/flame-strike', {
  name: 'Flame Strike',
  universal: false,
  tags: [Spell, Rank5, Evocation, Cleric],
  actions: [
    Actions.action({
      name: 'Flame Strike',
      description:
        '**Components:** V, S, M (a pinch of sulfur) · **Duration:** Instantaneous\n\nThe Cylinder has a 10-foot radius and is 40 feet high.\n\n**Higher-Level Slot:** +1d6 Fire damage and +1d6 Radiant damage per slot level above 5.',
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
            type: AreaShape.Cylinder,
            radius: 10,
            height: 40,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(5, 6), Fire), Actions.damage(RandomExpressions.dice(5, 6), Radiant)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Geas = Abilities.defineAbility('spell/geas', {
  name: 'Geas',
  universal: false,
  tags: [Spell, Rank5, Enchantment, Bard, Cleric, Druid, Paladin, Wizard],
  actions: [
    Actions.action({
      name: 'Geas',
      description:
        "**Components:** V\n\nGive a verbal command to a creature you can see, ordering it to carry out a service or to refrain from an action or course of activity. It automatically succeeds on the save if it can't understand you.\n\nYou can't command an activity that would result in certain death; a suicidal command ends the spell. A Remove Curse, Greater Restoration, or Wish spell also ends it.\n\n**Higher-Level Slot:** The duration is 365 days with a level 7 or 8 slot. With a level 9 slot, the spell lasts until one of the spells above ends it.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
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
                    duration: ActionDurations.days(30),
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.UsesAction,
                        requirement: 'It acts in a manner directly counter to your command, and it has not taken this damage yet today.',
                        effects: [Actions.damage(RandomExpressions.dice(5, 10), Psychic)],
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

export const GreaterRestoration = Abilities.defineAbility('spell/greater-restoration', {
  name: 'Greater Restoration',
  universal: false,
  tags: [Spell, Rank5, Abjuration, Bard, Cleric, Druid, Paladin, Ranger],
  actions: [
    Actions.action({
      name: 'Greater Restoration',
      description: '**Range:** Touch · **Components:** V, S, M (diamond dust worth 100+ GP, which the spell consumes) · **Duration:** Instantaneous',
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
            Actions.choose([
              {
                effects: [Actions.descriptive('It loses 1 Exhaustion level.')],
              },
              {
                effects: [
                  Actions.end({
                    filter: [Charmed, Petrified],
                    count: 1,
                  }),
                ],
              },
              {
                effects: [Actions.descriptive('One curse on it ends, including its Attunement to a cursed magic item.')],
              },
              {
                effects: [Actions.descriptive('Any reduction to one of its ability scores ends.')],
              },
              {
                effects: [Actions.descriptive('Any reduction to its Hit Point maximum ends.')],
              },
            ]),
          ],
        }),
      ],
    }),
  ],
})

export const Hallow = Abilities.defineAbility('spell/hallow', {
  name: 'Hallow',
  universal: false,
  tags: [Spell, Rank5, Abjuration, Cleric],
  actions: [
    Actions.action({
      name: 'Hallow',
      description:
        "**Range:** Touch · **Components:** V, S, M (incense worth 1,000+ GP, which the spell consumes) · **Duration:** Until dispelled\n\nInfuse the area around a point you touch with holy or unholy power, in a radius of up to 60 feet. The spell fails if the radius includes an area already under the effect of Hallow.\n\n**Hallowed Ward.** Choose any of these types: Aberration, Celestial, Elemental, Fey, Fiend, or Undead. Creatures of those types can't willingly enter the area, and a creature in the area isn't possessed, Charmed, or Frightened by them.\n\n**Extra Effect.** Bind one of these to the area. Where one affects creatures, you choose their types:\n\n- **Courage:** The creatures can't gain the Frightened condition there.\n- **Darkness:** Darkness fills the area. Normal light and magical light from spells of a level lower than this one can't illuminate it.\n- **Daylight:** Bright Light fills the area. Magical Darkness from spells of a level lower than this one can't extinguish it.\n- **Peaceful Rest:** Dead bodies interred in the area can't be turned into Undead.\n- **Extradimensional Interference:** The creatures can't enter or exit the area using teleportation or interplanar travel.\n- **Fear:** The creatures have the Frightened condition there.\n- **Resistance:** The creatures have Resistance to one damage type of your choice there.\n- **Silence:** No sound can leave or reach into the area.\n- **Tongues:** The creatures can communicate with any other creature in the area, even without a shared language.\n- **Vulnerability:** The creatures have Vulnerability to one damage type of your choice there.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '24 hours',
      effects: [
        Actions.zone({
          name: 'the hallowed area',
          range: TouchRange,
          area: {
            type: AreaShape.Sphere,
            radius: 60,
          },
          duration: ActionDurations.unlimited(),
        }),
      ],
    }),
  ],
})

export const HoldMonster = Abilities.defineAbility('spell/hold-monster', {
  name: 'Hold Monster',
  universal: false,
  tags: [Spell, Rank5, Enchantment, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Hold Monster',
      description:
        '**Components:** V, S, M (a straight piece of iron) · **Duration:** Concentration, up to 1 minute\n\nYou must be able to see the target.\n\n**Higher-Level Slot:** One additional target per slot level above 5.',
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
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Paralyzed, {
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

const insectPlagueSave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: ConstitutionSave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.damage(RandomExpressions.dice(4, 10), Piercing)],
    failure: [Actions.damage(Actions.half(TestDamage))],
  },
})

export const InsectPlague = Abilities.defineAbility('spell/insect-plague', {
  name: 'Insect Plague',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Cleric, Druid, Sorcerer, Concentration],
  actions: [
    Actions.action({
      name: 'Insect Plague',
      description:
        '**Components:** V, S, M (a locust)\n\nThe area is Lightly Obscured and Difficult Terrain. The ongoing save is made when a creature enters the area for the first time on a turn or ends its turn there, and only once per turn.\n\n**Higher-Level Slot:** +1d10 damage per slot level above 5.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the swarm',
          range: 300,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          immediateEffects: [insectPlagueSave],
          ongoingEffects: [insectPlagueSave],
        }),
      ],
    }),
  ],
})

const stormOfRadianceSave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: ConstitutionSave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.damage(RandomExpressions.dice(2, 10), Radiant), Actions.damage(RandomExpressions.dice(2, 10), Thunder)],
    failure: [Actions.damage(Actions.half(TestDamage))],
  },
})

export const JallarzisStormOfRadiance = Abilities.defineAbility('spell/jallarzis-storm-of-radiance', {
  name: "Jallarzi's Storm of Radiance",
  universal: false,
  tags: [Spell, Rank5, Evocation, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: "Jallarzi's Storm of Radiance",
      description:
        "**Components:** V, S, M (a pinch of phosphorus)\n\nThe Cylinder has a 10-foot radius, is 40 feet high, and is centered on a point you can see. Creatures in it can't cast spells with a Verbal component.\n\nThe ongoing save is made when a creature enters the area for the first time on a turn or ends its turn there, and only once per turn.\n\n**Higher-Level Slot:** +1d10 Radiant damage and +1d10 Thunder damage per slot level above 5.",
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
          range: 120,
          area: {
            type: AreaShape.Cylinder,
            radius: 10,
            height: 40,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [stormOfRadianceSave],
          ongoingEffects: [Actions.condition(Blinded), Actions.condition(Deafened), stormOfRadianceSave],
        }),
      ],
    }),
  ],
})

export const LegendLore = Abilities.defineAbility('spell/legend-lore', {
  name: 'Legend Lore',
  universal: false,
  tags: [Spell, Rank5, Divination, Bard, Cleric, Wizard],
  actions: [
    Actions.action({
      name: 'Legend Lore',
      description:
        "**Range:** Self · **Components:** V, S, M (incense worth 250+ GP, which the spell consumes, and four ivory strips worth 50+ GP each) · **Duration:** Instantaneous\n\nName or describe a famous person, place, or object to learn a brief summary of the significant lore about it from the DM, which can include secrets that have never been widely known. The more you already know, the more precise and detailed the information. It is accurate but might be couched in figurative language or poetry.\n\nIf the thing isn't actually famous, you hear sad notes on a trombone, and the spell fails.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [],
    }),
  ],
})

export const MassCureWounds = Abilities.defineAbility('spell/mass-cure-wounds', {
  name: 'Mass Cure Wounds',
  universal: false,
  tags: [Spell, Rank5, Abjuration, Bard, Cleric, Druid],
  actions: [
    Actions.action({
      name: 'Mass Cure Wounds',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nYou must be able to see the center of the area. You can be one of the targets.\n\n**Higher-Level Slot:** +1d8 healing per slot level above 5.',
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
            radius: 30,
          },
          count: 6,
          effects: [
            Actions.gainResource(
              HitPointResourcePool,
              NumericExpressions.sum([RandomExpressions.dice(5, 8), PlayerCharacteristics.SpellcastingModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
})

export const Mislead = Abilities.defineAbility('spell/mislead', {
  name: 'Mislead',
  universal: false,
  tags: [Spell, Rank5, Illusion, Bard, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Mislead',
      description: '**Range:** Self · **Components:** S\n\nThe double appears where you are standing at the moment you turn Invisible.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition(Invisible, {
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          effects: [CharacterEffects.descriptive('The invisibility ends immediately after you make an attack roll, deal damage, or cast a spell.')],
        }),
        Actions.conjure({
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the illusory double',
            effects: [
              CharacterEffects.descriptive('It looks like you, and it is intangible and invulnerable.'),
              CharacterEffects.descriptive('You can see through its eyes and hear through its ears as if you were where it is.'),
            ],
            actions: [
              Actions.action({
                name: 'Direct the Double',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.on(ActionRole.Bearer, [
                    Actions.move(
                      MovementType.Move,
                      Expressions.descriptive('twice your Speed in', Actions.double(MovementSpeed.variable)) as Expression<number>
                    ),
                    Actions.descriptive('It gestures, speaks, and behaves in whatever way you choose.'),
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

export const ModifyMemory = Abilities.defineAbility('spell/modify-memory', {
  name: 'Modify Memory',
  universal: false,
  tags: [Spell, Rank5, Enchantment, Bard, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Modify Memory',
      description:
        "**Components:** V, S\n\nYou must be able to see the target, which has Advantage on the save if you are fighting it.\n\nWhile the charm lasts, you can affect its memory of one event that it experienced within the last 24 hours and that lasted no more than 10 minutes. You can permanently erase the memory, make it perfectly clear, change its details, or create a memory of some other event.\n\nYou must describe the changes aloud in a language the target understands, and its mind fills in any gaps. The modified memories take hold when the spell ends. If it ends before you finish describing them, nothing changes.\n\nA modified memory doesn't necessarily affect how the target behaves, particularly if it contradicts its inclinations, alignment, or beliefs. An illogical one is dismissed as a bad dream, and the DM might deem one too nonsensical to have an effect. A Remove Curse or Greater Restoration spell cast on the target restores its true memory.\n\n**Higher-Level Slot:** The event can be from up to 7 days ago (level 6 slot), 30 days ago (level 7 slot), 365 days ago (level 8 slot), or any time in the past (level 9 slot).",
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
                      CharacterEffects.descriptive('It is unaware of its surroundings, though it can hear you.'),
                      CharacterEffects.descriptive(
                        'If it takes any damage or is targeted by another spell, this spell ends, and no memories are modified.'
                      ),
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

export const Passwall = Abilities.defineAbility('spell/passwall', {
  name: 'Passwall',
  universal: false,
  tags: [Spell, Rank5, Transmutation, Wizard],
  actions: [
    Actions.action({
      name: 'Passwall',
      description:
        '**Range:** 30 feet · **Components:** V, S, M (a pinch of sesame seeds) · **Duration:** 1 hour\n\nA passage appears at a point you can see on a wooden, plaster, or stone surface, such as a wall, ceiling, or floor. It is up to 5 feet wide, 8 feet tall, and 20 feet deep, and it causes no instability in the structure around it.\n\nWhen the opening disappears, creatures and objects still in the passage are safely ejected to the unoccupied space nearest to the surface on which you cast the spell.',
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

export const PlanarBinding = Abilities.defineAbility('spell/planar-binding', {
  name: 'Planar Binding',
  universal: false,
  tags: [Spell, Rank5, Abjuration, Bard, Cleric, Druid, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Planar Binding',
      description:
        '**Components:** V, S, M (a jewel worth 1,000+ GP, which the spell consumes)\n\nThe target must be a Celestial, an Elemental, a Fey, or a Fiend that stays within range for the entire casting, typically trapped in an inverted Magic Circle. It makes the save when the casting is complete.\n\n**Higher-Level Slot:** The duration is 10 days with a level 6 slot, 30 days with level 7, 180 days with level 8, and 366 days with level 9.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [
        Actions.select({
          range: 60,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: CharismaSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Planar Binding', {
                    duration: ActionDurations.hours(24),
                    effects: [
                      CharacterEffects.descriptive(
                        'It is bound to serve you and must follow your commands to the best of its ability. If it is Hostile, it strives to twist them to achieve its own objectives.'
                      ),
                      CharacterEffects.descriptive("If another spell summoned or created it, that spell's duration is extended to match this one's."),
                      CharacterEffects.descriptive(
                        'If it completes your commands before the spell ends, it travels to you to report this if you are on the same plane. Otherwise, it returns to the place where you bound it and remains there until the spell ends.'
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

export const RaiseDead = Abilities.defineAbility('spell/raise-dead', {
  name: 'Raise Dead',
  universal: false,
  tags: [Spell, Rank5, Necromancy, Bard, Cleric, Paladin],
  actions: [
    Actions.action({
      name: 'Raise Dead',
      description:
        "**Range:** Touch · **Components:** V, S, M (a diamond worth 500+ GP, which the spell consumes) · **Duration:** Instantaneous\n\nThe target must have been dead no longer than 10 days and must not have been Undead when it died. The spell neutralizes any poisons that affected it at the time of death and closes all mortal wounds, but it doesn't restore missing body parts. If the creature lacks parts or organs integral to its survival, such as its head, the spell fails.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [
        Actions.select({
          range: TouchRange,
          effects: [
            Actions.descriptive('It returns to life.'),
            Actions.gainResource(HitPointResourcePool, 1),
            Actions.condition('Ordeal of Revival', {
              stacks: 4,
              effects: [
                CharacterEffects.descriptive(
                  'Its D20 Tests take a penalty equal to the stacks. Every time it finishes a Long Rest, it loses 1 stack.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const RarysTelepathicBond = Abilities.defineAbility('spell/rarys-telepathic-bond', {
  name: "Rary's Telepathic Bond",
  universal: false,
  tags: [Spell, Rank5, Divination, Bard, Wizard, Ritual],
  actions: [
    Actions.action({
      name: "Rary's Telepathic Bond",
      description:
        "**Components:** V, S, M (two eggs)\n\nThe targets must be willing, and you can be one of them. A creature that can't communicate in any languages isn't affected.",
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
          count: 8,
          effects: [
            Actions.condition('Telepathic Bond', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive(
                  "It can communicate telepathically with the other targets, whether or not they share a language. This works over any distance but doesn't extend to other planes of existence."
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Reincarnate = Abilities.defineAbility('spell/reincarnate', {
  name: 'Reincarnate',
  universal: false,
  tags: [Spell, Rank5, Necromancy, Druid],
  actions: [
    Actions.action({
      name: 'Reincarnate',
      description:
        "**Range:** Touch · **Components:** V, S, M (rare oils worth 1,000+ GP, which the spell consumes) · **Duration:** Instantaneous\n\nTouch a dead Humanoid, or a piece of one, that has been dead no longer than 10 days. The spell forms a new body for it and calls the soul to enter that body. Roll 1d10 for the body's species, or the DM chooses another playable species:\n\n- **1:** Aasimar\n- **2:** Dragonborn\n- **3:** Dwarf\n- **4:** Elf\n- **5:** Gnome\n- **6:** Goliath\n- **7:** Halfling\n- **8:** Human\n- **9:** Orc\n- **10:** Tiefling\n\nThe creature makes any choices the species offers and recalls its former life. It keeps the capabilities it had, except that it loses the traits of its previous species and gains those of the new one.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [],
    }),
  ],
})

export const Scrying = Abilities.defineAbility('spell/scrying', {
  name: 'Scrying',
  universal: false,
  tags: [Spell, Rank5, Divination, Bard, Cleric, Druid, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Scrying',
      description:
        "**Range:** Self · **Components:** V, S, M (a focus worth 1,000+ GP, such as a crystal ball, mirror, or water-filled font)\n\nChoose a creature on the same plane of existence as you. It doesn't know what it is saving against, only that it feels uneasy. The save is modified by how well you know the target and by your physical connection to it:\n\n- **Secondhand knowledge (you have heard of it):** +5\n- **Firsthand knowledge (you have met it):** +0\n- **Extensive knowledge (you know it well):** −5\n- **You have its picture or other likeness:** −2\n- **You have its garment or other possession:** −4\n- **You have its body part, lock of hair, or bit of nail:** −10\n\nYou can instead target a location you have seen. The sensor then appears there and doesn't move.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [
        Actions.select({
          range: Maths.Infinity,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Scrying', {
                    duration: [Duration.Concentration, ActionDurations.minutes(10)],
                    effects: [
                      CharacterEffects.descriptive(
                        'An Invisible, intangible sensor stays within 10 feet of it, moving with it. You can see and hear through the sensor as if you were there. A creature that can see it sees a luminous orb about the size of your fist.'
                      ),
                    ],
                  }),
                ],
                failure: [Actions.descriptive("It isn't affected, and you can't use this spell on it again for 24 hours.")],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Seeming = Abilities.defineAbility('spell/seeming', {
  name: 'Seeming',
  universal: false,
  tags: [Spell, Rank5, Illusion, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Seeming',
      description:
        '**Components:** V, S\n\nYou must be able to see the targets, and you can be one of them. Only an unwilling target makes the save; the others are affected automatically.',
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
              defense: CharismaSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Seeming', {
                    duration: ActionDurations.hours(8),
                    effects: [
                      CharacterEffects.descriptive(
                        "Its body and equipment have an illusory appearance you choose, the same as the other targets' or different. It can seem 1 foot shorter or taller, and heavier or lighter, but must keep the same basic arrangement of limbs."
                      ),
                      CharacterEffects.descriptive(
                        'The illusion fails physical inspection; objects pass through an added hat, for example. A creature that takes the Study action to examine it can make an Intelligence (Investigation) check against your spell save DC to become aware of the disguise.'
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

export const SteelWindStrike = Abilities.defineAbility('spell/steel-wind-strike', {
  name: 'Steel Wind Strike',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Ranger, Wizard],
  actions: [
    Actions.action({
      name: 'Steel Wind Strike',
      description:
        '**Components:** S, M (a Melee weapon worth 1+ SP) · **Duration:** Instantaneous\n\nThese are melee spell attacks, and you must be able to see the targets.',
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
          count: 5,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(6, 10), Force)],
                failure: [],
              },
            }),
          ],
        }),
        Actions.descriptive('You then teleport to an unoccupied space you can see within 5 feet of one of the targets.'),
      ],
    }),
  ],
})

export const SummonCelestial = Abilities.defineAbility('spell/summon-celestial', {
  name: 'Summon Celestial',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Cleric, Paladin, Concentration],
  actions: [
    Actions.action({
      name: 'Summon Celestial',
      description:
        "**Components:** V, S, M (a reliquary worth 500+ GP)\n\nChoose Avenger or Defender when you cast the spell. The creature is an ally to you and your allies. It shares your Initiative count, takes its turn right after yours, and obeys your verbal commands (no action required). Without any, it takes the Dodge action and moves only to avoid danger. It disappears when it drops to 0 Hit Points or the spell ends.\n\n**Higher-Level Slot:** The spirit's AC, the damage of its attacks, and the healing of Healing Touch increase by 1, and its Hit Points by 10, per slot level above 5. It makes three attacks from level 6 and four from level 8.",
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
            name: 'the celestial spirit',
            tags: [Celestial],
            characteristics: {
              [ArmorClass.id]: Expressions.descriptive('16 (Avenger) or 18 (Defender)', 16) as Expression<number>,
              [HitPoints.id]: 40,
              [MovementSpeed.id]: 30,
              [Strength.id]: 16,
              [Dexterity.id]: 14,
              [Constitution.id]: 16,
              [Intelligence.id]: 10,
              [Wisdom.id]: 14,
              [Charisma.id]: 16,
            },
            effects: [
              CharacterEffects.descriptive(
                'Large Celestial, Neutral. It has a Fly Speed of 40 feet. Resistance to Radiant damage. Immunity to the Charmed and Frightened conditions. Darkvision 60 feet, Passive Perception 12. It speaks Celestial and understands the languages you know.'
              ),
              twoAttacks,
            ],
            actions: [
              Actions.action({
                name: 'Radiant Bow (Avenger only)',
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
                    range: 600,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(2, 6), 7]), Radiant)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Radiant Mace (Defender only)',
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
                            Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 10), 8]), Radiant),
                            Actions.select({
                              from: ActionRole.Target,
                              range: 10,
                              targets: [ActionRelation.Ally, ActionRelation.Enemy],
                              effects: [
                                Actions.descriptive('The spirit can choose itself or another creature it can see.'),
                                Actions.gainResource(TemporaryHitPointResourcePool, RandomExpressions.dice(1, 10)),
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
              Actions.action({
                name: 'Healing Touch (1/Day)',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: TouchRange,
                    effects: [Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(2, 8), 5]))],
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

export const SummonDragon = Abilities.defineAbility('spell/summon-dragon', {
  name: 'Summon Dragon',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Summon Dragon',
      description:
        "**Components:** V, S, M (an object with the image of a dragon engraved on it worth 500+ GP)\n\nThe creature is an ally to you and your allies. It shares your Initiative count, takes its turn right after yours, and obeys your verbal commands (no action required). Without any, it takes the Dodge action and moves only to avoid danger. It disappears when it drops to 0 Hit Points or the spell ends.\n\n**Higher-Level Slot:** The spirit's AC and Rend damage increase by 1, and its Hit Points by 10, per slot level above 5. It makes three Rend attacks from level 6 and four from level 8.",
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
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the draconic spirit',
            tags: [Dragon],
            characteristics: {
              [ArmorClass.id]: 19,
              [HitPoints.id]: 50,
              [MovementSpeed.id]: 30,
              [Strength.id]: 19,
              [Dexterity.id]: 14,
              [Constitution.id]: 17,
              [Intelligence.id]: 10,
              [Wisdom.id]: 14,
              [Charisma.id]: 14,
            },
            effects: [
              CharacterEffects.descriptive(
                'Large Dragon, Neutral. It has a Fly Speed of 60 feet and a Swim Speed of 30 feet. Resistance to Acid, Cold, Fire, Lightning, and Poison damage. Immunity to the Charmed, Frightened, and Poisoned conditions. Blindsight 30 feet, Darkvision 60 feet, Passive Perception 12. It speaks Draconic and understands the languages you know.'
              ),
              CharacterEffects.descriptive(
                'Shared Resistances: when you summon it, choose one of its Resistances. You have Resistance to that damage type until the spell ends.'
              ),
              CharacterEffects.descriptive(
                "Multiattack: it makes a number of Rend attacks equal to half the spell's level, rounded down (two at level 5), and it uses Breath Weapon."
              ),
            ],
            actions: [
              Actions.action({
                name: 'Rend',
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
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 6), 9]), Piercing)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Breath Weapon',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    area: {
                      type: AreaShape.Cone,
                      length: 30,
                    },
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: DexteritySave,
                        defenderRolls: true,
                        outcomes: {
                          success: [
                            Actions.damage(
                              RandomExpressions.dice(2, 6),
                              Expressions.descriptive(
                                'a type the spirit has Resistance to, chosen when you cast the spell',
                                Fire
                              ) as Expression<DamageType>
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
        }),
      ],
    }),
  ],
})

export const SwiftQuiver = Abilities.defineAbility('spell/swift-quiver', {
  name: 'Swift Quiver',
  universal: false,
  tags: [Spell, Rank5, Transmutation, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Swift Quiver',
      description:
        '**Components:** V, S, M (a Quiver worth 1+ GP)\n\nYou use Swift Shots as part of casting the spell. The attacks must be with a weapon that fires Arrows or Bolts, such as a Longbow or Light Crossbow. The spell creates the ammunition, which deals damage like its nonmagical kind and disintegrates after it hits or misses.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.condition('Swift Quiver', {
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          actions: [
            Actions.action({
              name: 'Swift Shots',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              effects: [
                Actions.select({
                  range: AttackRange,
                  count: 2,
                  repeats: true,
                  effects: [
                    Actions.useAttack({
                      tags: [Ranged, WeaponAttack],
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

export const SynapticStatic = Abilities.defineAbility('spell/synaptic-static', {
  name: 'Synaptic Static',
  universal: false,
  tags: [Spell, Rank5, Enchantment, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Synaptic Static',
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
          range: 120,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: IntelligenceSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(8, 6), Psychic),
                  Actions.condition('Muddled Thoughts', {
                    duration: [
                      ActionDurations.minutes(1),
                      ActionDurations.endsOn(
                        {
                          event: 'TurnEnd',
                        },
                        {
                          offense: PlayerCharacteristics.SpellSaveDC,
                          defense: IntelligenceSave,
                          defenderRolls: true,
                        }
                      ),
                    ],
                    effects: [
                      CharacterEffects.descriptive(
                        'It subtracts 1d6 from all its attack rolls and ability checks, and from any Constitution saving throws to maintain Concentration.'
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

export const Telekinesis = Abilities.defineAbility('spell/telekinesis', {
  name: 'Telekinesis',
  universal: false,
  tags: [Spell, Rank5, Transmutation, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Telekinesis',
      description:
        '**Components:** V, S\n\nYou use Exert Will as part of casting the spell, on a target you can see. You can affect the same target round after round or choose a new one at any time, which frees the prior one.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Telekinesis', {
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          actions: [
            Actions.action({
              name: 'Exert Will',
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
                        range: 60,
                        effects: [
                          Actions.descriptive('The target must be Huge or smaller.'),
                          Actions.test({
                            offense: PlayerCharacteristics.SpellSaveDC,
                            defense: StrengthSave,
                            defenderRolls: true,
                            outcomes: {
                              success: [
                                Actions.move(MovementType.Slide, 30),
                                Actions.condition(Restrained, {
                                  duration: untilEndOfYourNextTurn,
                                  effects: [
                                    CharacterEffects.descriptive(
                                      "It must stay within the spell's range, and if you lift it into the air, it is suspended there."
                                    ),
                                  ],
                                  endEffects: [Actions.descriptive('It falls, unless you use this option on it again and it fails the save.')],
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
                    label: 'Object',
                    effects: [
                      Actions.descriptive(
                        "You move a Huge or smaller object up to 30 feet in any direction within the spell's range. If a creature wears or carries it, that creature must first fail a Strength saving throw against your spell save DC, or the object doesn't move."
                      ),
                      Actions.descriptive(
                        'You can also exert fine control, such as manipulating a simple tool, opening a door or container, stowing or retrieving an item from an open container, or pouring out a vial.'
                      ),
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

export const TeleportationCircle = Abilities.defineAbility('spell/teleportation-circle', {
  name: 'Teleportation Circle',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Teleportation Circle',
      description:
        '**Components:** V, M (rare inks worth 50+ GP, which the spell consumes) · **Duration:** 1 round\n\nYou draw a 5-foot-radius circle of sigils linked to a permanent teleportation circle on the same plane, whose sigil sequence you know. A creature that enters the portal instantly appears within 5 feet of the destination circle, or in the nearest unoccupied space if that space is occupied.\n\nMany major temples, guildhalls, and other important places have permanent circles, each with a unique sigil sequence. When you first gain the ability to cast this spell, you learn the sequences for two destinations on the Material Plane, determined by the DM. You can memorize a new one after studying it for 1 minute.\n\nCasting this spell in the same location every day for 365 days creates a permanent circle there.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.zone({
          name: 'the portal',
          range: 10,
          area: {
            type: AreaShape.Sphere,
            radius: 5,
          },
          duration: untilEndOfYourNextTurn,
        }),
      ],
    }),
  ],
})

export const TreeStride = Abilities.defineAbility('spell/tree-stride', {
  name: 'Tree Stride',
  universal: false,
  tags: [Spell, Rank5, Conjuration, Druid, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Tree Stride',
      description: '**Components:** V, S',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition('Tree Stride', {
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          effects: [
            CharacterEffects.descriptive(
              "Once on each of your turns, you can use 5 feet of movement to enter a living tree at least your size. You instantly know the location of all other trees of the same kind within 500 feet. As part of that move, you pass into another such tree that is living and at least your size, or step out of the tree you're in."
            ),
            CharacterEffects.descriptive(
              'You appear in a spot of your choice within 5 feet of the destination tree, using another 5 feet of movement. If you have no movement left, you appear within 5 feet of the tree you entered.'
            ),
            CharacterEffects.descriptive('You must end each turn outside a tree.'),
          ],
        }),
      ],
    }),
  ],
})

export const WallOfForce = Abilities.defineAbility('spell/wall-of-force', {
  name: 'Wall of Force',
  universal: false,
  tags: [Spell, Rank5, Evocation, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Wall of Force',
      description:
        "**Range:** 120 feet · **Components:** V, S, M (a shard of glass) · **Duration:** Concentration, up to 10 minutes\n\nAn Invisible wall, 1/4 inch thick, appears at a point you choose within range. It can have any orientation and can float free or rest on a solid surface. Shape it as one of these:\n\n- A hemispherical dome or a globe with a radius of up to 10 feet\n- A flat surface of ten 10-foot-by-10-foot panels, each contiguous with another panel\n\nIf the wall cuts through a creature's space when it appears, the creature is pushed to one side of it (you choose which).\n\nNothing can physically pass through the wall, which also extends into the Ethereal Plane and blocks ethereal travel. It is immune to all damage and can't be dispelled by Dispel Magic, but a Disintegrate spell destroys it instantly.",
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

export const WallOfStone = Abilities.defineAbility('spell/wall-of-stone', {
  name: 'Wall of Stone',
  universal: false,
  tags: [Spell, Rank5, Evocation, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Wall of Stone',
      description:
        "**Range:** 120 feet · **Components:** V, S, M (a cube of granite) · **Duration:** Concentration, up to 10 minutes\n\nA nonmagical wall of solid stone appears at a point you choose within range. It has ten contiguous panels, each 10 feet by 10 feet and 6 inches thick, or 10 feet by 20 feet and 3 inches thick.\n\nIf the wall cuts through a creature's space when it appears, the creature is pushed to one side of it (you choose which). A creature that would be surrounded on all sides by the wall, or by the wall and another solid surface, can make a Dexterity saving throw. On a success, it can use its Reaction to move up to its Speed so that it is no longer enclosed.\n\nThe wall can have any shape, though it can't occupy the same space as a creature or object. It needn't be vertical or rest on a firm foundation, but it must merge with and be solidly supported by existing stone, so it can bridge a chasm or form a ramp. For a span longer than 20 feet, halve the size of each panel to create supports. You can crudely shape battlements and the like.\n\nEach panel is a stone object with AC 15, 30 Hit Points per inch of thickness, and Immunity to Poison and Psychic damage. At 0 Hit Points a panel is destroyed, and connected panels might collapse at the DM's discretion.\n\nIf you maintain Concentration for the full duration, the wall becomes permanent and can't be dispelled. Otherwise, it disappears when the spell ends.",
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

export const YolandesRegalPresence = Abilities.defineAbility('spell/yolandes-regal-presence', {
  name: "Yolande's Regal Presence",
  universal: false,
  tags: [Spell, Rank5, Enchantment, Bard, Wizard, Concentration],
  actions: [
    Actions.action({
      name: "Yolande's Regal Presence",
      description:
        '**Components:** V, S, M (a miniature tiara)\n\nUnearthly majesty surrounds you in a 10-foot Emanation. You can also force the save when the Emanation enters the space of a creature you can see, or when such a creature enters the Emanation. A creature makes the save only once per turn.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.condition("Yolande's Regal Presence", {
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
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
                      success: [
                        Actions.damage(RandomExpressions.dice(4, 6), Psychic),
                        Actions.condition(Prone),
                        Actions.choose(
                          [
                            {
                              effects: [Actions.move(MovementType.Push, 10)],
                            },
                          ],
                          {
                            optional: true,
                          }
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
      ],
    }),
  ],
})

export const AllRank5Spells: Array<Ability> = [
  AnimateObjects,
  AntilifeShell,
  Awaken,
  BanishingSmite,
  BigbysHand,
  CircleOfPower,
  Cloudkill,
  Commune,
  CommuneWithNature,
  ConeOfCold,
  ConjureElemental,
  ConjureVolley,
  ContactOtherPlane,
  Contagion,
  Creation,
  DestructiveWave,
  DispelEvilAndGood,
  DominatePerson,
  Dream,
  FlameStrike,
  Geas,
  GreaterRestoration,
  Hallow,
  HoldMonster,
  InsectPlague,
  JallarzisStormOfRadiance,
  LegendLore,
  MassCureWounds,
  Mislead,
  ModifyMemory,
  Passwall,
  PlanarBinding,
  RaiseDead,
  RarysTelepathicBond,
  Reincarnate,
  Scrying,
  Seeming,
  SteelWindStrike,
  SummonCelestial,
  SummonDragon,
  SwiftQuiver,
  SynapticStatic,
  Telekinesis,
  TeleportationCircle,
  TreeStride,
  WallOfForce,
  WallOfStone,
  YolandesRegalPresence,
]
