import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  ResourcePools,
  Tags,
  Traits,
  CharacterValues,
} from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { ActionRelation, ActionRole, ModifyTarget, MovementType, TriggerEvent, TurnBoundary } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, Ranged, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Invisible, Poisoned, Prone, Stunned, Unconscious } from '@simulacrum/ruleset-dnd5e/condition'
import { Psychic } from '@simulacrum/ruleset-dnd5e/damage-type'
import { WeaponMasteryLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { ThirdCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { Class, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillExpertise from '@simulacrum/ruleset-dnd5e/tag/skill-expertise'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { DisguiseKit, PoisonersKit, ThievesTools } from '@simulacrum/ruleset-dnd5e/tag/tool'
import { AbilityCheck, AttackRoll, SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'

const {
  ArmorClass,
  CharismaSave,
  ConstitutionSave,
  Dexterity,
  DexteritySave,
  DexteritySaveDC,
  FinesseAttack,
  FinesseModifier,
  IntelligenceModifier,
  IntelligenceSave,
  ProficiencyBonus,
  RogueLevel,
  SpellSaveDC,
  ThirdCasterLevel,
  WisdomSave,
} = PlayerCharacteristics

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('rogue/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.Acrobatics,
      SkillProficiencies.Athletics,
      SkillProficiencies.Deception,
      SkillProficiencies.Insight,
      SkillProficiencies.Intimidation,
      SkillProficiencies.Investigation,
      SkillProficiencies.Perception,
      SkillProficiencies.Persuasion,
      SkillProficiencies.SleightOfHand,
      SkillProficiencies.Stealth,
    ],
  },
})

export const SelectExpertise = CharacterOptions.selectTraitOption('rogue/select-expertise', {
  name: 'Skill Expertise',
  filter: { tags: [SkillExpertise.SkillExpertise] },
})

export const ThievesCant = Traits.defineTrait('rogue/thieves-cant', {
  name: "Thieves' Cant",
  description: "You know **Thieves' Cant** and one other language of your choice.",
  effects: [],
})

export const WeaponMastery = Traits.defineTrait('rogue/weapon-mastery', {
  name: 'Weapon Mastery',
  description:
    'You can use the mastery properties of the kinds of weapons you choose, which must be ones you have proficiency with. Whenever you finish a Long Rest, you can change those choices.',
  effects: [CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {}), CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {})],
})

export const RogueSubclass = Tags.defineTraitTag('rogue/subclass', { name: 'Rogue Subclass' })

export const SelectRogueSubclass = CharacterOptions.selectTraitOption('rogue/select-subclass', {
  name: 'Rogue Subclass',
  filter: { tags: [RogueSubclass] },
})

export const CoreTraits = Traits.defineTrait('rogue/core-traits', {
  name: 'Rogue Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(3))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Dexterity),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Intelligence),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.FinesseMartialWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightMartialWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainTrait(ThievesTools),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('rogue/level-1', {
  name: 'Rogue',
  description:
    "A cunning expert in **stealth, skill, and precision**, striking where foes are weakest.\n\n**Primary Ability:** Dexterity\n\n**Hit Point Die:** d8 per Rogue level\n\n**Starting Equipment:** Leather Armor, 2 Daggers, Shortsword, Shortbow, 20 Arrows, Quiver, Thieves' Tools, Burglar's Pack, and 8 GP; or 100 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([Expressions.equals([CharacterValues.Level, 1]), Expressions.and([Expressions.greaterThanOrEqual(Dexterity.variable, 13)])]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.conditional(
      Expressions.and([Expressions.not(Expressions.equals([CharacterValues.Level, 1])), Expressions.not(Traits.traitPrerequisite(CoreTraits))]),
      [
        CharacterEffects.gainTrait(Proficiencies.LightArmor),
        CharacterEffects.gainTrait(ThievesTools),
        CharacterEffects.gainCharacterOption(SelectSkillProficiency),
      ]
    ),
    CharacterEffects.gainCharacterOption(SelectExpertise),
    CharacterEffects.gainCharacterOption(SelectExpertise),
    CharacterEffects.gainTrait(ThievesCant),
    CharacterEffects.gainTrait(WeaponMastery),
  ],
})

const SneakAttackDice = RandomExpressions.dice(
  Expressions.descriptive(
    '(half your Rogue level, rounded up)',
    NumericExpressions.round(NumericExpressions.multiply([RogueLevel.variable, 1 / 2]), 0, RoundingMode.Ceiling)
  ) as Expression<number>,
  6
)

