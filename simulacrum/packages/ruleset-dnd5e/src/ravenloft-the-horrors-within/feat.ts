import { Abilities, ActionDurations, Actions, CharacterEffects, CharacterOptions, Characteristics, Tags, Traits } from '@simulacrum/ruleset'
import { ObjectPaths } from '@bessemer/cornerstone'
import { NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRole, MovementType, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Characteristic } from '@simulacrum/ruleset/characteristic'
import { ResourceCostProps } from '@simulacrum/ruleset/resource-pool'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { CharacteristicGroups, PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { HitPointDice } from '@simulacrum/ruleset-dnd5e/common'
import { Charmed, Deafened, Incapacitated, Stunned } from '@simulacrum/ruleset-dnd5e/condition'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import * as Feats from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SkillExpertise from '@simulacrum/ruleset-dnd5e/tag/skill-expertise'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'

const { CharismaSave, ConstitutionSave, ProficiencyBonus, WisdomSave } = PlayerCharacteristics

export const DarkGift = Tags.defineTraitTag('feat/dark-gift', {
  name: 'Dark Gift',
  description: 'A sinister bargain with the Dark Powers or another malevolent force, which grants supernatural abilities at a terrible price.',
})

export const SelectDarkGift = CharacterOptions.selectTraitOption('feat/select-dark-gift', {
  name: 'Dark Gift',
  filter: { tags: [DarkGift] },
})

// Dark Gifts aren't Origin feats, so this is how a choice of Origin feat leads to one
export const DarkGiftInsteadOfOriginFeat = Traits.defineTrait('feat/dark-gift-instead-of-origin-feat', {
  name: 'Dark Gift',
  description:
    "With the DM's permission, you gain a Dark Gift feat of your choice instead of an Origin feat. The DM can also bestow a Dark Gift during an adventure.",
  tags: [Feats.OriginFeat],
  repeatable: true,
  effects: [CharacterEffects.gainCharacterOption(SelectDarkGift)],
})

export const DarkGiftSaveDc = Characteristics.defineTemplate('dark-gift-save-dc', {
  name: 'Dark Gift Save DC',
  path: ObjectPaths.from('darkGiftSaveDc'),
})

/** What you save against to resist the price of a Dark Gift. */
export const DarkGiftSaveDC: Characteristic = Characteristics.defineCharacteristic({
  group: CharacteristicGroups.SaveDCs,
  template: DarkGiftSaveDc,
  baseValue: NumericExpressions.sum([13, ProficiencyBonus.variable]),
})

// ---------------------------------------------------------------------------------------------------------------------
// Shared

const proficiencyBonusPerLongRest = {
  size: ProficiencyBonus.variable,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
}

const action: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.Actions }]

const reactionUse: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.Reactions }, { cost: 1 }]

const language = "you know one more language of your choice from the language tables in the Player's Handbook."

// ---------------------------------------------------------------------------------------------------------------------
// Dark Gifts

export const SelectChanneledProwessProficiency = CharacterOptions.selectTraitOption('feat/echoing-soul/select-proficiency', {
  name: 'Channeled Prowess',
  filter: { tags: [SkillProficiencies.SkillProficiency] },
})

export const SelectChanneledProwessExpertise = CharacterOptions.selectTraitOption('feat/echoing-soul/select-expertise', {
  name: 'Channeled Prowess: Expertise',
  filter: { tags: [SkillExpertise.SkillExpertise] },
})

