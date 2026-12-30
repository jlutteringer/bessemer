import { DamageType } from '@simulacrum/ruleset/damage'
import { ActionDurations, Actions, CharacterEffects, Creatures, Abilities } from '@simulacrum/ruleset'
import { Maths } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import {
  ActionRole,
  MovementType,
  TargetType,
  TestDamage,
  TouchRange,
  TriggerEvent,
  TriggeringDamage,
  TurnBoundary,
} from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, UnarmedAttack, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Charmed, Deafened, Frightened, Invisible, Paralyzed, Poisoned, Restrained } from '@simulacrum/ruleset-dnd5e/condition'
import { Beast, Celestial, Fey, Fiend, Humanoid } from '@simulacrum/ruleset-dnd5e/creature-type'
import { Acid, Fire, Force, Necrotic, Piercing, Psychic, Radiant, Slashing, Thunder } from '@simulacrum/ruleset-dnd5e/damage-type'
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
  Rank2,
  Concentration,
  Ritual,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Bard, Cleric, Druid, Paladin, Ranger, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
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
  Perception,
  SpellAttack,
  Stealth,
  Strength,
  StrengthSave,
  Wisdom,
  WisdomSave,
} = PlayerCharacteristics

const actionCost = [{ cost: 1, resource: ActionEconomy.Actions }]

const bonusActionCost = [{ cost: 1, resource: ActionEconomy.BonusActions }]

const onYourLaterTurns = 'On your later turns.'

const chosenDamageType = Expressions.descriptive<DamageType>('the type you chose', Expressions.variable('chosen-damage-type'))

export const Aid = Abilities.defineAbility('spell/aid', {
  name: 'Aid',
  universal: false,
  tags: [Spell, Rank2, Abjuration, Bard, Cleric, Druid, Paladin, Ranger],
  actions: [
    Actions.action({
      name: 'Aid',
      description:
        '**Components:** V, S, M (a strip of white cloth)\n\nYou can be one of the targets. The bonus applies to the Hit Point maximum.\n\n**Higher-Level Slot:** +5 Hit Points, both maximum and current, per slot level above 2.',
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
          count: 3,
          effects: [
            Actions.condition('Aid', {
              duration: ActionDurations.hours(8),
              effects: [Actions.bonus(HitPoints, 5)],
            }),
            Actions.gainResource(HitPointResourcePool, 5),
          ],
        }),
      ],
    }),
  ],
})