export const SneakAttack = Abilities.defineAbility('rogue/sneak-attack', {
  name: 'Sneak Attack',
  description:
    "Once per turn, you can deal extra damage to a creature you hit with a **Finesse** or **Ranged** weapon if you have Advantage on the attack roll. The extra damage has the same type as the weapon.\n\nYou don't need Advantage if at least one of your allies is within 5 feet of the target and doesn't have the Incapacitated condition, and you don't have Disadvantage on the attack roll.",
  prerequisites: [Traits.traitPrerequisite(Level1)],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      source: { tags: [WeaponAttack] },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(SneakAttackDice)])],
    }),
  ],
})

export const Level2 = Traits.defineTrait('rogue/level-2', {
  name: 'Rogue (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const CunningAction = Abilities.defineAbility('rogue/cunning-action', {
  name: 'Cunning Action',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      effects: [Actions.descriptive('You take the **Dash**, **Disengage**, or **Hide** action.')],
    }),
  ],
})

export const Level3 = Traits.defineTrait('rogue/level-3', {
  name: 'Rogue (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectRogueSubclass),
  ],
})

export const SteadyAim = Abilities.defineAbility('rogue/steady-aim', {
  name: 'Steady Aim',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      requirement: "You haven't moved this turn.",
      effects: [
        Actions.descriptive('You have Advantage on your next attack roll on the current turn. Your Speed is then 0 until the end of the turn.'),
      ],
    }),
  ],
})

export const Level4 = Traits.defineTrait('rogue/level-4', {
  name: 'Rogue (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level5 = Traits.defineTrait('rogue/level-5', {
  name: 'Rogue (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const CunningStrike = Abilities.defineAbility('rogue/cunning-strike', {
  name: 'Cunning Strike',
  description:
    "When you deal Sneak Attack damage, you can add a Cunning Strike effect by forgoing the number of Sneak Attack dice in its cost. You remove the dice before rolling, and the effect occurs immediately after the attack's damage is dealt.",
  prerequisites: [Traits.traitPrerequisite(Level5)],
  effects: [CharacterEffects.descriptive('You can use **one** effect at a time.')],
  actions: [
    Actions.action({
      name: 'Poison (Cost: 1d6)',
      class: ActionClass.Free,
      requirement: "You have a Poisoner's Kit on your person.",
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You deal Sneak Attack damage.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: DexteritySaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Poisoned, {
                  duration: [
                    ActionDurations.minutes(1),
                    ActionDurations.endsOn(
                      {
                        event: TriggerEvent.TurnEnd,
                      },
                      {
                        offense: DexteritySaveDC,
                        defense: ConstitutionSave,
                        defenderRolls: true,
                      }
                    ),
                  ],
                }),
              ],
            },
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Trip (Cost: 1d6)',
      class: ActionClass.Free,
      requirement: 'The target is Large or smaller.',
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You deal Sneak Attack damage.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: DexteritySaveDC,
            defense: DexteritySave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.condition(Prone)],
            },
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Withdraw (Cost: 1d6)',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You deal Sneak Attack damage.',
      },
      effects: [Actions.descriptive('Immediately after the attack, you move up to **half your Speed** without provoking Opportunity Attacks.')],
    }),
  ],
})

export const UncannyDodge = Abilities.defineAbility('rogue/uncanny-dodge', {
  name: 'Uncanny Dodge',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  costs: [{ cost: 1, resource: ActionEconomy.Reactions }],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: { event: TriggerEvent.HitByAttack, requirement: 'You can see the attacker.' },
      effects: [Actions.descriptive("The attack's damage against you is halved (round down).")],
    }),
  ],
})

export const Level6 = Traits.defineTrait('rogue/level-6', {
  name: 'Rogue (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectExpertise),
    CharacterEffects.gainCharacterOption(SelectExpertise),
  ],
})

export const Level7 = Traits.defineTrait('rogue/level-7', {
  name: 'Rogue (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const Evasion = Abilities.defineAbility('rogue/evasion', {
  name: 'Evasion',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  effects: [
    CharacterEffects.descriptive(
      "When an effect lets you make a Dexterity saving throw to take only half damage, you instead take **no damage** on a success and only **half damage** on a failure. You can't use this while you have the Incapacitated condition."
    ),
  ],
})

