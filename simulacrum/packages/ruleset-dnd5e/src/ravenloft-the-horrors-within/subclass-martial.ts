import { Abilities, ActionDurations, Actions, CharacterEffects, Loadout, ResourcePools, Traits, Attributes } from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { ActionRelation, ActionRole, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { Melee } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import * as Ranger from '@simulacrum/ruleset-dnd5e/class/class-ranger'
import * as Rogue from '@simulacrum/ruleset-dnd5e/class/class-rogue'
import { Frightened } from '@simulacrum/ruleset-dnd5e/condition'
import { Force, Necrotic } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { BonusActions, Reactions } from '@simulacrum/ruleset-dnd5e/action-economy'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as SkillProficiency from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import * as ArtisansTools from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import * as Tool from '@simulacrum/ruleset-dnd5e/tag/tool'
import { DiceSet, DragonchessSet, ThreeDragonAnteSet } from '@simulacrum/ruleset-dnd5e/tag/tool'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'

const { ArmorClass, ConstitutionSave, DexterityModifier, RogueLevel, WisdomModifier, WisdomSave } = PlayerCharacteristics

// ---------------------------------------------------------------------------------------------------------------------
// Hollow Warden (Ranger)

const AtLeastOneWisdom = NumericExpressions.max([1, WisdomModifier.variable])

export const HollowWardenSpells = Traits.defineTrait('ranger/hollow-warden-spells', {
  name: 'Hollow Warden Spells',
  description:
    'You always have these spells prepared: Wrathful Smite, then Alter Self (Ranger level 5), Phantom Steed (level 9), Dominate Beast (level 13), and Steel Wind Strike (level 17).',
  effects: [
    CharacterEffects.gainAbility(Spells.WrathfulSmite, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level5), [CharacterEffects.gainAbility(Spells.AlterSelf, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level9), [CharacterEffects.gainAbility(Spells.PhantomSteed, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level13), [CharacterEffects.gainAbility(Spells.DominateBeast, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level17), [CharacterEffects.gainAbility(Spells.SteelWindStrike, null)]),
  ],
})

export const WrathOfTheWild = Abilities.defineAbility('ranger/wrath-of-the-wild', {
  name: 'Wrath of the Wild',
  universal: false,
  actions: [
    Actions.action({
      name: 'Transform',
      description:
        'You sprout unnatural growths, or your shadow twists around you. The transformation ends early if you have the Incapacitated condition, if you die, or if you end it (no action required).',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: BonusActions,
        },
        {
          cost: 1,
          resource: Ranger.FavoredEnemy.resource,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Wrath of the Wild', {
            duration: ActionDurations.minutes(1),
            effects: [Actions.bonus(ArmorClass, 1)],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnStart,
                effects: [
                  Actions.select({
                    area: {
                      type: AreaShape.Sphere,
                      radius: 10,
                    },
                    targets: [ActionRelation.Enemy],
                    count: Maths.Infinity,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellSaveDC,
                        defense: WisdomSave,
                        defenderRolls: true,
                        outcomes: {
                          success: [
                            Actions.condition(Frightened, {
                              duration: Spells.untilStartOfYourNextTurn,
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
            actions: [
              Actions.action({
                name: 'Prowling Retribution',
                description: 'You make an **Opportunity Attack** against the creature that dealt the damage.',
                class: ActionClass.Reaction,
                costs: [
                  {
                    cost: 1,
                    resource: Reactions,
                  },
                ],
                trigger: {
                  event: TriggerEvent.TakesDamage,
                  subject: {
                    targets: [ActionRelation.Origin, ActionRelation.Ally],
                  },
                  object: {
                    targets: [ActionRelation.Ally, ActionRelation.Enemy],
                    range: 5,
                  },
                  requirement: 'The creature that dealt the damage is within 5 feet of you, and you can see it.',
                },
                effects: [
                  Actions.on(ActionRole.Object, [
                    Actions.useAttack({
                      tags: [Melee],
                    }),
                  ]),
                ],
              }),
            ],
          }),
        ]),
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 10,
          },
          targets: [ActionRelation.Enemy],
          count: Maths.Infinity,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Frightened, {
                    duration: Spells.untilStartOfYourNextTurn,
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

export const HungeringStrike = Abilities.defineAbility('ranger/hungering-might', {
  name: 'Hungering Might',
  description: 'You can regain Hit Points this way only once per turn.',
  universal: false,
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      requirement: 'You are transformed by Wrath of the Wild, and are Bloodied when you hit.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(1, 10), WisdomModifier.variable])),
        ]),
      ],
    }),
  ],
})

export const HungeringMight = Traits.defineTrait('ranger/hungering-might', {
  name: 'Hungering Might',
  effects: [
    CharacterEffects.modifyCharacteristic(ConstitutionSave, Attributes.modifier(Patches.sum(AtLeastOneWisdom))),
    CharacterEffects.gainAbility(HungeringStrike),
  ],
})

export const RotAndViolence = Traits.defineTrait('ranger/rot-and-violence', {
  name: 'Rot and Violence',
  description:
    'Your **Wrath of the Wild** gives a +2 bonus to AC, and gains two benefits: **Menacing Aura**, which keeps creatures that fail the save against your Unnerving Aura from regaining Hit Points or taking Reactions, and **Strangling Roots**, which adds a mastery property to your weapon attacks.',
  effects: [
    CharacterEffects.modifyAbility(
      WrathOfTheWild,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Transform',
              description:
                'You sprout unnatural growths, or your shadow twists around you. The transformation ends early if you have the Incapacitated condition, if you die, or if you end it (no action required).',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: BonusActions,
                },
                {
                  cost: 1,
                  resource: Ranger.FavoredEnemy.resource,
                },
              ],
              effects: [
                Actions.on(ActionRole.Self, [
                  Actions.condition('Wrath of the Wild', {
                    duration: ActionDurations.minutes(1),
                    effects: [
                      Actions.bonus(ArmorClass, 2),
                      CharacterEffects.descriptive(
                        "**Strangling Roots:** when you hit a creature with an attack roll using a weapon, you can activate the **Sap** or **Slow** mastery property in addition to a different mastery property you're using with that weapon."
                      ),
                    ],
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.TurnStart,
                        effects: [
                          Actions.select({
                            area: {
                              type: AreaShape.Sphere,
                              radius: 10,
                            },
                            targets: [ActionRelation.Enemy],
                            count: Maths.Infinity,
                            effects: [
                              Actions.test({
                                offense: PlayerCharacteristics.SpellSaveDC,
                                defense: WisdomSave,
                                defenderRolls: true,
                                outcomes: {
                                  success: [
                                    Actions.condition(Frightened, {
                                      duration: Spells.untilStartOfYourNextTurn,
                                    }),
                                    Actions.condition('Menacing Aura', {
                                      duration: Spells.untilStartOfYourNextTurn,
                                      effects: [CharacterEffects.descriptive("It can't regain Hit Points or take Reactions.")],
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
                    actions: [
                      Actions.action({
                        name: 'Prowling Retribution',
                        description: 'You make an **Opportunity Attack** against the creature that dealt the damage.',
                        class: ActionClass.Reaction,
                        costs: [
                          {
                            cost: 1,
                            resource: Reactions,
                          },
                        ],
                        trigger: {
                          event: TriggerEvent.TakesDamage,
                          subject: {
                            targets: [ActionRelation.Origin, ActionRelation.Ally],
                          },
                          object: {
                            targets: [ActionRelation.Ally, ActionRelation.Enemy],
                            range: 5,
                          },
                          requirement: 'The creature that dealt the damage is within 5 feet of you, and you can see it.',
                        },
                        effects: [
                          Actions.on(ActionRole.Object, [
                            Actions.useAttack({
                              tags: [Melee],
                            }),
                          ]),
                        ],
                      }),
                    ],
                  }),
                ]),
                Actions.select({
                  area: {
                    type: AreaShape.Sphere,
                    radius: 10,
                  },
                  targets: [ActionRelation.Enemy],
                  count: Maths.Infinity,
                  effects: [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: WisdomSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.condition(Frightened, {
                            duration: Spells.untilStartOfYourNextTurn,
                          }),
                          Actions.condition('Menacing Aura', {
                            duration: Spells.untilStartOfYourNextTurn,
                            effects: [CharacterEffects.descriptive("It can't regain Hit Points or take Reactions.")],
                          }),
                        ],
                        failure: [],
                      },
                    }),
                  ],
                }),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const HollowWarden = Traits.defineTrait('ranger/hollow-warden', {
  name: 'Hollow Warden',
  description: 'A merciless guardian who draws on the might of **ancient wild terrors** and takes on their monstrous form.',
  tags: [Ranger.RangerSubclass],
  effects: [
    CharacterEffects.gainTrait(HollowWardenSpells),
    CharacterEffects.gainAbility(WrathOfTheWild),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level7), [CharacterEffects.gainTrait(HungeringMight)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level11), [CharacterEffects.gainTrait(RotAndViolence)]),
  ],
})

export const AncientMight = Abilities.defineAbility('ranger/ancient-might', {
  name: 'Ancient Might',
  prerequisites: [Traits.traitPrerequisite(HollowWarden), Traits.traitPrerequisite(Ranger.Level15)],
  effects: [CharacterEffects.descriptive('**Timeless:** you have **Immunity** to the [Exhaustion](condition-tag:exhaustion) condition.')],
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      requirement: 'The target has the Frightened condition.',
      effects: [Actions.on(ActionRole.Object, [Actions.damage(WisdomModifier.variable)])],
    }),
  ],
  actions: [
    Actions.action({
      name: 'Persistent Wrath',
      description: 'You can restore your use of this by expending a level 4+ spell slot (no action required).',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
      trigger: {
        event: TriggerEvent.TakesDamage,
        requirement: "You are transformed by Wrath of the Wild, and the damage reduces you to 0 Hit Points and doesn't kill you outright.",
      },
      effects: [Actions.descriptive('Your Hit Points instead change to a number equal to **twice your Ranger level**.')],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Phantom (Rogue)

export const WhispersOfTheDeadLoadout = Loadout.defineLoadoutType('rogue/whispers-of-the-dead', {
  name: 'Whispers of the Dead',
  description: 'Whenever you finish a Short or Long Rest, you can replace this proficiency with another skill or tool proficiency that you lack.',
})

export const Acrobatics = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/acrobatics', {
  name: 'Acrobatics',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Acrobatics))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Acrobatics,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Acrobatics**.'),
  ],
})

export const AnimalHandling = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/animal-handling', {
  name: 'Animal Handling',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.AnimalHandling))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.AnimalHandling,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Animal Handling**.'),
  ],
})

export const Arcana = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/arcana', {
  name: 'Arcana',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Arcana))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Arcana,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Arcana**.'),
  ],
})

