import { Abilities, ActionDurations, Actions, Attributes, CharacterEffects, CharacterOptions, Loadout, Traits } from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, AttackRange, ModifyTarget, MovementType, TriggerEvent, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { Trait, TraitReference } from '@simulacrum/ruleset/trait'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { Melee, UnarmedAttack, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { IsUnarmored } from '@simulacrum/ruleset-dnd5e/armor'
import { ArmorBase, SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import * as Fighter from '@simulacrum/ruleset-dnd5e/class/class-fighter'
import * as Paladin from '@simulacrum/ruleset-dnd5e/class/class-paladin'
import * as Ranger from '@simulacrum/ruleset-dnd5e/class/class-ranger'
import * as Rogue from '@simulacrum/ruleset-dnd5e/class/class-rogue'
import { Frightened, Grappled, Prone, Restrained, Stunned } from '@simulacrum/ruleset-dnd5e/condition'
import { Acid, Cold, Fire, Force, Necrotic, Poison, Psychic } from '@simulacrum/ruleset-dnd5e/damage-type'
import { TemporaryHitPointResourcePool, HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { AbilityCheck, AttackRoll, SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { Reactions, BonusActions } from '@simulacrum/ruleset-dnd5e/action-economy'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'

const {
  ArmorClass,
  CharismaModifier,
  DexterityModifier,
  DexteritySave,
  DexteritySaveDC,
  FighterLevel,
  IntelligenceModifier,
  RangerLevel,
  StrengthSave,
  WisdomModifier,
  WisdomSave,
} = PlayerCharacteristics

// ---------------------------------------------------------------------------------------------------------------------
// Banneret (Fighter)

export const SelectKnightlyEnvoySkill = CharacterOptions.selectTraitOption('fighter/select-knightly-envoy-skill', {
  name: 'Knightly Envoy Skill',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [SkillProficiencies.Insight, SkillProficiencies.Intimidation, SkillProficiencies.Persuasion, SkillProficiencies.Performance],
  },
})

export const KnightlyEnvoy = Traits.defineTrait('fighter/knightly-envoy', {
  name: 'Knightly Envoy',
  description:
    'You conduct yourself with the grace of a noble ambassador.\n\n**Comprehension:** you can cast **Comprehend Languages**, but only as a **Ritual**. Charisma is your spellcasting ability for it.\n\n**Polyglot:** you learn one language of your choice. Whenever you finish a Long Rest, you can replace it with another language you have heard, seen signed, or read in the past 24 hours.\n\n**Well Spoken:** you gain proficiency in Insight, Intimidation, Persuasion, or Performance.',
  effects: [CharacterEffects.gainAbility(Spells.ComprehendLanguages), CharacterEffects.gainCharacterOption(SelectKnightlyEnvoySkill)],
})

const AtLeastOneCharisma = NumericExpressions.max([1, CharismaModifier.variable])

const teamTactics = Actions.condition('Team Tactics', {
  duration: Spells.untilStartOfYourNextTurn,
  effects: [CharacterEffects.descriptive('Advantage on D20 Tests.')],
})

export const GroupRecovery = Abilities.defineAbility('fighter/group-recovery', {
  name: 'Group Recovery',
  universal: false,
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
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You use your Second Wind to regain Hit Points.',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          targets: [ActionRelation.Ally],
          count: AtLeastOneCharisma,
          effects: [Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(1, 4), FighterLevel.variable]))],
        }),
      ],
    }),
  ],
})

const groupRecoveryUse = [{ cost: 1, resource: GroupRecovery.resource }]

export const TeamTactics = Traits.defineTrait('fighter/team-tactics', {
  name: 'Team Tactics',
  description: 'The allies you choose with **Group Recovery** also have Advantage on D20 Tests until the start of your next turn.',
  effects: [
    CharacterEffects.modifyAbility(
      GroupRecovery,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              class: ActionClass.Free,
              requirement: 'You use your Second Wind to regain Hit Points.',
              effects: [
                Actions.select({
                  area: {
                    type: AreaShape.Sphere,
                    radius: 30,
                  },
                  targets: [ActionRelation.Ally],
                  count: AtLeastOneCharisma,
                  effects: [
                    Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(1, 4), FighterLevel.variable])),
                    teamTactics,
                  ],
                }),
              ],
              costs: groupRecoveryUse,
            }),
          ]),
        })
      )
    ),
  ],
})