export const ReliableTalent = Abilities.defineAbility('rogue/reliable-talent', {
  name: 'Reliable Talent',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  effects: [
    CharacterEffects.descriptive(
      'Whenever you make an ability check that uses one of your skill or tool proficiencies, you can treat a d20 roll of 9 or lower as a **10**.'
    ),
  ],
})

export const Level8 = Traits.defineTrait('rogue/level-8', {
  name: 'Rogue (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level9 = Traits.defineTrait('rogue/level-9', {
  name: 'Rogue (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const Level10 = Traits.defineTrait('rogue/level-10', {
  name: 'Rogue (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const ImprovedCunningStrike = Traits.defineTrait('rogue/improved-cunning-strike', {
  name: 'Improved Cunning Strike',
  description: 'You can use up to **two** Cunning Strike effects at a time.',
  effects: [
    CharacterEffects.modifyAbility(
      CunningStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'You can use up to **two** effects when you deal Sneak Attack damage, paying the die cost for each of them.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const Level11 = Traits.defineTrait('rogue/level-11', {
  name: 'Rogue (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(ImprovedCunningStrike),
  ],
})

export const Level12 = Traits.defineTrait('rogue/level-12', {
  name: 'Rogue (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('rogue/level-13', {
  name: 'Rogue (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const DeviousStrikes = Traits.defineTrait('rogue/devious-strikes', {
  name: 'Devious Strikes',
  description: 'You gain three more Cunning Strike effects: **Daze**, **Knock Out**, and **Obscure**.',
  effects: [
    CharacterEffects.modifyAbility(
      CunningStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Daze (Cost: 2d6)',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You deal Sneak Attack damage.',
              },
              effects: [
                Actions.on(ActionRole.Object, [
                  Actions.test({
                    offense: DexteritySaveDC,
                    defense: ConstitutionSave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.descriptive('On its next turn, it can do only one of the following: move, or take an action or a Bonus Action.'),
                      ],
                    },
                  }),
                ]),
              ],
            }),
            Actions.action({
              name: 'Knock Out (Cost: 6d6)',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You deal Sneak Attack damage.',
              },
              effects: [
                Actions.on(ActionRole.Object, [
                  Actions.test({
                    offense: DexteritySaveDC,
                    defense: ConstitutionSave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.condition(Unconscious, {
                          duration: [
                            ActionDurations.minutes(1),
                            ActionDurations.endsOn({
                              event: TriggerEvent.TakesDamage,
                            }),
                            ActionDurations.endsOn(
                              {
                                event: TriggerEvent.TurnEnd,
                              },
                              {
                                offense: DexteritySaveDC,
                                defense: ConstitutionSave,
                                defenderRolls: true,
                              }
                            ),
                          ],
                        }),
                      ],
                    },
                  }),
                ]),
              ],
            }),
            Actions.action({
              name: 'Obscure (Cost: 3d6)',
              class: ActionClass.Free,
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You deal Sneak Attack damage.',
              },
              effects: [
                Actions.on(ActionRole.Object, [
                  Actions.test({
                    offense: DexteritySaveDC,
                    defense: DexteritySave,
                    defenderRolls: true,
                    outcomes: {
                      success: [
                        Actions.condition(Blinded, {
                          duration: ActionDurations.rounds(1, {
                            boundary: TurnBoundary.TurnEnd,
                            of: ActionRole.Bearer,
                          }),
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

export const Level14 = Traits.defineTrait('rogue/level-14', {
  name: 'Rogue (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(DeviousStrikes),
  ],
})

export const SlipperyMind = Traits.defineTrait('rogue/slippery-mind', {
  name: 'Slippery Mind',
  description: 'You have proficiency in **Wisdom and Charisma saving throws**.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      WisdomSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you don't already have the proficiency",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Wisdom))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      CharismaSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you don't already have the proficiency",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Charisma))
        ) as Expression<boolean>,
      })
    ),
  ],
})

export const Level15 = Traits.defineTrait('rogue/level-15', {
  name: 'Rogue (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(SlipperyMind),
  ],
})

export const Level16 = Traits.defineTrait('rogue/level-16', {
  name: 'Rogue (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('rogue/level-17', {
  name: 'Rogue (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const Level18 = Traits.defineTrait('rogue/level-18', {
  name: 'Rogue (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const Elusive = Abilities.defineAbility('rogue/elusive', {
  name: 'Elusive',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  effects: [CharacterEffects.descriptive('No attack roll can have **Advantage** against you unless you have the Incapacitated condition.')],
})

export const Level19 = Traits.defineTrait('rogue/level-19', {
  name: 'Rogue (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
  ],
})