export const Athletics = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/athletics', {
  name: 'Athletics',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Athletics))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Athletics,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Athletics**.'),
  ],
})

export const Deception = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/deception', {
  name: 'Deception',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Deception))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Deception,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Deception**.'),
  ],
})

export const History = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/history', {
  name: 'History',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.History))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.History,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **History**.'),
  ],
})

export const Insight = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/insight', {
  name: 'Insight',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Insight))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Insight,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Insight**.'),
  ],
})

export const Intimidation = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/intimidation', {
  name: 'Intimidation',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Intimidation))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Intimidation,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Intimidation**.'),
  ],
})

export const Investigation = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/investigation', {
  name: 'Investigation',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Investigation))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Investigation,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Investigation**.'),
  ],
})

export const Medicine = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/medicine', {
  name: 'Medicine',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Medicine))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Medicine,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Medicine**.'),
  ],
})

export const Nature = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/nature', {
  name: 'Nature',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Nature))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Nature,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Nature**.'),
  ],
})

export const Perception = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/perception', {
  name: 'Perception',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Perception))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Perception,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Perception**.'),
  ],
})

export const Performance = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/performance', {
  name: 'Performance',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Performance))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Performance,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Performance**.'),
  ],
})

export const Persuasion = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/persuasion', {
  name: 'Persuasion',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Persuasion))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Persuasion,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Persuasion**.'),
  ],
})

