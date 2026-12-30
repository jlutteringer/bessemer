import { ActionDurations, Actions, CharacterEffects, Abilities, Attributes } from '@simulacrum/ruleset'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import {
  ActionRole,
  ActionTriggerProps,
  MovementType,
  TargetType,
  TouchRange,
  TriggerEvent,
  TurnBoundary,
  TestDamage,
} from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as Creatures from '@simulacrum/ruleset/creature'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Charmed, Frightened, Incapacitated, Poisoned, Prone, Restrained, Unconscious } from '@simulacrum/ruleset-dnd5e/condition'
import { Beast, Fiend, Humanoid, Undead } from '@simulacrum/ruleset-dnd5e/creature-type'
import { Cold, Fire, Force, Lightning, Necrotic, Piercing, Poison, Psychic, Radiant, Thunder } from '@simulacrum/ruleset-dnd5e/damage-type'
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
  untilStartOfYourNextTurn,
  Spell,
  Rank1,
  Ritual,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Bard, Cleric, Druid, Paladin, Ranger, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { Concentration } from '@simulacrum/ruleset-dnd5e/duration'
import * as SpellCommon from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { Patches } from '@bessemer/cornerstone'
import { ArmorBase } from '@simulacrum/ruleset-dnd5e/bonus-type'

const {
  ArmorClass,
  CharismaSave,
  ConstitutionSave,
  DexterityModifier,
  DexteritySave,
  HitPoints,
  MovementSpeed,
  SpellcastingModifier,
  Strength,
  StrengthSave,
  WisdomSave,
} = PlayerCharacteristics

const upToOneMinute = [Concentration, ActionDurations.minutes(1)]

const upToTenMinutes = [Concentration, ActionDurations.minutes(10)]

const smiteTrigger: ActionTriggerProps = {
  event: TriggerEvent.HitsWithAttack,
  requirement: 'The attack used a Melee weapon or an Unarmed Strike.',
}

export const Alarm = Abilities.defineAbility('spell/alarm', {
  name: 'Alarm',
  universal: false,
  tags: [Spell, Rank1, Abjuration, Ranger, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Alarm',
      description:
        "**Components:** V, S, M (a bell and silver wire)\n\nYou ward an area no larger than a 20-foot Cube, or a door or window instead. An alarm alerts you whenever a creature touches or enters what you warded. When you cast the spell, you can designate creatures that won't set it off.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.zone({
          name: 'the warded area',
          range: 30,
          area: {
            type: AreaShape.Cube,
            size: 20,
          },
          duration: ActionDurations.hours(8),
        }),
        Actions.choose([
          {
            label: 'Audible Alarm',
            effects: [Actions.descriptive('It sounds like a handbell for 10 seconds, heard within 60 feet of the warded area.')],
          },
          {
            label: 'Mental Alarm',
            effects: [Actions.descriptive('A mental ping alerts you if you are within 1 mile of the warded area, and wakes you if you are asleep.')],
          },
        ]),
      ],
    }),
  ],
})