export const Level20 = Traits.defineTrait('rogue/level-20', {
  name: 'Rogue (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(RogueLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const StrokeOfLuck = Abilities.defineAbility('rogue/stroke-of-luck', {
  name: 'Stroke of Luck',
  prerequisites: [Traits.traitPrerequisite(Level20)],
  resource: {
    size: 1,
    refresh: [
      { period: GameTimeUnit.ShortRest, amount: RelativeAmount.All },
      { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
    ],
  },
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.FailsTest, tests: [AttackRoll, AbilityCheck, SavingThrow] },
      effects: [Actions.descriptive('The d20 roll becomes a **20**.')],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Arcane Trickster

export const SelectArcaneTricksterCantrip = CharacterOptions.selectAbilityOption('rogue/select-arcane-trickster-cantrip', {
  name: 'Arcane Trickster Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Wizard]],
  },
  loadout: null,
})

export const SelectArcaneTricksterSpellUpToLevel1 = CharacterOptions.selectAbilityOption('rogue/select-arcane-trickster-spell-up-to-level-1', {
  name: 'Arcane Trickster Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Wizard]],
  },
  loadout: null,
})

export const SelectArcaneTricksterSpellUpToLevel2 = CharacterOptions.selectAbilityOption('rogue/select-arcane-trickster-spell-up-to-level-2', {
  name: 'Arcane Trickster Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Wizard]],
  },
  loadout: null,
})

export const SelectArcaneTricksterSpellUpToLevel3 = CharacterOptions.selectAbilityOption('rogue/select-arcane-trickster-spell-up-to-level-3', {
  name: 'Arcane Trickster Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Wizard]],
  },
  loadout: null,
})

export const SelectArcaneTricksterSpellUpToLevel4 = CharacterOptions.selectAbilityOption('rogue/select-arcane-trickster-spell-up-to-level-4', {
  name: 'Arcane Trickster Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Wizard]],
  },
  loadout: null,
})

export const ArcaneTricksterSpellcasting = Traits.defineTrait('rogue/arcane-trickster-spellcasting', {
  name: 'Spellcasting',
  description:
    'You cast Wizard spells with **Intelligence**, and can use an Arcane Focus as your Spellcasting Focus. Whenever you gain a Rogue level, you can replace one of your cantrips, except Mage Hand, and one of your prepared spells with others from the Wizard list.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.modifyCharacteristic(ThirdCasterLevel, Attributes.modifier(Patches.sum(RogueLevel.variable))),
    CharacterEffects.gainTrait(ThirdCasterSlots),
    CharacterEffects.gainAbility(Spells.MageHand),
    CharacterEffects.gainCharacterOption(SelectArcaneTricksterCantrip),
    CharacterEffects.gainCharacterOption(SelectArcaneTricksterCantrip),
    CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel1),
    CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel1),
    CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel1),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level4), [CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel1)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel2)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level8), [CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel2)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [
      CharacterEffects.gainCharacterOption(SelectArcaneTricksterCantrip),
      CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel2),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level11), [CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel2)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel3)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level14), [CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel3)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level16), [CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel3)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level19), [CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel4)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level20), [CharacterEffects.gainCharacterOption(SelectArcaneTricksterSpellUpToLevel4)]),
  ],
})

export const MageHandLegerdemain = Traits.defineTrait('rogue/mage-hand-legerdemain', {
  name: 'Mage Hand Legerdemain',
  description:
    'You can cast **Mage Hand** as a Bonus Action and make the hand Invisible. You can control the hand as a Bonus Action, and make Dexterity (Sleight of Hand) checks through it.',
  effects: [
    CharacterEffects.modifyAbility(
      Spells.MageHand,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Mage Hand (Legerdemain)',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              effects: [Actions.descriptive('You can make the hand Invisible.')],
            }),
            Actions.action({
              name: 'Control the Hand (Legerdemain)',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              effects: [Actions.descriptive('You can make Dexterity (Sleight of Hand) checks through the hand.')],
            }),
          ]),
        })
      )
    ),
  ],
})