export const Religion = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/religion', {
  name: 'Religion',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Religion))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Religion,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Religion**.'),
  ],
})

export const SleightOfHand = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/sleight-of-hand', {
  name: 'Sleight of Hand',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.SleightOfHand))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SleightOfHand,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Sleight of Hand**.'),
  ],
})

export const Stealth = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/stealth', {
  name: 'Stealth',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Stealth))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Stealth,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Stealth**.'),
  ],
})

export const Survival = Abilities.defineAbility('rogue/whispers-of-the-dead/skill-proficiency/survival', {
  name: 'Survival',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiency.Survival))],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Survival,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
    CharacterEffects.descriptive('You have proficiency with **Survival**.'),
  ],
})

export const AlchemistsSupplies = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/alchemists-supplies', {
  name: "Alchemist's Supplies",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.AlchemistsSupplies))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Alchemist's Supplies**.")],
})

export const BrewersSupplies = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/brewers-supplies', {
  name: "Brewer's Supplies",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.BrewersSupplies))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Brewer's Supplies**.")],
})

export const CalligraphersSupplies = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/calligraphers-supplies', {
  name: "Calligrapher's Supplies",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CalligraphersSupplies))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Calligrapher's Supplies**.")],
})

export const CarpentersTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/carpenters-tools', {
  name: "Carpenter's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CarpentersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Carpenter's Tools**.")],
})

