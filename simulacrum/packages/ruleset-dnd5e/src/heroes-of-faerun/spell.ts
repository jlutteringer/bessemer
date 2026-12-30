import { Abilities, ActionDurations, Actions, Attributes, CharacterEffects, Creatures, Traits } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import {
  ActionRelation,
  ActionRole,
  ModifyTarget,
  MovementType,
  TargetType,
  TouchRange,
  TriggerEvent,
  TurnBoundary,
  TestDamage,
} from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { ResourceCostProps } from '@simulacrum/ruleset/resource-pool'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { TraitReference } from '@simulacrum/ruleset/trait'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Deafened, Incapacitated, Poisoned, Prone } from '@simulacrum/ruleset-dnd5e/condition'
import { Acid, Cold, Fire, Force, Lightning, Necrotic, Psychic, Radiant, Thunder } from '@simulacrum/ruleset-dnd5e/damage-type'
import { TemporaryHitPointResourcePool, HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import {
  Abjuration,
  AnyCreature,
  Conjuration,
  Enchantment,
  Evocation,
  Necromancy,
  Transmutation,
  untilStartOfYourNextTurn,
} from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import { FullCasterSlots, HalfCasterSlots, ThirdCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Bard, Cleric, Druid, Paladin, Ranger, Sorcerer, Warlock, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { Concentration } from '@simulacrum/ruleset-dnd5e/duration'

const { ConstitutionSave, DexteritySave, MovementSpeed, StrengthSave } = PlayerCharacteristics

const actionCost: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.Actions }]

const bonusActionCost: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.BonusActions }]

const reactionCost: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.Reactions }]

const halfSpeed = CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.multiply(0.5)))

const elementalChoice = Expressions.descriptive('your choice: Acid, Cold, Fire, Lightning, or Thunder', Fire) as Expression<DamageType>

const onYourLaterTurns = 'It is a later turn of yours.'

const oncePerTurn = 'A creature makes the save only once per turn.'

const PactMagic = 'trait:warlock/pact-magic' as TraitReference

export const CircleMagic = Abilities.defineAbility('circle-magic', {
  name: 'Circle Magic',
  description:
    'Several spellcasters channel their magic into one spell to enhance it. Any spell that is cast with a spell slot and has a casting time of an action, or of 1 minute or longer, can be cast as a Circle spell.\n\nThe primary caster makes every decision about the spell, provides its components, expends its slot, and maintains any Concentration it needs. Its effects originate from the primary caster. The usual rules for spellcasting apply otherwise.\n\n**Failure:** if the spell fails, nothing happens. No spell slot is expended and no Material component is consumed, but the casting must start over.',
  prerequisites: [
    Expressions.or([
      Traits.traitPrerequisite(FullCasterSlots),
      Traits.traitPrerequisite(HalfCasterSlots),
      Traits.traitPrerequisite(ThirdCasterSlots),
      Traits.traitPrerequisite(PactMagic),
    ]),
  ],
  actions: [
    Actions.action({
      name: 'Initiate a Circle Spell',
      class: ActionClass.Action,
      costs: actionCost,
      description:
        "You become the primary caster. Choose one Circle casting option, whose requirements must be met. You must maintain Concentration on the spell until its casting is complete. A Reaction triggered by casting a spell, such as Counterspell, is also triggered by this action.\n\nAt least one secondary caster must then contribute. A spell with a casting time of an action takes effect immediately after the last one does; you decide which one is the last. For a longer casting time, you and every secondary caster take the Magic action on each of your turns for the whole casting time and maintain Concentration, and the spell fails if anyone's Concentration is broken.\n\nYou can use only one option on a spell. If its description has a section on casting it as a Circle spell, you can use that instead of these:\n\n- **Augment:** the range of a spell with a range of at least 5 feet increases by 1,000 feet per secondary caster, up to an increase of 1 mile.\n- **Distribute:** you and all secondary casters can maintain Concentration on a spell that requires it. It lasts as long as at least one of you does.\n- **Expand:** one dimension of the spell's area of effect, such as a Sphere's radius or a Line's width or length, increases by 10 feet per secondary caster. Each of them must expend a spell slot.\n- **Prolong:** the duration of a spell that lasts 1 minute or longer increases by 1 hour with 1–3 secondary casters, 8 hours with 4–6, or 24 hours with 7 or more. Each of them must expend a spell slot.\n- **Safeguard:** part of the spell's area of effect is unaffected by it for the duration, and moves with the area. It is a number of 5-foot Cubes equal to your spellcasting ability modifier plus the number of secondary casters (minimum of 1), each contiguous with another.\n- **Supplant:** the minimum cost of one Material component that has a specified cost and is consumed decreases by 50 GP per secondary caster. Each of them must expend a spell slot of the spell's level or higher.\n\nSecondary casters expend those slots without an action, and keep them if the spell fails.",
    }),
    Actions.action({
      name: 'Contribute to a Circle Spell',
      class: ActionClass.Action,
      costs: actionCost,
      requirement: "You're within 30 feet of the primary caster, who initiated the spell and hasn't started their next turn.",
      description:
        'You lend your magic to the spell as a secondary caster, which takes the Spellcasting or Pact Magic feature. If the spell needs a spell slot from you, the DM can let an NPC expend limited uses of its spells of the same level or higher instead.',
    }),
  ],
})