export const ArcaneTrickster = Traits.defineTrait('rogue/arcane-trickster', {
  name: 'Arcane Trickster',
  description: 'A rogue who enhances stealth and agility with **Wizard magic**, whether as burglar, pickpocket, or prankster.',
  tags: [RogueSubclass],
  effects: [CharacterEffects.gainTrait(ArcaneTricksterSpellcasting), CharacterEffects.gainTrait(MageHandLegerdemain)],
})

export const MagicalAmbush = Abilities.defineAbility('rogue/magical-ambush', {
  name: 'Magical Ambush',
  prerequisites: [Traits.traitPrerequisite(ArcaneTrickster), Traits.traitPrerequisite(Level9)],
  effects: [
    CharacterEffects.descriptive(
      'If you have the Invisible condition when you cast a spell on a creature, it has **Disadvantage** on any saving throw it makes against the spell on the same turn.'
    ),
  ],
})

export const VersatileTrickster = Abilities.defineAbility('rogue/versatile-trickster', {
  name: 'Versatile Trickster',
  prerequisites: [Traits.traitPrerequisite(ArcaneTrickster), Traits.traitPrerequisite(Level13)],
  effects: [
    CharacterEffects.descriptive(
      "When you use the **Trip** option of your Cunning Strike on a creature, you can also use that option on another creature within 5 feet of your **Mage Hand**'s spectral hand."
    ),
  ],
})

export const SpellThief = Abilities.defineAbility('rogue/spell-thief', {
  name: 'Spell Thief',
  prerequisites: [Traits.traitPrerequisite(ArcaneTrickster), Traits.traitPrerequisite(Level17)],
  resource: { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] },
  costs: [{ cost: 1, resource: ActionEconomy.Reactions }, { cost: 1 }],
  actions: [
    Actions.action({
      description: 'The use is expended only if you steal a spell.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.UsesAction,
        subject: { targets: [ActionRelation.Ally, ActionRelation.Enemy] },
        requirement: 'It cast a spell that targets you or includes you in its area of effect.',
      },
      effects: [
        Actions.on(ActionRole.Subject, [
          Actions.test({
            offense: SpellSaveDC,
            defense: IntelligenceSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.descriptive("You negate the spell's effect against you."),
                Actions.descriptive(
                  "If the spell is at least level 1 and of a level you can cast, you steal it, even if it isn't a Wizard spell. For the next 8 hours, you have it prepared and the creature can't cast it."
                ),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Assassin

export const AssassinsTools = Traits.defineTrait('rogue/assassins-tools', {
  name: "Assassin's Tools",
  description: 'You gain both of these kits, and proficiency with them.',
  effects: [CharacterEffects.gainTrait(DisguiseKit), CharacterEffects.gainTrait(PoisonersKit)],
})

export const InfiltrationExpertise = Traits.defineTrait('rogue/infiltration-expertise', {
  name: 'Infiltration Expertise',
  effects: [
    CharacterEffects.descriptive(
      "**Masterful Mimicry:** you can unerringly mimic another person's speech, handwriting, or both if you have spent at least 1 hour studying them."
    ),
    CharacterEffects.descriptive("**Roving Aim:** your Speed isn't reduced to 0 by using **Steady Aim**."),
    CharacterEffects.modifyAbility(
      SteadyAim,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
              ],
              requirement: "You haven't moved this turn.",
              effects: [Actions.descriptive('You have Advantage on your next attack roll on the current turn.')],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Assassin = Traits.defineTrait('rogue/assassin', {
  name: 'Assassin',
  description: 'A rogue trained to eliminate foes with **stealth, poison, and disguise**.',
  tags: [RogueSubclass],
  effects: [
    CharacterEffects.gainTrait(AssassinsTools),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainTrait(InfiltrationExpertise)]),
  ],
})

export const Assassinate = Abilities.defineAbility('rogue/assassinate', {
  name: 'Assassinate',
  prerequisites: [Traits.traitPrerequisite(Assassin)],
  effects: [
    CharacterEffects.descriptive('**Initiative:** you have Advantage on Initiative rolls.'),
    CharacterEffects.descriptive(
      "**Surprising Strikes:** during the first round of each combat, you have Advantage on attack rolls against any creature that hasn't taken a turn. If your Sneak Attack hits any target during that round, it takes extra damage of the weapon's type."
    ),
  ],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      source: { tags: [WeaponAttack] },
      requirement: 'It is the first round of combat, and you deal Sneak Attack damage.',
      effects: [Actions.on(ActionRole.Object, [Actions.damage(RogueLevel.variable)])],
    }),
  ],
})

export const EnvenomWeapons = Abilities.defineAbility('rogue/envenom-weapons', {
  name: 'Envenom Weapons',
  prerequisites: [Traits.traitPrerequisite(Assassin), Traits.traitPrerequisite(Level13)],
  effects: [
    CharacterEffects.descriptive(
      'When you use the **Poison** option of your Cunning Strike, the target also takes **2d6 Poison** damage whenever it fails the saving throw. This damage ignores Resistance to Poison damage.'
    ),
  ],
})

export const DeathStrike = Abilities.defineAbility('rogue/death-strike', {
  name: 'Death Strike',
  prerequisites: [Traits.traitPrerequisite(Assassin), Traits.traitPrerequisite(Level17)],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      source: {
        tags: [WeaponAttack],
      },
      requirement: 'It is the first round of combat, and you hit with your Sneak Attack.',
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: DexteritySaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.descriptive("The attack's damage is doubled against the target.")],
            },
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Soulknife

export const SoulknifeEnergyDice = ResourcePools.defineResourcePool('rogue/psionic-energy-dice', {
  name: 'Psionic Energy Dice',
  description: 'These dice are d6s, d8s from Rogue level 5, d10s from level 11, and d12s from level 17.',
  size: 4,
  refresh: [
    { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
    { period: GameTimeUnit.ShortRest, amount: 1 },
  ],
})

const PsionicEnergyDie = Expressions.descriptive(
  '1 Psionic Energy Die',
  NumericExpressions.sum([
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RogueLevel.variable, 0])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RogueLevel.variable, -4])])]),
        ]),
      ]),
      6
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RogueLevel.variable, -4])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RogueLevel.variable, -10])])]),
        ]),
      ]),
      8
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RogueLevel.variable, -10])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RogueLevel.variable, -16])])]),
        ]),
      ]),
      10
    ),
    RandomExpressions.dice(NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([RogueLevel.variable, -16])])]), 12),
  ])
) as Expression<number>