export const RallyingSurge = Abilities.defineAbility('fighter/rallying-surge', {
  name: 'Rallying Surge',
  universal: false,
  actions: [
    Actions.action({
      description: 'Each ally can immediately take a **Reaction** to use one of the options.',
      class: ActionClass.Free,
      requirement: 'You use your Action Surge.',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          targets: [ActionRelation.Ally],
          count: AtLeastOneCharisma,
          effects: [
            Actions.choose(
              [
                {
                  label: 'Attack',
                  effects: [
                    Actions.useAttack(
                      {
                        tags: [[WeaponAttack, UnarmedAttack]],
                      },
                      {
                        by: ActionRole.Target,
                      }
                    ),
                  ],
                },
                {
                  label: 'Move',
                  effects: [Actions.descriptive('It moves up to half its Speed without provoking Opportunity Attacks.')],
                },
              ],
              {
                by: ActionRole.Target,
                optional: true,
              }
            ),
          ],
        }),
      ],
    }),
  ],
})

export const InspiringCommander = Traits.defineTrait('fighter/inspiring-commander', {
  name: 'Inspiring Commander',
  description: 'The area of both **Group Recovery** and **Rallying Surge** becomes a 60-foot Emanation.',
  effects: [
    CharacterEffects.modifyAbility(
      GroupRecovery,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              class: ActionClass.Free,
              requirement: 'You use your Second Wind to regain Hit Points.',
              effects: [
                Actions.select({
                  area: {
                    type: AreaShape.Sphere,
                    radius: 60,
                  },
                  targets: [ActionRelation.Ally],
                  count: AtLeastOneCharisma,
                  effects: [
                    Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(1, 4), FighterLevel.variable])),
                    teamTactics,
                  ],
                }),
              ],
              costs: groupRecoveryUse,
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      RallyingSurge,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description: 'Each ally can immediately take a **Reaction** to use one of the options.',
              class: ActionClass.Free,
              requirement: 'You use your Action Surge.',
              effects: [
                Actions.select({
                  area: {
                    type: AreaShape.Sphere,
                    radius: 60,
                  },
                  targets: [ActionRelation.Ally],
                  count: AtLeastOneCharisma,
                  effects: [
                    Actions.choose(
                      [
                        {
                          label: 'Attack',
                          effects: [
                            Actions.useAttack(
                              {
                                tags: [[WeaponAttack, UnarmedAttack]],
                              },
                              {
                                by: ActionRole.Target,
                              }
                            ),
                          ],
                        },
                        {
                          label: 'Move',
                          effects: [Actions.descriptive('It moves up to half its Speed without provoking Opportunity Attacks.')],
                        },
                      ],
                      {
                        by: ActionRole.Target,
                        optional: true,
                      }
                    ),
                  ],
                }),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.descriptive(
      '**Unshakable Bravery:** you have **Immunity** to the [Charmed](condition-tag:charmed) and [Frightened](condition-tag:frightened) conditions.'
    ),
  ],
})

export const Banneret = Traits.defineTrait('fighter/banneret', {
  name: 'Banneret',
  description: 'A paragon of **valor and leadership**, who rallies allies in battle and speaks for just causes at court.',
  tags: [Fighter.FighterSubclass],
  effects: [
    CharacterEffects.gainTrait(KnightlyEnvoy),
    CharacterEffects.gainAbility(GroupRecovery),
    CharacterEffects.conditional(Traits.traitPrerequisite(Fighter.Level7), [CharacterEffects.gainTrait(TeamTactics)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Fighter.Level10), [CharacterEffects.gainAbility(RallyingSurge)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Fighter.Level18), [CharacterEffects.gainTrait(InspiringCommander)]),
  ],
})