export const CartographersTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/cartographers-tools', {
  name: "Cartographer's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CartographersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Cartographer's Tools**.")],
})

export const CobblersTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/cobblers-tools', {
  name: "Cobbler's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CobblersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Cobbler's Tools**.")],
})

export const CooksUtensils = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/cooks-utensils', {
  name: "Cook's Utensils",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CooksUtensils))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Cook's Utensils**.")],
})

export const GlassblowersTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/glassblowers-tools', {
  name: "Glassblower's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.GlassblowersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Glassblower's Tools**.")],
})

export const JewelersTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/jewelers-tools', {
  name: "Jeweler's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.JewelersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Jeweler's Tools**.")],
})

export const LeatherworkersTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/leatherworkers-tools', {
  name: "Leatherworker's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.LeatherworkersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Leatherworker's Tools**.")],
})

export const MasonsTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/masons-tools', {
  name: "Mason's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.MasonsTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Mason's Tools**.")],
})

export const PaintersSupplies = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/painters-supplies', {
  name: "Painter's Supplies",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.PaintersSupplies))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Painter's Supplies**.")],
})

export const PottersTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/potters-tools', {
  name: "Potter's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.PottersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Potter's Tools**.")],
})

export const SmithsTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/smiths-tools', {
  name: "Smith's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.SmithsTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Smith's Tools**.")],
})

export const TinkersTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/tinkers-tools', {
  name: "Tinker's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.TinkersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Tinker's Tools**.")],
})

export const WeaversTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/weavers-tools', {
  name: "Weaver's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.WeaversTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Weaver's Tools**.")],
})

export const WoodcarversTools = Abilities.defineAbility('rogue/whispers-of-the-dead/artisans-tools/woodcarvers-tools', {
  name: "Woodcarver's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.WoodcarversTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Woodcarver's Tools**.")],
})

export const DisguiseKit = Abilities.defineAbility('rogue/whispers-of-the-dead/tool/disguise-kit', {
  name: 'Disguise Kit',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.DisguiseKit))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Disguise Kit**.')],
})

export const ForgeryKit = Abilities.defineAbility('rogue/whispers-of-the-dead/tool/forgery-kit', {
  name: 'Forgery Kit',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.ForgeryKit))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Forgery Kit**.')],
})

export const HerbalismKit = Abilities.defineAbility('rogue/whispers-of-the-dead/tool/herbalism-kit', {
  name: 'Herbalism Kit',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.HerbalismKit))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Herbalism Kit**.')],
})