export const AlustrielsMooncloak = Abilities.defineAbility('spell/alustriels-mooncloak', {
  name: "Alustriel's Mooncloak",
  universal: false,
  tags: [Spells.Spell, Spells.Rank5, Abjuration, Bard, Druid, Ranger, Wizard, Spells.Concentration],
  actions: [
    Actions.action({
      name: "Alustriel's Mooncloak",
      description: '**Components:** V, S, M (a moonstone worth 50+ GP)\n\nMoonlight fills a 20-foot Emanation originating from you with Dim Light.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Mooncloak', {
            duration: [Concentration, ActionDurations.minutes(1)],
            effects: [
              CharacterEffects.descriptive(
                'While in the Emanation, you and your allies have Half Cover and Resistance to Cold, Lightning, and Radiant damage.'
              ),
              CharacterEffects.descriptive('Using Liberation or Respite ends the spell immediately.'),
            ],
            actions: [
              Actions.action({
                name: 'Liberation',
                class: ActionClass.Reaction,
                costs: reactionCost,
                trigger: {
                  event: TriggerEvent.FailsTest,
                  tests: [SavingThrow],
                  requirement: 'The save was to avoid or end the Frightened, Grappled, or Restrained condition.',
                },
                effects: [Actions.descriptive('You succeed instead.'), Actions.expire()],
              }),
              Actions.action({
                name: 'Respite',
                class: ActionClass.Action,
                costs: actionCost,
                effects: [
                  Actions.select({
                    range: 20,
                    targets: [ActionRelation.Origin, ActionRelation.Ally],
                    effects: [
                      Actions.gainResource(
                        HitPointResourcePool,
                        NumericExpressions.sum([RandomExpressions.dice(4, 10), PlayerCharacteristics.SpellcastingModifier.variable])
                      ),
                    ],
                  }),
                  Actions.expire(),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Backlash = Abilities.defineAbility('spell/backlash', {
  name: 'Backlash',
  universal: false,
  tags: [Spells.Spell, Spells.Rank4, Abjuration, Bard, Sorcerer, Warlock, Wizard],
  actions: [
    Actions.action({
      name: 'Backlash',
      description:
        '**Range:** 60 feet · **Components:** V · **Duration:** Instantaneous\n\nThe save is optional, and only for a creature within range that dealt the damage.\n\n**Higher-Level Slot:** the damage reduction and the Force damage both increase by 1d6 per slot level above 4.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
      ],
      trigger: {
        event: TriggerEvent.TakesDamage,
      },
      effects: [
        Actions.modify(
          ModifyTarget.Damage,
          Actions.negative(NumericExpressions.sum([RandomExpressions.dice(4, 6), PlayerCharacteristics.SpellcastingModifier.variable]))
        ),
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.damage(RandomExpressions.dice(4, 6), Force)],
              failure: [Actions.damage(Actions.half(TestDamage))],
            },
          }),
        ]),
      ],
    }),
  ],
})

const riftAttacks = Actions.select({
  from: ActionRole.Bearer,
  range: 5,
  count: 2,
  repeats: true,
  types: [TargetType.Creature, TargetType.Object],
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellAttack,
      defense: PlayerCharacteristics.ArmorClass,
      outcomes: {
        success: [Actions.damage(RandomExpressions.dice(10, 6), Force)],
        failure: [],
      },
    }),
  ],
})