export const Soulknife = Traits.defineTrait('rogue/soulknife', {
  name: 'Soulknife',
  description: 'A rogue who strikes with the **mind**, channeling psionic power into blades that cut through physical and psychic barriers.',
  tags: [RogueSubclass],
  effects: [
    CharacterEffects.gainResourcePool(SoulknifeEnergyDice),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.modifyResourcePool(
        SoulknifeEnergyDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(2),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.modifyResourcePool(
        SoulknifeEnergyDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(2),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.modifyResourcePool(
        SoulknifeEnergyDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(2),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.modifyResourcePool(
        SoulknifeEnergyDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(2),
          })
        )
      ),
    ]),
  ],
})

export const PsiBolsteredKnack = Abilities.defineAbility('rogue/psi-bolstered-knack', {
  name: 'Psi-Bolstered Knack',
  prerequisites: [Traits.traitPrerequisite(Soulknife)],
  costs: [
    {
      cost: 1,
      resource: SoulknifeEnergyDice,
    },
  ],
  actions: [
    Actions.action({
      description: 'The die is expended only if the check then succeeds.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [AbilityCheck],
        requirement: 'The check uses a skill or tool you have proficiency with.',
      },
      effects: [Actions.modify(ModifyTarget.Roll, PsionicEnergyDie)],
    }),
  ],
})

const usePsychicWhispers = Actions.select({
  range: Maths.Infinity,
  count: ProficiencyBonus.variable,
  effects: [
    Actions.condition('Psychic Whispers', {
      duration: ActionDurations.hours(PsionicEnergyDie),
      effects: [
        CharacterEffects.descriptive(
          'You and it can speak telepathically with each other while within 1 mile of each other. It can end the connection at any time (no action required).'
        ),
      ],
    }),
  ],
})

export const PsychicWhispers = Abilities.defineAbility('rogue/psychic-whispers', {
  name: 'Psychic Whispers',
  description:
    "You must be able to see the creatures you choose, and roll the die once for all of them. The first time you use this after each Long Rest, you don't expend the die.",
  prerequisites: [Traits.traitPrerequisite(Soulknife)],
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  actions: [
    Actions.action({
      name: 'First Use',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        {
          cost: 1,
        },
      ],
      effects: [usePsychicWhispers],
    }),
    Actions.action({
      name: 'Later Uses',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        {
          cost: 1,
          resource: SoulknifeEnergyDice,
        },
      ],
      effects: [usePsychicWhispers],
    }),
  ],
})