export const AlterSelf = Abilities.defineAbility('spell/alter-self', {
  name: 'Alter Self',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Alter Self',
      description: '**Components:** V, S\n\nYou reshape your body, choosing one of the forms below when you cast the spell.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Alter Self', {
            duration: [Duration.Concentration, ActionDurations.hours(1)],
            effects: [
              CharacterEffects.descriptive(
                'Aquatic Adaptation: you grow gills and webbed fingers, can breathe underwater, and gain a Swim Speed equal to your Speed.'
              ),
              CharacterEffects.descriptive(
                "Change Appearance: you decide what you look and sound like, even as a member of another species. Your statistics, size, and basic shape (such as being bipedal) don't change."
              ),
              CharacterEffects.descriptive(
                'Natural Weapons: you grow claws (Slashing), fangs (Piercing), horns (Piercing), or hooves (Bludgeoning). An Unarmed Strike that deals damage with them deals 1d6 of that type instead of its normal damage, and uses your spellcasting ability modifier rather than Strength for the attack and damage rolls.'
              ),
            ],
            actions: [
              Actions.action({
                name: 'Reshape',
                class: ActionClass.Action,
                costs: actionCost,
                effects: [
                  Actions.descriptive(
                    'You replace the form you chose with a different one, or change your appearance again if you have Change Appearance.'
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

export const AnimalMessenger = Abilities.defineAbility('spell/animal-messenger', {
  name: 'Animal Messenger',
  universal: false,
  tags: [Spell, Rank2, Enchantment, Bard, Druid, Ranger, Ritual],
  actions: [
    Actions.action({
      name: 'Animal Messenger',
      description:
        "**Components:** V, S, M (a morsel of food)\n\nTarget a Tiny Beast you can see; one whose Challenge Rating isn't 0 succeeds on the save automatically.\n\nYou name a place you have visited, a recipient who fits a general description, and a message of up to 25 words. The Beast covers about 25 miles per 24 hours, or 50 if it can fly. On arrival it delivers the message to the creature you described, mimicking the way you said it. If the spell ends first, the message is lost and the Beast returns to where you cast it.\n\n**Higher-Level Slot:** +48 hours of duration per slot level above 2.",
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
          filter: [Beast],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: CharismaSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Animal Messenger', {
                    duration: ActionDurations.hours(24),
                    effects: [CharacterEffects.descriptive('It travels toward the place you named and tries to deliver your message.')],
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

export const ArcaneLock = Abilities.defineAbility('spell/arcane-lock', {
  name: 'Arcane Lock',
  universal: false,
  tags: [Spell, Rank2, Abjuration, Wizard],
  actions: [
    Actions.action({
      name: 'Arcane Lock',
      description:
        '**Range:** Touch · **Components:** V, S, M (gold dust worth 25+ GP, which the spell consumes) · **Duration:** Until dispelled\n\nTouch a closed door, window, gate, container, or hatch. You and any creatures you designate on casting can open and close it normally. You can also set a password that unlocks it for 1 minute when spoken within 5 feet of it.',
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
            Actions.condition('Arcane Lock', {
              duration: ActionDurations.unlimited(),
              effects: [CharacterEffects.descriptive("It is magically locked and can't be unlocked by nonmagical means.")],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ArcaneVigor = Abilities.defineAbility('spell/arcane-vigor', {
  name: 'Arcane Vigor',
  universal: false,
  tags: [Spell, Rank2, Abjuration, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Arcane Vigor',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nRoll one or two of your unexpended Hit Point Dice, which are then expended.\n\n**Higher-Level Slot:** you can roll one more Hit Point Die per slot level above 2.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(
            HitPointResourcePool,
            NumericExpressions.sum([
              Expressions.descriptive<number>('the total of those dice', Expressions.variable('expended-hit-point-dice')),
              PlayerCharacteristics.SpellcastingModifier.variable,
            ])
          ),
        ]),
      ],
    }),
  ],
})

export const Augury = Abilities.defineAbility('spell/augury', {
  name: 'Augury',
  universal: false,
  tags: [Spell, Rank2, Divination, Cleric, Druid, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Augury',
      description:
        "**Range:** Self · **Components:** V, S, M (specially marked sticks, bones, cards, or other divinatory tokens worth 25+ GP) · **Duration:** Instantaneous\n\nAn otherworldly entity gives you an omen about a course of action you plan to take within the next 30 minutes. The DM chooses it:\n\n- **Weal:** the results will be good.\n- **Woe:** the results will be bad.\n- **Weal and woe:** the results will be both good and bad.\n- **Indifference:** the results will be neither.\n\nThe omen doesn't account for circumstances that might change the results, such as other spells. Each casting after the first before you finish a Long Rest adds a cumulative 25 percent chance that you get no answer.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const Barkskin = Abilities.defineAbility('spell/barkskin', {
  name: 'Barkskin',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Druid, Ranger],
  actions: [
    Actions.action({
      name: 'Barkskin',
      description: '**Range:** Touch · **Components:** V, S, M (a handful of bark)\n\nThe target must be willing.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: TouchRange,
          targets: AnyCreature,
          effects: [
            Actions.condition('Barkskin', {
              duration: ActionDurations.hours(1),
              effects: [CharacterEffects.descriptive('Its skin looks like bark, and its Armor Class is 17 if it would otherwise be lower.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const BeastSense = Abilities.defineAbility('spell/beast-sense', {
  name: 'Beast Sense',
  universal: false,
  tags: [Spell, Rank2, Divination, Druid, Ranger, Concentration, Ritual],
  actions: [
    Actions.action({
      name: 'Beast Sense',
      description: '**Range:** Touch · **Components:** S\n\nThe Beast must be willing.',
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
          filter: [Beast],
          effects: [
            Actions.condition('Beast Sense', {
              duration: [Duration.Concentration, ActionDurations.hours(1)],
              effects: [
                CharacterEffects.descriptive('You can perceive through its senses as well as your own, benefiting from any special senses it has.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

const blindnessDeafnessDuration = [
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
]

export const BlindnessDeafness = Abilities.defineAbility('spell/blindness-deafness', {
  name: 'Blindness/Deafness',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Bard, Cleric, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Blindness/Deafness',
      description: '**Components:** V\n\nYou must be able to see the target.\n\n**Higher-Level Slot:** one more target per slot level above 2.',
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
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.choose([
                    {
                      effects: [
                        Actions.condition(Blinded, {
                          duration: blindnessDeafnessDuration,
                        }),
                      ],
                    },
                    {
                      effects: [
                        Actions.condition(Deafened, {
                          duration: blindnessDeafnessDuration,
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
    }),
  ],
})

export const Blur = Abilities.defineAbility('spell/blur', {
  name: 'Blur',
  universal: false,
  tags: [Spell, Rank2, Illusion, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Blur',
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
          Actions.condition('Blur', {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            effects: [
              CharacterEffects.descriptive(
                'Attack rolls against you have Disadvantage, unless the attacker perceives you with Blindsight or Truesight.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const CalmEmotions = Abilities.defineAbility('spell/calm-emotions', {
  name: 'Calm Emotions',
  universal: false,
  tags: [Spell, Rank2, Enchantment, Bard, Cleric, Concentration],
  actions: [
    Actions.action({
      name: 'Calm Emotions',
      description: '**Components:** V, S\n\nYou choose an effect separately for each creature.',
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
            radius: 20,
          },
          filter: [Humanoid],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: CharismaSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.choose([
                    {
                      effects: [
                        Actions.condition('Calm', {
                          duration: [Duration.Concentration, ActionDurations.minutes(1)],
                          effects: [
                            CharacterEffects.descriptive(
                              'It has Immunity to the Charmed and Frightened conditions. If it already had either, that condition is suppressed.'
                            ),
                          ],
                        }),
                      ],
                    },
                    {
                      effects: [
                        Actions.condition('Indifference', {
                          duration: [Duration.Concentration, ActionDurations.minutes(1)],
                          effects: [
                            CharacterEffects.descriptive(
                              "It becomes Indifferent about creatures of your choice that it's Hostile toward. This ends if it takes damage or sees its allies take damage. Its attitude returns to normal when the spell ends."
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
    }),
  ],
})

export const CloudOfDaggers = Abilities.defineAbility('spell/cloud-of-daggers', {
  name: 'Cloud of Daggers',
  universal: false,
  tags: [Spell, Rank2, Conjuration, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Cloud of Daggers',
      description:
        '**Components:** V, S, M (a sliver of glass)\n\nThe ongoing damage applies to a creature that enters the Cube, ends its turn there, or has the Cube move into its space. A creature takes damage from the spell only once per turn.\n\n**Higher-Level Slot:** +2d4 damage per slot level above 2.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the daggers',
          range: 60,
          area: {
            type: AreaShape.Cube,
            size: 5,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [Actions.damage(RandomExpressions.dice(4, 4), Slashing)],
          ongoingEffects: [Actions.damage(RandomExpressions.dice(4, 4), Slashing)],
          actions: [
            Actions.action({
              name: 'Move the Daggers',
              class: ActionClass.Action,
              costs: actionCost,
              requirement: onYourLaterTurns,
              effects: [Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Teleport, 30)])],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ContinualFlame = Abilities.defineAbility('spell/continual-flame', {
  name: 'Continual Flame',
  universal: false,
  tags: [Spell, Rank2, Evocation, Cleric, Druid, Wizard],
  actions: [
    Actions.action({
      name: 'Continual Flame',
      description: '**Range:** Touch · **Components:** V, S, M (ruby dust worth 50+ GP, which the spell consumes) · **Duration:** Until dispelled',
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
            Actions.condition('Continual Flame', {
              duration: ActionDurations.unlimited(),
              effects: [
                CharacterEffects.descriptive(
                  'A flame springs from it, shedding Bright Light in a 20-foot radius and Dim Light for 20 feet more. The flame looks ordinary but gives no heat and uses no fuel. It can be covered or hidden, but not smothered or quenched.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const CordonOfArrows = Abilities.defineAbility('spell/cordon-of-arrows', {
  name: 'Cordon of Arrows',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Ranger],
  actions: [
    Actions.action({
      name: 'Cordon of Arrows',
      description:
        "**Range:** Touch · **Components:** V, S, M (an ornamental braid)\n\nTouch up to four nonmagical Arrows or Bolts and plant them in the ground in your space, where they can't be physically uprooted. The ongoing effect applies to a creature other than you that comes within 30 feet of them for the first time on a turn or ends its turn there: one piece flies at it and is then destroyed, whatever the save. The spell ends when no ammunition is left. When you cast it, you can designate any creatures for it to ignore.\n\n**Higher-Level Slot:** two more pieces of ammunition per slot level above 2.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the cordon',
          range: TouchRange,
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          duration: ActionDurations.hours(8),
          ongoingEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(2, 4), Piercing)],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const CrownOfMadness = Abilities.defineAbility('spell/crown-of-madness', {
  name: 'Crown of Madness',
  universal: false,
  tags: [Spell, Rank2, Enchantment, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Crown of Madness',
      description:
        "**Components:** V, S · **Duration:** Concentration, up to 1 minute\n\nYou must be able to see the target, which succeeds on the save automatically if it isn't a Humanoid. If you don't take the Magic action to maintain control on each of your later turns, the spell ends.",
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
                  Actions.condition(Charmed, {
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
                      ActionDurations.upkeep(
                        Actions.action({
                          name: 'Maintain Control',
                          class: ActionClass.Action,
                          costs: actionCost,
                          effects: [],
                        })
                      ),
                    ],
                    effects: [
                      CharacterEffects.descriptive(
                        'A spectral crown appears on its head. On each of its turns, before moving, it must use its action to make a melee attack against a creature other than itself that you mentally choose. It acts normally if you choose no creature or if none is within its reach.'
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

export const Darkness = Abilities.defineAbility('spell/darkness', {
  name: 'Darkness',
  universal: false,
  tags: [Spell, Rank2, Evocation, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Darkness',
      description:
        "**Components:** V, M (bat fur and a piece of coal)\n\nMagical Darkness fills the area. Darkvision can't see through it, and nonmagical light can't illuminate it.\n\nYou can instead cast the spell on an object that isn't being worn or carried, so that the Darkness fills a 15-foot Emanation from it. Covering the object with something opaque blocks the Darkness.\n\nIf any of the area overlaps Bright Light or Dim Light made by a spell of level 2 or lower, that spell is dispelled.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the Darkness',
          range: 60,
          area: {
            type: AreaShape.Sphere,
            radius: 15,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
        }),
      ],
    }),
  ],
})

export const Darkvision = Abilities.defineAbility('spell/darkvision', {
  name: 'Darkvision',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Druid, Ranger, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Darkvision',
      description: '**Range:** Touch · **Components:** V, S, M (a dried carrot)\n\nThe target must be willing.',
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
            Actions.condition('Darkvision', {
              duration: ActionDurations.hours(8),
              effects: [CharacterEffects.descriptive('It has Darkvision with a range of 150 feet.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const DetectThoughts = Abilities.defineAbility('spell/detect-thoughts', {
  name: 'Detect Thoughts',
  universal: false,
  tags: [Spell, Rank2, Divination, Bard, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Detect Thoughts',
      description:
        '**Components:** V, S, M (1 Copper Piece)\n\nYou use Sense Thoughts or Read Thoughts as part of casting the spell, and can use either again on your later turns.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Detect Thoughts', {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            actions: [
              Actions.action({
                name: 'Sense Thoughts',
                class: ActionClass.Action,
                costs: actionCost,
                effects: [
                  Actions.descriptive(
                    'You sense whether there are thoughts within 30 feet of you that belong to creatures that know languages or are telepathic, without reading them. This is blocked by 1 foot of stone, dirt, or wood, 1 inch of metal, or a thin sheet of lead.'
                  ),
                ],
              }),
              Actions.action({
                name: 'Read Thoughts',
                class: ActionClass.Action,
                costs: actionCost,
                effects: [
                  Actions.select({
                    range: 30,
                    effects: [
                      Actions.descriptive(
                        "You must see the target or have detected it with Sense Thoughts. You learn what is most on its mind right now, or nothing if it knows no languages and isn't telepathic."
                      ),
                      Actions.condition('Read Thoughts', {
                        duration: untilEndOfYourNextTurn,
                        actions: [
                          Actions.action({
                            name: 'Probe Deeper',
                            class: ActionClass.Action,
                            costs: actionCost,
                            requirement: 'On your next turn.',
                            effects: [
                              Actions.on(ActionRole.Bearer, [
                                Actions.test({
                                  offense: PlayerCharacteristics.SpellSaveDC,
                                  defense: WisdomSave,
                                  defenderRolls: true,
                                  outcomes: {
                                    success: [
                                      Actions.descriptive(
                                        'You discern its reasoning, its emotions, and something that looms large in its mind, such as a worry, love, or hate.'
                                      ),
                                    ],
                                    failure: [Actions.descriptive('The spell ends.')],
                                  },
                                }),
                                Actions.descriptive(
                                  'Either way, it knows that you are probing its mind. Until you shift your attention away from its mind, it can take an action on its turn to make an Intelligence (Arcana) check against your spell save DC, ending the spell on a success.'
                                ),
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
          }),
        ]),
      ],
    }),
  ],
})

export const DragonsBreath = Abilities.defineAbility('spell/dragons-breath', {
  name: "Dragon's Breath",
  universal: false,
  tags: [Spell, Rank2, Transmutation, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: "Dragon's Breath",
      description:
        '**Range:** Touch · **Components:** V, S, M (a hot pepper)\n\nThe target must be willing. Choose Acid, Cold, Fire, Lightning, or Poison as the damage type when you cast the spell. The saves are against your spell save DC.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 2.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: TouchRange,
          targets: AnyCreature,
          effects: [
            Actions.condition("Dragon's Breath", {
              duration: [Duration.Concentration, ActionDurations.minutes(1)],
              actions: [
                Actions.action({
                  name: 'Exhale',
                  class: ActionClass.Action,
                  costs: actionCost,
                  effects: [
                    Actions.select({
                      area: {
                        type: AreaShape.Cone,
                        length: 15,
                      },
                      effects: [
                        Actions.test({
                          offense: PlayerCharacteristics.SpellSaveDC,
                          defense: DexteritySave,
                          defenderRolls: true,
                          outcomes: {
                            success: [Actions.damage(RandomExpressions.dice(3, 6), chosenDamageType)],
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
    }),
  ],
})

export const EnhanceAbility = Abilities.defineAbility('spell/enhance-ability', {
  name: 'Enhance Ability',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Bard, Cleric, Druid, Ranger, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Enhance Ability',
      description:
        '**Range:** Touch · **Components:** V, S, M (fur or a feather)\n\nChoose Strength, Dexterity, Intelligence, Wisdom, or Charisma.\n\n**Higher-Level Slot:** one more target per slot level above 2. You can choose a different ability for each.',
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
            Actions.condition('Enhance Ability', {
              duration: [Duration.Concentration, ActionDurations.hours(1)],
              effects: [CharacterEffects.descriptive('It has Advantage on ability checks that use the chosen ability.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const EnlargeReduce = Abilities.defineAbility('spell/enlarge-reduce', {
  name: 'Enlarge/Reduce',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Bard, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Enlarge/Reduce',
      description:
        "**Components:** V, S, M (a pinch of powdered iron)\n\nYou must be able to see the target. Only an unwilling creature makes the save; anything else is affected automatically. An object can't be worn or carried.\n\nEverything a targeted creature is wearing and carrying changes size with it. An item it drops returns to normal size at once, and a thrown weapon or piece of ammunition does so right after it hits or misses.",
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
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.choose([
                    {
                      effects: [
                        Actions.condition('Enlarge', {
                          duration: [Duration.Concentration, ActionDurations.minutes(1)],
                          effects: [
                            CharacterEffects.descriptive('Its size increases by one category, such as from Medium to Large.'),
                            CharacterEffects.descriptive('It has Advantage on Strength checks and Strength saving throws.'),
                            CharacterEffects.descriptive('Its attacks with enlarged weapons or Unarmed Strikes deal an extra 1d4 damage on a hit.'),
                          ],
                        }),
                      ],
                    },
                    {
                      effects: [
                        Actions.condition('Reduce', {
                          duration: [Duration.Concentration, ActionDurations.minutes(1)],
                          effects: [
                            CharacterEffects.descriptive('Its size decreases by one category, such as from Medium to Small.'),
                            CharacterEffects.descriptive('It has Disadvantage on Strength checks and Strength saving throws.'),
                            CharacterEffects.descriptive(
                              'Its attacks with reduced weapons or Unarmed Strikes deal 1d4 less damage on a hit (minimum 1 damage).'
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
    }),
  ],
})

export const Enthrall = Abilities.defineAbility('spell/enthrall', {
  name: 'Enthrall',
  universal: false,
  tags: [Spell, Rank2, Enchantment, Bard, Warlock, Concentration],
  actions: [
    Actions.action({
      name: 'Enthrall',
      description:
        '**Components:** V, S\n\nYou must be able to see the targets. One that you or your companions are fighting succeeds on the save automatically.',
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
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Enthrall', {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                    effects: [Actions.bonus(Perception, -10), CharacterEffects.descriptive('The penalty also applies to its Passive Perception.')],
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

export const FindSteed = Abilities.defineAbility('spell/find-steed', {
  name: 'Find Steed',
  universal: false,
  tags: [Spell, Rank2, Conjuration, Paladin],
  actions: [
    Actions.action({
      name: 'Find Steed',
      description:
        "**Range:** 30 feet · **Components:** V, S · **Duration:** Instantaneous\n\nYou summon a loyal steed that looks like a Large, rideable animal of your choice, such as a horse, camel, dire wolf, or elk. You choose its creature type each time you cast the spell. If you already have a steed from this spell, the new one replaces it.\n\n- **Stat block:** it is Large and Neutral, has 2 Hit Dice (d10s) and Passive Perception 11, and adds no proficiency to its saves. Its Proficiency Bonus equals yours, and its attack bonus and save DC equal your spell attack modifier and spell save DC. It has telepathy with a range of 1 mile that works only with you.\n- **Life Bond:** when you regain Hit Points from a spell of level 1 or higher, the steed regains as many if you're within 5 feet of it.\n- **Combat:** it is an ally to you and your allies, shares your Initiative count, and acts as a controlled mount while you ride it. If you are Incapacitated, it takes its turn right after yours and acts independently, focusing on protecting you.\n- **Disappearance:** it disappears if it drops to 0 Hit Points or you die, leaving behind anything it wore or carried. When you cast the spell again, you decide whether the same steed or a different one appears.\n\n**Higher-Level Slot:** the steed's Armor Class is 10 + the slot's level, its Hit Points are 5 + 10 per slot level, and it has a Hit Die per slot level. The slot's level replaces the 2 added to the damage of its slam and to Healing Touch. With a slot of level 4 or higher, it also has a Fly Speed of 60 feet.",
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
            label: 'Celestial',
            effects: [
              Actions.conjure({
                range: 30,
                duration: ActionDurations.unlimited(),
                creature: Creatures.buildCreatureRecord({
                  name: 'the steed',
                  tags: [Celestial],
                  characteristics: {
                    [ArmorClass.id]: 12,
                    [HitPoints.id]: 25,
                    [MovementSpeed.id]: 60,
                    [Strength.id]: 18,
                    [Dexterity.id]: 12,
                    [Constitution.id]: 14,
                    [Intelligence.id]: 6,
                    [Wisdom.id]: 12,
                    [Charisma.id]: 8,
                  },
                  actions: [
                    Actions.attack({
                      name: 'Otherworldly Slam',
                      class: ActionClass.Action,
                      tags: [Melee],
                      costs: actionCost,
                      range: 5,
                      offense: SpellAttack,
                      defense: ArmorClass,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 2]),
                      damageType: Radiant,
                    }),
                    Actions.action({
                      name: 'Healing Touch',
                      class: ActionClass.Action,
                      costs: bonusActionCost,
                      requirement: 'Once per Long Rest.',
                      effects: [
                        Actions.select({
                          range: 5,
                          effects: [Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(2, 8), 2]))],
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            ],
          },
          {
            label: 'Fey',
            effects: [
              Actions.conjure({
                range: 30,
                duration: ActionDurations.unlimited(),
                creature: Creatures.buildCreatureRecord({
                  name: 'the steed',
                  tags: [Fey],
                  characteristics: {
                    [ArmorClass.id]: 12,
                    [HitPoints.id]: 25,
                    [MovementSpeed.id]: 60,
                    [Strength.id]: 18,
                    [Dexterity.id]: 12,
                    [Constitution.id]: 14,
                    [Intelligence.id]: 6,
                    [Wisdom.id]: 12,
                    [Charisma.id]: 8,
                  },
                  actions: [
                    Actions.attack({
                      name: 'Otherworldly Slam',
                      class: ActionClass.Action,
                      tags: [Melee],
                      costs: actionCost,
                      range: 5,
                      offense: SpellAttack,
                      defense: ArmorClass,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 2]),
                      damageType: Psychic,
                    }),
                    Actions.action({
                      name: 'Fey Step',
                      class: ActionClass.Action,
                      costs: bonusActionCost,
                      requirement: 'Once per Long Rest.',
                      effects: [
                        Actions.on(ActionRole.Bearer, [
                          Actions.move(MovementType.Teleport, 60),
                          Actions.descriptive('Its rider goes with it. You choose the unoccupied space where they appear.'),
                        ]),
                      ],
                    }),
                  ],
                }),
              }),
            ],
          },
          {
            label: 'Fiend',
            effects: [
              Actions.conjure({
                range: 30,
                duration: ActionDurations.unlimited(),
                creature: Creatures.buildCreatureRecord({
                  name: 'the steed',
                  tags: [Fiend],
                  characteristics: {
                    [ArmorClass.id]: 12,
                    [HitPoints.id]: 25,
                    [MovementSpeed.id]: 60,
                    [Strength.id]: 18,
                    [Dexterity.id]: 12,
                    [Constitution.id]: 14,
                    [Intelligence.id]: 6,
                    [Wisdom.id]: 12,
                    [Charisma.id]: 8,
                  },
                  actions: [
                    Actions.attack({
                      name: 'Otherworldly Slam',
                      class: ActionClass.Action,
                      tags: [Melee],
                      costs: actionCost,
                      range: 5,
                      offense: SpellAttack,
                      defense: ArmorClass,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 2]),
                      damageType: Necrotic,
                    }),
                    Actions.action({
                      name: 'Fell Glare',
                      class: ActionClass.Action,
                      costs: bonusActionCost,
                      requirement: 'Once per Long Rest.',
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
                                  Actions.condition(Frightened, {
                                    duration: untilEndOfYourNextTurn,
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
          },
        ]),
      ],
    }),
  ],
})

export const FindTraps = Abilities.defineAbility('spell/find-traps', {
  name: 'Find Traps',
  universal: false,
  tags: [Spell, Rank2, Divination, Cleric, Druid, Ranger],
  actions: [
    Actions.action({
      name: 'Find Traps',
      description:
        '**Range:** 120 feet · **Components:** V, S · **Duration:** Instantaneous\n\nYou sense whether any trap is within range and line of sight. A trap is any object or mechanism made to cause damage or other danger, such as a mechanical pit or an Alarm or Glyph of Warding spell, but not a natural hazard like a weak floor, unstable ceiling, or hidden sinkhole.\n\nYou learn that a trap is present and the general nature of its danger, but not where it is.',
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

export const FlameBlade = Abilities.defineAbility('spell/flame-blade', {
  name: 'Flame Blade',
  universal: false,
  tags: [Spell, Rank2, Evocation, Druid, Sorcerer, Concentration],
  actions: [
    Actions.action({
      name: 'Flame Blade',
      description: '**Components:** V, S, M (a sumac leaf)\n\n**Higher-Level Slot:** +1d6 damage per slot level above 2.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Flame Blade', {
            duration: [Duration.Concentration, ActionDurations.minutes(10)],
            effects: [
              CharacterEffects.descriptive(
                'You hold a scimitar-like blade of fire in your free hand. It sheds Bright Light in a 10-foot radius and Dim Light for 10 feet more.'
              ),
              CharacterEffects.descriptive('If you let go of the blade, it disappears, but you can evoke it again as a Bonus Action.'),
            ],
            actions: [
              Actions.action({
                name: 'Fiery Blade',
                class: ActionClass.Action,
                tags: [Melee],
                costs: actionCost,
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
                              NumericExpressions.sum([RandomExpressions.dice(3, 6), PlayerCharacteristics.SpellcastingModifier.variable]),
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

export const FlamingSphere = Abilities.defineAbility('spell/flaming-sphere', {
  name: 'Flaming Sphere',
  universal: false,
  tags: [Spell, Rank2, Conjuration, Druid, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Flaming Sphere',
      description:
        "**Components:** V, S, M (a ball of wax)\n\nThe sphere is 5 feet across and appears on the ground. It sheds Bright Light in a 20-foot radius and Dim Light for 20 feet more, and flammable objects it touches start burning if they aren't being worn or carried.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 2.",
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
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the sphere',
            actions: [
              Actions.action({
                name: 'Burn',
                class: ActionClass.Free,
                trigger: {
                  event: TriggerEvent.TurnEnd,
                  subject: {
                    targets: ['Ally', 'Enemy'],
                  },
                  requirement: 'It is within 5 feet of the sphere.',
                },
                effects: [
                  Actions.on(ActionRole.Subject, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: DexteritySave,
                      defenderRolls: true,
                      outcomes: {
                        success: [Actions.damage(RandomExpressions.dice(2, 6), Fire)],
                        failure: [Actions.damage(Actions.half(TestDamage))],
                      },
                    }),
                  ]),
                ],
              }),
              Actions.action({
                name: 'Roll the Sphere',
                class: ActionClass.Action,
                costs: bonusActionCost,
                effects: [
                  Actions.on(ActionRole.Bearer, [
                    Actions.move(MovementType.Move, 30),
                    Actions.descriptive('It can pass over barriers up to 5 feet tall and jump pits up to 10 feet wide.'),
                    Actions.descriptive(
                      "If you move it into a creature's space, that creature makes the save against it, and the sphere stops moving for the turn."
                    ),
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

export const GentleRepose = Abilities.defineAbility('spell/gentle-repose', {
  name: 'Gentle Repose',
  universal: false,
  tags: [Spell, Rank2, Necromancy, Cleric, Paladin, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Gentle Repose',
      description:
        "**Range:** Touch · **Components:** V, S, M (2 Copper Pieces, which the spell consumes) · **Duration:** 10 days\n\nTouch a corpse or other remains. It is protected from decay and can't become Undead for the duration. Days spent under this spell don't count against the time limit of spells that raise the dead, such as Raise Dead.",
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

const gust = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: StrengthSave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.move(MovementType.Push, 15)],
    failure: [],
  },
})

export const GustOfWind = Abilities.defineAbility('spell/gust-of-wind', {
  name: 'Gust of Wind',
  universal: false,
  tags: [Spell, Rank2, Evocation, Druid, Ranger, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Gust of Wind',
      description:
        '**Components:** V, S, M (a legume seed)\n\nStrong wind blows from you in a Line 60 feet long and 10 feet wide, in a direction you choose. Creatures are pushed along the Line.\n\nThe gust disperses gas and vapor, and puts out candles and similar unprotected flames in the area. Protected flames, such as those of lanterns, have a 50 percent chance to go out.',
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
            length: 60,
            width: 10,
          },
          effects: [gust],
        }),
        Actions.on(ActionRole.Self, [
          Actions.condition('Gust of Wind', {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            effects: [CharacterEffects.descriptive('A creature in the Line must spend 2 feet of movement for every foot it moves closer to you.')],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnEnd,
                subject: {
                  targets: ['Ally', 'Enemy'],
                },
                requirement: 'It is in the Line.',
                effects: [Actions.on(ActionRole.Subject, [gust])],
              }),
            ],
            actions: [
              Actions.action({
                name: 'Turn the Wind',
                class: ActionClass.Action,
                costs: bonusActionCost,
                requirement: onYourLaterTurns,
                effects: [Actions.descriptive('You change the direction in which the Line blows from you.')],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

const heatMetalEffects = [
  Actions.select({
    range: 60,
    count: Maths.Infinity,
    effects: [
      Actions.damage(RandomExpressions.dice(2, 8), Fire),
      Actions.test({
        offense: PlayerCharacteristics.SpellSaveDC,
        defense: ConstitutionSave,
        defenderRolls: true,
        outcomes: {
          success: [Actions.descriptive('It drops the object if it can.')],
          failure: [],
        },
      }),
      Actions.descriptive(
        "Only a creature that is holding or wearing the object and takes the damage makes this save. If it doesn't drop the object, it has Disadvantage on attack rolls and ability checks until the start of your next turn."
      ),
    ],
  }),
]

export const HeatMetal = Abilities.defineAbility('spell/heat-metal', {
  name: 'Heat Metal',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Bard, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Heat Metal',
      description:
        '**Components:** V, S, M (a piece of iron and a flame)\n\nChoose a manufactured metal object you can see within range, such as a metal weapon or a suit of Heavy or Medium metal armor. It glows red-hot. The targets are every creature in physical contact with it.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 2.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        ...heatMetalEffects,
        Actions.on(ActionRole.Self, [
          Actions.condition('Heat Metal', {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            actions: [
              Actions.action({
                name: 'Reheat',
                class: ActionClass.Action,
                costs: bonusActionCost,
                requirement: 'On each of your later turns, if the object is within range.',
                effects: heatMetalEffects,
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const HoldPerson = Abilities.defineAbility('spell/hold-person', {
  name: 'Hold Person',
  universal: false,
  tags: [Spell, Rank2, Enchantment, Bard, Cleric, Druid, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Hold Person',
      description:
        '**Components:** V, S, M (a straight piece of iron) · **Duration:** Concentration, up to 1 minute\n\nYou must be able to see the target.\n\n**Higher-Level Slot:** one more Humanoid per slot level above 2.',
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

export const Invisibility = Abilities.defineAbility('spell/invisibility', {
  name: 'Invisibility',
  universal: false,
  tags: [Spell, Rank2, Illusion, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Invisibility',
      description:
        '**Range:** Touch · **Components:** V, S, M (an eyelash in gum arabic) · **Duration:** Concentration, up to 1 hour\n\nThe spell also ends right after the target deals damage or casts a spell.\n\n**Higher-Level Slot:** one more target per slot level above 2.',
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
              duration: [
                Duration.Concentration,
                ActionDurations.hours(1),
                ActionDurations.endsOn({
                  event: TriggerEvent.Attacks,
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Knock = Abilities.defineAbility('spell/knock', {
  name: 'Knock',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Knock',
      description:
        '**Components:** V · **Duration:** Instantaneous\n\nChoose an object you can see that is kept shut by mundane or magical means, such as a door, box, chest, set of manacles, or padlock. The spell makes a loud knock that can be heard up to 300 feet away.',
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
          types: [TargetType.Object],
          effects: [
            Actions.descriptive(
              'If it is held shut by a mundane lock, stuck, or barred, it becomes unlocked, unstuck, or unbarred. Only one of several locks opens.'
            ),
            Actions.descriptive(
              'If it is held shut by Arcane Lock, that spell is suppressed for 10 minutes, during which it can be opened and closed.'
            ),
          ],
        }),
      ],
    }),
  ],
})

export const LesserRestoration = Abilities.defineAbility('spell/lesser-restoration', {
  name: 'Lesser Restoration',
  universal: false,
  tags: [Spell, Rank2, Abjuration, Bard, Cleric, Druid, Paladin, Ranger],
  actions: [
    Actions.action({
      name: 'Lesser Restoration',
      description: '**Range:** Touch · **Components:** V, S · **Duration:** Instantaneous',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: TouchRange,
          targets: AnyCreature,
          effects: [
            Actions.end({
              filter: [Blinded, Deafened, Paralyzed, Poisoned],
              count: 1,
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Levitate = Abilities.defineAbility('spell/levitate', {
  name: 'Levitate',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Levitate',
      description:
        '**Components:** V, S, M (a metal spring)\n\nYou must be able to see the target. Only an unwilling creature makes the save; anything else is affected automatically. An object must be loose and weigh no more than 500 pounds.',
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
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Levitate', {
                    duration: [Duration.Concentration, ActionDurations.minutes(10)],
                    effects: [
                      CharacterEffects.descriptive('It rises vertically up to 20 feet and stays suspended there.'),
                      CharacterEffects.descriptive(
                        'It can move only by pushing or pulling against a fixed object or surface within reach, such as a wall or ceiling, as if it were climbing.'
                      ),
                      CharacterEffects.descriptive(
                        'On your turn, you can change its altitude by up to 20 feet in either direction: as part of your move if you are the target, otherwise with a Magic action. It must stay within range.'
                      ),
                    ],
                    endEffects: [Actions.descriptive('It floats gently to the ground if it is still aloft.')],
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

export const LocateAnimalsOrPlants = Abilities.defineAbility('spell/locate-animals-or-plants', {
  name: 'Locate Animals or Plants',
  universal: false,
  tags: [Spell, Rank2, Divination, Bard, Druid, Ranger, Ritual],
  actions: [
    Actions.action({
      name: 'Locate Animals or Plants',
      description:
        '**Range:** Self · **Components:** V, S, M (fur from a bloodhound) · **Duration:** Instantaneous\n\nDescribe or name a specific kind of Beast, Plant creature, or nonmagical plant. You learn the direction and distance to the closest one within 5 miles, if there is any.',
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

export const LocateObject = Abilities.defineAbility('spell/locate-object', {
  name: 'Locate Object',
  universal: false,
  tags: [Spell, Rank2, Divination, Bard, Cleric, Druid, Paladin, Ranger, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Locate Object',
      description:
        '**Components:** V, S, M (a forked twig)\n\nDescribe or name an object familiar to you: either a specific one that you have seen from within 30 feet at least once, or the nearest of a particular kind, such as a type of clothing, jewelry, furniture, tool, or weapon.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Locate Object', {
            duration: [Duration.Concentration, ActionDurations.minutes(10)],
            effects: [
              CharacterEffects.descriptive(
                "You sense the direction to the object while it is within 1,000 feet of you, and the direction it is moving if it's in motion."
              ),
              CharacterEffects.descriptive('Lead of any thickness that blocks a direct path between you and the object blocks the spell.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const MagicMouth = Abilities.defineAbility('spell/magic-mouth', {
  name: 'Magic Mouth',
  universal: false,
  tags: [Spell, Rank2, Illusion, Bard, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Magic Mouth',
      description:
        "**Range:** 30 feet · **Components:** V, S, M (jade dust worth 10+ GP, which the spell consumes) · **Duration:** Until dispelled\n\nChoose an object you can see that isn't being worn or carried by another creature. Speak a message of 25 words or fewer, which can take up to 10 minutes to deliver, and set the circumstance that triggers it. The trigger can be as general or detailed as you like but must be based on what can be seen or heard within 30 feet of the object.\n\nWhen the trigger occurs, a magical mouth appears on the object, in place of its own mouth if it has one, and recites the message in your voice at the volume you used. You decide on casting whether the spell then ends or repeats the message each time the trigger occurs.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const MagicWeapon = Abilities.defineAbility('spell/magic-weapon', {
  name: 'Magic Weapon',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Paladin, Ranger, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Magic Weapon',
      description:
        '**Range:** Touch · **Components:** V, S\n\nThe object must be a nonmagical weapon. The spell ends early if you cast it again.\n\n**Higher-Level Slot:** the bonus is +2 with a slot of level 3–5 and +3 with a slot of level 6 or higher.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: TouchRange,
          types: [TargetType.Object],
          effects: [
            Actions.condition('Magic Weapon', {
              duration: ActionDurations.hours(1),
              effects: [CharacterEffects.descriptive('It is a magic weapon with a +1 bonus to attack rolls and damage rolls.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MelfsAcidArrow = Abilities.defineAbility('spell/melfs-acid-arrow', {
  name: "Melf's Acid Arrow",
  universal: false,
  tags: [Spell, Rank2, Evocation, Wizard],
  actions: [
    Actions.action({
      name: "Melf's Acid Arrow",
      description:
        '**Components:** V, S, M (powdered rhubarb leaf) · **Duration:** Instantaneous\n\n**Higher-Level Slot:** +1d4 damage, both initial and later, per slot level above 2.',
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
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(4, 4), Acid),
                  Actions.condition('Clinging Acid', {
                    duration: ActionDurations.rounds(1, {
                      boundary: TurnBoundary.TurnEnd,
                      of: ActionRole.Bearer,
                    }),
                    endEffects: [Actions.damage(RandomExpressions.dice(2, 4), Acid)],
                  }),
                ],
                failure: [Actions.damage(Actions.half(TestDamage)), Actions.descriptive('It takes no later damage.')],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MindSpike = Abilities.defineAbility('spell/mind-spike', {
  name: 'Mind Spike',
  universal: false,
  tags: [Spell, Rank2, Divination, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Mind Spike',
      description: '**Components:** S\n\nYou must be able to see the target.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 2.',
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
                  Actions.damage(RandomExpressions.dice(3, 8), Psychic),
                  Actions.condition('Mind Spike', {
                    duration: [Duration.Concentration, ActionDurations.hours(1)],
                    effects: [
                      CharacterEffects.descriptive(
                        "While you are on the same plane of existence, you always know its location, it can't become hidden from you, and it gains no benefit from the Invisible condition against you."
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

export const MirrorImage = Abilities.defineAbility('spell/mirror-image', {
  name: 'Mirror Image',
  universal: false,
  tags: [Spell, Rank2, Illusion, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Mirror Image',
      description:
        '**Components:** V, S\n\nThree illusory duplicates appear in your space, each represented by a stack. They move with you and mimic your actions, so no one can tell which image is real. Nothing else damages or affects them.\n\nA creature that is Blinded or has Blindsight or Truesight is unaffected by the spell.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Mirror Image', {
            duration: ActionDurations.minutes(1),
            stacks: 3,
            triggers: [
              Actions.trigger({
                event: TriggerEvent.HitByAttack,
                effects: [
                  Actions.descriptive(
                    'Roll a d6 for each of your remaining duplicates. If any die shows 3 or higher, the attack hits a duplicate instead of you, which destroys it: remove 1 stack.'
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

export const MistyStep = Abilities.defineAbility('spell/misty-step', {
  name: 'Misty Step',
  universal: false,
  tags: [Spell, Rank2, Conjuration, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Misty Step',
      description: '**Components:** V · **Duration:** Instantaneous\n\nYou appear in an unoccupied space you can see.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 30)])],
    }),
  ],
})

const moonbeamSave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: ConstitutionSave,
  defenderRolls: true,
  outcomes: {
    success: [
      Actions.damage(RandomExpressions.dice(2, 10), Radiant),
      Actions.descriptive("If it is shape-shifted, it reverts to its true form and can't shape-shift until it leaves the Cylinder."),
    ],
    failure: [Actions.damage(Actions.half(TestDamage))],
  },
})

export const Moonbeam = Abilities.defineAbility('spell/moonbeam', {
  name: 'Moonbeam',
  universal: false,
  tags: [Spell, Rank2, Evocation, Druid, Concentration],
  actions: [
    Actions.action({
      name: 'Moonbeam',
      description:
        '**Components:** V, S, M (a moonseed leaf)\n\nPale light shines down in a Cylinder with a 5-foot radius and a height of 40 feet, filling it with Dim Light. The ongoing effect applies to a creature when the area moves into its space and when it enters the area or ends its turn there. A creature makes this save only once per turn.\n\n**Higher-Level Slot:** +1d10 damage per slot level above 2.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the moonbeam',
          range: 120,
          area: {
            type: AreaShape.Cylinder,
            radius: 5,
            height: 40,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(1)],
          immediateEffects: [moonbeamSave],
          ongoingEffects: [moonbeamSave],
          actions: [
            Actions.action({
              name: 'Move the Moonbeam',
              class: ActionClass.Action,
              costs: actionCost,
              requirement: onYourLaterTurns,
              effects: [Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 60)])],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const NystulsMagicAura = Abilities.defineAbility('spell/nystuls-magic-aura', {
  name: "Nystul's Magic Aura",
  universal: false,
  tags: [Spell, Rank2, Illusion, Wizard],
  actions: [
    Actions.action({
      name: "Nystul's Magic Aura",
      description:
        '**Range:** Touch · **Components:** V, S, M (a small square of silk)\n\nA creature must be willing, and an object must not be worn or carried. If you cast the spell on the same target every day for 30 days, the illusion lasts until dispelled.',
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
                range: TouchRange,
                targets: AnyCreature,
                effects: [
                  Actions.condition('Mask', {
                    duration: ActionDurations.hours(24),
                    effects: [
                      CharacterEffects.descriptive(
                        'Choose a creature type other than its own. Spells and other magical effects treat it as a creature of that type.'
                      ),
                    ],
                  }),
                ],
              }),
            ],
          },
          {
            label: 'Object',
            effects: [
              Actions.select({
                range: TouchRange,
                types: [TargetType.Object],
                effects: [
                  Actions.condition('False Aura', {
                    duration: ActionDurations.hours(24),
                    effects: [
                      CharacterEffects.descriptive(
                        'You change how it appears to magic that detects auras, such as Detect Magic: a nonmagical object can appear magical, a magic item can appear nonmagical, or its aura can appear to belong to a school of magic you choose.'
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

const withoutTrace = Actions.condition('Pass without Trace', {
  duration: [Duration.Concentration, ActionDurations.hours(1)],
  effects: [Actions.bonus(Stealth, 10), CharacterEffects.descriptive('No tracks are left behind.')],
})

export const PassWithoutTrace = Abilities.defineAbility('spell/pass-without-trace', {
  name: 'Pass without Trace',
  universal: false,
  tags: [Spell, Rank2, Abjuration, Druid, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Pass without Trace',
      description:
        '**Components:** V, S, M (ashes from burned mistletoe)\n\nThe aura is a 30-foot Emanation that moves with you. Each creature you choose benefits only while it is in the aura.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [withoutTrace]),
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          count: Maths.Infinity,
          effects: [withoutTrace],
        }),
      ],
    }),
  ],
})

export const PhantasmalForce = Abilities.defineAbility('spell/phantasmal-force', {
  name: 'Phantasmal Force',
  universal: false,
  tags: [Spell, Rank2, Illusion, Bard, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Phantasmal Force',
      description:
        '**Components:** V, S, M (a bit of fleece)\n\nYou must be able to see the target. You create a phantasm in its mind: an object, creature, or other phenomenon no larger than a 10-foot Cube, complete with sound, temperature, and other stimuli.',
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
                  Actions.condition('Phantasmal Force', {
                    duration: [Duration.Concentration, ActionDurations.minutes(1)],
                    effects: [
                      CharacterEffects.descriptive(
                        'Only it can perceive the phantasm, which it treats as real, explaining away any illogical outcome of interacting with it.'
                      ),
                    ],
                    actions: [
                      Actions.action({
                        name: 'Phantasmal Harm',
                        class: ActionClass.Free,
                        requirement:
                          'On each of your turns, if the phantasm is a dangerous creature or hazard and the affected creature is in its area or within 5 feet of it.',
                        effects: [
                          Actions.on(ActionRole.Bearer, [
                            Actions.damage(RandomExpressions.dice(2, 8), Psychic),
                            Actions.descriptive('It perceives the damage as a type that suits the illusion.'),
                          ]),
                        ],
                      }),
                      Actions.action({
                        name: 'Examine the Phantasm',
                        class: ActionClass.Action,
                        costs: actionCost,
                        effects: [
                          Actions.descriptive(
                            'The affected creature takes the Study action to make an Intelligence (Investigation) check against your spell save DC. On a success, it realizes that the phantasm is an illusion, and the spell ends.'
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

export const PrayerOfHealing = Abilities.defineAbility('spell/prayer-of-healing', {
  name: 'Prayer of Healing',
  universal: false,
  tags: [Spell, Rank2, Abjuration, Cleric, Paladin],
  actions: [
    Actions.action({
      name: 'Prayer of Healing',
      description:
        "**Components:** V · **Duration:** Instantaneous\n\nThe targets must stay within range for the whole casting, and you can be one of them. A creature can't be affected by this spell again until it finishes a Long Rest.\n\n**Higher-Level Slot:** +1d8 healing per slot level above 2.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '10 minutes',
      effects: [
        Actions.select({
          range: 30,
          count: 5,
          effects: [
            Actions.descriptive('It gains the benefits of a Short Rest.'),
            Actions.gainResource(HitPointResourcePool, RandomExpressions.dice(2, 8)),
          ],
        }),
      ],
    }),
  ],
})

export const ProtectionFromPoison = Abilities.defineAbility('spell/protection-from-poison', {
  name: 'Protection from Poison',
  universal: false,
  tags: [Spell, Rank2, Abjuration, Cleric, Druid, Paladin, Ranger],
  actions: [
    Actions.action({
      name: 'Protection from Poison',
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
            Actions.end({
              filter: [Poisoned],
            }),
            Actions.condition('Protection from Poison', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive('It has Advantage on saving throws to avoid or end the Poisoned condition.'),
                CharacterEffects.descriptive('It has Resistance to Poison damage.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const RayOfEnfeeblement = Abilities.defineAbility('spell/ray-of-enfeeblement', {
  name: 'Ray of Enfeeblement',
  universal: false,
  tags: [Spell, Rank2, Necromancy, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Ray of Enfeeblement',
      description: '**Components:** V, S · **Duration:** Concentration, up to 1 minute',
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
                  Actions.condition('Enfeebled', {
                    duration: [
                      Duration.Concentration,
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
                    effects: [
                      CharacterEffects.descriptive('It has Disadvantage on Strength-based D20 Tests.'),
                      CharacterEffects.descriptive('It subtracts 1d8 from all its damage rolls.'),
                    ],
                  }),
                ],
                failure: [Actions.descriptive('It has Disadvantage on the next attack roll it makes until the start of your next turn.')],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const RopeTrick = Abilities.defineAbility('spell/rope-trick', {
  name: 'Rope Trick',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Wizard],
  actions: [
    Actions.action({
      name: 'Rope Trick',
      description:
        "**Range:** Touch · **Components:** V, S, M (a segment of rope) · **Duration:** 1 hour\n\nTouch a rope. One end rises until the rope hangs straight up from the ground or meets a ceiling. At its upper end, an Invisible 3-foot-by-5-foot portal opens to an extradimensional space that can be reached by climbing the rope. The rope can be pulled into the space or dropped out of it.\n\nThe space holds up to eight Medium or smaller creatures. Attacks, spells, and other effects can't pass into or out of it, but creatures inside can see through the portal. Anything inside drops out when the spell ends.",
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

export const ScorchingRay = Abilities.defineAbility('spell/scorching-ray', {
  name: 'Scorching Ray',
  universal: false,
  tags: [Spell, Rank2, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Scorching Ray',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nYou hurl three rays, each at the same target or a different one, and make a separate attack for each.\n\n**Higher-Level Slot:** one more ray per slot level above 2.',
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
          count: 3,
          repeats: true,
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(2, 6), Fire)],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SeeInvisibility = Abilities.defineAbility('spell/see-invisibility', {
  name: 'See Invisibility',
  universal: false,
  tags: [Spell, Rank2, Divination, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'See Invisibility',
      description: '**Components:** V, S, M (a pinch of talc)',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('See Invisibility', {
            duration: ActionDurations.hours(1),
            effects: [
              CharacterEffects.descriptive('You see creatures and objects that have the Invisible condition as if they were visible.'),
              CharacterEffects.descriptive('You can see into the Ethereal Plane, where creatures and objects look ghostly.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Shatter = Abilities.defineAbility('spell/shatter', {
  name: 'Shatter',
  universal: false,
  tags: [Spell, Rank2, Evocation, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Shatter',
      description:
        "**Components:** V, S, M (a chip of mica) · **Duration:** Instantaneous\n\nA Construct has Disadvantage on the save. A nonmagical object in the area that isn't being worn or carried also takes the damage.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 2.",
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
            radius: 10,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(3, 8), Thunder)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ShiningSmite = Abilities.defineAbility('spell/shining-smite', {
  name: 'Shining Smite',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Paladin, Concentration],
  actions: [
    Actions.action({
      name: 'Shining Smite',
      description:
        '**Range:** Self · **Components:** V\n\nYou cast this immediately after hitting a creature with a Melee weapon or an Unarmed Strike. The damage is extra damage from that attack.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 2.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [Melee, [WeaponAttack, UnarmedAttack]],
        },
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(RandomExpressions.dice(2, 6), Radiant),
          Actions.condition('Shining Smite', {
            duration: [Duration.Concentration, ActionDurations.minutes(1)],
            effects: [
              CharacterEffects.descriptive('It sheds Bright Light in a 5-foot radius.'),
              CharacterEffects.descriptive("Attack rolls against it have Advantage, and it can't benefit from the Invisible condition."),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Silence = Abilities.defineAbility('spell/silence', {
  name: 'Silence',
  universal: false,
  tags: [Spell, Rank2, Illusion, Bard, Cleric, Ranger, Concentration, Ritual],
  actions: [
    Actions.action({
      name: 'Silence',
      description:
        "**Components:** V, S\n\nNo sound can be made in the area or pass through it, so spells with a Verbal component can't be cast there. A creature or object entirely inside it has Immunity to Thunder damage, and a creature is Deafened only while entirely inside.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the silence',
          range: 120,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          ongoingEffects: [Actions.condition(Deafened)],
        }),
      ],
    }),
  ],
})

export const SpiderClimb = Abilities.defineAbility('spell/spider-climb', {
  name: 'Spider Climb',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Spider Climb',
      description:
        '**Range:** Touch · **Components:** V, S, M (a drop of bitumen and a spider)\n\nThe target must be willing.\n\n**Higher-Level Slot:** one more target per slot level above 2.',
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
            Actions.condition('Spider Climb', {
              duration: [Duration.Concentration, ActionDurations.hours(1)],
              effects: [
                CharacterEffects.descriptive('It can move up, down, and across vertical surfaces and along ceilings while leaving its hands free.'),
                CharacterEffects.descriptive('It has a Climb Speed equal to its Speed.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SpikeGrowth = Abilities.defineAbility('spell/spike-growth', {
  name: 'Spike Growth',
  universal: false,
  tags: [Spell, Rank2, Transmutation, Druid, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Spike Growth',
      description:
        "**Components:** V, S, M (seven thorns)\n\nHard spikes and thorns sprout from the ground, making the area Difficult Terrain.\n\nThe change is camouflaged. A creature that couldn't see the area when you cast the spell must take a Search action and succeed on a Wisdom (Perception or Survival) check against your spell save DC to recognize the hazard before entering it.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the spikes',
          range: 150,
          area: {
            type: AreaShape.Sphere,
            radius: 20,
          },
          duration: [Duration.Concentration, ActionDurations.minutes(10)],
          ongoingEffects: [
            Actions.descriptive('It takes 2d4 [Piercing](damage-type:piercing) damage for every 5 feet it moves into or within the area.'),
          ],
        }),
      ],
    }),
  ],
})

const spectralStrike = Actions.select({
  range: 5,
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellAttack,
      defense: PlayerCharacteristics.ArmorClass,
      outcomes: {
        success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 8), PlayerCharacteristics.SpellcastingModifier.variable]), Force)],
        failure: [],
      },
    }),
  ],
})

export const SpiritualWeapon = Abilities.defineAbility('spell/spiritual-weapon', {
  name: 'Spiritual Weapon',
  universal: false,
  tags: [Spell, Rank2, Evocation, Cleric, Concentration],
  actions: [
    Actions.action({
      name: 'Spiritual Weapon',
      description:
        '**Components:** V, S\n\nA floating force appears that resembles a weapon of your choice. Its attacks are your melee spell attacks.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 2.',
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
            name: 'the spectral weapon',
            actions: [
              Actions.action({
                name: 'Move and Strike',
                class: ActionClass.Action,
                costs: bonusActionCost,
                requirement: onYourLaterTurns,
                effects: [Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 20)]), spectralStrike],
              }),
            ],
          }),
          onCreate: [spectralStrike],
        }),
      ],
    }),
  ],
})

export const Suggestion = Abilities.defineAbility('spell/suggestion', {
  name: 'Suggestion',
  universal: false,
  tags: [Spell, Rank2, Enchantment, Bard, Sorcerer, Warlock, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Suggestion',
      description:
        '**Components:** V, M (a drop of honey)\n\nSuggest a course of activity, in no more than 25 words, to a creature you can see that can hear and understand you. It must sound achievable and not involve anything that would obviously deal damage to the target or its allies.',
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
                    duration: [Duration.Concentration, ActionDurations.hours(8)],
                    effects: [
                      CharacterEffects.descriptive(
                        'It pursues the suggestion to the best of its ability. If the activity can be finished sooner, the spell ends for it on completing it.'
                      ),
                      CharacterEffects.descriptive('The condition ends early if you or your allies deal damage to it.'),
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

const packTactics = CharacterEffects.descriptive(
  "Pack Tactics: it has Advantage on an attack roll against a creature if at least one of its allies is within 5 feet of the creature and isn't Incapacitated."
)

export const SummonBeast = Abilities.defineAbility('spell/summon-beast', {
  name: 'Summon Beast',
  universal: false,
  tags: [Spell, Rank2, Conjuration, Druid, Ranger, Concentration],
  actions: [
    Actions.action({
      name: 'Summon Beast',
      description:
        "**Range:** 90 feet · **Components:** V, S, M (a feather, tuft of fur, and fish tail inside a gilded acorn worth 200+ GP)\n\nA bestial spirit appears where you can see, resembling an animal of your choice that is native to the environment you choose. It disappears when it drops to 0 Hit Points or the spell ends.\n\n- **Stat block:** it is a Small, Neutral Beast with Darkvision 60 feet and Passive Perception 12, and adds no proficiency to its saves. It understands the languages you know. Its Proficiency Bonus equals yours, and its attack bonus equals your spell attack modifier.\n- **Multiattack:** it makes a number of Rend attacks equal to half the spell's level (round down).\n- **Combat:** it is an ally to you and your allies and shares your Initiative count, taking its turn right after yours. It obeys your verbal commands (no action required). Without any, it takes the Dodge action and moves only to avoid danger.\n\n**Higher-Level Slot:** the spirit's Armor Class is 11 + the slot's level, it has 5 more Hit Points per slot level above 2, and its Rend deals 1d8 + 4 + the slot's level damage. A higher slot level also gives it more attacks (see Multiattack).",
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
            label: 'Air',
            effects: [
              Actions.conjure({
                range: 90,
                duration: [Duration.Concentration, ActionDurations.hours(1)],
                creature: Creatures.buildCreatureRecord({
                  name: 'the bestial spirit',
                  tags: [Beast],
                  characteristics: {
                    [ArmorClass.id]: 13,
                    [HitPoints.id]: 20,
                    [MovementSpeed.id]: 30,
                    [Strength.id]: 18,
                    [Dexterity.id]: 11,
                    [Constitution.id]: 16,
                    [Intelligence.id]: 4,
                    [Wisdom.id]: 14,
                    [Charisma.id]: 5,
                  },
                  effects: [
                    CharacterEffects.descriptive('It has a Fly Speed of 60 feet.'),
                    CharacterEffects.descriptive("Flyby: it doesn't provoke Opportunity Attacks when it flies out of an enemy's reach."),
                  ],
                  actions: [
                    Actions.attack({
                      name: 'Rend',
                      class: ActionClass.Action,
                      tags: [Melee],
                      costs: actionCost,
                      range: 5,
                      offense: SpellAttack,
                      defense: ArmorClass,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 6]),
                      damageType: Piercing,
                    }),
                  ],
                }),
              }),
            ],
          },
          {
            label: 'Land',
            effects: [
              Actions.conjure({
                range: 90,
                duration: [Duration.Concentration, ActionDurations.hours(1)],
                creature: Creatures.buildCreatureRecord({
                  name: 'the bestial spirit',
                  tags: [Beast],
                  characteristics: {
                    [ArmorClass.id]: 13,
                    [HitPoints.id]: 30,
                    [MovementSpeed.id]: 30,
                    [Strength.id]: 18,
                    [Dexterity.id]: 11,
                    [Constitution.id]: 16,
                    [Intelligence.id]: 4,
                    [Wisdom.id]: 14,
                    [Charisma.id]: 5,
                  },
                  effects: [CharacterEffects.descriptive('It has a Climb Speed of 30 feet.'), packTactics],
                  actions: [
                    Actions.attack({
                      name: 'Rend',
                      class: ActionClass.Action,
                      tags: [Melee],
                      costs: actionCost,
                      range: 5,
                      offense: SpellAttack,
                      defense: ArmorClass,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 6]),
                      damageType: Piercing,
                    }),
                  ],
                }),
              }),
            ],
          },
          {
            label: 'Water',
            effects: [
              Actions.conjure({
                range: 90,
                duration: [Duration.Concentration, ActionDurations.hours(1)],
                creature: Creatures.buildCreatureRecord({
                  name: 'the bestial spirit',
                  tags: [Beast],
                  characteristics: {
                    [ArmorClass.id]: 13,
                    [HitPoints.id]: 30,
                    [MovementSpeed.id]: 30,
                    [Strength.id]: 18,
                    [Dexterity.id]: 11,
                    [Constitution.id]: 16,
                    [Intelligence.id]: 4,
                    [Wisdom.id]: 14,
                    [Charisma.id]: 5,
                  },
                  effects: [
                    CharacterEffects.descriptive('It has a Swim Speed of 30 feet.'),
                    packTactics,
                    CharacterEffects.descriptive('Water Breathing: it can breathe only underwater.'),
                  ],
                  actions: [
                    Actions.attack({
                      name: 'Rend',
                      class: ActionClass.Action,
                      tags: [Melee],
                      costs: actionCost,
                      range: 5,
                      offense: SpellAttack,
                      defense: ArmorClass,
                      dice: NumericExpressions.sum([RandomExpressions.dice(1, 8), 6]),
                      damageType: Piercing,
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

export const WardingBond = Abilities.defineAbility('spell/warding-bond', {
  name: 'Warding Bond',
  universal: false,
  tags: [Spell, Rank2, Abjuration, Cleric, Paladin],
  actions: [
    Actions.action({
      name: 'Warding Bond',
      description:
        '**Range:** Touch · **Components:** V, S, M (a pair of platinum rings worth 50+ GP each, which you and the target must wear for the duration)\n\nThe target must be willing. The spell ends if you drop to 0 Hit Points, if you and the target are more than 60 feet apart, or if it is cast again on either of you.',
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
            Actions.condition('Warding Bond', {
              duration: ActionDurations.hours(1),
              effects: [
                Actions.bonus(ArmorClass, 1),
                CharacterEffects.descriptive('It has a +1 bonus to saving throws.'),
                CharacterEffects.descriptive('It has Resistance to all damage.'),
              ],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.TakesDamage,
                  effects: [Actions.on(ActionRole.Self, [Actions.damage(TriggeringDamage)])],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Web = Abilities.defineAbility('spell/web', {
  name: 'Web',
  universal: false,
  tags: [Spell, Rank2, Conjuration, Sorcerer, Wizard, Concentration],
  actions: [
    Actions.action({
      name: 'Web',
      description:
        "**Components:** V, S, M (a bit of spiderweb)\n\nThe webs are Difficult Terrain, and their area is Lightly Obscured. The ongoing effect applies the first time a creature enters the webs on a turn or starts its turn there.\n\nIf the webs aren't anchored between two solid masses, such as walls or trees, or layered across a floor, wall, or ceiling, they collapse and the spell ends at the start of your next turn. Webs layered over a flat surface are 5 feet deep.\n\nThe webs are flammable. Any 5-foot Cube of them exposed to fire burns away in 1 round, dealing 2d4 Fire damage to any creature that starts its turn in the fire.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the webs',
          range: 60,
          area: {
            type: AreaShape.Cube,
            size: 20,
          },
          duration: [Duration.Concentration, ActionDurations.hours(1)],
          ongoingEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Restrained, {
                    effects: [CharacterEffects.descriptive('This lasts while it is in the webs or until it breaks free.')],
                    actions: [
                      Actions.action({
                        name: 'Break Free',
                        class: ActionClass.Action,
                        costs: actionCost,
                        effects: [
                          Actions.descriptive(
                            'The affected creature makes a Strength (Athletics) check against your spell save DC. On a success, it is no longer Restrained.'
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

export const ZoneOfTruth = Abilities.defineAbility('spell/zone-of-truth', {
  name: 'Zone of Truth',
  universal: false,
  tags: [Spell, Rank2, Enchantment, Bard, Cleric, Paladin],
  actions: [
    Actions.action({
      name: 'Zone of Truth',
      description:
        '**Components:** V, S\n\nThe ongoing effect applies when a creature enters the area for the first time on a turn or starts its turn there. You know whether a creature succeeds or fails.\n\nAn affected creature is aware of the spell. It can be evasive or avoid answering, but must be truthful.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the zone of truth',
          range: 60,
          area: {
            type: AreaShape.Sphere,
            radius: 15,
          },
          duration: ActionDurations.minutes(10),
          ongoingEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: CharismaSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.descriptive("It can't speak a deliberate lie while in the area.")],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const AllRank2Spells = [
  Aid,
  AlterSelf,
  AnimalMessenger,
  ArcaneLock,
  ArcaneVigor,
  Augury,
  Barkskin,
  BeastSense,
  BlindnessDeafness,
  Blur,
  CalmEmotions,
  CloudOfDaggers,
  ContinualFlame,
  CordonOfArrows,
  CrownOfMadness,
  Darkness,
  Darkvision,
  DetectThoughts,
  DragonsBreath,
  EnhanceAbility,
  EnlargeReduce,
  Enthrall,
  FindSteed,
  FindTraps,
  FlameBlade,
  FlamingSphere,
  GentleRepose,
  GustOfWind,
  HeatMetal,
  HoldPerson,
  Invisibility,
  Knock,
  LesserRestoration,
  Levitate,
  LocateAnimalsOrPlants,
  LocateObject,
  MagicMouth,
  MagicWeapon,
  MelfsAcidArrow,
  MindSpike,
  MirrorImage,
  MistyStep,
  Moonbeam,
  NystulsMagicAura,
  PassWithoutTrace,
  PhantasmalForce,
  PrayerOfHealing,
  ProtectionFromPoison,
  RayOfEnfeeblement,
  RopeTrick,
  ScorchingRay,
  SeeInvisibility,
  Shatter,
  ShiningSmite,
  Silence,
  SpiderClimb,
  SpikeGrowth,
  SpiritualWeapon,
  Suggestion,
  SummonBeast,
  WardingBond,
  Web,
  ZoneOfTruth,
]