export const NavigatorsTools = Abilities.defineAbility('rogue/whispers-of-the-dead/tool/navigators-tools', {
  name: "Navigator's Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.NavigatorsTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Navigator's Tools**.")],
})

export const PoisonersKit = Abilities.defineAbility('rogue/whispers-of-the-dead/tool/poisoners-kit', {
  name: "Poisoner's Kit",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.PoisonersKit))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Poisoner's Kit**.")],
})

export const ThievesTools = Abilities.defineAbility('rogue/whispers-of-the-dead/tool/thieves-tools', {
  name: "Thieves' Tools",
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.ThievesTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Thieves' Tools**.")],
})

export const Dice = Abilities.defineAbility('rogue/whispers-of-the-dead/gaming-set/dice', {
  name: 'Dice',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(DiceSet))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Dice**.')],
})

export const Dragonchess = Abilities.defineAbility('rogue/whispers-of-the-dead/gaming-set/dragonchess', {
  name: 'Dragonchess',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(DragonchessSet))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Dragonchess**.')],
})

export const PlayingCards = Abilities.defineAbility('rogue/whispers-of-the-dead/gaming-set/playing-cards', {
  name: 'Playing Cards',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.PlayingCards))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Playing Cards**.')],
})

export const ThreeDragonAnte = Abilities.defineAbility('rogue/whispers-of-the-dead/gaming-set/three-dragon-ante', {
  name: 'Three-Dragon Ante',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ThreeDragonAnteSet))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Three-Dragon Ante**.')],
})

export const Bagpipes = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/bagpipes', {
  name: 'Bagpipes',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.Bagpipes))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Bagpipes**.')],
})

export const Drum = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/drum', {
  name: 'Drum',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.Drum))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Drum**.')],
})

export const Dulcimer = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/dulcimer', {
  name: 'Dulcimer',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.Dulcimer))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Dulcimer**.')],
})

export const Flute = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/flute', {
  name: 'Flute',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.Flute))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Flute**.')],
})

export const Horn = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/horn', {
  name: 'Horn',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.Horn))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Horn**.')],
})

export const Lute = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/lute', {
  name: 'Lute',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.Lute))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Lute**.')],
})

export const Lyre = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/lyre', {
  name: 'Lyre',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.Lyre))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Lyre**.')],
})

export const PanFlute = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/pan-flute', {
  name: 'Pan Flute',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.PanFlute))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Pan Flute**.')],
})

export const Shawm = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/shawm', {
  name: 'Shawm',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.Shawm))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Shawm**.')],
})

export const Viol = Abilities.defineAbility('rogue/whispers-of-the-dead/musical-instrument/viol', {
  name: 'Viol',
  universal: false,
  loadout: WhispersOfTheDeadLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tool.Viol))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Viol**.')],
})

const WhisperedProficiencies = [
  Acrobatics,
  AnimalHandling,
  Arcana,
  Athletics,
  Deception,
  History,
  Insight,
  Intimidation,
  Investigation,
  Medicine,
  Nature,
  Perception,
  Performance,
  Persuasion,
  Religion,
  SleightOfHand,
  Stealth,
  Survival,
  AlchemistsSupplies,
  BrewersSupplies,
  CalligraphersSupplies,
  CarpentersTools,
  CartographersTools,
  CobblersTools,
  CooksUtensils,
  GlassblowersTools,
  JewelersTools,
  LeatherworkersTools,
  MasonsTools,
  PaintersSupplies,
  PottersTools,
  SmithsTools,
  TinkersTools,
  WeaversTools,
  WoodcarversTools,
  DisguiseKit,
  ForgeryKit,
  HerbalismKit,
  NavigatorsTools,
  PoisonersKit,
  ThievesTools,
  Dice,
  Dragonchess,
  PlayingCards,
  ThreeDragonAnte,
  Bagpipes,
  Drum,
  Dulcimer,
  Flute,
  Horn,
  Lute,
  Lyre,
  PanFlute,
  Shawm,
  Viol,
]