export const SharedResilience = Abilities.defineAbility('fighter/shared-resilience', {
  name: 'Shared Resilience',
  prerequisites: [Traits.traitPrerequisite(Banneret), Traits.traitPrerequisite(Fighter.Level15)],
  costs: [
    {
      cost: 1,
      resource: Reactions,
    },
    {
      cost: 1,
      resource: Fighter.Indomitable.resource,
    },
  ],
  actions: [
    Actions.action({
      description: 'The ally must use the new roll.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.FailsTest,
        subject: {
          targets: [ActionRelation.Ally],
          range: 60,
        },
        tests: [SavingThrow],
        requirement: 'You can see the ally.',
      },
      effects: [Actions.reroll(), Actions.modify(ModifyTarget.Roll, FighterLevel.variable)],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Oath of the Noble Genies (Paladin)

export const GenieSpells = Traits.defineTrait('paladin/genie-spells', {
  name: 'Genie Spells',
  description: "You always have your oath's spells prepared. They count as Paladin spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.ChromaticOrb, null),
    CharacterEffects.gainAbility(Spells.Elementalism, null),
    CharacterEffects.gainAbility(Spells.ThunderousSmite, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Paladin.Level5), [
      CharacterEffects.gainAbility(Spells.MirrorImage, null),
      CharacterEffects.gainAbility(Spells.PhantasmalForce, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Paladin.Level9), [
      CharacterEffects.gainAbility(Spells.Fly, null),
      CharacterEffects.gainAbility(Spells.GaseousForm, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Paladin.Level13), [
      CharacterEffects.gainAbility(Spells.ConjureMinorElementals, null),
      CharacterEffects.gainAbility(Spells.SummonElemental, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Paladin.Level17), [
      CharacterEffects.gainAbility(Spells.BanishingSmite, null),
      CharacterEffects.gainAbility(Spells.ContactOtherPlane, null),
    ]),
  ],
})

export const SelectGeniesSplendorSkill = CharacterOptions.selectTraitOption('paladin/select-genies-splendor-skill', {
  name: "Genie's Splendor Skill",
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [SkillProficiencies.Acrobatics, SkillProficiencies.Intimidation, SkillProficiencies.Performance, SkillProficiencies.Persuasion],
  },
})

export const GeniesSplendor = Traits.defineTrait('paladin/genies-splendor', {
  name: "Genie's Splendor",
  description: 'You can use a Shield and still gain the benefit to your Armor Class.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([10, DexterityModifier.variable, CharismaModifier.variable])), {
        combinability: ArmorBase,
        condition: IsUnarmored,
      })
    ),
    CharacterEffects.gainCharacterOption(SelectGeniesSplendorSkill),
  ],
})

export const OathOfTheNobleGenies = Traits.defineTrait('paladin/oath-of-the-noble-genies', {
  name: 'Oath of the Noble Genies',
  description: 'A paladin who reveres the **Elemental Planes**, drawing on the power of dao, djinn, efreet, and marids.',
  tags: [Paladin.PaladinSubclass],
  effects: [CharacterEffects.gainTrait(GenieSpells), CharacterEffects.gainTrait(GeniesSplendor)],
})

const elementalImmunities =
  'the [Grappled](condition-tag:grappled), [Prone](condition-tag:prone), and [Restrained](condition-tag:restrained) conditions'

const maridsSurge = Actions.test({
  offense: PlayerCharacteristics.SpellSaveDC,
  defense: StrengthSave,
  defenderRolls: true,
  outcomes: {
    success: [Actions.move(MovementType.Push, 15), Actions.condition(Prone)],
    failure: [],
  },
})

export const ElementalSmite = Abilities.defineAbility('paladin/elemental-smite', {
  name: 'Elemental Smite',
  description: 'You invoke one of these effects immediately after you cast **Divine Smite**.',
  prerequisites: [Traits.traitPrerequisite(OathOfTheNobleGenies)],
  costs: [
    {
      cost: 1,
      resource: Paladin.ChannelDivinityPool,
    },
  ],
  actions: [
    Actions.action({
      name: "Dao's Crush",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You have just cast Divine Smite.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition(Grappled, {
            effects: [CharacterEffects.descriptive('The escape DC equals your spell save DC.')],
          }),
          Actions.condition(Restrained, {
            duration: ActionDurations.while(Grappled),
          }),
        ]),
      ],
    }),
    Actions.action({
      name: "Djinni's Escape",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You have just cast Divine Smite.',
      },
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.descriptive('You teleport to an unoccupied space you can see.'),
          Actions.move(MovementType.Teleport, 30),
          Actions.condition('Semi-Incorporeal', {
            duration: Spells.untilEndOfYourNextTurn,
            effects: [
              CharacterEffects.descriptive('You have **Resistance** to Bludgeoning, Piercing, and Slashing damage.'),
              CharacterEffects.descriptive(`You have **Immunity** to ${elementalImmunities}.`),
            ],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: "Efreeti's Fury",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You have just cast Divine Smite.',
      },
      effects: [
        Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(2, 4), Fire)]),
        Actions.select({
          range: 30,
          effects: [
            Actions.descriptive('It must be a creature you can see, other than the target of your Divine Smite.'),
            Actions.damage(RandomExpressions.dice(2, 4), Fire),
          ],
        }),
      ],
    }),
    Actions.action({
      name: "Marid's Surge",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You have just cast Divine Smite.',
      },
      effects: [
        Actions.on(ActionRole.Object, [maridsSurge]),
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 10,
          },
          targets: [ActionRelation.Enemy],
          count: Maths.Infinity,
          effects: [maridsSurge],
        }),
      ],
    }),
  ],
})