export const IntrusiveEchoes = Abilities.defineAbility('feat/echoing-soul/intrusive-echoes', {
  name: 'Intrusive Echoes',
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You have just made a D20 Test and rolled a **1** on the d20. You must then make this save.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.test({
            offense: DarkGiftSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Incapacitated, {
                  duration: Spells.untilEndOfYourNextTurn,
                  effects: [CharacterEffects.descriptive('Your Speed is halved.')],
                }),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const EchoingSoul = Traits.defineTrait('feat/echoing-soul', {
  name: 'Echoing Soul',
  description:
    'Echoes of a past or alternate life reach you, bringing skills and memories that threaten to overtake you.\n\n**Prerequisite:** Ravenloft campaign',
  tags: [DarkGift],
  effects: [
    CharacterEffects.gainCharacterOption(SelectChanneledProwessProficiency),
    CharacterEffects.gainCharacterOption(SelectChanneledProwessProficiency),
    CharacterEffects.gainCharacterOption(SelectChanneledProwessExpertise),
    CharacterEffects.descriptive(
      '**Channeled Prowess:** you gain proficiency in two skills of your choice, and Expertise in one skill you have proficiency in. Whenever you finish a Long Rest, you can change which skill has this Expertise.'
    ),
    CharacterEffects.descriptive(`**Inherent Tongues:** ${language}`),
    CharacterEffects.gainAbility(IntrusiveEchoes),
  ],
})

export const SelectGatheredWhispersSpellcastingAbility = CharacterOptions.selectTraitOption('feat/gathered-whispers/select-spellcasting-ability', {
  name: 'Spellcasting Ability',
  filter: {
    specificOptions: [Feats.MagicInitiateIntelligence, Feats.MagicInitiateWisdom, Feats.MagicInitiateCharisma],
  },
})

export const SpiritWhispersAugury = Abilities.defineAbility('feat/gathered-whispers/augury', {
  name: 'Spirit Whispers: Augury',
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
        'You cast Augury without a spell slot or spell components. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Activity,
      annotation: '1 minute',
    }),
  ],
  universal: false,
})

export const UnearthlyScream = Abilities.defineAbility('feat/gathered-whispers/unearthly-scream', {
  name: 'Unearthly Scream',
  resource: proficiencyBonusPerLongRest,
  costs: reactionUse,
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
      },
      effects: [Actions.descriptive('You add your **Proficiency Bonus** to your Armor Class against that attack, which might then miss you.')],
    }),
  ],
  universal: false,
})

export const VoicesFromBeyond = Abilities.defineAbility('feat/gathered-whispers/voices-from-beyond', {
  name: 'Voices from Beyond',
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You have just made a D20 Test and rolled a **1** on the d20. You must then make this save.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.test({
            offense: DarkGiftSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Deafened, {
                  duration: Spells.untilEndOfYourNextTurn,
                  effects: [CharacterEffects.descriptive('You have **Disadvantage** on ability checks and attack rolls.')],
                }),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const GatheredWhispers = Traits.defineTrait('feat/gathered-whispers', {
  name: 'Gathered Whispers',
  description: 'Whispering spirits that only you can hear haunt you.\n\n**Prerequisite:** Ravenloft campaign',
  tags: [DarkGift],
  effects: [
    CharacterEffects.gainAbility(Spells.Message),
    CharacterEffects.gainAbility(Spells.Augury),
    CharacterEffects.gainCharacterOption(SelectGatheredWhispersSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Spirit Whispers:** you know the Message cantrip, which you can cast without Material components, and always have Augury prepared. Choose Intelligence, Wisdom, or Charisma as your spellcasting ability for them.'
    ),
    CharacterEffects.gainAbility(SpiritWhispersAugury),
    CharacterEffects.gainAbility(UnearthlyScream),
    CharacterEffects.gainAbility(VoicesFromBeyond),
  ],
})

export const SelectLivingShadowSpellcastingAbility = CharacterOptions.selectTraitOption('feat/living-shadow/select-spellcasting-ability', {
  name: 'Spellcasting Ability',
  filter: {
    specificOptions: [Feats.MagicInitiateIntelligence, Feats.MagicInitiateWisdom, Feats.MagicInitiateCharisma],
  },
})

export const LengthenedStrike = Abilities.defineAbility('feat/living-shadow/lengthened-strike', {
  name: 'Lengthened Strike',
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You are making a melee attack roll as part of the Attack or Magic action on your turn.',
      effects: [Actions.descriptive('Your reach increases by **10 feet** for that attack.')],
    }),
  ],
  universal: false,
})