export const PsychicBlades = Abilities.defineAbility('rogue/psychic-blades', {
  name: 'Psychic Blades',
  description:
    'Whenever you take the Attack action or make an Opportunity Attack, you can manifest a **Psychic Blade** in your free hand and attack with it. It is a magic Simple Melee weapon with the Finesse and Thrown properties; throws beyond 60 feet, up to 120 feet, have Disadvantage. It vanishes immediately after it hits or misses, and leaves no mark if it deals damage.\n\nAfter you attack with the blade on your turn, you can attack with a second one as a Bonus Action on the same turn if your other hand is free to create it.',
  prerequisites: [Traits.traitPrerequisite(Soulknife)],
  effects: [
    CharacterEffects.descriptive(
      "You can use the blade's **Vex** mastery property, and it doesn't count against the number of properties you can use with Weapon Mastery."
    ),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with a Psychic Blade',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: FinesseAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Psychic,
      potency: FinesseModifier,
    }),
    Actions.attack({
      name: 'Throw a Psychic Blade',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      tags: [WeaponAttack, Ranged],
      range: 60,
      offense: FinesseAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Psychic,
      potency: FinesseModifier,
    }),
    Actions.attack({
      name: 'Attack with a Second Blade',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: FinesseAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Psychic,
      potency: FinesseModifier,
    }),
    Actions.attack({
      name: 'Throw a Second Blade',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      tags: [WeaponAttack, Ranged],
      range: 60,
      offense: FinesseAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Psychic,
      potency: FinesseModifier,
    }),
  ],
})

export const SoulBlades = Abilities.defineAbility('rogue/soul-blades', {
  name: 'Soul Blades',
  prerequisites: [Traits.traitPrerequisite(Soulknife), Traits.traitPrerequisite(Level9)],
  actions: [
    Actions.action({
      name: 'Homing Strikes',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SoulknifeEnergyDice,
        },
      ],
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [AttackRoll],
        requirement: 'The attack is with your Psychic Blade. The die is expended only if the attack then hits.',
      },
      effects: [Actions.modify(ModifyTarget.Roll, PsionicEnergyDie)],
    }),
    Actions.action({
      name: 'Psychic Teleportation',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
          resource: SoulknifeEnergyDice,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.descriptive(
            'You manifest a Psychic Blade and throw it at an unoccupied space you can see, then follow it there. The blade vanishes.'
          ),
          Actions.move(MovementType.Teleport, NumericExpressions.multiply([10, PsionicEnergyDie])),
        ]),
      ],
    }),
  ],
})

export const PsychicVeil = Abilities.defineAbility('rogue/psychic-veil', {
  name: 'Psychic Veil',
  prerequisites: [Traits.traitPrerequisite(Soulknife), Traits.traitPrerequisite(Level13)],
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
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition(Invisible, {
            duration: ActionDurations.hours(1),
            effects: [
              CharacterEffects.descriptive(
                'You can dismiss it (no action required). It ends early immediately after you deal damage to a creature or force a creature to make a saving throw.'
              ),
            ],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Psychic Veil',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SoulknifeEnergyDice,
        },
      ],
    }),
  ],
})

export const RendMind = Abilities.defineAbility('rogue/rend-mind', {
  name: 'Rend Mind',
  prerequisites: [Traits.traitPrerequisite(Soulknife), Traits.traitPrerequisite(Level17)],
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
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You deal Sneak Attack damage with your Psychic Blades.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: DexteritySaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Stunned, {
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
                }),
              ],
            },
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Rend Mind',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 3,
          resource: SoulknifeEnergyDice,
        },
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Thief