export const AuraOfElementalShielding = Abilities.defineAbility('paladin/aura-of-elemental-shielding', {
  name: 'Aura of Elemental Shielding',
  prerequisites: [Traits.traitPrerequisite(OathOfTheNobleGenies), Traits.traitPrerequisite(Paladin.Level7)],
  effects: [
    CharacterEffects.descriptive(
      'Choose Acid, Cold, Fire, Lightning, or Thunder. You and your allies have **Resistance** to that damage type while in your Aura of Protection.'
    ),
    CharacterEffects.descriptive('At the start of each of your turns, you can change the damage type to another of those (no action required).'),
  ],
})

export const ElementalRebuke = Abilities.defineAbility('paladin/elemental-rebuke', {
  name: 'Elemental Rebuke',
  prerequisites: [Traits.traitPrerequisite(OathOfTheNobleGenies), Traits.traitPrerequisite(Paladin.Level15)],
  resource: {
    size: AtLeastOneCharisma,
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
      resource: Reactions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
      },
      effects: [
        Actions.descriptive("The attack's damage against you is halved (round down)."),
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: DexteritySave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.damage(
                  NumericExpressions.sum([RandomExpressions.dice(2, 10), CharismaModifier.variable]),
                  Expressions.descriptive<DamageType>('Acid, Cold, Fire, Lightning, or Thunder (your choice)', Acid)
                ),
              ],
              failure: [Actions.damage(Actions.half(TestDamage))],
            },
          }),
        ]),
      ],
    }),
  ],
})

export const NobleScion = Abilities.defineAbility('paladin/noble-scion', {
  name: 'Noble Scion',
  prerequisites: [Traits.traitPrerequisite(OathOfTheNobleGenies), Traits.traitPrerequisite(Paladin.Level20)],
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
      description:
        'You can end the effect early (no action required). You can restore your use of this feature by expending a level 5 spell slot (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Noble Scion', {
            duration: ActionDurations.minutes(10),
            effects: [CharacterEffects.descriptive('You have a Fly Speed of 60 feet and can hover.')],
            actions: [
              Actions.action({
                name: 'Minor Wish',
                class: ActionClass.Reaction,
                costs: [
                  {
                    cost: 1,
                    resource: Reactions,
                  },
                ],
                trigger: {
                  event: TriggerEvent.FailsTest,
                  subject: {
                    targets: [ActionRelation.Origin, ActionRelation.Ally],
                  },
                  tests: [AbilityCheck, AttackRoll, SavingThrow],
                  requirement: 'It is you, or an ally in your Aura of Protection.',
                },
                effects: [Actions.descriptive('The D20 Test succeeds instead.')],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Winter Walker (Ranger)

const AtLeastOneWisdom = NumericExpressions.max([1, WisdomModifier.variable])

const wisdomUses = {
  size: AtLeastOneWisdom,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
}

export const WinterWalkerSpells = Traits.defineTrait('ranger/winter-walker-spells', {
  name: 'Winter Walker Spells',
  description:
    'You always have these spells prepared: Ice Knife, then Hold Person (Ranger level 5), Remove Curse (level 9), Ice Storm (level 13), and Cone of Cold (level 17).',
  effects: [
    CharacterEffects.gainAbility(Spells.IceKnife, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level5), [CharacterEffects.gainAbility(Spells.HoldPerson, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level9), [CharacterEffects.gainAbility(Spells.RemoveCurse, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level13), [CharacterEffects.gainAbility(Spells.IceStorm, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Ranger.Level17), [CharacterEffects.gainAbility(Spells.ConeOfCold, null)]),
  ],
})

export const WinterWalker = Traits.defineTrait('ranger/winter-walker', {
  name: 'Winter Walker',
  description: 'A ruthless hunter of the **frozen wilds**, who wields the magic of cold and becomes a frigid terror.',
  tags: [Ranger.RangerSubclass],
  effects: [CharacterEffects.gainTrait(WinterWalkerSpells)],
})

export const FrigidExplorer = Abilities.defineAbility('ranger/frigid-explorer', {
  name: 'Frigid Explorer',
  prerequisites: [Traits.traitPrerequisite(WinterWalker)],
  effects: [
    CharacterEffects.descriptive(
      '**Biting Cold:** damage from your weapon attacks, Ranger spells, and Ranger features ignores Resistance to Cold damage.'
    ),
    CharacterEffects.descriptive('**Frost Resistance:** you have **Resistance** to Cold damage.'),
  ],
  actions: [
    Actions.action({
      name: 'Polar Strikes',
      description: 'A target can take this extra damage only once per turn. The die is a d4, or a d6 from Ranger level 11.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [WeaponAttack],
        },
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(
            Expressions.descriptive(
              '1 Polar Strikes die',
              NumericExpressions.sum([
                RandomExpressions.dice(
                  NumericExpressions.sum([
                    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RangerLevel.variable, 0])])]),
                    NumericExpressions.multiply([
                      -1,
                      NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RangerLevel.variable, -10])])]),
                    ]),
                  ]),
                  4
                ),
                RandomExpressions.dice(
                  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RangerLevel.variable, -10])])]),
                  6
                ),
              ])
            ) as Expression<number>,
            Cold
          ),
        ]),
      ],
    }),
  ],
})

