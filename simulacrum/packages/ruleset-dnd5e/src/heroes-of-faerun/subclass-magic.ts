import { Abilities, ActionDurations, Actions, Attributes, CharacterEffects, CharacterOptions, Traits } from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRole, MovementType, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import * as Bard from '@simulacrum/ruleset-dnd5e/class/class-bard'
import * as Cleric from '@simulacrum/ruleset-dnd5e/class/class-cleric'
import * as Sorcerer from '@simulacrum/ruleset-dnd5e/class/class-sorcerer'
import * as Wizard from '@simulacrum/ruleset-dnd5e/class/class-wizard'
import { HitPointDice } from '@simulacrum/ruleset-dnd5e/common'
import { Invisible } from '@simulacrum/ruleset-dnd5e/condition'
import { Fire } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { TemporaryHitPointResourcePool, HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { Druid } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectArtisansTools } from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { SorceryPoints } from '@simulacrum/ruleset-dnd5e/tag/metamagic'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillExpertise from '@simulacrum/ruleset-dnd5e/tag/skill-expertise'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { Concentration } from '@simulacrum/ruleset-dnd5e/duration'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { BonusActions, Reactions } from '@simulacrum/ruleset-dnd5e/action-economy'

const { ArmorClass, BardLevel, CharismaModifier, IntelligenceModifier, MovementSpeed, SorcererLevel } = PlayerCharacteristics

const oncePerLongRest = {
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------------
// College of the Moon (Bard)

const BardicInspirationDie = Expressions.descriptive(
  '1 Bardic Inspiration die',
  NumericExpressions.sum([
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, 0])])]),
        NumericExpressions.multiply([-1, NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -4])])])]),
      ]),
      6
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -4])])]),
        NumericExpressions.multiply([-1, NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -9])])])]),
      ]),
      8
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -9])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -14])])]),
        ]),
      ]),
      10
    ),
    RandomExpressions.dice(NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -14])])]), 12),
  ])
) as Expression<number>

const inspirationUse = { cost: 1, resource: Bard.BardicInspiration.resource }

export const SelectPrimalLoreCantrip = CharacterOptions.selectAbilityOption('bard/select-primal-lore-cantrip', {
  name: 'Primal Lore Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Druid]],
  },
  loadout: null,
})

export const SelectPrimalLoreSkill = CharacterOptions.selectTraitOption('bard/select-primal-lore-skill', {
  name: 'Primal Lore Skill',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.AnimalHandling,
      SkillProficiencies.Insight,
      SkillProficiencies.Medicine,
      SkillProficiencies.Nature,
      SkillProficiencies.Perception,
      SkillProficiencies.Survival,
    ],
  },
})

export const PrimalLore = Traits.defineTrait('bard/primal-lore', {
  name: 'Primal Lore',
  description: 'You learn the secrets of the wilds: a **Druid cantrip** and one skill.',
  effects: [
    CharacterEffects.descriptive('You know **Druidic**.'),
    CharacterEffects.gainCharacterOption(SelectPrimalLoreCantrip),
    CharacterEffects.descriptive(
      'The Druid cantrip counts as a Bard spell for you, but not against the number of cantrips you know. Whenever you gain a Bard level, you can replace it with another Druid cantrip.'
    ),
    CharacterEffects.gainCharacterOption(SelectPrimalLoreSkill),
  ],
})

export const CollegeOfTheMoon = Traits.defineTrait('bard/college-of-the-moon', {
  name: 'College of the Moon',
  description: 'Bards who draw on the **primal magic of moonwells**, and tell the old tales of the wilds and the Fey.',
  tags: [Bard.BardSubclass],
  effects: [
    CharacterEffects.gainTrait(PrimalLore),
    CharacterEffects.conditional(Traits.traitPrerequisite(Bard.Level6), [CharacterEffects.gainAbility(Spells.Moonbeam, null)]),
  ],
})