export const WhispersOfTheDead = Traits.defineTrait('rogue/whispers-of-the-dead', {
  name: 'Whispers of the Dead',
  description:
    'A ghostly presence shares its knowledge with you. Whenever you finish a Short or Long Rest, you can choose one skill or tool proficiency that you lack and gain it, until you use this benefit again to choose a different one.',
  effects: [
    CharacterEffects.gainLoadoutSlot(WhispersOfTheDeadLoadout, {}),
    CharacterEffects.gainAbility(Acrobatics),
    CharacterEffects.gainAbility(AnimalHandling),
    CharacterEffects.gainAbility(Arcana),
    CharacterEffects.gainAbility(Athletics),
    CharacterEffects.gainAbility(Deception),
    CharacterEffects.gainAbility(History),
    CharacterEffects.gainAbility(Insight),
    CharacterEffects.gainAbility(Intimidation),
    CharacterEffects.gainAbility(Investigation),
    CharacterEffects.gainAbility(Medicine),
    CharacterEffects.gainAbility(Nature),
    CharacterEffects.gainAbility(Perception),
    CharacterEffects.gainAbility(Performance),
    CharacterEffects.gainAbility(Persuasion),
    CharacterEffects.gainAbility(Religion),
    CharacterEffects.gainAbility(SleightOfHand),
    CharacterEffects.gainAbility(Stealth),
    CharacterEffects.gainAbility(Survival),
    CharacterEffects.gainAbility(AlchemistsSupplies),
    CharacterEffects.gainAbility(BrewersSupplies),
    CharacterEffects.gainAbility(CalligraphersSupplies),
    CharacterEffects.gainAbility(CarpentersTools),
    CharacterEffects.gainAbility(CartographersTools),
    CharacterEffects.gainAbility(CobblersTools),
    CharacterEffects.gainAbility(CooksUtensils),
    CharacterEffects.gainAbility(GlassblowersTools),
    CharacterEffects.gainAbility(JewelersTools),
    CharacterEffects.gainAbility(LeatherworkersTools),
    CharacterEffects.gainAbility(MasonsTools),
    CharacterEffects.gainAbility(PaintersSupplies),
    CharacterEffects.gainAbility(PottersTools),
    CharacterEffects.gainAbility(SmithsTools),
    CharacterEffects.gainAbility(TinkersTools),
    CharacterEffects.gainAbility(WeaversTools),
    CharacterEffects.gainAbility(WoodcarversTools),
    CharacterEffects.gainAbility(DisguiseKit),
    CharacterEffects.gainAbility(ForgeryKit),
    CharacterEffects.gainAbility(HerbalismKit),
    CharacterEffects.gainAbility(NavigatorsTools),
    CharacterEffects.gainAbility(PoisonersKit),
    CharacterEffects.gainAbility(ThievesTools),
    CharacterEffects.gainAbility(Dice),
    CharacterEffects.gainAbility(Dragonchess),
    CharacterEffects.gainAbility(PlayingCards),
    CharacterEffects.gainAbility(ThreeDragonAnte),
    CharacterEffects.gainAbility(Bagpipes),
    CharacterEffects.gainAbility(Drum),
    CharacterEffects.gainAbility(Dulcimer),
    CharacterEffects.gainAbility(Flute),
    CharacterEffects.gainAbility(Horn),
    CharacterEffects.gainAbility(Lute),
    CharacterEffects.gainAbility(Lyre),
    CharacterEffects.gainAbility(PanFlute),
    CharacterEffects.gainAbility(Shawm),
    CharacterEffects.gainAbility(Viol),
  ],
})

export const SoulTrinkets = ResourcePools.defineResourcePool('rogue/soul-trinkets', {
  name: 'Soul Trinkets',
  description:
    'Whenever you finish a Long Rest with fewer than two soul trinkets, you gain trinkets until you have two. If you gain one while at your maximum, one of your existing trinkets is destroyed and replaced by the new one.',
  size: 2,
  initial: 2,
  refresh: [],
})

const soulTrinket = { cost: 1, resource: SoulTrinkets }