export const HuntersRime = Abilities.defineAbility('ranger/hunters-rime', {
  name: "Hunter's Rime",
  prerequisites: [Traits.traitPrerequisite(WinterWalker)],
  effects: [CharacterEffects.descriptive("While a creature is marked by your **Hunter's Mark**, it can't take the **Disengage** action.")],
  actions: [
    Actions.action({
      name: 'Protective Rime',
      class: ActionClass.Free,
      requirement: "You cast Hunter's Mark.",
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(1, 10), RangerLevel.variable])),
        ]),
      ],
    }),
  ],
})

export const FortifyingSoul = Abilities.defineAbility('ranger/fortifying-soul', {
  name: 'Fortifying Soul',
  prerequisites: [Traits.traitPrerequisite(WinterWalker), Traits.traitPrerequisite(Ranger.Level7)],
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
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You must be able to see the creatures.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: Maths.Infinity,
          count: AtLeastOneWisdom,
          targets: Spells.AnyCreature,
          effects: [
            Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(1, 10), RangerLevel.variable])),
            Actions.condition('Fortifying Soul', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive('Advantage on saving throws to avoid or end the [Frightened](condition-tag:frightened) condition.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ChillingRetribution = Abilities.defineAbility('ranger/chilling-retribution', {
  name: 'Chilling Retribution',
  prerequisites: [Traits.traitPrerequisite(WinterWalker), Traits.traitPrerequisite(Ranger.Level11)],
  resource: wisdomUses,
  costs: [
    {
      cost: 1,
      resource: Reactions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Stunned, {
                  duration: Spells.untilEndOfYourNextTurn,
                  effects: [CharacterEffects.descriptive('Its Speed is reduced to 0.')],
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

const frozenSoul = Actions.select({
  area: {
    type: AreaShape.Sphere,
    radius: 15,
  },
  targets: [ActionRelation.Enemy],
  count: Maths.Infinity,
  effects: [Actions.damage(RandomExpressions.dice(2, 4), Cold)],
})

export const FrozenHaunt = Abilities.defineAbility('ranger/frozen-haunt', {
  name: 'Frozen Haunt',
  prerequisites: [Traits.traitPrerequisite(WinterWalker), Traits.traitPrerequisite(Ranger.Level15)],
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
    },
  ],
  actions: [
    Actions.action({
      description:
        'You adopt a ghostly, snowy form, which lasts until the spell ends. You can restore your use of this feature by expending a level 4+ spell slot (no action required).',
      class: ActionClass.Free,
      requirement: "You cast Hunter's Mark.",
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Frozen Haunt', {
            effects: [
              CharacterEffects.descriptive('You have **Immunity** to Cold damage.'),
              CharacterEffects.descriptive(`You have **Immunity** to ${elementalImmunities}.`),
              CharacterEffects.descriptive(
                'You can move through creatures and objects as if they were Difficult Terrain. If the form ends while you are inside one, you are shunted to the nearest unoccupied space.'
              ),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnStart,
                effects: [frozenSoul],
              }),
              Actions.trigger({
                event: TriggerEvent.TurnEnd,
                requirement: 'You are inside a creature or an object.',
                effects: [Actions.damage(RandomExpressions.dice(1, 10), Force)],
              }),
            ],
          }),
        ]),
        frozenSoul,
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Scion of the Three (Rogue)

export const DreadAllegianceLoadout = Loadout.defineLoadoutType('rogue/dread-allegiance', { name: 'Dread Allegiance' })

export const Bane = Abilities.defineAbility('rogue/dread-allegiance/bane', {
  name: 'Bane',
  loadout: DreadAllegianceLoadout,
  prerequisites: [Traits.traitPrerequisite('trait:rogue/scion-of-the-three' as TraitReference)],
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Psychic damage.'),
    CharacterEffects.descriptive('You can cast **Minor Illusion**, with Intelligence as your spellcasting ability for it.'),
  ],
})

export const Bhaal = Abilities.defineAbility('rogue/dread-allegiance/bhaal', {
  name: 'Bhaal',
  loadout: DreadAllegianceLoadout,
  prerequisites: [Traits.traitPrerequisite('trait:rogue/scion-of-the-three' as TraitReference)],
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Poison damage.'),
    CharacterEffects.descriptive('You can cast **Blade Ward**, with Intelligence as your spellcasting ability for it.'),
  ],
})