export const MoonsInspiration = Abilities.defineAbility('bard/moons-inspiration', {
  name: "Moon's Inspiration",
  prerequisites: [Traits.traitPrerequisite(CollegeOfTheMoon)],
  actions: [
    Actions.action({
      name: 'Inspired Eclipse',
      description: 'You appear in an unoccupied space you can see. The condition also ends immediately after you deal damage or cast a spell.',
      class: ActionClass.Free,
      requirement: 'You take a Bonus Action to give a creature a Bardic Inspiration die.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition(Invisible, {
            duration: [
              Spells.untilStartOfYourNextTurn,
              ActionDurations.endsOn({
                event: TriggerEvent.Attacks,
              }),
            ],
          }),
          Actions.move(MovementType.Teleport, 30),
        ]),
      ],
    }),
    Actions.action({
      name: 'Lunar Vitality',
      description: 'You can use this once per turn. The target is the creature you healed.',
      class: ActionClass.Free,
      costs: [inspirationUse],
      requirement: 'You restore Hit Points to a creature with a spell.',
      effects: [
        Actions.select({
          range: Maths.Infinity,
          targets: Spells.AnyCreature,
          effects: [
            Actions.gainResource(HitPointResourcePool, BardicInspirationDie),
            Actions.condition('Lunar Vitality', {
              duration: ActionDurations.rounds(1, {
                boundary: 'TurnEnd',
                of: ActionRole.Bearer,
              }),
              effects: [Actions.bonus(MovementSpeed, 10)],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const BlessingOfMoonlight = Abilities.defineAbility('bard/blessing-of-moonlight', {
  name: 'Blessing of Moonlight',
  description: 'You always have the **Moonbeam** spell prepared.',
  prerequisites: [Traits.traitPrerequisite(CollegeOfTheMoon), Traits.traitPrerequisite(Bard.Level6)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Modify Moonbeam',
      class: ActionClass.Free,
      requirement: 'You cast Moonbeam.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Blessing of Moonlight', {
            duration: [Concentration, ActionDurations.minutes(1)],
            effects: [
              CharacterEffects.descriptive('You glow, shedding **Dim Light** in a 5-foot radius.'),
              CharacterEffects.descriptive(
                'Whenever a creature fails its save against this Moonbeam, another creature of your choice that you can see within 60 feet of you regains **2d4** Hit Points.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const EventidesSplendor = Abilities.defineAbility('bard/eventides-splendor', {
  name: "Eventide's Splendor",
  prerequisites: [Traits.traitPrerequisite(CollegeOfTheMoon), Traits.traitPrerequisite(Bard.Level14)],
  actions: [
    Actions.action({
      name: 'Shadow of the New Moon',
      description:
        'The creature you inspire can also have the [Invisible](condition-tag:invisible) condition until the start of its next turn, or until immediately after it makes an attack roll, deals damage, or casts a spell. It can immediately take a **Reaction** to teleport up to 30 feet to an unoccupied space it can see.',
      class: ActionClass.Free,
      requirement: 'You use Inspired Eclipse.',
    }),
    Actions.action({
      name: 'Vibrance of the Full Moon',
      description: 'You roll **1d6** and use the number rolled instead of expending a Bardic Inspiration die.',
      class: ActionClass.Free,
      requirement: 'You use Lunar Vitality.',
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Knowledge Domain (Cleric)

const channelDivinity = { cost: 1, resource: Cleric.ChannelDivinityPool }

export const KnowledgeDomainSpells = Traits.defineTrait('cleric/knowledge-domain-spells', {
  name: 'Knowledge Domain Spells',
  description: "You always have your domain's spells prepared. They count as Cleric spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.Command, null),
    CharacterEffects.gainAbility(Spells.ComprehendLanguages, null),
    CharacterEffects.gainAbility(Spells.DetectMagic, null),
    CharacterEffects.gainAbility(Spells.DetectThoughts, null),
    CharacterEffects.gainAbility(Spells.Identify, null),
    CharacterEffects.gainAbility(Spells.MindSpike, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Cleric.Level5), [
      CharacterEffects.gainAbility(Spells.DispelMagic, null),
      CharacterEffects.gainAbility(Spells.Nondetection, null),
      CharacterEffects.gainAbility(Spells.Tongues, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Cleric.Level7), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, null),
      CharacterEffects.gainAbility(Spells.Banishment, null),
      CharacterEffects.gainAbility(Spells.Confusion, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Cleric.Level9), [
      CharacterEffects.gainAbility(Spells.LegendLore, null),
      CharacterEffects.gainAbility(Spells.Scrying, null),
      CharacterEffects.gainAbility(Spells.SynapticStatic, null),
    ]),
  ],
})

export const BlessingOfArcana = Traits.defineTrait('cleric/blessings-of-knowledge/arcana', {
  name: 'Arcana (Blessings of Knowledge)',
  description: 'You gain proficiency and **Expertise** in Arcana.',
  universal: false,
  effects: [CharacterEffects.gainTrait(SkillProficiencies.Arcana), CharacterEffects.gainTrait(SkillExpertise.Arcana)],
})

export const BlessingOfHistory = Traits.defineTrait('cleric/blessings-of-knowledge/history', {
  name: 'History (Blessings of Knowledge)',
  description: 'You gain proficiency and **Expertise** in History.',
  universal: false,
  effects: [CharacterEffects.gainTrait(SkillProficiencies.History), CharacterEffects.gainTrait(SkillExpertise.History)],
})

export const BlessingOfNature = Traits.defineTrait('cleric/blessings-of-knowledge/nature', {
  name: 'Nature (Blessings of Knowledge)',
  description: 'You gain proficiency and **Expertise** in Nature.',
  universal: false,
  effects: [CharacterEffects.gainTrait(SkillProficiencies.Nature), CharacterEffects.gainTrait(SkillExpertise.Nature)],
})

export const BlessingOfReligion = Traits.defineTrait('cleric/blessings-of-knowledge/religion', {
  name: 'Religion (Blessings of Knowledge)',
  description: 'You gain proficiency and **Expertise** in Religion.',
  universal: false,
  effects: [CharacterEffects.gainTrait(SkillProficiencies.Religion), CharacterEffects.gainTrait(SkillExpertise.Religion)],
})

export const SelectBlessingOfKnowledge = CharacterOptions.selectTraitOption('cleric/select-blessing-of-knowledge', {
  name: 'Blessings of Knowledge',
  filter: { specificOptions: [BlessingOfArcana, BlessingOfHistory, BlessingOfNature, BlessingOfReligion] },
})

export const BlessingsOfKnowledge = Traits.defineTrait('cleric/blessings-of-knowledge', {
  name: 'Blessings of Knowledge',
  description: "Your studies give you one type of **Artisan's Tools** and mastery of **two** fields of lore.",
  effects: [
    CharacterEffects.gainCharacterOption(SelectArtisansTools),
    CharacterEffects.gainCharacterOption(SelectBlessingOfKnowledge),
    CharacterEffects.gainCharacterOption(SelectBlessingOfKnowledge),
  ],
})

export const SelectUnfetteredMindSave = CharacterOptions.selectTraitOption('cleric/select-unfettered-mind-save', {
  name: 'Unfettered Mind Saving Throw',
  description: "Choose Intelligence unless you already have that proficiency, in which case it isn't offered and you choose any other.",
  filter: { tags: [SavingThrowProficiencies.SavingThrowProficiency] },
})

export const UnfetteredMind = Traits.defineTrait('cleric/unfettered-mind', {
  name: 'Unfettered Mind',
  description:
    'You gain proficiency in **Intelligence** saving throws. If you already have it, you gain proficiency in another saving throw of your choice instead.',
  effects: [
    CharacterEffects.descriptive(
      'You have **telepathy** with a range of 60 feet, and can contact a number of creatures at once equal to your Wisdom modifier (minimum of one).'
    ),
    CharacterEffects.gainCharacterOption(SelectUnfetteredMindSave),
  ],
})

export const KnowledgeDomain = Traits.defineTrait('cleric/knowledge-domain', {
  name: 'Knowledge Domain',
  description: 'A seeker of **lore and understanding**, who prizes learning above all and draws secrets out of minds and magic.',
  tags: [Cleric.ClericSubclass],
  effects: [
    CharacterEffects.gainTrait(KnowledgeDomainSpells),
    CharacterEffects.gainTrait(BlessingsOfKnowledge),
    CharacterEffects.conditional(Traits.traitPrerequisite(Cleric.Level6), [CharacterEffects.gainTrait(UnfetteredMind)]),
  ],
})

export const MindMagic = Abilities.defineAbility('cleric/mind-magic', {
  name: 'Mind Magic',
  prerequisites: [Traits.traitPrerequisite(KnowledgeDomain)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    channelDivinity,
  ],
  actions: [
    Actions.action({
      description:
        'You cast a **Divination** spell of your Knowledge Domain Spells that you have prepared as part of this action, without a spell slot or Material components.',
      class: ActionClass.Action,
    }),
  ],
})

export const DivineForeknowledge = Abilities.defineAbility('cleric/divine-foreknowledge', {
  name: 'Divine Foreknowledge',
  prerequisites: [Traits.traitPrerequisite(KnowledgeDomain), Traits.traitPrerequisite(Cleric.Level17)],
  resource: oncePerLongRest,
  actions: [
    Actions.action({
      name: 'Glimpse the Future',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: BonusActions,
        },
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Divine Foreknowledge', {
            duration: ActionDurations.hours(1),
            effects: [CharacterEffects.descriptive('You have **Advantage** on D20 Tests.')],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Divine Foreknowledge',
      description: 'Expend a level 6+ spell slot to regain an expended use of this feature.',
      class: ActionClass.Free,
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Spellfire Sorcery (Sorcerer)

const FireOrRadiant = Expressions.descriptive('Fire or Radiant type (your choice)', Fire) as Expression<DamageType>

export const SpellfireBurst = Abilities.defineAbility('sorcerer/spellfire-burst', {
  name: 'Spellfire Burst',
  universal: false,
  actions: [
    Actions.action({
      description: 'You can use this once per turn. A creature other than you must be one you can see.',
      class: ActionClass.Free,
      requirement: 'On your turn, you spend at least 1 Sorcery Point as part of a Magic action or a Bonus Action.',
      effects: [
        Actions.choose([
          {
            label: 'Bolstering Flames',
            effects: [
              Actions.select({
                range: 30,
                targets: Spells.AnyCreature,
                effects: [
                  Actions.gainResource(
                    TemporaryHitPointResourcePool,
                    NumericExpressions.sum([RandomExpressions.dice(1, 4), CharismaModifier.variable])
                  ),
                ],
              }),
            ],
          },
          {
            label: 'Radiant Fire',
            effects: [
              Actions.select({
                range: 30,
                effects: [Actions.damage(RandomExpressions.dice(1, 4), FireOrRadiant)],
              }),
            ],
          },
        ]),
      ],
    }),
  ],
})

export const HonedSpellfire = Traits.defineTrait('sorcerer/honed-spellfire', {
  name: 'Honed Spellfire',
  description:
    'The Bolstering Flames of your **Spellfire Burst** add your Sorcerer level to the Temporary Hit Points, and the damage of its Radiant Fire becomes 1d8.',
  effects: [
    CharacterEffects.modifyAbility(
      SpellfireBurst,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              description: 'You can use this once per turn. A creature other than you must be one you can see.',
              class: ActionClass.Free,
              requirement: 'On your turn, you spend at least 1 Sorcery Point as part of a Magic action or a Bonus Action.',
              effects: [
                Actions.choose([
                  {
                    label: 'Bolstering Flames',
                    effects: [
                      Actions.select({
                        range: 30,
                        targets: Spells.AnyCreature,
                        effects: [
                          Actions.gainResource(
                            TemporaryHitPointResourcePool,
                            NumericExpressions.sum([RandomExpressions.dice(1, 4), CharismaModifier.variable, SorcererLevel.variable])
                          ),
                        ],
                      }),
                    ],
                  },
                  {
                    label: 'Radiant Fire',
                    effects: [
                      Actions.select({
                        range: 30,
                        effects: [Actions.damage(RandomExpressions.dice(1, 8), FireOrRadiant)],
                      }),
                    ],
                  },
                ]),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const SpellfireSpells = Traits.defineTrait('sorcerer/spellfire-spells', {
  name: 'Spellfire Spells',
  description:
    'You always have certain spells prepared, with more at Sorcerer levels 5, 7, and 9. They count as Sorcerer spells, but not against the number you can prepare.',
  effects: [
    CharacterEffects.gainAbility(Spells.CureWounds, null),
    CharacterEffects.gainAbility(Spells.GuidingBolt, null),
    CharacterEffects.gainAbility(Spells.LesserRestoration, null),
    CharacterEffects.gainAbility(Spells.ScorchingRay, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Sorcerer.Level5), [
      CharacterEffects.gainAbility(Spells.AuraOfVitality, null),
      CharacterEffects.gainAbility(Spells.DispelMagic, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Sorcerer.Level7), [
      CharacterEffects.gainAbility(Spells.FireShield, null),
      CharacterEffects.gainAbility(Spells.WallOfFire, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Sorcerer.Level9), [
      CharacterEffects.gainAbility(Spells.GreaterRestoration, null),
      CharacterEffects.gainAbility(Spells.FlameStrike, null),
    ]),
  ],
})

export const SpellfireSorcery = Traits.defineTrait('sorcerer/spellfire-sorcery', {
  name: 'Spellfire Sorcery',
  description: 'A sorcerer who channels the **raw magic of the Weave** as radiant flame that can heal or burn.',
  tags: [Sorcerer.SorcererSubclass],
  effects: [
    CharacterEffects.gainTrait(SpellfireSpells),
    CharacterEffects.gainAbility(SpellfireBurst),
    CharacterEffects.conditional(Traits.traitPrerequisite(Sorcerer.Level6), [CharacterEffects.gainAbility(Spells.Counterspell, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Sorcerer.Level14), [CharacterEffects.gainTrait(HonedSpellfire)]),
  ],
})

export const AbsorbSpells = Abilities.defineAbility('sorcerer/absorb-spells', {
  name: 'Absorb Spells',
  description: 'You always have the **Counterspell** spell prepared.',
  prerequisites: [Traits.traitPrerequisite(SpellfireSorcery), Traits.traitPrerequisite(Sorcerer.Level6)],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'A target fails its save against your Counterspell.',
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(SorceryPoints, RandomExpressions.dice(1, 4))])],
    }),
  ],
})

export const CrownOfSpellfire = Abilities.defineAbility('sorcerer/crown-of-spellfire', {
  name: 'Crown of Spellfire',
  prerequisites: [Traits.traitPrerequisite(SpellfireSorcery), Traits.traitPrerequisite(Sorcerer.Level18)],
  resource: oncePerLongRest,
  actions: [
    Actions.action({
      name: 'Don the Crown',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
      requirement: 'You use Innate Sorcery.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Crown of Spellfire', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('This ends early if your Innate Sorcery does.'),
              CharacterEffects.descriptive('**Flight:** you have a Fly Speed of 60 feet and can hover.'),
              CharacterEffects.descriptive(
                '**Spell Avoidance:** when a spell or other magical effect lets you make a save to take only half damage, you take **no damage** on a success and only **half** on a failure. You lose this benefit while you have the [Incapacitated](condition-tag:incapacitated) condition.'
              ),
            ],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Burning Life Force',
      description:
        "You can use this once per turn, and can expend more Hit Point Dice at once, up to your **Charisma modifier** (minimum of one die). Roll them and reduce the attack's damage by the total.",
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: HitPointDice.resource,
        },
      ],
      trigger: {
        event: TriggerEvent.HitByAttack,
        requirement: 'Your Crown of Spellfire is active.',
      },
    }),
    Actions.action({
      name: 'Restore Crown of Spellfire',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 5,
          resource: SorceryPoints,
        },
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Bladesinger (Wizard)

const AtLeastOneIntelligence = NumericExpressions.max([1, IntelligenceModifier.variable])

export const SelectWarAndSongSkill = CharacterOptions.selectTraitOption('wizard/select-war-and-song-skill', {
  name: 'War and Song Skill',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [SkillProficiencies.Acrobatics, SkillProficiencies.Athletics, SkillProficiencies.Performance, SkillProficiencies.Persuasion],
  },
})

export const TrainingInWarAndSong = Traits.defineTrait('wizard/training-in-war-and-song', {
  name: 'Training in War and Song',
  effects: [
    CharacterEffects.gainTrait(Proficiencies.OneHandedMartialMeleeWeapons),
    CharacterEffects.descriptive('You can use a Melee weapon you are proficient with as a **Spellcasting Focus** for your Wizard spells.'),
    CharacterEffects.gainCharacterOption(SelectWarAndSongSkill),
  ],
})

export const Bladesinger = Traits.defineTrait('wizard/bladesinger', {
  name: 'Bladesinger',
  description: 'A wizard of an elven tradition that weaves **swordplay, song, and spells** into one graceful defense.',
  tags: [Wizard.WizardSubclass],
  effects: [CharacterEffects.gainTrait(TrainingInWarAndSong)],
})

export const Bladesong = Abilities.defineAbility('wizard/bladesong', {
  name: 'Bladesong',
  prerequisites: [Traits.traitPrerequisite(Bladesinger)],
  resource: {
    size: AtLeastOneIntelligence,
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
        'You regain one expended use when you use **Arcane Recovery**.\n\nThe Bladesong ends early if you have the [Incapacitated](condition-tag:incapacitated) condition, don armor or a Shield, or use two hands to attack with a weapon. You can dismiss it at any time (no action required).',
      class: ActionClass.Action,
      requirement: "You aren't wearing armor or using a Shield.",
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Bladesong', {
            duration: ActionDurations.minutes(1),
            effects: [
              Actions.bonus(ArmorClass, AtLeastOneIntelligence),
              Actions.bonus(MovementSpeed, 10),
              CharacterEffects.descriptive('You have **Advantage** on Dexterity (Acrobatics) checks.'),
              CharacterEffects.descriptive(
                '**Bladework:** whenever you attack with a weapon you are proficient with, you can use your Intelligence modifier for the attack and damage rolls instead of Strength or Dexterity.'
              ),
              CharacterEffects.descriptive(
                '**Focus:** you add your Intelligence modifier to Constitution saving throws you make to maintain Concentration.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const BladesingerExtraAttack = Abilities.defineAbility('wizard/extra-attack', {
  name: 'Extra Attack',
  prerequisites: [Traits.traitPrerequisite(Bladesinger), Traits.traitPrerequisite(Wizard.Level6)],
  effects: [
    CharacterEffects.descriptive('You can attack **twice**, instead of once, whenever you take the Attack action on your turn.'),
    CharacterEffects.descriptive(
      'You can replace **one** of those attacks with casting one of your Wizard **cantrips** that has a casting time of an action.'
    ),
  ],
})

export const SongOfDefense = Abilities.defineAbility('wizard/song-of-defense', {
  name: 'Song of Defense',
  prerequisites: [Traits.traitPrerequisite(Bladesinger), Traits.traitPrerequisite(Wizard.Level10)],
  costs: [
    {
      cost: 1,
      resource: Reactions,
    },
  ],
  actions: [
    Actions.action({
      description: "Expend a spell slot to reduce the damage by **5 × the slot's level**.",
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TakesDamage,
        requirement: 'Your Bladesong is active.',
      },
    }),
  ],
})

export const SongOfVictory = Abilities.defineAbility('wizard/song-of-victory', {
  name: 'Song of Victory',
  prerequisites: [Traits.traitPrerequisite(Bladesinger), Traits.traitPrerequisite(Wizard.Level14)],
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      requirement: 'You have cast a spell that has a casting time of an action.',
      effects: [Actions.descriptive('You make one attack with a weapon.')],
    }),
  ],
})

export const AllFaerunMagicSubclassEntities: Array<RulesetEntity> = [
  PrimalLore,
  CollegeOfTheMoon,
  MoonsInspiration,
  BlessingOfMoonlight,
  EventidesSplendor,
  KnowledgeDomainSpells,
  BlessingsOfKnowledge,
  BlessingOfArcana,
  BlessingOfHistory,
  BlessingOfNature,
  BlessingOfReligion,
  KnowledgeDomain,
  MindMagic,
  UnfetteredMind,
  DivineForeknowledge,
  SpellfireSpells,
  SpellfireSorcery,
  SpellfireBurst,
  AbsorbSpells,
  HonedSpellfire,
  CrownOfSpellfire,
  TrainingInWarAndSong,
  Bladesinger,
  Bladesong,
  BladesingerExtraAttack,
  SongOfDefense,
  SongOfVictory,
]