export const OminousWill = Abilities.defineAbility('feat/living-shadow/ominous-will', {
  name: 'Ominous Will',
  actions: [
    Actions.action({
      description:
        "**Shadow's Will (1d8)**\n\n- **1:** You take no action or Bonus Action, and spend all your movement moving in a random direction (1d4): north on a 1, east on a 2, south on a 3, or west on a 4.\n- **2–6:** You don't move or take a Bonus Action. You take the Attack action to make one melee attack against a random creature within reach, or take no action if there is none.\n- **7–8:** You have the [Prone](condition-tag:prone) condition, and your turn ends.",
      class: ActionClass.Free,
      requirement: 'You have just made a D20 Test and rolled a **1** on the d20. You must then make this save.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.test({
            offense: DarkGiftSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Incapacitated, {
                  duration: Spells.untilStartOfYourNextTurn,
                  endEffects: [Actions.descriptive("You roll on the Shadow's Will table to find out what you do on that turn.")],
                }),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const LivingShadow = Traits.defineTrait('feat/living-shadow', {
  name: 'Living Shadow',
  description: 'Your shadow is alive. It mostly serves you, but sometimes acts on its own will.\n\n**Prerequisite:** Ravenloft campaign',
  tags: [DarkGift],
  effects: [
    CharacterEffects.gainAbility(Spells.MageHand),
    CharacterEffects.gainCharacterOption(SelectLivingShadowSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Grasping Shadow:** you know the Mage Hand cantrip and can cast it without spell components. Choose Intelligence, Wisdom, or Charisma as your spellcasting ability for it.'
    ),
    CharacterEffects.gainAbility(LengthenedStrike),
    CharacterEffects.gainAbility(OminousWill),
  ],
})

export const MistWalk = Abilities.defineAbility('feat/mist-walker/mist-walk', {
  name: 'Mist Walk',
  description: 'You must be able to see the unoccupied space you teleport to.',
  resource: proficiencyBonusPerLongRest,
  costs: reactionUse,
  actions: [
    Actions.action({
      name: 'When Damaged',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TakesDamage,
      },
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 15)])],
    }),
    Actions.action({
      name: 'When Held',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [SavingThrow],
        requirement: 'The save was to avoid or end the Grappled or Restrained condition.',
      },
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 15)])],
    }),
  ],
  universal: false,
})