export const Myrkul = Abilities.defineAbility('rogue/dread-allegiance/myrkul', {
  name: 'Myrkul',
  loadout: DreadAllegianceLoadout,
  prerequisites: [Traits.traitPrerequisite('trait:rogue/scion-of-the-three' as TraitReference)],
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Necrotic damage.'),
    CharacterEffects.descriptive('You can cast **Chill Touch**, with Intelligence as your spellcasting ability for it.'),
  ],
})

export const DreadAllegiance = Traits.defineTrait('rogue/dread-allegiance', {
  name: 'Dread Allegiance',
  description:
    'Choose one of the Dead Three: **Bane**, **Bhaal**, or **Myrkul**. You gain Resistance to one type of damage and a cantrip from that god. Whenever you finish a Long Rest, you can change your choice.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.gainLoadoutSlot(DreadAllegianceLoadout, {}),
    CharacterEffects.conditional(
      Expressions.descriptive(
        'Bane is your chosen god',
        Expressions.conditional(Traits.traitPrerequisite(Rogue.Level4), false, Abilities.abilityPrerequisite(Bane))
      ),
      [CharacterEffects.gainAbility(Spells.MinorIllusion, null)]
    ),
    CharacterEffects.conditional(
      Expressions.descriptive(
        'Bhaal is your chosen god',
        Expressions.conditional(Traits.traitPrerequisite(Rogue.Level4), false, Abilities.abilityPrerequisite(Bhaal))
      ),
      [CharacterEffects.gainAbility(Spells.BladeWard, null)]
    ),
    CharacterEffects.conditional(
      Expressions.descriptive(
        'Myrkul is your chosen god',
        Expressions.conditional(Traits.traitPrerequisite(Rogue.Level4), false, Abilities.abilityPrerequisite(Myrkul))
      ),
      [CharacterEffects.gainAbility(Spells.ChillTouch, null)]
    ),
  ],
})