export const AnimalFriendship = Abilities.defineAbility('spell/animal-friendship', {
  name: 'Animal Friendship',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Bard, Druid, Ranger],
  actions: [
    Actions.action({
      name: 'Animal Friendship',
      description:
        '**Components:** V, S, M (a morsel of food)\n\nYou must be able to see the target. The spell ends if you or one of your allies deals damage to it.\n\n**Higher-Level Slot:** You can target one more Beast per slot level above 1.',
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
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Charmed, {
                    duration: ActionDurations.hours(24),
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

export const ArmorOfAgathys = Abilities.defineAbility('spell/armor-of-agathys', {
  name: 'Armor of Agathys',
  universal: false,
  tags: [Spell, Rank1, Abjuration, Warlock],
  actions: [
    Actions.action({
      name: 'Armor of Agathys',
      description:
        '**Components:** V, S, M (a shard of blue glass)\n\nThe spell ends early if you have no Temporary Hit Points.\n\n**Higher-Level Slot:** +5 Temporary Hit Points and +5 Cold damage per slot level above 1.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(TemporaryHitPointResourcePool, 5),
          Actions.condition('Armor of Agathys', {
            duration: ActionDurations.hours(1),
            triggers: [
              Actions.trigger({
                event: TriggerEvent.HitByAttack,
                source: {
                  tags: [Melee],
                },
                effects: [Actions.on(ActionRole.Object, [Actions.damage(5, Cold)])],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const ArmsOfHadar = Abilities.defineAbility('spell/arms-of-hadar', {
  name: 'Arms of Hadar',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Warlock],
  actions: [
    Actions.action({
      name: 'Arms of Hadar',
      description: '**Components:** V, S · **Duration:** Instantaneous\n\n**Higher-Level Slot:** +1d6 damage per slot level above 1.',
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
            radius: 10,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(2, 6), Necrotic),
                  Actions.condition('Arms of Hadar', {
                    duration: ActionDurations.rounds(1, {
                      boundary: TurnBoundary.TurnStart,
                      of: ActionRole.Bearer,
                    }),
                    effects: [CharacterEffects.descriptive("It can't take Reactions.")],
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

export const Bane = Abilities.defineAbility('spell/bane', {
  name: 'Bane',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Bard, Cleric, Warlock, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Bane',
      description:
        '**Components:** V, S, M (a drop of blood)\n\nYou must be able to see the targets.\n\n**Higher-Level Slot:** You can target one more creature per slot level above 1.',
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
          targets: ['Enemy'],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: CharismaSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Bane', {
                    duration: upToOneMinute,
                    effects: [CharacterEffects.descriptive('It subtracts 1d4 from each attack roll and saving throw it makes.')],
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

export const Bless = Abilities.defineAbility('spell/bless', {
  name: 'Bless',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Cleric, Paladin, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Bless',
      description:
        '**Components:** V, S, M (a Holy Symbol worth 5+ GP)\n\nYou can be one of the targets.\n\n**Higher-Level Slot:** You can target one more creature per slot level above 1.',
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
            Actions.condition('Bless', {
              duration: upToOneMinute,
              effects: [CharacterEffects.descriptive('It adds 1d4 to each attack roll and saving throw it makes.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const BurningHands = Abilities.defineAbility('spell/burning-hands', {
  name: 'Burning Hands',
  universal: false,
  tags: [Spell, Rank1, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Burning Hands',
      description:
        "**Components:** V, S · **Duration:** Instantaneous\n\nFlammable objects in the Cone that aren't being worn or carried start burning.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 1.",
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
            length: 15,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(3, 6), Fire)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const CharmPerson = Abilities.defineAbility('spell/charm-person', {
  name: 'Charm Person',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Bard, Druid, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Charm Person',
      description:
        '**Components:** V, S\n\nYou must be able to see the target. It has Advantage on the save if you or your allies are fighting it.\n\nThe condition ends early if you or your allies damage the target. While Charmed, it is Friendly to you, and when the spell ends it knows you Charmed it.\n\n**Higher-Level Slot:** You can target one more creature per slot level above 1.',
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
          filter: [Humanoid],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Charmed, {
                    duration: ActionDurations.hours(1),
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

const ChromaticOrbType = Expressions.descriptive(
  'a type you choose: Acid, Cold, Fire, Lightning, Poison, or Thunder',
  Expressions.variable('chosen-damage-type')
) as Expression<DamageType>

export const ChromaticOrb = Abilities.defineAbility('spell/chromatic-orb', {
  name: 'Chromatic Orb',
  universal: false,
  tags: [Spell, Rank1, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Chromatic Orb',
      description:
        '**Components:** V, S, M (a diamond worth 50+ GP) · **Duration:** Instantaneous\n\nThis is a ranged spell attack, and you choose the damage type before you make it.\n\nIf you roll the same number on two or more of the d8s, the orb leaps to a different target of your choice within 30 feet of the target. Make a new attack roll and a new damage roll against it. The orb can leap only once with a level 1 slot, and each casting can target a creature only once.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 1. The orb can leap a number of times equal to the slot level.',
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
                success: [Actions.damage(RandomExpressions.dice(3, 8), ChromaticOrbType)],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ColorSpray = Abilities.defineAbility('spell/color-spray', {
  name: 'Color Spray',
  universal: false,
  tags: [Spell, Rank1, Illusion, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Color Spray',
      description: '**Components:** V, S, M (a pinch of colorful sand) · **Duration:** Instantaneous',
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
            length: 15,
          },
          effects: [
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
          ],
        }),
      ],
    }),
  ],
})

export const Command = Abilities.defineAbility('spell/command', {
  name: 'Command',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Bard, Cleric, Paladin],
  actions: [
    Actions.action({
      name: 'Command',
      description:
        '**Components:** V · **Duration:** Instantaneous\n\nYou must be able to see the target. You speak a one-word command, chosen when you cast the spell, which the target follows on its next turn if it fails the save.\n\n**Higher-Level Slot:** You can affect one more creature per slot level above 1.',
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
                  Actions.choose([
                    {
                      label: 'Approach',
                      effects: [
                        Actions.descriptive(
                          'It moves toward you by the shortest and most direct route, ending its turn if it moves within 5 feet of you.'
                        ),
                      ],
                    },
                    {
                      label: 'Drop',
                      effects: [Actions.descriptive('It drops whatever it is holding, then ends its turn.')],
                    },
                    {
                      label: 'Flee',
                      effects: [Actions.descriptive('It spends its turn moving away from you by the fastest available means.')],
                    },
                    {
                      label: 'Grovel',
                      effects: [Actions.descriptive('It has the [Prone](condition-tag:prone) condition, then ends its turn.')],
                    },
                    {
                      label: 'Halt',
                      effects: [Actions.descriptive("It doesn't move and takes no action or Bonus Action on its turn.")],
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

export const CompelledDuel = Abilities.defineAbility('spell/compelled-duel', {
  name: 'Compelled Duel',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Paladin, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Compelled Duel',
      description:
        '**Components:** V\n\nYou must be able to see the target.\n\nThe spell ends if you make an attack roll against a creature other than the target, cast a spell on an enemy other than the target, or end your turn more than 30 feet away from the target, or if an ally of yours damages the target.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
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
                  Actions.condition('Compelled Duel', {
                    duration: upToOneMinute,
                    effects: [
                      CharacterEffects.descriptive('It has Disadvantage on attack rolls against creatures other than you.'),
                      CharacterEffects.descriptive("It can't willingly move to a space more than 30 feet away from you."),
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

export const ComprehendLanguages = Abilities.defineAbility('spell/comprehend-languages', {
  name: 'Comprehend Languages',
  universal: false,
  tags: [Spell, Rank1, Divination, Bard, Sorcerer, Warlock, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Comprehend Languages',
      description:
        "**Components:** V, S, M (a pinch of soot and salt)\n\nReading one page of text takes about 1 minute. This spell doesn't decode symbols or secret messages.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Comprehend Languages', {
            duration: ActionDurations.hours(1),
            effects: [
              CharacterEffects.descriptive('You understand the literal meaning of any language you hear or see signed.'),
              CharacterEffects.descriptive('You understand any written language you see while you touch the surface it is written on.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const CreateOrDestroyWater = Abilities.defineAbility('spell/create-or-destroy-water', {
  name: 'Create or Destroy Water',
  universal: false,
  tags: [Spell, Rank1, Transmutation, Cleric, Druid],
  actions: [
    Actions.action({
      name: 'Create or Destroy Water',
      description:
        '**Range:** 30 feet · **Components:** V, S, M (a mix of water and sand) · **Duration:** Instantaneous\n\n**Higher-Level Slot:** +10 gallons of water, or +5 feet to the size of the Cube, per slot level above 1.',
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
            label: 'Create Water',
            effects: [
              Actions.descriptive(
                'You create up to 10 gallons of clean water within range in an open container. Or the water falls as rain in a 30-foot Cube within range, putting out exposed flames there.'
              ),
            ],
          },
          {
            label: 'Destroy Water',
            effects: [
              Actions.descriptive(
                'You destroy up to 10 gallons of water in an open container within range, or the fog in a 30-foot Cube within range.'
              ),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const CureWounds = Abilities.defineAbility('spell/cure-wounds', {
  name: 'Cure Wounds',
  universal: false,
  tags: [Spell, Rank1, Abjuration, Bard, Cleric, Druid, Paladin, Ranger],
  actions: [
    Actions.action({
      name: 'Cure Wounds',
      description:
        '**Range:** Touch · **Components:** V, S · **Duration:** Instantaneous\n\n**Higher-Level Slot:** +2d8 healing per slot level above 1.',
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
            Actions.gainResource(
              HitPointResourcePool,
              NumericExpressions.sum([RandomExpressions.dice(2, 8), PlayerCharacteristics.SpellcastingModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
})

export const DetectEvilAndGood = Abilities.defineAbility('spell/detect-evil-and-good', {
  name: 'Detect Evil and Good',
  universal: false,
  tags: [Spell, Rank1, Divination, Cleric, Paladin, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Detect Evil and Good',
      description: '**Components:** V, S\n\nThe spell is blocked by 1 foot of stone, dirt, or wood; 1 inch of metal; or a thin sheet of lead.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Detect Evil and Good', {
            duration: upToTenMinutes,
            effects: [
              CharacterEffects.descriptive(
                'You sense the location of any Aberration, Celestial, Elemental, Fey, Fiend, or Undead within 30 feet of you.'
              ),
              CharacterEffects.descriptive('You sense whether the *Hallow* spell is active within 30 feet of you and, if so, where.'),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const DetectMagic = Abilities.defineAbility('spell/detect-magic', {
  name: 'Detect Magic',
  universal: false,
  tags: [Spell, Rank1, Divination, Bard, Cleric, Druid, Paladin, Ranger, Sorcerer, Warlock, Wizard, SpellCommon.Concentration, Ritual],
  actions: [
    Actions.action({
      name: 'Detect Magic',
      description: '**Components:** V, S\n\nThe spell is blocked by 1 foot of stone, dirt, or wood; 1 inch of metal; or a thin sheet of lead.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Detect Magic', {
            duration: upToTenMinutes,
            effects: [CharacterEffects.descriptive('You sense the presence of magical effects within 30 feet of you.')],
            actions: [
              Actions.action({
                name: 'See Auras',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.descriptive(
                    "If you sense such effects, you see a faint aura around any visible creature or object in the area that bears the magic. If a spell created an effect, you learn the spell's school of magic."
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

export const DetectPoisonAndDisease = Abilities.defineAbility('spell/detect-poison-and-disease', {
  name: 'Detect Poison and Disease',
  universal: false,
  tags: [Spell, Rank1, Divination, Cleric, Druid, Paladin, Ranger, SpellCommon.Concentration, Ritual],
  actions: [
    Actions.action({
      name: 'Detect Poison and Disease',
      description:
        '**Components:** V, S, M (a yew leaf)\n\nThe spell is blocked by 1 foot of stone, dirt, or wood; 1 inch of metal; or a thin sheet of lead.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Detect Poison and Disease', {
            duration: upToTenMinutes,
            effects: [
              CharacterEffects.descriptive(
                'You sense the location and kind of any poison, poisonous or venomous creature, and magical contagion within 30 feet of you.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const DisguiseSelf = Abilities.defineAbility('spell/disguise-self', {
  name: 'Disguise Self',
  universal: false,
  tags: [Spell, Rank1, Illusion, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Disguise Self',
      description:
        "**Components:** V, S\n\nThe illusion doesn't hold up to physical inspection: objects and hands pass through anything it adds. To see through the disguise otherwise, a creature must take the Study action to inspect you and succeed on an Intelligence (Investigation) check against your spell save DC.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Disguise Self', {
            duration: ActionDurations.hours(1),
            effects: [
              CharacterEffects.descriptive(
                'You look different, along with your clothing, armor, weapons, and other belongings on your person. You can seem up to 1 foot shorter or taller and heavier or lighter, but must keep the same basic arrangement of limbs. The rest is up to you.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const DissonantWhispers = Abilities.defineAbility('spell/dissonant-whispers', {
  name: 'Dissonant Whispers',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Bard],
  actions: [
    Actions.action({
      name: 'Dissonant Whispers',
      description:
        '**Components:** V · **Duration:** Instantaneous\n\nYou must be able to see the target.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 1.',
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
          targets: ['Enemy'],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(3, 6), Psychic),
                  Actions.descriptive(
                    'It must immediately use its Reaction, if available, to move as far away from you as it can by the safest route.'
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
})

export const DivineFavor = Abilities.defineAbility('spell/divine-favor', {
  name: 'Divine Favor',
  universal: false,
  tags: [Spell, Rank1, Transmutation, Paladin],
  actions: [
    Actions.action({
      name: 'Divine Favor',
      description: "**Components:** V, S\n\nThe extra damage is part of the attack's damage.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Divine Favor', {
            duration: ActionDurations.minutes(1),
            triggers: [
              Actions.trigger({
                event: TriggerEvent.HitsWithAttack,
                source: {
                  tags: [WeaponAttack],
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

export const DivineSmite = Abilities.defineAbility('spell/divine-smite', {
  name: 'Divine Smite',
  universal: false,
  tags: [Spell, Rank1, Evocation, Paladin],
  actions: [
    Actions.action({
      name: 'Divine Smite',
      description:
        "**Range:** Self · **Components:** V · **Duration:** Instantaneous\n\nYou cast this immediately after the hit. The extra damage is part of the attack's damage.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 1.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      trigger: smiteTrigger,
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(RandomExpressions.dice(2, 8), Radiant),
          Actions.when(
            Expressions.descriptive(
              'it is a Fiend or an Undead',
              Expressions.or([Actions.hasTag(Fiend), Actions.hasTag(Undead)])
            ) as Expression<boolean>,
            [Actions.damage(RandomExpressions.dice(1, 8), Radiant)]
          ),
        ]),
      ],
    }),
  ],
})

export const EnsnaringStrike = Abilities.defineAbility('spell/ensnaring-strike', {
  name: 'Ensnaring Strike',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Ranger, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Ensnaring Strike',
      description:
        '**Range:** Self · **Components:** V\n\nYou cast this immediately after the hit. A Large or larger creature has Advantage on the save. If the target succeeds, the spell ends.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 1.',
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
          tags: [WeaponAttack],
        },
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: StrengthSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Restrained, {
                  duration: upToOneMinute,
                  triggers: [
                    Actions.trigger({
                      event: TriggerEvent.TurnStart,
                      effects: [Actions.damage(RandomExpressions.dice(1, 6), Piercing)],
                    }),
                  ],
                  actions: [
                    Actions.action({
                      name: 'Break the Vines',
                      class: ActionClass.Action,
                      costs: [
                        {
                          cost: 1,
                          resource: ActionEconomy.Actions,
                        },
                      ],
                      effects: [
                        Actions.descriptive(
                          'The target, or a creature within reach of it, makes a Strength (Athletics) check against your spell save DC. On a success, the spell ends.'
                        ),
                      ],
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
})

export const Entangle = Abilities.defineAbility('spell/entangle', {
  name: 'Entangle',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Druid, Ranger, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Entangle',
      description:
        '**Components:** V, S\n\nThe area is a 20-foot square on the ground, not a Cube. It is Difficult Terrain for the duration. You make no save if you are in it when the plants appear.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the grasping plants',
          range: 90,
          area: {
            type: AreaShape.Cube,
            size: 20,
          },
          duration: upToOneMinute,
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Restrained, {
                    duration: upToOneMinute,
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
                        effects: [
                          Actions.descriptive(
                            'The target makes a Strength (Athletics) check against your spell save DC. On a success, it is no longer Restrained.'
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

export const ExpeditiousRetreat = Abilities.defineAbility('spell/expeditious-retreat', {
  name: 'Expeditious Retreat',
  universal: false,
  tags: [Spell, Rank1, Transmutation, Sorcerer, Warlock, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Expeditious Retreat',
      description: '**Components:** V, S',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.descriptive('You take the [Dash](ability:common/dash) action.'),
          Actions.condition('Expeditious Retreat', {
            duration: upToTenMinutes,
            actions: [
              Actions.action({
                name: 'Dash Again',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [Actions.descriptive('You take the [Dash](ability:common/dash) action.')],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const FaerieFire = Abilities.defineAbility('spell/faerie-fire', {
  name: 'Faerie Fire',
  universal: false,
  tags: [Spell, Rank1, Evocation, Bard, Druid, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Faerie Fire',
      description:
        '**Components:** V\n\nBlue, green, or violet light, as you choose, outlines those affected. Objects in the area are affected without a save.',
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
            type: AreaShape.Cube,
            size: 20,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Faerie Fire', {
                    duration: upToOneMinute,
                    effects: [
                      CharacterEffects.descriptive(
                        "It sheds Dim Light in a 10-foot radius and can't benefit from the [Invisible](condition-tag:invisible) condition."
                      ),
                      CharacterEffects.descriptive('Attack rolls against it have Advantage if the attacker can see it.'),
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

export const FalseLife = Abilities.defineAbility('spell/false-life', {
  name: 'False Life',
  universal: false,
  tags: [Spell, Rank1, Necromancy, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'False Life',
      description:
        '**Components:** V, S, M (a drop of alcohol) · **Duration:** Instantaneous\n\n**Higher-Level Slot:** +5 Temporary Hit Points per slot level above 1.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(2, 4), 4]))]),
      ],
    }),
  ],
})

export const FeatherFall = Abilities.defineAbility('spell/feather-fall', {
  name: 'Feather Fall',
  universal: false,
  tags: [Spell, Rank1, Transmutation, Bard, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Feather Fall',
      description:
        '**Components:** V, M (a small feather or piece of down)\n\nYou take this Reaction when you or a creature you can see within 60 feet of you falls. The targets must be falling, and you can be one of them.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
      ],
      effects: [
        Actions.select({
          range: 60,
          count: 5,
          effects: [
            Actions.condition('Feather Fall', {
              duration: ActionDurations.minutes(1),
              effects: [
                CharacterEffects.descriptive('It descends at 60 feet per round.'),
                CharacterEffects.descriptive('If it lands, it takes no damage from the fall, and the spell ends for it.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const FindFamiliar = Abilities.defineAbility('spell/find-familiar', {
  name: 'Find Familiar',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Find Familiar',
      description:
        "**Components:** V, S, M (burning incense worth 10+ GP, which the spell consumes) · **Duration:** Instantaneous\n\nYou gain the service of a spirit in an animal form you choose: Bat, Cat, Frog, Hawk, Lizard, Octopus, Owl, Rat, Raven, Spider, Weasel, or another Beast with a Challenge Rating of 0. It has that form's statistics, but is a Celestial, Fey, or Fiend (your choice) instead of a Beast.\n\n**Telepathic Connection:** While the familiar is within 100 feet of you, you can communicate with it telepathically. When you cast a spell with a range of touch, it can also deliver the touch by taking a Reaction, if it is within that distance.\n\n**Combat:** It is an ally to you and your allies. It acts independently but obeys your commands, rolling its own Initiative and acting on its own turn.\n\n**Disappearance:** At 0 Hit Points it disappears, and reappears when you cast this spell again. When it disappears this way or into the pocket dimension, it leaves behind anything it was wearing or carrying.\n\n**One Familiar Only:** If you cast this spell while you have a familiar, it takes a new eligible form instead.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [
        Actions.conjure({
          range: 10,
          duration: ActionDurations.unlimited(),
          creature: Creatures.buildCreatureRecord({
            name: 'the familiar',
            effects: [CharacterEffects.descriptive("It can't attack, but it can take other actions as normal.")],
            actions: [
              Actions.action({
                name: "Use the Familiar's Senses",
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [
                  Actions.descriptive(
                    'While it is within 100 feet of you, you see through its eyes and hear what it hears until the start of your next turn, with the benefits of any special senses it has.'
                  ),
                ],
              }),
              Actions.action({
                name: 'Dismiss the Familiar',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [Actions.descriptive('It disappears into a pocket dimension until you make it reappear, or you dismiss it forever.')],
              }),
              Actions.action({
                name: 'Recall the Familiar',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.descriptive('While it is temporarily dismissed, you make it reappear in an unoccupied space within 30 feet of you.'),
                ],
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const FogCloud = Abilities.defineAbility('spell/fog-cloud', {
  name: 'Fog Cloud',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Druid, Ranger, Sorcerer, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Fog Cloud',
      description:
        "**Components:** V, S\n\nThe fog is Heavily Obscured. A strong wind, such as one created by *Gust of Wind*, disperses it and ends the spell.\n\n**Higher-Level Slot:** +20 feet to the fog's radius per slot level above 1.",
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
          duration: [Concentration, ActionDurations.hours(1)],
        }),
      ],
    }),
  ],
})

export const Goodberry = Abilities.defineAbility('spell/goodberry', {
  name: 'Goodberry',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Druid, Ranger],
  actions: [
    Actions.action({
      name: 'Goodberry',
      description:
        '**Components:** V, S, M (a sprig of mistletoe)\n\nTen magical berries appear in your hand. A creature that eats one is also nourished for one day. Uneaten berries disappear when the spell ends.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Goodberry', {
            duration: ActionDurations.hours(24),
            actions: [
              Actions.action({
                name: 'Eat a Berry',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [
                  Actions.descriptive('Any creature with a berry can do this, eating the berry.'),
                  Actions.gainResource(HitPointResourcePool, 1),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Grease = Abilities.defineAbility('spell/grease', {
  name: 'Grease',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Grease',
      description:
        '**Components:** V, S, M (a bit of pork rind or butter)\n\nThe grease covers the ground in a 10-foot square, not a Cube. It is nonflammable and makes the area Difficult Terrain.\n\nOnly creatures standing in the area save when the grease appears. A creature that enters the area or ends its turn there must also succeed on the save or have the [Prone](condition-tag:prone) condition.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.zone({
          name: 'the grease',
          range: 60,
          area: {
            type: AreaShape.Cube,
            size: 10,
          },
          duration: ActionDurations.minutes(1),
          immediateEffects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.condition(Prone)],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const GuidingBolt = Abilities.defineAbility('spell/guiding-bolt', {
  name: 'Guiding Bolt',
  universal: false,
  tags: [Spell, Rank1, Evocation, Cleric],
  actions: [
    Actions.action({
      name: 'Guiding Bolt',
      description:
        '**Components:** V, S · **Duration:** 1 round\n\nThis is a ranged spell attack.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 1.',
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
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(4, 6), Radiant),
                  Actions.condition('Guiding Bolt', {
                    duration: untilEndOfYourNextTurn,
                    effects: [CharacterEffects.descriptive('The next attack roll made against it has Advantage.')],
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

const hailOfThornsSave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: DexteritySave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.damage(RandomExpressions.dice(1, 10), Piercing)],
    failure: [Actions.damage(Actions.half(TestDamage))],
  },
})

export const HailOfThorns = Abilities.defineAbility('spell/hail-of-thorns', {
  name: 'Hail of Thorns',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Ranger],
  actions: [
    Actions.action({
      name: 'Hail of Thorns',
      description:
        '**Range:** Self · **Components:** V · **Duration:** Instantaneous\n\nYou cast this immediately after the hit.\n\n**Higher-Level Slot:** +1d10 damage per slot level above 1.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'The attack used a Ranged weapon and hit a creature.',
      },
      effects: [
        Actions.on(ActionRole.Object, [hailOfThornsSave]),
        Actions.select({
          from: ActionRole.Object,
          area: {
            type: AreaShape.Sphere,
            radius: 5,
          },
          effects: [hailOfThornsSave],
        }),
      ],
    }),
  ],
})

export const HealingWord = Abilities.defineAbility('spell/healing-word', {
  name: 'Healing Word',
  universal: false,
  tags: [Spell, Rank1, Abjuration, Bard, Cleric, Druid],
  actions: [
    Actions.action({
      name: 'Healing Word',
      description:
        '**Components:** V · **Duration:** Instantaneous\n\nYou must be able to see the target.\n\n**Higher-Level Slot:** +2d4 healing per slot level above 1.',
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
          targets: AnyCreature,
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

export const HellishRebuke = Abilities.defineAbility('spell/hellish-rebuke', {
  name: 'Hellish Rebuke',
  universal: false,
  tags: [Spell, Rank1, Evocation, Warlock],
  actions: [
    Actions.action({
      name: 'Hellish Rebuke',
      description:
        '**Range:** 60 feet · **Components:** V, S · **Duration:** Instantaneous\n\n**Higher-Level Slot:** +1d10 damage per slot level above 1.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
      ],
      trigger: {
        event: TriggerEvent.TakesDamage,
        requirement: 'The damage came from a creature you can see within 60 feet of you.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: DexteritySave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.damage(RandomExpressions.dice(2, 10), Fire)],
              failure: [Actions.damage(Actions.half(TestDamage))],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const Heroism = Abilities.defineAbility('spell/heroism', {
  name: 'Heroism',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Bard, Paladin, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Heroism',
      description:
        '**Range:** Touch · **Components:** V, S\n\nThe target must be willing.\n\n**Higher-Level Slot:** You can target one more creature per slot level above 1.',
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
            Actions.condition('Heroism', {
              duration: upToOneMinute,
              effects: [CharacterEffects.descriptive('It is immune to the [Frightened](condition-tag:frightened) condition.')],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.TurnStart,
                  effects: [Actions.gainResource(TemporaryHitPointResourcePool, SpellcastingModifier.variable)],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Hex = Abilities.defineAbility('spell/hex', {
  name: 'Hex',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Warlock, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Hex',
      description:
        "**Components:** V, S, M (the petrified eye of a newt)\n\nYou must be able to see the target. Choose one ability when you cast the spell. The extra damage is part of the attack's damage.\n\n**Higher-Level Slot:** Your Concentration can last longer: up to 4 hours with a level 2 slot, 8 hours with level 3–4, or 24 hours with level 5+.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: 90,
          effects: [
            Actions.condition('Hex', {
              duration: [Concentration, ActionDurations.hours(1)],
              effects: [CharacterEffects.descriptive('It has Disadvantage on ability checks made with the chosen ability.')],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.HitByAttack,
                  object: ActionRole.Self,
                  effects: [Actions.damage(RandomExpressions.dice(1, 6), Necrotic)],
                }),
              ],
              actions: [
                Actions.action({
                  name: 'Move the Curse',
                  class: ActionClass.Action,
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.BonusActions,
                    },
                  ],
                  effects: [
                    Actions.descriptive('If the target has dropped to 0 Hit Points, you curse a new creature. You can do this only on a later turn.'),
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

export const HuntersMark = Abilities.defineAbility('spell/hunters-mark', {
  name: "Hunter's Mark",
  universal: false,
  tags: [Spell, Rank1, Divination, Ranger, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: "Hunter's Mark",
      description:
        "**Components:** V\n\nYou must be able to see the target. The extra damage is part of the attack's damage.\n\n**Higher-Level Slot:** Your Concentration can last longer: up to 8 hours with a level 3–4 slot, or 24 hours with level 5+.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: 90,
          effects: [
            Actions.condition("Hunter's Mark", {
              duration: [Concentration, ActionDurations.hours(1)],
              effects: [CharacterEffects.descriptive('You have Advantage on any Wisdom (Perception or Survival) check you make to find it.')],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.HitByAttack,
                  object: ActionRole.Self,
                  effects: [Actions.damage(RandomExpressions.dice(1, 6), Force)],
                }),
              ],
              actions: [
                Actions.action({
                  name: 'Move the Mark',
                  class: ActionClass.Action,
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.BonusActions,
                    },
                  ],
                  effects: [
                    Actions.descriptive('If the target has dropped to 0 Hit Points, you move the mark to a new creature you can see within range.'),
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

const iceKnifeSave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: DexteritySave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.damage(RandomExpressions.dice(2, 6), Cold)],
    failure: [],
  },
})

export const IceKnife = Abilities.defineAbility('spell/ice-knife', {
  name: 'Ice Knife',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Ice Knife',
      description:
        '**Components:** S, M (a drop of water or a piece of ice) · **Duration:** Instantaneous\n\nThis is a ranged spell attack. Hit or miss, the shard then explodes, and the target and each creature within 5 feet of it make the save.\n\n**Higher-Level Slot:** +1d6 Cold damage per slot level above 1.',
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
                success: [Actions.damage(RandomExpressions.dice(1, 10), Piercing)],
                failure: [],
              },
            }),
            iceKnifeSave,
            Actions.select({
              area: {
                type: AreaShape.Sphere,
                radius: 5,
              },
              effects: [iceKnifeSave],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Identify = Abilities.defineAbility('spell/identify', {
  name: 'Identify',
  universal: false,
  tags: [Spell, Rank1, Divination, Bard, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Identify',
      description:
        '**Range:** Touch · **Components:** V, S, M (a pearl worth 100+ GP) · **Duration:** Instantaneous\n\nYou touch an object or a creature throughout the casting.',
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [
        Actions.choose([
          {
            label: 'Object',
            effects: [
              Actions.descriptive(
                "If it is a magic item or another magical object, you learn its properties and how to use them, whether it requires Attunement, and how many charges it has, if any. You learn whether any ongoing spells affect it and what they are. If a spell created it, you learn that spell's name."
              ),
            ],
          },
          {
            label: 'Creature',
            effects: [Actions.descriptive('You learn which ongoing spells, if any, currently affect it.')],
          },
        ]),
      ],
    }),
  ],
})

export const IllusoryScript = Abilities.defineAbility('spell/illusory-script', {
  name: 'Illusory Script',
  universal: false,
  tags: [Spell, Rank1, Illusion, Bard, Warlock, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Illusory Script',
      description:
        "**Range:** Touch · **Components:** S, M (ink worth 10+ GP, which the spell consumes) · **Duration:** 10 days\n\nYou write on parchment, paper, or another suitable material. To you and any creatures you designate when you cast the spell, the writing looks normal, seems to be in your hand, and means what you intended. To everyone else it looks like an unknown or magical script that can't be understood. Alternatively, the illusion can change the text's meaning, handwriting, and language, though the language must be one you know.\n\nIf the spell is dispelled, the original script and the illusion both disappear. A creature with Truesight can read the hidden message.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 minute',
      effects: [],
    }),
  ],
})

export const InflictWounds = Abilities.defineAbility('spell/inflict-wounds', {
  name: 'Inflict Wounds',
  universal: false,
  tags: [Spell, Rank1, Necromancy, Cleric],
  actions: [
    Actions.action({
      name: 'Inflict Wounds',
      description:
        '**Range:** Touch · **Components:** V, S · **Duration:** Instantaneous\n\n**Higher-Level Slot:** +1d10 damage per slot level above 1.',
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
                success: [Actions.damage(RandomExpressions.dice(2, 10), Necrotic)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Jump = Abilities.defineAbility('spell/jump', {
  name: 'Jump',
  universal: false,
  tags: [Spell, Rank1, Transmutation, Druid, Ranger, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Jump',
      description:
        "**Range:** Touch · **Components:** V, S, M (a grasshopper's hind leg)\n\nThe target must be willing.\n\n**Higher-Level Slot:** You can target one more creature per slot level above 1.",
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
            Actions.condition('Jump', {
              duration: ActionDurations.minutes(1),
              effects: [CharacterEffects.descriptive('Once on each of its turns, it can jump up to 30 feet by spending 10 feet of movement.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Longstrider = Abilities.defineAbility('spell/longstrider', {
  name: 'Longstrider',
  universal: false,
  tags: [Spell, Rank1, Transmutation, Bard, Druid, Ranger, Wizard],
  actions: [
    Actions.action({
      name: 'Longstrider',
      description:
        '**Range:** Touch · **Components:** V, S, M (a pinch of dirt)\n\n**Higher-Level Slot:** You can target one more creature per slot level above 1.',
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
            Actions.condition('Longstrider', {
              duration: ActionDurations.hours(1),
              effects: [Actions.bonus(MovementSpeed, 10)],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MageArmor = Abilities.defineAbility('spell/mage-armor', {
  name: 'Mage Armor',
  universal: false,
  tags: [Spell, Rank1, Abjuration, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Mage Armor',
      description:
        '**Range:** Touch · **Components:** V, S, M (a piece of cured leather)\n\nThe target must be willing and not wearing armor. Its base AC becomes 13 plus its Dexterity modifier. The spell ends early if it dons armor.',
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
            Actions.condition('Mage Armor', {
              duration: ActionDurations.hours(8),
              effects: [
                CharacterEffects.modifyCharacteristic(
                  PlayerCharacteristics.ArmorClass,
                  Attributes.modifier(Patches.set(NumericExpressions.sum([13, DexterityModifier.variable])), {
                    combinability: ArmorBase,
                  })
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const MagicMissile = Abilities.defineAbility('spell/magic-missile', {
  name: 'Magic Missile',
  universal: false,
  tags: [Spell, Rank1, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Magic Missile',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nYou create three darts of force, which always hit creatures you can see and all strike at the same time. Each target below is one dart.\n\n**Higher-Level Slot:** One more dart per slot level above 1.',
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
          targets: ['Enemy'],
          effects: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 4), 1]), Force)],
        }),
      ],
    }),
  ],
})

export const ProtectionFromEvilAndGood = Abilities.defineAbility('spell/protection-from-evil-and-good', {
  name: 'Protection from Evil and Good',
  universal: false,
  tags: [Spell, Rank1, Abjuration, Cleric, Druid, Paladin, Warlock, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Protection from Evil and Good',
      description:
        '**Range:** Touch · **Components:** V, S, M (a flask of Holy Water worth 25+ GP, which the spell consumes)\n\nThe target must be willing. The spell protects it against Aberrations, Celestials, Elementals, Fey, Fiends, and Undead.',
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
            Actions.condition('Protection from Evil and Good', {
              duration: upToTenMinutes,
              effects: [
                CharacterEffects.descriptive('Creatures of those types have Disadvantage on attack rolls against it.'),
                CharacterEffects.descriptive(
                  "They can't possess it or give it the [Charmed](condition-tag:charmed) or [Frightened](condition-tag:frightened) condition."
                ),
                CharacterEffects.descriptive(
                  'If one of them already possessed, Charmed, or Frightened it, it has Advantage on any new saving throw against that effect.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const PurifyFoodAndDrink = Abilities.defineAbility('spell/purify-food-and-drink', {
  name: 'Purify Food and Drink',
  universal: false,
  tags: [Spell, Rank1, Transmutation, Cleric, Druid, Paladin, Ritual],
  actions: [
    Actions.action({
      name: 'Purify Food and Drink',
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
          range: 10,
          area: {
            type: AreaShape.Sphere,
            radius: 5,
          },
          types: [TargetType.Object],
          effects: [Actions.descriptive('If it is nonmagical food or drink, you remove all poison and rot from it.')],
        }),
      ],
    }),
  ],
})

export const RayOfSickness = Abilities.defineAbility('spell/ray-of-sickness', {
  name: 'Ray of Sickness',
  universal: false,
  tags: [Spell, Rank1, Necromancy, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Ray of Sickness',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nThis is a ranged spell attack.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 1.',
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
                  Actions.damage(RandomExpressions.dice(2, 8), Poison),
                  Actions.condition(Poisoned, {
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
})

export const Sanctuary = Abilities.defineAbility('spell/sanctuary', {
  name: 'Sanctuary',
  universal: false,
  tags: [Spell, Rank1, Abjuration, Cleric],
  actions: [
    Actions.action({
      name: 'Sanctuary',
      description:
        "**Components:** V, S, M (a shard of glass from a mirror)\n\nThe spell doesn't protect against areas of effect. It ends if the warded creature makes an attack roll, casts a spell, or deals damage.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: 30,
          targets: AnyCreature,
          effects: [
            Actions.condition('Sanctuary', {
              duration: ActionDurations.minutes(1),
              effects: [
                CharacterEffects.descriptive(
                  'Any creature that targets it with an attack roll or a damaging spell must succeed on a Wisdom saving throw against your spell save DC, or either choose a new target or lose the attack or spell.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SearingSmite = Abilities.defineAbility('spell/searing-smite', {
  name: 'Searing Smite',
  universal: false,
  tags: [Spell, Rank1, Evocation, Paladin],
  actions: [
    Actions.action({
      name: 'Searing Smite',
      description:
        "**Range:** Self · **Components:** V\n\nYou cast this immediately after the hit. The extra damage is part of the attack's damage.\n\n**Higher-Level Slot:** +1d6 to all the damage per slot level above 1.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      trigger: smiteTrigger,
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(RandomExpressions.dice(1, 6), Fire),
          Actions.condition('Searing Smite', {
            duration: ActionDurations.minutes(1),
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnStart,
                effects: [
                  Actions.damage(RandomExpressions.dice(1, 6), Fire),
                  Actions.test({
                    offense: PlayerCharacteristics.SpellSaveDC,
                    defense: ConstitutionSave,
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
        ]),
      ],
    }),
  ],
})

export const Shield = Abilities.defineAbility('spell/shield', {
  name: 'Shield',
  universal: false,
  tags: [Spell, Rank1, Abjuration, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Shield',
      description:
        '**Components:** V, S · **Duration:** 1 round\n\nYou can also take this Reaction when *Magic Missile* targets you. The bonus to AC applies against the triggering attack too.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
      ],
      trigger: {
        event: TriggerEvent.HitByAttack,
      },
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Shield', {
            duration: untilStartOfYourNextTurn,
            effects: [Actions.bonus(ArmorClass, 5), CharacterEffects.descriptive('You take no damage from *Magic Missile*.')],
          }),
        ]),
      ],
    }),
  ],
})

export const ShieldOfFaith = Abilities.defineAbility('spell/shield-of-faith', {
  name: 'Shield of Faith',
  universal: false,
  tags: [Spell, Rank1, Abjuration, Cleric, Paladin, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Shield of Faith',
      description: '**Components:** V, S, M (a prayer scroll)',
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
          targets: AnyCreature,
          effects: [
            Actions.condition('Shield of Faith', {
              duration: upToTenMinutes,
              effects: [Actions.bonus(ArmorClass, 2)],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SilentImage = Abilities.defineAbility('spell/silent-image', {
  name: 'Silent Image',
  universal: false,
  tags: [Spell, Rank1, Illusion, Bard, Sorcerer, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Silent Image',
      description:
        '**Range:** 60 feet · **Components:** V, S, M (a bit of fleece)\n\nYou create the image of an object, a creature, or another visible phenomenon no larger than a 15-foot Cube at a spot within range. It is purely visual, with no sound, smell, or other sensory effect.\n\nThings pass through the image, so physical interaction reveals it as an illusion. A creature that takes the Study action to examine it recognizes the illusion with a successful Intelligence (Investigation) check against your spell save DC, and can then see through the image.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Silent Image', {
            duration: upToTenMinutes,
            actions: [
              Actions.action({
                name: 'Move the Image',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.descriptive(
                    'You move the image to any spot within range. You can alter its appearance as it moves so that its movements look natural, such as making a creature appear to walk.'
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

export const Sleep = Abilities.defineAbility('spell/sleep', {
  name: 'Sleep',
  universal: false,
  tags: [Spell, Rank1, Enchantment, Bard, Sorcerer, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Sleep',
      description:
        "**Components:** V, S, M (a pinch of sand or rose petals) · **Duration:** Concentration, up to 1 minute\n\nIt affects only creatures of your choice in the area. The spell also ends on a target if someone within 5 feet of it takes an action to shake it awake. Creatures that don't sleep, such as elves, or that have Immunity to the [Exhaustion](condition-tag:exhaustion) condition automatically succeed on saves against this spell.",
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
          targets: ['Enemy'],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Incapacitated, {
                    duration: [
                      Concentration,
                      ActionDurations.rounds(1, {
                        boundary: TurnBoundary.TurnEnd,
                        of: ActionRole.Bearer,
                      }),
                      ActionDurations.endsOn({
                        event: TriggerEvent.TakesDamage,
                      }),
                    ],
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.TurnEnd,
                        effects: [
                          Actions.test({
                            offense: PlayerCharacteristics.SpellSaveDC,
                            defense: WisdomSave,
                            defenderRolls: true,
                            outcomes: {
                              success: [
                                Actions.condition(Unconscious, {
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
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SpeakWithAnimals = Abilities.defineAbility('spell/speak-with-animals', {
  name: 'Speak with Animals',
  universal: false,
  tags: [Spell, Rank1, Divination, Bard, Druid, Ranger, Warlock, Ritual],
  actions: [
    Actions.action({
      name: 'Speak with Animals',
      description:
        '**Components:** V, S\n\nMost Beasts have little to say beyond survival and companionship. At minimum, a Beast can tell you about nearby locations and monsters, including whatever it has perceived within the past day.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Speak with Animals', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive('You can comprehend and verbally communicate with Beasts.'),
              CharacterEffects.descriptive("You can use any of the [Influence](ability:common/influence) action's skill options with them."),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const TashasHideousLaughter = Abilities.defineAbility('spell/tashas-hideous-laughter', {
  name: "Tasha's Hideous Laughter",
  universal: false,
  tags: [Spell, Rank1, Enchantment, Bard, Warlock, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: "Tasha's Hideous Laughter",
      description:
        "**Components:** V, S, M (a tart and a feather) · **Duration:** Concentration, up to 1 minute\n\nYou must be able to see the target. While affected, it laughs uncontrollably if it can laugh, and it can't end the [Prone](condition-tag:prone) condition on itself. It has Advantage on the save when damage triggers it.\n\n**Higher-Level Slot:** You can target one more creature per slot level above 1.",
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
          targets: ['Enemy'],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Incapacitated, {
                    duration: [
                      Concentration,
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
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.TakesDamage,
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
                  Actions.condition(Prone, {
                    duration: ActionDurations.while(Incapacitated),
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

export const TensersFloatingDisk = Abilities.defineAbility('spell/tensers-floating-disk', {
  name: "Tenser's Floating Disk",
  universal: false,
  tags: [Spell, Rank1, Conjuration, Wizard, Ritual],
  actions: [
    Actions.action({
      name: "Tenser's Floating Disk",
      description:
        '**Components:** V, S, M (a drop of mercury)\n\nThe disk is a horizontal plane of force, 3 feet in diameter and 1 inch thick, floating 3 feet above the ground. You must be able to see the space where it appears.\n\nThe spell ends if you are more than 100 feet from the disk, or if the disk holds more than 500 pounds, in which case everything on it falls to the ground.',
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
          duration: ActionDurations.hours(1),
          creature: Creatures.buildCreatureRecord({
            name: 'the disk',
            effects: [
              CharacterEffects.descriptive('It can hold up to 500 pounds.'),
              CharacterEffects.descriptive(
                'It is immobile while you are within 20 feet of it. If you move farther away, it follows to stay within 20 feet of you.'
              ),
              CharacterEffects.descriptive("It crosses uneven terrain, stairs, and slopes, but can't cross an elevation change of 10 feet or more."),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const ThunderousSmite = Abilities.defineAbility('spell/thunderous-smite', {
  name: 'Thunderous Smite',
  universal: false,
  tags: [Spell, Rank1, Evocation, Paladin],
  actions: [
    Actions.action({
      name: 'Thunderous Smite',
      description:
        "**Range:** Self · **Components:** V · **Duration:** Instantaneous\n\nYou cast this immediately after the hit. The extra damage is part of the attack's damage. The strike's thunder is audible within 300 feet of you.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 1.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      trigger: smiteTrigger,
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(RandomExpressions.dice(2, 6), Thunder),
          Actions.descriptive('If it is a creature:'),
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: StrengthSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.move(MovementType.Push, 10), Actions.condition(Prone)],
              failure: [],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const Thunderwave = Abilities.defineAbility('spell/thunderwave', {
  name: 'Thunderwave',
  universal: false,
  tags: [Spell, Rank1, Evocation, Bard, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Thunderwave',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nThe Cube originates from you. Unsecured objects entirely within it are pushed 10 feet away from you, and the boom is audible within 300 feet.\n\n**Higher-Level Slot:** +1d8 damage per slot level above 1.',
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
            type: AreaShape.Cube,
            size: 15,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(2, 8), Thunder), Actions.move(MovementType.Push, 10)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const UnseenServant = Abilities.defineAbility('spell/unseen-servant', {
  name: 'Unseen Servant',
  universal: false,
  tags: [Spell, Rank1, Conjuration, Bard, Warlock, Wizard, Ritual],
  actions: [
    Actions.action({
      name: 'Unseen Servant',
      description:
        '**Components:** V, S, M (a bit of string and of wood)\n\nYou create a mindless, shapeless, Medium force that performs simple tasks at your command. It appears on the ground.\n\nThe spell ends if the servant drops to 0 Hit Points, or if you command a task that would move it more than 60 feet away from you.',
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
          duration: ActionDurations.hours(1),
          creature: Creatures.buildCreatureRecord({
            name: 'the servant',
            characteristics: {
              [ArmorClass.id]: 10,
              [HitPoints.id]: 1,
              [Strength.id]: 2,
            },
            effects: [CharacterEffects.descriptive("It is [Invisible](condition-tag:invisible) and can't attack.")],
            actions: [
              Actions.action({
                name: 'Command the Servant',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.BonusActions,
                  },
                ],
                effects: [
                  Actions.on(ActionRole.Bearer, [
                    Actions.move(MovementType.Move, 15),
                    Actions.descriptive(
                      'It then interacts with an object. It can do simple tasks a human could, such as fetching things, cleaning, mending, folding clothes, lighting fires, serving food, and pouring drinks. It works at the task as best it can until done, then waits for your next command. You can do this once on each of your turns.'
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

export const WitchBolt = Abilities.defineAbility('spell/witch-bolt', {
  name: 'Witch Bolt',
  universal: false,
  tags: [Spell, Rank1, Evocation, Sorcerer, Warlock, Wizard, SpellCommon.Concentration],
  actions: [
    Actions.action({
      name: 'Witch Bolt',
      description:
        "**Components:** V, S, M (a twig struck by lightning)\n\nThis is a ranged spell attack. The arc of lightning lasts even if the attack misses. The spell ends if the target is ever outside the spell's range or has Total Cover from you.\n\n**Higher-Level Slot:** +1d12 to the initial damage per slot level above 1.",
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
                success: [Actions.damage(RandomExpressions.dice(2, 12), Lightning)],
                failure: [],
              },
            }),
            Actions.condition('Witch Bolt', {
              duration: upToOneMinute,
              actions: [
                Actions.action({
                  name: 'Sustain the Arc',
                  class: ActionClass.Action,
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.BonusActions,
                    },
                  ],
                  effects: [
                    Actions.damage(RandomExpressions.dice(1, 12), Lightning),
                    Actions.descriptive('You can do this on each of your later turns.'),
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

export const WrathfulSmite = Abilities.defineAbility('spell/wrathful-smite', {
  name: 'Wrathful Smite',
  universal: false,
  tags: [Spell, Rank1, Necromancy, Paladin],
  actions: [
    Actions.action({
      name: 'Wrathful Smite',
      description:
        "**Range:** Self · **Components:** V\n\nYou cast this immediately after the hit. The extra damage is part of the attack's damage.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 1.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'The attack used a Melee weapon or an Unarmed Strike and hit a creature.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(RandomExpressions.dice(1, 6), Necrotic),
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Frightened, {
                  duration: [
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
        ]),
      ],
    }),
  ],
})

export const AllRank1Spells = [
  Alarm,
  AnimalFriendship,
  ArmorOfAgathys,
  ArmsOfHadar,
  Bane,
  Bless,
  BurningHands,
  CharmPerson,
  ChromaticOrb,
  ColorSpray,
  Command,
  CompelledDuel,
  ComprehendLanguages,
  CreateOrDestroyWater,
  CureWounds,
  DetectEvilAndGood,
  DetectMagic,
  DetectPoisonAndDisease,
  DisguiseSelf,
  DissonantWhispers,
  DivineFavor,
  DivineSmite,
  EnsnaringStrike,
  Entangle,
  ExpeditiousRetreat,
  FaerieFire,
  FalseLife,
  FeatherFall,
  FindFamiliar,
  FogCloud,
  Goodberry,
  Grease,
  GuidingBolt,
  HailOfThorns,
  HealingWord,
  HellishRebuke,
  Heroism,
  Hex,
  HuntersMark,
  IceKnife,
  Identify,
  IllusoryScript,
  InflictWounds,
  Jump,
  Longstrider,
  MageArmor,
  MagicMissile,
  ProtectionFromEvilAndGood,
  PurifyFoodAndDrink,
  RayOfSickness,
  Sanctuary,
  SearingSmite,
  Shield,
  ShieldOfFaith,
  SilentImage,
  Sleep,
  SpeakWithAnimals,
  TashasHideousLaughter,
  TensersFloatingDisk,
  ThunderousSmite,
  Thunderwave,
  UnseenServant,
  WitchBolt,
  WrathfulSmite,
]