const WailsDice = RandomExpressions.dice(
  Expressions.descriptive(
    '(half your number of Sneak Attack dice, rounded up)',
    NumericExpressions.round(NumericExpressions.multiply([RogueLevel.variable, 1 / 4]), 0, RoundingMode.Ceiling)
  ) as Expression<number>,
  6
)

export const WailsFromTheGrave = Abilities.defineAbility('rogue/wails-from-the-grave', {
  name: 'Wails from the Grave',
  universal: false,
  resource: {
    size: NumericExpressions.max([1, DexterityModifier.variable]),
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  actions: [
    Actions.action({
      name: 'Wails from the Grave',
      description: 'The second creature must be one you can see.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You deal Sneak Attack damage on your turn.',
      },
      effects: [
        Actions.select({
          from: ActionRole.Object,
          range: 30,
          effects: [Actions.damage(WailsDice, Necrotic)],
        }),
      ],
    }),
  ],
})

export const TokensOfTheDeparted = Traits.defineTrait('rogue/tokens-of-the-departed', {
  name: 'Tokens of the Departed',
  description:
    "You gain two **soul trinkets**, strange curios that echo past lives. Each is a Tiny object whose form the DM determines or rolls on the Trinkets table. If you move more than 30 feet from a trinket, it teleports to you and appears on your person.\n\n**Death's Knell:** you can destroy a soul trinket instead of expending a use of **Wails from the Grave**.\n\nYour maximum number of trinkets becomes three at Rogue level 13 and four at level 17.",
  effects: [
    CharacterEffects.gainResourcePool(SoulTrinkets),
    CharacterEffects.modifyAbility(
      WailsFromTheGrave,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Wails from the Grave',
              description: 'The second creature must be one you can see.',
              class: ActionClass.Free,
              costs: [
                {
                  cost: 1,
                  resource: WailsFromTheGrave.resource,
                },
              ],
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You deal Sneak Attack damage on your turn.',
              },
              effects: [
                Actions.select({
                  from: ActionRole.Object,
                  range: 30,
                  effects: [Actions.damage(WailsDice, Necrotic)],
                }),
              ],
            }),
            Actions.action({
              name: "Death's Knell",
              description: 'The second creature must be one you can see.',
              class: ActionClass.Free,
              costs: [soulTrinket],
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You deal Sneak Attack damage on your turn.',
              },
              effects: [
                Actions.select({
                  from: ActionRole.Object,
                  range: 30,
                  effects: [Actions.damage(WailsDice, Necrotic)],
                }),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite(Rogue.Level13), [
      CharacterEffects.modifyResourcePool(
        SoulTrinkets,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(1),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Rogue.Level17), [
      CharacterEffects.modifyResourcePool(
        SoulTrinkets,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(1),
          })
        )
      ),
    ]),
  ],
})

export const DeathsFriend = Traits.defineTrait('rogue/deaths-friend', {
  name: "Death's Friend",
  description: "**Death's Lament:** **Wails from the Grave** can deal its Necrotic damage to both the first and the second creature.",
  effects: [
    CharacterEffects.modifyAbility(
      WailsFromTheGrave,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Wails from the Grave',
              description: 'The second creature must be one you can see. You can deal the damage to both creatures.',
              class: ActionClass.Free,
              costs: [
                {
                  cost: 1,
                  resource: WailsFromTheGrave.resource,
                },
              ],
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You deal Sneak Attack damage on your turn.',
              },
              effects: [
                Actions.on(ActionRole.Object, [Actions.damage(WailsDice, Necrotic)]),
                Actions.select({
                  from: ActionRole.Object,
                  range: 30,
                  effects: [Actions.damage(WailsDice, Necrotic)],
                }),
              ],
            }),
            Actions.action({
              name: "Death's Knell",
              description: 'The second creature must be one you can see. You can deal the damage to both creatures.',
              class: ActionClass.Free,
              costs: [soulTrinket],
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You deal Sneak Attack damage on your turn.',
              },
              effects: [
                Actions.on(ActionRole.Object, [Actions.damage(WailsDice, Necrotic)]),
                Actions.select({
                  from: ActionRole.Object,
                  range: 30,
                  effects: [Actions.damage(WailsDice, Necrotic)],
                }),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.descriptive('**Draw of Death:** when you roll Initiative, you gain one soul trinket if you have none remaining.'),
  ],
})