export const Bloodthirst = Abilities.defineAbility('rogue/bloodthirst', {
  name: 'Bloodthirst',
  universal: false,
  resource: {
    size: NumericExpressions.max([1, IntelligenceModifier.variable]),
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
      resource: Reactions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You teleport to an unoccupied space you can see, and can then make one melee attack.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TakesDamage,
        subject: {
          targets: [ActionRelation.Enemy],
          range: 30,
        },
        requirement: 'You can see the enemy, and the damage leaves it Bloodied but not killed outright.',
      },
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.move(MovementType.Teleport, null, {
            destination: {
              within: 5,
              of: ActionRole.Subject,
            },
          }),
        ]),
        Actions.select({
          range: AttackRange,
          effects: [
            Actions.useAttack({
              tags: [Melee],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const StrikeFear = Traits.defineTrait('rogue/strike-fear', {
  name: 'Strike Fear',
  description: 'You gain another Cunning Strike effect: **Terrify**.',
  effects: [
    CharacterEffects.modifyAbility(
      Rogue.CunningStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Terrify (Cost: 1d6)',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You deal Sneak Attack damage.',
              },
              effects: [
                Actions.on(ActionRole.Object, [
                  Actions.test({
                    offense: DexteritySaveDC,
                    defense: WisdomSave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.condition(Frightened, {
                          duration: [
                            ActionDurations.minutes(1),
                            ActionDurations.endsOn(
                              {
                                event: TriggerEvent.TurnEnd,
                              },
                              {
                                offense: DexteritySaveDC,
                                defense: WisdomSave,
                                defenderRolls: true,
                              }
                            ),
                          ],
                          effects: [CharacterEffects.descriptive('You have Advantage on attack rolls against it.')],
                        }),
                      ],
                    },
                  }),
                ]),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const DreadIncarnate = Traits.defineTrait('rogue/dread-incarnate', {
  name: 'Dread Incarnate',
  description: '**Cutthroat:** you also regain one expended use of **Bloodthirst** when you finish a Short Rest.',
  effects: [
    CharacterEffects.modifyResourcePool(
      Bloodthirst.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          refresh: Patches.set([
            {
              period: GameTimeUnit.LongRest,
              amount: RelativeAmount.All,
            },
            {
              period: GameTimeUnit.ShortRest,
              amount: 1,
            },
          ]),
        })
      )
    ),
    CharacterEffects.descriptive(
      '**Murderous Intent:** when you roll your **Sneak Attack** damage, you can treat a roll of 1 or 2 on a die as a **3**.'
    ),
  ],
})

export const ScionOfTheThree: Trait = Traits.defineTrait('rogue/scion-of-the-three', {
  name: 'Scion of the Three',
  description: 'A killer who draws occult power from the **Dead Three**: Bane, Bhaal, and Myrkul, gods of tyranny, murder, and death.',
  tags: [Rogue.RogueSubclass],
  effects: [
    CharacterEffects.gainAbility(Bloodthirst),
    CharacterEffects.gainTrait(DreadAllegiance),
    CharacterEffects.conditional(Traits.traitPrerequisite(Rogue.Level9), [CharacterEffects.gainTrait(StrikeFear)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Rogue.Level17), [CharacterEffects.gainTrait(DreadIncarnate)]),
  ],
})

export const AuraOfMalevolence = Abilities.defineAbility('rogue/aura-of-malevolence', {
  name: 'Aura of Malevolence',
  prerequisites: [Traits.traitPrerequisite(ScionOfTheThree), Traits.traitPrerequisite(Rogue.Level13)],
  actions: [
    Actions.action({
      description: 'You choose whether the distance is measured from the space you left or from your destination. The damage ignores Resistance.',
      class: ActionClass.Free,
      requirement: 'You use Bloodthirst and teleport.',
      effects: [
        Actions.select({
          range: 10,
          count: Maths.Infinity,
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.damage(
              IntelligenceModifier.variable,
              Expressions.descriptive<DamageType>(
                'Psychic (Bane), Poison (Bhaal), or Necrotic (Myrkul)',
                Expressions.conditional(
                  Abilities.abilityPrerequisite(Bane),
                  Psychic,
                  Expressions.conditional(Abilities.abilityPrerequisite(Bhaal), Poison, Necrotic)
                ) as Expression<DamageType>
              )
            ),
          ],
        }),
      ],
    }),
  ],
})

export const AllFaerunMartialSubclassEntities: Array<RulesetEntity> = [
  Banneret,
  KnightlyEnvoy,
  GroupRecovery,
  TeamTactics,
  RallyingSurge,
  SharedResilience,
  InspiringCommander,
  OathOfTheNobleGenies,
  ElementalSmite,
  GenieSpells,
  GeniesSplendor,
  AuraOfElementalShielding,
  ElementalRebuke,
  NobleScion,
  WinterWalker,
  FrigidExplorer,
  HuntersRime,
  WinterWalkerSpells,
  FortifyingSoul,
  ChillingRetribution,
  FrozenHaunt,
  ScionOfTheThree,
  Bloodthirst,
  DreadAllegianceLoadout,
  DreadAllegiance,
  Bane,
  Bhaal,
  Myrkul,
  StrikeFear,
  AuraOfMalevolence,
  DreadIncarnate,
]