export const PoisonedRoots = Abilities.defineAbility('feat/mist-walker/poisoned-roots', {
  name: 'Poisoned Roots',
  actions: [
    Actions.action({
      description:
        'Whenever you finish a Long Rest, the area within 10 miles of you becomes a siphon that leeches away your vitality. You must make this save each time you finish a Short Rest there.',
      class: ActionClass.Activity,
      annotation: 'Short Rest',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.test({
            offense: DarkGiftSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.descriptive('You get no benefits from finishing that rest.')],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const MistWalker = Traits.defineTrait('feat/mist-walker', {
  name: 'Mist Walker',
  description:
    'You can slip through the grasp of the Mists, but they drain your life force if you stay in one area for too long.\n\n**Prerequisite:** Ravenloft campaign',
  tags: [DarkGift],
  effects: [
    CharacterEffects.descriptive(
      "**Domain Traveler:** when you enter the Mists to reach a specific domain, you count as having a Mist talisman keyed to it. You must know the domain's name, but needn't have been there before. This doesn't get you past borders that a Darklord has closed."
    ),
    CharacterEffects.gainAbility(MistWalk),
    CharacterEffects.gainAbility(PoisonedRoots),
  ],
})

export const SelectSecondSkinSpellcastingAbility = CharacterOptions.selectTraitOption('feat/second-skin/select-spellcasting-ability', {
  name: 'Spellcasting Ability',
  filter: {
    specificOptions: [Feats.MagicInitiateIntelligence, Feats.MagicInitiateWisdom, Feats.MagicInitiateCharisma],
  },
})

export const AlternateForm = Abilities.defineAbility('feat/second-skin/alternate-form', {
  name: 'Alternate Form',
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
    ...action,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        "You cast Alter Self without a spell slot or spell components, and it doesn't require Concentration. You can also cast it with any spell slots you have of the appropriate level.",
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const CatalystMoon = Traits.defineTrait('feat/second-skin/catalyst/moon', {
  name: '1: Seeing a particular phase of the moon',
  effects: [CharacterEffects.descriptive('**Change Catalyst:** seeing a particular phase of the moon can force you to transform.')],
})

export const CatalystFlower = Traits.defineTrait('feat/second-skin/catalyst/flower', {
  name: '2: Smelling a certain type of flower',
  effects: [CharacterEffects.descriptive('**Change Catalyst:** smelling a certain type of flower can force you to transform.')],
})

export const CatalystBells = Traits.defineTrait('feat/second-skin/catalyst/bells', {
  name: '3: Hearing temple bells ring',
  effects: [CharacterEffects.descriptive('**Change Catalyst:** hearing temple bells ring can force you to transform.')],
})

export const CatalystMelody = Traits.defineTrait('feat/second-skin/catalyst/melody', {
  name: '4: Hearing a particular melody',
  effects: [CharacterEffects.descriptive('**Change Catalyst:** hearing a particular melody can force you to transform.')],
})

export const CatalystSilver = Traits.defineTrait('feat/second-skin/catalyst/silver', {
  name: '5: Touching pure silver with your bare skin',
  effects: [CharacterEffects.descriptive('**Change Catalyst:** touching pure silver with your bare skin can force you to transform.')],
})

export const CatalystPerson = Traits.defineTrait('feat/second-skin/catalyst/person', {
  name: '6: Seeing someone who resembles a specific individual',
  effects: [CharacterEffects.descriptive('**Change Catalyst:** seeing someone who resembles a specific individual can force you to transform.')],
})

export const SelectChangeCatalyst = CharacterOptions.selectTraitOption('feat/second-skin/select-catalyst', {
  name: 'Change Catalyst (Roll 1d6)',
  filter: { specificOptions: [CatalystMoon, CatalystFlower, CatalystBells, CatalystMelody, CatalystSilver, CatalystPerson] },
})

export const InvoluntaryChange = Abilities.defineAbility('feat/second-skin/involuntary-change', {
  name: 'Involuntary Change',
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You experienced your Change Catalyst, and your next turn is starting. You must then make this save.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.test({
            offense: DarkGiftSaveDC,
            defense: CharismaSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.descriptive(
                  'You immediately use Alternate Form to cast Alter Self without a spell slot. If you have already expended its use, instead:'
                ),
                Actions.condition(Stunned, {
                  duration: Spells.untilStartOfYourNextTurn,
                }),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const SecondSkin = Traits.defineTrait('feat/second-skin', {
  name: 'Second Skin',
  description:
    'Most people never see your other side: a beast, a terrifying avenger, or a walking nightmare.\n\n**Prerequisite:** Ravenloft campaign',
  tags: [DarkGift],
  effects: [
    CharacterEffects.gainAbility(Spells.AlterSelf),
    CharacterEffects.gainCharacterOption(SelectSecondSkinSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Alternate Form:** you always have Alter Self prepared. Choose Intelligence, Wisdom, or Charisma as your spellcasting ability for it.'
    ),
    CharacterEffects.gainAbility(AlternateForm),
    CharacterEffects.gainCharacterOption(SelectChangeCatalyst),
    CharacterEffects.gainAbility(InvoluntaryChange),
  ],
})

export const SelectSecondMindProficiency = CharacterOptions.selectTraitOption('feat/symbiotic-being/select-proficiency', {
  name: 'Second Mind',
  filter: {
    specificOptions: [
      SkillProficiencies.Arcana,
      SkillProficiencies.Deception,
      SkillProficiencies.History,
      SkillProficiencies.Insight,
      SkillProficiencies.Intimidation,
      SkillProficiencies.Investigation,
      SkillProficiencies.Nature,
      SkillProficiencies.Perception,
      SkillProficiencies.Persuasion,
      SkillProficiencies.Religion,
    ],
  },
})

export const SustainedSymbiosis = Abilities.defineAbility('feat/symbiotic-being/sustained-symbiosis', {
  name: 'Sustained Symbiosis',
  resource: proficiencyBonusPerLongRest,
  costs: [
    ...reactionUse,
    {
      cost: 1,
      resource: HitPointDice.resource,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [SavingThrow],
      },
      effects: [Actions.descriptive('You roll the Hit Point Die you expended and add it to the saving throw, which might then succeed.')],
    }),
  ],
  universal: false,
})

export const SymbioticAgenda = Abilities.defineAbility('feat/symbiotic-being/symbiotic-agenda', {
  name: 'Symbiotic Agenda',
  actions: [
    Actions.action({
      description: "The DM can also have you make this save whenever you act against the symbiote's agenda.",
      class: ActionClass.Free,
      requirement: 'You have just made a D20 Test and rolled a **1** on the d20. You must then make this save.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.test({
            offense: DarkGiftSaveDC,
            defense: CharismaSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition(Charmed, {
                  duration: ActionDurations.hours(RandomExpressions.dice(1, 12)),
                  triggers: [
                    Actions.trigger({
                      event: TriggerEvent.TakesDamage,
                      effects: [
                        Actions.test({
                          offense: DarkGiftSaveDC,
                          defense: CharismaSave,
                          defenderRolls: true,
                          outcomes: {
                            failure: [Actions.expire()],
                          },
                        }),
                      ],
                    }),
                  ],
                  effects: [
                    CharacterEffects.descriptive("You must try to follow the symbiote's commands and further its goals, as determined by the DM."),
                  ],
                }),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const SymbioticBeing = Traits.defineTrait('feat/symbiotic-being', {
  name: 'Symbiotic Being',
  description:
    'A second being lives inside your body. It lends you its knowledge and aid while pursuing an agenda of its own.\n\n**Prerequisite:** Ravenloft campaign',
  tags: [DarkGift],
  effects: [
    CharacterEffects.descriptive(
      "**Entwined Existence:** the symbiote can't be targeted. It dies if you do, and revives if you are returned to life."
    ),
    CharacterEffects.gainCharacterOption(SelectSecondMindProficiency),
    CharacterEffects.descriptive(
      `**Second Mind:** you gain proficiency in Arcana, Deception, History, Insight, Intimidation, Investigation, Nature, Perception, Persuasion, or Religion. In addition, ${language}`
    ),
    CharacterEffects.gainAbility(SustainedSymbiosis),
    CharacterEffects.gainAbility(SymbioticAgenda),
  ],
})

export const BorrowedEyesBeastSense = Abilities.defineAbility('feat/watchers/beast-sense', {
  name: 'Borrowed Eyes: Beast Sense',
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
    ...action,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Beast Sense without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const BorrowedEyesSpeakWithAnimals = Abilities.defineAbility('feat/watchers/speak-with-animals', {
  name: 'Borrowed Eyes: Speak with Animals',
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
    ...action,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Speak with Animals without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const IncessantWatchers = Abilities.defineAbility('feat/watchers/incessant-watchers', {
  name: 'Incessant Watchers',
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You have just made a D20 Test and rolled a **1** on the d20. You must then make this save.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.test({
            offense: DarkGiftSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition('Paranoid', {
                  duration: ActionDurations.minutes(1),
                  triggers: [
                    Actions.trigger({
                      event: TriggerEvent.TurnEnd,
                      effects: [
                        Actions.test({
                          offense: DarkGiftSaveDC,
                          defense: WisdomSave,
                          defenderRolls: true,
                          outcomes: {
                            failure: [Actions.expire()],
                          },
                        }),
                      ],
                    }),
                  ],
                  effects: [CharacterEffects.descriptive('You have **Disadvantage** on D20 Tests.')],
                }),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const Watchers = Traits.defineTrait('feat/watchers', {
  name: 'Watchers',
  description:
    'Something unnatural is always watching you through scurrying vermin and other eerie creatures.\n\n**Prerequisite:** Ravenloft campaign',
  tags: [DarkGift],
  effects: [
    CharacterEffects.gainAbility(Spells.BeastSense),
    CharacterEffects.gainAbility(Spells.SpeakWithAnimals),
    CharacterEffects.descriptive('**Borrowed Eyes:** you always have Beast Sense and Speak with Animals prepared.'),
    CharacterEffects.gainAbility(BorrowedEyesBeastSense),
    CharacterEffects.gainAbility(BorrowedEyesSpeakWithAnimals),
    CharacterEffects.descriptive(
      '**Heightened Suspicion:** whenever you take the Search action, you can roll **1d4** and add it to any ability check you make as part of that action.'
    ),
    CharacterEffects.descriptive('**Incessant Watchers:** you have **Disadvantage** on saving throws against the Scrying spell.'),
    CharacterEffects.gainAbility(IncessantWatchers),
  ],
})

export const AllRavenloftFeatEntities: Array<RulesetEntity> = [
  DarkGift,
  DarkGiftSaveDC,
  DarkGiftInsteadOfOriginFeat,
  EchoingSoul,
  IntrusiveEchoes,
  GatheredWhispers,
  SpiritWhispersAugury,
  UnearthlyScream,
  VoicesFromBeyond,
  LivingShadow,
  LengthenedStrike,
  OminousWill,
  MistWalker,
  MistWalk,
  PoisonedRoots,
  SecondSkin,
  AlternateForm,
  InvoluntaryChange,
  CatalystMoon,
  CatalystFlower,
  CatalystBells,
  CatalystMelody,
  CatalystSilver,
  CatalystPerson,
  SymbioticBeing,
  SustainedSymbiosis,
  SymbioticAgenda,
  Watchers,
  BorrowedEyesBeastSense,
  BorrowedEyesSpeakWithAnimals,
  IncessantWatchers,
]