export const Phantom = Traits.defineTrait('rogue/phantom', {
  name: 'Phantom',
  description: 'A rogue with a mystical bond to **death itself**, who strikes with deathly energy and learns from departed souls.',
  tags: [Rogue.RogueSubclass],
  effects: [
    CharacterEffects.gainAbility(WailsFromTheGrave),
    CharacterEffects.gainTrait(WhispersOfTheDead),
    CharacterEffects.conditional(Traits.traitPrerequisite(Rogue.Level9), [CharacterEffects.gainTrait(TokensOfTheDeparted)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Rogue.Level17), [CharacterEffects.gainTrait(DeathsFriend)]),
  ],
})

export const UseSoulTrinkets = Abilities.defineAbility('rogue/soul-trinkets', {
  name: 'Soul Trinkets',
  prerequisites: [Traits.traitPrerequisite(Phantom), Traits.traitPrerequisite(Rogue.Level9)],
  effects: [
    CharacterEffects.descriptive(
      'While you have at least one soul trinket, you have **Advantage** on Death Saving Throws and Constitution saving throws.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Spirit Query',
      description:
        'You destroy the trinket and immediately cast **Augury**, without spell components and with Constitution as the spellcasting modifier.\n\nIf you know the creature the trinket is associated with, you can instead ask its spirit one question. The spirit appears to you and answers as concisely as possible in a language it knew in life.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        soulTrinket,
      ],
    }),
    Actions.action({
      name: 'Gain a Soul Trinket',
      description: 'You claim a sliver of its departing spirit. The new trinket appears on your person.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: Reactions,
        },
      ],
      requirement: 'A creature you can see within 30 feet of you dies.',
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(SoulTrinkets, 1)])],
    }),
  ],
})

export const VoiceOfDeath = Abilities.defineAbility('rogue/voice-of-death', {
  name: 'Voice of Death',
  prerequisites: [Traits.traitPrerequisite(Phantom), Traits.traitPrerequisite(Rogue.Level9)],
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.ShortRest,
        amount: RelativeAmount.All,
      },
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Speak with Dead',
      description:
        'You cast **Speak with Dead** without a spell slot or components, with Dexterity as the spellcasting modifier. You can target one of your soul trinkets instead of a corpse, letting the spirit of the creature associated with it answer.',
      class: ActionClass.Action,
    }),
  ],
})

export const GhostWalk = Abilities.defineAbility('rogue/ghost-walk', {
  name: 'Ghost Walk',
  prerequisites: [Traits.traitPrerequisite(Phantom), Traits.traitPrerequisite(Rogue.Level13)],
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You can end the form early (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Ghost Walk', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive('You have a Fly Speed of 10 feet and can hover.'),
              CharacterEffects.descriptive('Attack rolls have Disadvantage against you.'),
              CharacterEffects.descriptive('You can move through creatures and objects as if they were Difficult Terrain.'),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnEnd,
                requirement: 'You are inside a creature or an object.',
                effects: [Actions.damage(RandomExpressions.dice(1, 10), Force)],
              }),
            ],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Ghost Walk',
      description: 'You destroy a soul trinket to regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [soulTrinket],
    }),
  ],
})

export const AllRavenloftMartialSubclassEntities: Array<RulesetEntity> = [
  HollowWarden,
  HollowWardenSpells,
  WrathOfTheWild,
  HungeringMight,
  HungeringStrike,
  RotAndViolence,
  AncientMight,
  Phantom,
  WailsFromTheGrave,
  WhispersOfTheDeadLoadout,
  WhispersOfTheDead,
  ...WhisperedProficiencies,
  SoulTrinkets,
  TokensOfTheDeparted,
  UseSoulTrinkets,
  VoiceOfDeath,
  GhostWalk,
  DeathsFriend,
]