export const SupremeSneak = Traits.defineTrait('rogue/supreme-sneak', {
  name: 'Supreme Sneak',
  description: 'You gain another Cunning Strike effect: **Stealth Attack**.',
  effects: [
    CharacterEffects.modifyAbility(
      CunningStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Stealth Attack (Cost: 1d6)',
              class: ActionClass.Free,
              requirement: "You have the Hide action's Invisible condition.",
              trigger: {
                event: TriggerEvent.HitsWithAttack,
                requirement: 'You deal Sneak Attack damage.',
              },
              effects: [
                Actions.descriptive("This attack doesn't end that condition on you if you end the turn behind Three-Quarters Cover or Total Cover."),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Thief = Traits.defineTrait('rogue/thief', {
  name: 'Thief',
  description: 'A classic adventurer: part **burglar, treasure hunter, and explorer**.',
  tags: [RogueSubclass],
  effects: [CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [CharacterEffects.gainTrait(SupremeSneak)])],
})

export const FastHands = Abilities.defineAbility('rogue/fast-hands', {
  name: 'Fast Hands',
  prerequisites: [Traits.traitPrerequisite(Thief)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
  ],
  actions: [
    Actions.action({
      name: 'Sleight of Hand',
      class: ActionClass.Action,
      effects: [
        Actions.descriptive("You make a Dexterity (Sleight of Hand) check to pick a lock or disarm a trap with Thieves' Tools, or to pick a pocket."),
      ],
    }),
    Actions.action({
      name: 'Use an Object',
      class: ActionClass.Action,
      effects: [Actions.descriptive('You take the Utilize action, or take the Magic action to use a magic item that requires that action.')],
    }),
  ],
})

export const SecondStoryWork = Abilities.defineAbility('rogue/second-story-work', {
  name: 'Second-Story Work',
  prerequisites: [Traits.traitPrerequisite(Thief)],
  effects: [
    CharacterEffects.descriptive('**Climber:** you have a Climb Speed equal to your Speed.'),
    CharacterEffects.descriptive('**Jumper:** you can determine your jump distance using your Dexterity rather than your Strength.'),
  ],
})

export const UseMagicDevice = Abilities.defineAbility('rogue/use-magic-device', {
  name: 'Use Magic Device',
  prerequisites: [Traits.traitPrerequisite(Thief), Traits.traitPrerequisite(Level13)],
  effects: [
    CharacterEffects.descriptive('**Attunement:** you can attune to up to **four** magic items at once.'),
    CharacterEffects.descriptive(
      '**Charges:** whenever you use a magic item property that expends charges, roll **1d6**. On a 6, you use the property without expending the charges.'
    ),
    CharacterEffects.descriptive(
      "**Scrolls:** you can use any Spell Scroll, with Intelligence as your spellcasting ability for the spell. A cantrip or level 1 spell is cast reliably. For a higher-level spell, you must first succeed on an Intelligence (Arcana) check (DC 10 + the spell's level); if you fail, the scroll disintegrates."
    ),
  ],
})

export const ThiefsReflexes = Abilities.defineAbility('rogue/thiefs-reflexes', {
  name: "Thief's Reflexes",
  prerequisites: [Traits.traitPrerequisite(Thief), Traits.traitPrerequisite(Level17)],
  effects: [
    CharacterEffects.descriptive(
      'You can take **two turns** during the first round of any combat: the first at your normal Initiative, and the second at your Initiative minus 10.'
    ),
  ],
})

export const AllRogueEntities = [
  CoreTraits,
  Level1,
  Level2,
  Level3,
  Level4,
  Level5,
  Level6,
  Level7,
  Level8,
  Level9,
  Level10,
  Level11,
  Level12,
  Level13,
  Level14,
  Level15,
  Level16,
  Level17,
  Level18,
  Level19,
  Level20,
  RogueSubclass,
  SneakAttack,
  ThievesCant,
  WeaponMastery,
  CunningAction,
  SteadyAim,
  CunningStrike,
  UncannyDodge,
  Evasion,
  ReliableTalent,
  ImprovedCunningStrike,
  DeviousStrikes,
  SlipperyMind,
  Elusive,
  StrokeOfLuck,
  ArcaneTrickster,
  ArcaneTricksterSpellcasting,
  MageHandLegerdemain,
  MagicalAmbush,
  VersatileTrickster,
  SpellThief,
  Assassin,
  Assassinate,
  AssassinsTools,
  InfiltrationExpertise,
  EnvenomWeapons,
  DeathStrike,
  SoulknifeEnergyDice,
  Soulknife,
  PsiBolsteredKnack,
  PsychicWhispers,
  PsychicBlades,
  SoulBlades,
  PsychicVeil,
  RendMind,
  Thief,
  FastHands,
  SecondStoryWork,
  SupremeSneak,
  UseMagicDevice,
  ThiefsReflexes,
]