export const BladeOfDisaster = Abilities.defineAbility('spell/blade-of-disaster', {
  name: 'Blade of Disaster',
  universal: false,
  tags: [Spells.Spell, Spells.Rank9, Conjuration, Sorcerer, Warlock, Wizard, Spells.Concentration],
  actions: [
    Actions.action({
      name: 'Blade of Disaster',
      description:
        '**Components:** V, S\n\nYou create a blade-shaped planar rift, 3 feet long, that can harmlessly pass through any barrier, including a Wall of Force. You make up to two melee spell attacks with it, at the same target or different ones, and each is a Critical Hit on a roll of 18 or higher on the d20.',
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
          duration: [Concentration, ActionDurations.minutes(1)],
          creature: Creatures.buildCreatureRecord({
            name: 'the rift',
            actions: [
              Actions.action({
                name: 'Move and Strike',
                class: ActionClass.Action,
                costs: bonusActionCost,
                requirement: onYourLaterTurns,
                effects: [Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 60)]), riftAttacks],
              }),
            ],
          }),
          onCreate: [riftAttacks],
        }),
      ],
    }),
  ],
})

export const CacophonicShield = Abilities.defineAbility('spell/cacophonic-shield', {
  name: 'Cacophonic Shield',
  universal: false,
  tags: [Spells.Spell, Spells.Rank3, Evocation, Bard, Sorcerer, Wizard, Spells.Concentration],
  actions: [
    Actions.action({
      name: 'Cacophonic Shield',
      description:
        '**Components:** V, S\n\nReverberations fill a 10-foot Emanation around you. When you cast the spell, you can designate creatures that are unaffected by it.\n\n**Higher-Level Slot:** +1d6 damage per slot level above 3.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Cacophonic Shield', {
            duration: [Concentration, ActionDurations.minutes(10)],
            effects: [
              CharacterEffects.descriptive('You have Resistance to Thunder damage, and ranged attack rolls against you have Disadvantage.'),
              CharacterEffects.descriptive(
                `A creature also makes the save below when the Emanation enters its space and when it enters the Emanation. ${oncePerTurn}`
              ),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnEnd,
                subject: {
                  range: 10,
                },
                effects: [
                  Actions.on(ActionRole.Subject, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: ConstitutionSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.damage(RandomExpressions.dice(3, 6), Thunder),
                          Actions.condition(Deafened, {
                            duration: untilStartOfYourNextTurn,
                          }),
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

const constructEffects = Actions.choose([
  {
    label: 'Clockwork Force',
    effects: [
      Actions.select({
        from: ActionRole.Bearer,
        range: 5,
        types: [TargetType.Creature, TargetType.Object],
        effects: [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: DexteritySave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.damage(RandomExpressions.dice(3, 6), Force)],
              failure: [Actions.damage(Actions.half(TestDamage))],
            },
          }),
        ],
      }),
    ],
  },
  {
    label: 'Orderly Ward',
    effects: [
      Actions.select({
        from: ActionRole.Bearer,
        range: 5,
        effects: [
          Actions.gainResource(
            TemporaryHitPointResourcePool,
            NumericExpressions.sum([RandomExpressions.dice(1, 6), PlayerCharacteristics.SpellcastingModifier.variable])
          ),
        ],
      }),
    ],
  },
])

export const ConjureConstructs = Abilities.defineAbility('spell/conjure-constructs', {
  name: 'Conjure Constructs',
  universal: false,
  tags: [Spells.Spell, Spells.Rank3, Conjuration, Wizard, Spells.Concentration],
  actions: [
    Actions.action({
      name: 'Conjure Constructs',
      description:
        '**Components:** V, S, M (a brass cog)\n\nIntangible spirits appear as a Medium group of modrons or other Constructs in an unoccupied space you can see. You must be able to see the target of their effects.\n\n**Higher-Level Slot:** +1d6 damage and +1d6 Temporary Hit Points per slot level above 3.',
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
          duration: [Concentration, ActionDurations.minutes(10)],
          creature: Creatures.buildCreatureRecord({
            name: 'the spirits',
            effects: [
              CharacterEffects.descriptive(
                'When you move on your turn, you can also move the spirits up to 30 feet to an unoccupied space you can see.'
              ),
            ],
            actions: [
              Actions.action({
                name: 'Command the Spirits',
                class: ActionClass.Action,
                costs: actionCost,
                requirement: onYourLaterTurns,
                effects: [constructEffects],
              }),
            ],
          }),
          onCreate: [constructEffects],
        }),
      ],
    }),
  ],
})

export const DeathArmor = Abilities.defineAbility('spell/death-armor', {
  name: 'Death Armor',
  universal: false,
  tags: [Spells.Spell, Spells.Rank2, Necromancy, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Death Armor',
      description: '**Range:** Touch · **Components:** V, S, M (an onyx worth 50+ GP, which the spell consumes)',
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
            Actions.condition('Death Armor', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive('It has Advantage on Death Saving Throws.'),
                CharacterEffects.descriptive('The aura deals its damage only once per turn.'),
              ],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.HitByAttack,
                  source: {
                    tags: [Melee],
                  },
                  requirement: 'The attacker is within 5 feet.',
                  effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(2, 4), Necrotic)])],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const DeryansHelpfulHomunculi = Abilities.defineAbility('spell/deryans-helpful-homunculi', {
  name: "Deryan's Helpful Homunculi",
  universal: false,
  tags: [Spells.Spell, Spells.Rank2, Conjuration, Cleric, Wizard, Spells.Ritual],
  actions: [
    Actions.action({
      name: "Deryan's Helpful Homunculi",
      description:
        "**Range:** Self · **Components:** V, S, M (powdered gemstones worth 100+ GP, which the spell consumes, and one set of Artisan's Tools with which you have proficiency) · **Duration:** 8 hours\n\nYou summon a group of helpful spirits that appear as homunculi or another Construct of your choice. They are intangible and invulnerable, and count as proficient in Arcana and with the Artisan's Tools you used to cast the spell.\n\nIf you are crafting an item, they function as a single assistant, halving the crafting time.",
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

export const Dirge = Abilities.defineAbility('spell/dirge', {
  name: 'Dirge',
  universal: false,
  tags: [Spells.Spell, Spells.Rank6, Enchantment, Bard, Cleric, Spells.Concentration],
  actions: [
    Actions.action({
      name: 'Dirge',
      description:
        '**Components:** V\n\nDeathly power fills a 60-foot Emanation around you. When you cast the spell, you can designate creatures that are unaffected by it.\n\n**Casting as a [Circle Spell](ability:circle-magic):** this takes at least two secondary casters, and the spell fails unless each expends a level 4+ spell slot. The duration becomes Concentration, up to 10 minutes. A creature that fails the save also gains 1 Exhaustion level. While it has any Exhaustion levels, finishing a Long Rest neither restores its lost Hit Points nor reduces its Exhaustion level.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Dirge', {
            duration: [Concentration, ActionDurations.minutes(1)],
            effects: [
              CharacterEffects.descriptive("Any creature you didn't exempt can't regain Hit Points while in the Emanation."),
              CharacterEffects.descriptive(
                `Such a creature also makes the save below when the Emanation enters its space and when it enters the Emanation. ${oncePerTurn}`
              ),
              CharacterEffects.descriptive('A creature that succeeds on the save also has its Speed halved.'),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnEnd,
                subject: {
                  range: 60,
                },
                effects: [
                  Actions.on(ActionRole.Subject, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: ConstitutionSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [Actions.damage(RandomExpressions.dice(3, 10), Necrotic), Actions.condition(Prone)],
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

const doomtideSave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: PlayerCharacteristics.WisdomSave,
  defenderRolls: true,
  outcomes: {
    success: [
      Actions.damage(RandomExpressions.dice(5, 6), Psychic),
      Actions.condition('Doomtide', {
        duration: ActionDurations.rounds(1, {
          boundary: TurnBoundary.TurnEnd,
          of: ActionRole.Bearer,
        }),
        effects: [CharacterEffects.descriptive('It subtracts 1d6 from its saving throws.')],
      }),
    ],
    failure: [Actions.damage(Actions.half(TestDamage))],
  },
})

export const Doomtide = Abilities.defineAbility('spell/doomtide', {
  name: 'Doomtide',
  universal: false,
  tags: [Spells.Spell, Spells.Rank4, Conjuration, Bard, Cleric, Warlock, Spells.Concentration],
  actions: [
    Actions.action({
      name: 'Doomtide',
      description:
        "**Components:** V, S, M (soot and a dried eel)\n\nThe inky fog is magical Darkness, and it moves 10 feet away from you at the start of each of your turns. Strong wind, such as from Gust of Wind, disperses it and ends the spell.\n\nThe ongoing save is made when the fog moves into a creature's space, or when a creature enters the fog or ends its turn there. A creature makes the save only once per turn.\n\n**Casting as a [Circle Spell](ability:circle-magic):** this takes at least five secondary casters, and the spell fails unless each expends a level 3+ spell slot. You must also provide a string of three black pearls from Pandemonium, which the spell consumes. The range becomes 1 mile, and the spell lasts until dispelled, without Concentration. It ends early if any of its casters contributes to another casting of Doomtide as a Circle spell.",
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
          duration: [Concentration, ActionDurations.minutes(1)],
          immediateEffects: [doomtideSave],
          ongoingEffects: [doomtideSave],
        }),
      ],
    }),
  ],
})

export const ElminstersEffulgentSpheres = Abilities.defineAbility('spell/elminsters-effulgent-spheres', {
  name: "Elminster's Effulgent Spheres",
  universal: false,
  tags: [Spells.Spell, Spells.Rank6, Evocation, Druid, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: "Elminster's Effulgent Spheres",
      description:
        '**Components:** V, S, M (an opal worth 1,000+ GP)\n\nSix chromatic spheres orbit you, each represented by a stack. The spell ends early if you have none left.\n\n**Higher-Level Slot:** one more sphere per slot level above 6.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Effulgent Spheres', {
            duration: ActionDurations.hours(1),
            stacks: 6,
            actions: [
              Actions.action({
                name: 'Absorb Energy',
                class: ActionClass.Reaction,
                costs: reactionCost,
                trigger: {
                  event: TriggerEvent.TakesDamage,
                  damageTypes: [Acid, Cold, Fire, Lightning, Thunder],
                },
                effects: [
                  Actions.condition('Absorb Energy', {
                    duration: untilStartOfYourNextTurn,
                    effects: [CharacterEffects.descriptive("You have Resistance to the triggering damage's type, including against that damage.")],
                  }),
                  Actions.removeStacks(1),
                ],
              }),
              Actions.action({
                name: 'Energy Blast',
                class: ActionClass.Action,
                costs: bonusActionCost,
                effects: [
                  Actions.descriptive('This is a ranged spell attack, and it expends the sphere whether or not it hits.'),
                  Actions.select({
                    range: 120,
                    types: [TargetType.Creature, TargetType.Object],
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(RandomExpressions.dice(3, 6), elementalChoice)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                  Actions.removeStacks(1),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const ElminstersElusion = Abilities.defineAbility('spell/elminsters-elusion', {
  name: "Elminster's Elusion",
  universal: false,
  tags: [Spells.Spell, Spells.Rank2, Abjuration, Wizard, Spells.Concentration],
  actions: [
    Actions.action({
      name: "Elminster's Elusion",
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
          Actions.condition("Elminster's Elusion", {
            duration: [Concentration, ActionDurations.minutes(10)],
            effects: [
              CharacterEffects.descriptive('You have Advantage on saving throws against spells and magical effects.'),
              CharacterEffects.descriptive(
                'When you succeed on such a save and would normally take half as much damage, you take no damage instead.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

const shiningBolt = Actions.select({
  range: 120,
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellAttack,
      defense: PlayerCharacteristics.ArmorClass,
      outcomes: {
        success: [
          Actions.damage(
            NumericExpressions.sum([RandomExpressions.dice(4, 10), PlayerCharacteristics.SpellcastingModifier.variable]),
            Expressions.descriptive('your choice: Force or Radiant', Radiant) as Expression<DamageType>
          ),
        ],
        failure: [],
      },
    }),
  ],
})

export const HolyStarOfMystra = Abilities.defineAbility('spell/holy-star-of-mystra', {
  name: 'Holy Star of Mystra',
  universal: false,
  tags: [Spells.Spell, Spells.Rank8, Evocation, Cleric, Wizard, Spells.Concentration],
  actions: [
    Actions.action({
      name: 'Holy Star of Mystra',
      description:
        '**Components:** V, S\n\nA glowing mote hovers above you, shedding Bright Light in a 5-foot radius and Dim Light for another 5 feet. The bolt it unleashes is a ranged spell attack.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Holy Star', {
            duration: [Concentration, ActionDurations.minutes(1)],
            effects: [CharacterEffects.descriptive('You have Three-Quarters Cover.')],
            actions: [
              Actions.action({
                name: 'Shining Bolt',
                class: ActionClass.Action,
                costs: bonusActionCost,
                requirement: onYourLaterTurns,
                effects: [shiningBolt],
              }),
              Actions.action({
                name: 'Deflect Spell',
                class: ActionClass.Reaction,
                costs: reactionCost,
                requirement:
                  "You succeeded on a saving throw against a spell of level 7 or lower that targeted only you and didn't create an area of effect.",
                effects: [
                  Actions.descriptive(
                    "The spell is turned back on its caster, who makes a saving throw against it using the caster's own spell save DC."
                  ),
                ],
              }),
            ],
          }),
        ]),
        shiningBolt,
      ],
    }),
  ],
})

export const LaeralsSilverLance = Abilities.defineAbility('spell/laerals-silver-lance', {
  name: "Laeral's Silver Lance",
  universal: false,
  tags: [Spells.Spell, Spells.Rank3, Evocation, Cleric, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: "Laeral's Silver Lance",
      description:
        '**Components:** V, S, M (a silver pin worth 250+ GP) · **Duration:** Instantaneous\n\nThe energy forms a Line 120 feet long and 5 feet wide, and affects only creatures of your choice.\n\n**Higher-Level Slot:** +1d10 damage per slot level above 3.',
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
            length: 120,
            width: 5,
          },
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(3, 10), Force), Actions.condition(Prone)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SimbulsSynostodweomer = Abilities.defineAbility('spell/simbuls-synostodweomer', {
  name: "Simbul's Synostodweomer",
  universal: false,
  tags: [Spells.Spell, Spells.Rank7, Transmutation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: "Simbul's Synostodweomer",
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
            Actions.condition("Simbul's Synostodweomer", {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive(
                  "Whenever it casts a spell using a spell slot, it can immediately roll a number of its unexpended Hit Point Dice equal to the slot's level. It regains Hit Points equal to the total plus your spellcasting ability modifier, and those dice are expended."
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

const elementalPulse = Actions.select({
  area: {
    type: AreaShape.Sphere,
    radius: 15,
  },
  targets: [ActionRelation.Enemy],
  effects: [
    Actions.test({
      offense: PlayerCharacteristics.SpellSaveDC,
      defense: DexteritySave,
      defenderRolls: true,
      outcomes: {
        success: [Actions.damage(RandomExpressions.dice(2, 6), elementalChoice), Actions.condition(Prone)],
        failure: [Actions.damage(Actions.half(TestDamage))],
      },
    }),
  ],
})

export const SongalsElementalSuffusion = Abilities.defineAbility('spell/songals-elemental-suffusion', {
  name: "Songal's Elemental Suffusion",
  universal: false,
  tags: [Spells.Spell, Spells.Rank5, Transmutation, Druid, Sorcerer, Wizard, Spells.Concentration],
  actions: [
    Actions.action({
      name: "Songal's Elemental Suffusion",
      description:
        '**Components:** V, S, M (a pearl worth 100+ GP)\n\nWhen you cast the spell, choose Acid, Cold, Fire, Lightning, or Thunder for your Resistance. The pulse is an Emanation and affects only creatures of your choice.\n\n**Casting as a [Circle Spell](ability:circle-magic):** the spell fails unless each secondary caster expends a level 2+ spell slot. The casting time becomes 1 minute, and the duration becomes Concentration, up to 10 minutes. For each secondary caster, you can choose one additional creature, up to nine, which also gains the benefits of the spell for its duration.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Elemental Suffusion', {
            duration: [Concentration, ActionDurations.minutes(1)],
            effects: [
              CharacterEffects.descriptive('You have Resistance to the chosen damage type.'),
              CharacterEffects.descriptive('You have a Fly Speed of 30 feet and can hover.'),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnStart,
                effects: [elementalPulse],
              }),
            ],
          }),
        ]),
        elementalPulse,
      ],
    }),
  ],
})

export const SpellfireFlare = Abilities.defineAbility('spell/spellfire-flare', {
  name: 'Spellfire Flare',
  universal: false,
  tags: [Spells.Spell, Spells.Rank1, Evocation, Sorcerer, Wizard],
  actions: [
    Actions.action({
      name: 'Spellfire Flare',
      description:
        '**Components:** V, S · **Duration:** Instantaneous\n\nThis is a ranged spell attack. The target gains no benefit from Half Cover or Three-Quarters Cover against it.\n\n**Higher-Level Slot:** one more blast per slot level above 1, each at the same target or a different one, with a separate attack roll.',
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
          types: [TargetType.Creature, TargetType.Object],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellAttack,
              defense: PlayerCharacteristics.ArmorClass,
              outcomes: {
                success: [Actions.damage(RandomExpressions.dice(2, 10), Radiant)],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

const spellfireStormSave = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: ConstitutionSave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.damage(RandomExpressions.dice(4, 10), Radiant)],
    failure: [Actions.damage(Actions.half(TestDamage))],
  },
})

export const SpellfireStorm = Abilities.defineAbility('spell/spellfire-storm', {
  name: 'Spellfire Storm',
  universal: false,
  tags: [Spells.Spell, Spells.Rank4, Evocation, Sorcerer, Wizard, Spells.Concentration],
  actions: [
    Actions.action({
      name: 'Spellfire Storm',
      description:
        "**Components:** V, S\n\nThe pillar is a Cylinder with a 20-foot radius and a height of 20 feet, filled with Bright Light. When you cast the spell, you can designate creatures that are unaffected by it.\n\nThe ongoing save is made when a creature enters the Cylinder for the first time on a turn or ends its turn there. A creature makes the save only once per turn.\n\nWhenever a creature in the Cylinder casts a spell, it makes a Constitution saving throw. On a failed save, the spell dissipates with no effect and the action, Bonus Action, or Reaction used to cast it is wasted, but any spell slot isn't expended.\n\n**Casting as a [Circle Spell](ability:circle-magic):** the spell fails unless each secondary caster expends a level 3+ spell slot. You must also provide a blue star sapphire worth 25,000+ GP, which the spell consumes. The range becomes 1 mile, and the spell no longer requires Concentration. It ends early if any of its casters contributes to another casting of Spellfire Storm as a Circle spell. The number of secondary casters sets the Cylinder's radius and height, and the duration:\n\n- **1–3:** 40 feet each, 1 hour\n- **4–6:** 60 feet each, 8 hours\n- **7 or more:** 100 feet each, 24 hours\n\n**Higher-Level Slot:** +1d10 damage per slot level above 4.",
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
          range: 60,
          area: {
            type: AreaShape.Cylinder,
            radius: 20,
            height: 20,
          },
          duration: [Concentration, ActionDurations.minutes(1)],
          immediateEffects: [spellfireStormSave],
          ongoingEffects: [spellfireStormSave],
        }),
      ],
    }),
  ],
})

export const SylunesViper = Abilities.defineAbility('spell/sylunes-viper', {
  name: "Syluné's Viper",
  universal: false,
  tags: [Spells.Spell, Spells.Rank3, Conjuration, Druid, Wizard],
  actions: [
    Actions.action({
      name: "Syluné's Viper",
      description:
        '**Components:** V, S, M (a snake fang)\n\nA spectral snake encircles your body. The spell ends early if you have no Temporary Hit Points left.\n\n**Higher-Level Slot:** +5 Temporary Hit Points and +1d6 Venomous Bite damage per slot level above 3.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(TemporaryHitPointResourcePool, 15),
          Actions.condition("Syluné's Viper", {
            duration: ActionDurations.hours(1),
            effects: [CharacterEffects.descriptive('You have a Climb Speed equal to your Speed.')],
            actions: [
              Actions.action({
                name: 'Venomous Bite',
                class: ActionClass.Action,
                costs: actionCost,
                effects: [
                  Actions.descriptive('This is a ranged spell attack.'),
                  Actions.select({
                    range: 50,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [
                            Actions.damage(RandomExpressions.dice(1, 6), Force),
                            Actions.condition(Poisoned, {
                              duration: untilStartOfYourNextTurn,
                            }),
                            Actions.condition(Incapacitated, {
                              duration: ActionDurations.while(Poisoned),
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
        ]),
      ],
    }),
  ],
})

export const Wardaway = Abilities.defineAbility('spell/wardaway', {
  name: 'Wardaway',
  universal: false,
  tags: [Spells.Spell, Spells.Rank1, Abjuration, Bard, Cleric, Paladin, Wizard],
  actions: [
    Actions.action({
      name: 'Wardaway',
      description:
        '**Components:** V, S, M (a miniature clay hand) · **Duration:** Instantaneous\n\nConstructs and Undead automatically succeed on the save.\n\n**Higher-Level Slot:** +2d4 damage per slot level above 1.',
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
                  Actions.damage(RandomExpressions.dice(2, 4), Force),
                  Actions.condition('Disoriented', {
                    duration: untilStartOfYourNextTurn,
                    effects: [halfSpeed, CharacterEffects.descriptive('On its next turn, it can take an action or a Bonus Action, but not both.')],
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

export const AllFaerunSpells = [
  AlustrielsMooncloak,
  Backlash,
  BladeOfDisaster,
  CacophonicShield,
  ConjureConstructs,
  DeathArmor,
  DeryansHelpfulHomunculi,
  Dirge,
  Doomtide,
  ElminstersEffulgentSpheres,
  ElminstersElusion,
  HolyStarOfMystra,
  LaeralsSilverLance,
  SimbulsSynostodweomer,
  SongalsElementalSuffusion,
  SpellfireFlare,
  SpellfireStorm,
  SylunesViper,
  Wardaway,
]

export const AllFaerunSpellEntities: Array<RulesetEntity> = [CircleMagic, ...AllFaerunSpells]
