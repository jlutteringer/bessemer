import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  Tags,
  Traits,
  CharacterValues,
} from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRelation, ActionRole, ModifyTarget, MovementType, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { TraitReference } from '@simulacrum/ruleset/trait'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, UnarmedAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { IsUnarmored, IsWieldingShield } from '@simulacrum/ruleset-dnd5e/armor'
import { ArmorBase, SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { UnarmedStrike } from '@simulacrum/ruleset-dnd5e/common'
import { Charmed, Frightened } from '@simulacrum/ruleset-dnd5e/condition'
import { Bludgeoning } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { FullCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Bard, Class, Cleric, Druid, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillExpertise from '@simulacrum/ruleset-dnd5e/tag/skill-expertise'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { SelectMusicalInstrument } from '@simulacrum/ruleset-dnd5e/tag/tool'
import { AbilityCheck, AttackRoll, SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { Concentration } from '@simulacrum/ruleset-dnd5e/duration'

const {
  ArmorClass,
  BardLevel,
  CharismaModifier,
  CharismaSave,
  DexterityModifier,
  FinesseAttack,
  FullCasterLevel,
  MovementSpeed,
  ProficiencyBonus,
  WisdomSave,
} = PlayerCharacteristics

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('bard/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: { tags: [SkillProficiencies.SkillProficiency] },
})

export const SelectExpertise = CharacterOptions.selectTraitOption('bard/select-expertise', {
  name: 'Skill Expertise',
  filter: { tags: [SkillExpertise.SkillExpertise] },
})

export const SelectCantrip = CharacterOptions.selectAbilityOption('bard/select-cantrip', {
  name: 'Bard Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Bard]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel1 = CharacterOptions.selectAbilityOption('bard/select-spell-up-to-level-1', {
  name: 'Bard Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Bard]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel2 = CharacterOptions.selectAbilityOption('bard/select-spell-up-to-level-2', {
  name: 'Bard Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Bard]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel3 = CharacterOptions.selectAbilityOption('bard/select-spell-up-to-level-3', {
  name: 'Bard Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Bard]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel4 = CharacterOptions.selectAbilityOption('bard/select-spell-up-to-level-4', {
  name: 'Bard Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Bard]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel5 = CharacterOptions.selectAbilityOption('bard/select-spell-up-to-level-5', {
  name: 'Bard Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5], [Bard]],
  },
  loadout: null,
})

export const SelectMagicalSecretUpToLevel5 = CharacterOptions.selectAbilityOption('bard/select-magical-secret-up-to-level-5', {
  name: 'Bard Spell (Magical Secrets)',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5], [Bard, Cleric, Druid, Wizard]],
  },
  loadout: null,
})

export const SelectMagicalSecretUpToLevel6 = CharacterOptions.selectAbilityOption('bard/select-magical-secret-up-to-level-6', {
  name: 'Bard Spell (Magical Secrets)',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6], [Bard, Cleric, Druid, Wizard]],
  },
  loadout: null,
})

export const SelectMagicalSecretUpToLevel7 = CharacterOptions.selectAbilityOption('bard/select-magical-secret-up-to-level-7', {
  name: 'Bard Spell (Magical Secrets)',
  filter: {
    tags: [
      Spells.Spell,
      [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7],
      [Bard, Cleric, Druid, Wizard],
    ],
  },
  loadout: null,
})

export const SelectMagicalSecretUpToLevel8 = CharacterOptions.selectAbilityOption('bard/select-magical-secret-up-to-level-8', {
  name: 'Bard Spell (Magical Secrets)',
  filter: {
    tags: [
      Spells.Spell,
      [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8],
      [Bard, Cleric, Druid, Wizard],
    ],
  },
  loadout: null,
})

export const SelectMagicalSecretUpToLevel9 = CharacterOptions.selectAbilityOption('bard/select-magical-secret-up-to-level-9', {
  name: 'Bard Spell (Magical Secrets)',
  filter: {
    tags: [
      Spells.Spell,
      [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8, Spells.Rank9],
      [Bard, Cleric, Druid, Wizard],
    ],
  },
  loadout: null,
})

export const BardSpellcasting = Traits.defineTrait('bard/spellcasting', {
  name: 'Bard Spellcasting',
  description:
    'You cast Bard spells with **Charisma**, and can use a Musical Instrument as your Spellcasting Focus. Whenever you gain a Bard level, you can replace one of your cantrips and one of your prepared spells with others from the Bard list. A prepared spell must be of a level for which you have spell slots.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.modifyCharacteristic(FullCasterLevel, Attributes.modifier(Patches.sum(BardLevel.variable))),
    CharacterEffects.gainTrait(FullCasterSlots),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    ...Array.from(
      {
        length: 4,
      },
      () => CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1)
    ),
  ],
})

export const BardSubclass = Tags.defineTraitTag('bard/subclass', { name: 'Bard Subclass' })

export const SelectBardSubclass = CharacterOptions.selectTraitOption('bard/select-subclass', {
  name: 'Bard Subclass',
  filter: { tags: [BardSubclass] },
})

export const CoreTraits = Traits.defineTrait('bard/core-traits', {
  name: 'Bard Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(3))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Dexterity),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Charisma),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    ...Array.from(
      {
        length: 3,
      },
      () => CharacterEffects.gainCharacterOption(SelectSkillProficiency)
    ),
    ...Array.from(
      {
        length: 3,
      },
      () => CharacterEffects.gainCharacterOption(SelectMusicalInstrument)
    ),
  ],
})

export const Level1 = Traits.defineTrait('bard/level-1', {
  name: 'Bard',
  description:
    "A performer whose words, music, and dance carry **magic**, inspiring allies and disheartening foes.\n\n**Primary Ability:** Charisma\n\n**Hit Point Die:** d8 per Bard level\n\n**Starting Equipment:** Leather Armor, 2 Daggers, a Musical Instrument of your choice, Entertainer's Pack, and 19 GP; or 90 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([
      Expressions.equals([CharacterValues.Level, 1]),
      Expressions.and([Expressions.greaterThanOrEqual(PlayerCharacteristics.Charisma.variable, 13)]),
    ]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.conditional(
      Expressions.and([Expressions.not(Expressions.equals([CharacterValues.Level, 1])), Expressions.not(Traits.traitPrerequisite(CoreTraits))]),
      [
        CharacterEffects.gainTrait(Proficiencies.LightArmor),
        CharacterEffects.gainCharacterOption(SelectSkillProficiency),
        CharacterEffects.gainCharacterOption(SelectMusicalInstrument),
      ]
    ),
    CharacterEffects.gainTrait(BardSpellcasting),
  ],
})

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

export const BardicInspiration = Abilities.defineAbility('bard/bardic-inspiration', {
  name: 'Bardic Inspiration',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  resource: {
    size: NumericExpressions.max([1, CharismaModifier.variable]),
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  actions: [
    Actions.action({
      name: 'Inspire',
      description:
        'Your Bardic Inspiration die is a d6, a d8 from Bard level 5, a d10 from level 10, and a d12 from level 15. The creature you inspire must be able to see or hear you, and can have only one of these dice at a time.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.select({
          range: 60,
          effects: [
            Actions.condition('Bardic Inspiration', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive(
                  'Once, when it fails a D20 Test, it can roll the Bardic Inspiration die and add the number to the d20, which can turn the failure into a success. The die is expended when rolled.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

const inspirationUse = { cost: 1, resource: BardicInspiration.resource }

// The Boon of Skill adds the Proficiency Bonus itself, without the proficiency traits
const ProficientInAllSkills = 'trait:feat/boon-of-skill' as TraitReference

export const JackOfAllTrades = Traits.defineTrait('bard/jack-of-all-trades', {
  name: 'Jack of All Trades',
  description:
    'You can add half your Proficiency Bonus (rounded down) to any ability check that uses a skill in which you lack proficiency and that does not otherwise use your Proficiency Bonus.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Acrobatics,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(
              Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Acrobatics), Traits.traitPrerequisite(ProficientInAllSkills)])
            )
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.AnimalHandling,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(
              Expressions.or([Traits.traitPrerequisite(SkillProficiencies.AnimalHandling), Traits.traitPrerequisite(ProficientInAllSkills)])
            )
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Arcana,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Arcana), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Athletics,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Athletics), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Deception,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Deception), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.History,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.History), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Insight,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Insight), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Intimidation,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(
              Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Intimidation), Traits.traitPrerequisite(ProficientInAllSkills)])
            )
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Investigation,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(
              Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Investigation), Traits.traitPrerequisite(ProficientInAllSkills)])
            )
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Medicine,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Medicine), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Nature,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Nature), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Perception,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(
              Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Perception), Traits.traitPrerequisite(ProficientInAllSkills)])
            )
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Performance,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(
              Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Performance), Traits.traitPrerequisite(ProficientInAllSkills)])
            )
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Persuasion,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(
              Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Persuasion), Traits.traitPrerequisite(ProficientInAllSkills)])
            )
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Religion,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Religion), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SleightOfHand,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(
              Expressions.or([Traits.traitPrerequisite(SkillProficiencies.SleightOfHand), Traits.traitPrerequisite(ProficientInAllSkills)])
            )
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Stealth,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Stealth), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Survival,
      Attributes.modifier(
        Patches.sum(NumericExpressions.round(NumericExpressions.multiply([ProficiencyBonus.variable, 1 / 2]), 0, RoundingMode.Floor)),
        {
          condition: Expressions.descriptive(
            "you aren't proficient",
            Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Survival), Traits.traitPrerequisite(ProficientInAllSkills)]))
          ) as Expression<boolean>,
        }
      )
    ),
  ],
})

export const Level2 = Traits.defineTrait('bard/level-2', {
  name: 'Bard (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectExpertise),
    CharacterEffects.gainCharacterOption(SelectExpertise),
    CharacterEffects.gainTrait(JackOfAllTrades),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
  ],
})

export const Level3 = Traits.defineTrait('bard/level-3', {
  name: 'Bard (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectBardSubclass),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
  ],
})

export const Level4 = Traits.defineTrait('bard/level-4', {
  name: 'Bard (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
  ],
})

export const FontOfInspiration = Traits.defineTrait('bard/font-of-inspiration', {
  name: 'Font of Inspiration',
  description:
    'You now regain all expended uses of **Bardic Inspiration** when you finish a Short or Long Rest, and can expend a spell slot to regain one.',
  effects: [
    CharacterEffects.modifyResourcePool(
      BardicInspiration.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({ refresh: Patches.concatenate([{ period: GameTimeUnit.ShortRest, amount: RelativeAmount.All }]) })
      )
    ),
    CharacterEffects.modifyAbility(
      BardicInspiration,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Restore Bardic Inspiration',
              description: 'Expend a spell slot to regain one expended use of this feature.',
              class: ActionClass.Free,
            }),
          ]),
        })
      )
    ),
  ],
})

export const Level5 = Traits.defineTrait('bard/level-5', {
  name: 'Bard (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(FontOfInspiration),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
  ],
})

export const Level6 = Traits.defineTrait('bard/level-6', {
  name: 'Bard (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
  ],
})

export const Level7 = Traits.defineTrait('bard/level-7', {
  name: 'Bard (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
  ],
})

export const Countercharm = Abilities.defineAbility('bard/countercharm', {
  name: 'Countercharm',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.FailsTest,
        subject: {
          targets: Spells.AnyCreature,
          range: 30,
        },
        tests: [SavingThrow],
        requirement: 'The save is against an effect that applies the Charmed or Frightened condition.',
      },
      effects: [Actions.reroll(), Actions.descriptive('The new roll has Advantage.')],
    }),
  ],
})

export const Level8 = Traits.defineTrait('bard/level-8', {
  name: 'Bard (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
  ],
})

export const Level9 = Traits.defineTrait('bard/level-9', {
  name: 'Bard (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectExpertise),
    CharacterEffects.gainCharacterOption(SelectExpertise),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
  ],
})

export const MagicalSecrets = Traits.defineTrait('bard/magical-secrets', {
  name: 'Magical Secrets',
  description:
    'The prepared spells you gain from this Bard level on can come from the **Bard**, **Cleric**, **Druid**, and **Wizard** spell lists, as can any spell with which you replace a prepared Bard spell. They count as Bard spells for you.',
  effects: [],
})

export const Level10 = Traits.defineTrait('bard/level-10', {
  name: 'Bard (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(MagicalSecrets),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.gainCharacterOption(SelectMagicalSecretUpToLevel5),
  ],
})

export const Level11 = Traits.defineTrait('bard/level-11', {
  name: 'Bard (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectMagicalSecretUpToLevel6),
  ],
})

export const Level12 = Traits.defineTrait('bard/level-12', {
  name: 'Bard (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('bard/level-13', {
  name: 'Bard (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectMagicalSecretUpToLevel7),
  ],
})

export const Level14 = Traits.defineTrait('bard/level-14', {
  name: 'Bard (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const Level15 = Traits.defineTrait('bard/level-15', {
  name: 'Bard (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectMagicalSecretUpToLevel8),
  ],
})

export const Level16 = Traits.defineTrait('bard/level-16', {
  name: 'Bard (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('bard/level-17', {
  name: 'Bard (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectMagicalSecretUpToLevel9),
  ],
})

export const Level18 = Traits.defineTrait('bard/level-18', {
  name: 'Bard (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectMagicalSecretUpToLevel9),
  ],
})

export const SuperiorInspiration = Abilities.defineAbility('bard/superior-inspiration', {
  name: 'Superior Inspiration',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  effects: [
    CharacterEffects.descriptive(
      'When you roll Initiative with fewer than two uses of **Bardic Inspiration** left, you regain expended uses until you have **two**.'
    ),
  ],
})

export const Level19 = Traits.defineTrait('bard/level-19', {
  name: 'Bard (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
    CharacterEffects.gainCharacterOption(SelectMagicalSecretUpToLevel9),
  ],
})

export const WordsOfCreation = Traits.defineTrait('bard/words-of-creation', {
  name: 'Words of Creation',
  description: 'You have mastered the words of life and death, and always have the **Power Word Heal** and **Power Word Kill** spells prepared.',
  effects: [
    CharacterEffects.gainAbility(Spells.PowerWordHeal, null),
    CharacterEffects.gainAbility(Spells.PowerWordKill, null),
    CharacterEffects.descriptive(
      'When you cast either spell, you can target a **second creature** with it if that creature is within 10 feet of the first target.'
    ),
  ],
})

export const Level20 = Traits.defineTrait('bard/level-20', {
  name: 'Bard (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(BardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(WordsOfCreation),
    CharacterEffects.gainCharacterOption(SelectMagicalSecretUpToLevel9),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// College of Dance

const IsUnencumbered = Expressions.descriptive(
  "you aren't wearing armor or wielding a Shield",
  Expressions.and([IsUnarmored, Expressions.not(IsWieldingShield)])
) as Expression<boolean>

export const DazzlingFootwork = Traits.defineTrait('bard/dazzling-footwork', {
  name: 'Dazzling Footwork',
  description: "You gain these benefits while you aren't wearing armor or wielding a Shield.",
  effects: [
    CharacterEffects.descriptive('**Dance Virtuoso:** you have Advantage on Charisma (Performance) checks that involve you dancing.'),
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([10, DexterityModifier.variable, CharismaModifier.variable])), {
        combinability: ArmorBase,
        condition: IsUnencumbered,
      })
    ),
    CharacterEffects.descriptive(
      '**Agile Strikes:** when you expend a use of Bardic Inspiration as part of an action, a Bonus Action, or a Reaction, you can make one Unarmed Strike as part of it.'
    ),
    CharacterEffects.descriptive(
      "**Bardic Damage:** you can use Dexterity instead of Strength for the attack rolls of your Unarmed Strikes. You can also replace a strike's normal damage with Bludgeoning damage equal to a roll of your Bardic Inspiration die plus your Dexterity modifier, which doesn't expend the die."
    ),
    CharacterEffects.modifyAbility(
      UnarmedStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.attack({
              name: 'Damage (Dazzling Footwork)',
              class: ActionClass.Action,
              costs: [{ cost: 1, resource: ActionEconomy.Actions }],
              tags: [UnarmedAttack, Melee],
              range: 5,
              offense: FinesseAttack,
              defense: ArmorClass,
              dice: BardicInspirationDie,
              damageType: Bludgeoning,
              potency: DexterityModifier,
            }),
          ]),
        })
      )
    ),
  ],
})

export const CollegeOfDance = Traits.defineTrait('bard/college-of-dance', {
  name: 'College of Dance',
  description: 'Bards who express the Words of Creation through **movement**, in harmony with the whirling cosmos.',
  tags: [BardSubclass],
  effects: [CharacterEffects.gainTrait(DazzlingFootwork)],
})

export const InspiringMovement = Abilities.defineAbility('bard/inspiring-movement', {
  name: 'Inspiring Movement',
  prerequisites: [Traits.traitPrerequisite(CollegeOfDance), Traits.traitPrerequisite(Level6)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
    inspirationUse,
  ],
  actions: [
    Actions.action({
      description: 'None of this movement provokes Opportunity Attacks.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TurnEnd,
        subject: {
          targets: [ActionRelation.Enemy],
          range: 5,
        },
        requirement: 'You can see the enemy.',
      },
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.move(
            MovementType.Stride,
            NumericExpressions.round(NumericExpressions.multiply([MovementSpeed.variable, 1 / 2]), 0, RoundingMode.Floor)
          ),
        ]),
        Actions.select({
          range: 30,
          targets: [ActionRelation.Ally],
          effects: [Actions.descriptive('It can use its Reaction to move up to half its Speed.')],
        }),
      ],
    }),
  ],
})

export const TandemFootwork = Abilities.defineAbility('bard/tandem-footwork', {
  name: 'Tandem Footwork',
  prerequisites: [Traits.traitPrerequisite(CollegeOfDance), Traits.traitPrerequisite(Level6)],
  costs: [inspirationUse],
  actions: [
    Actions.action({
      description: 'You roll your Bardic Inspiration die once for everyone. Your allies must be able to see or hear you.',
      class: ActionClass.Free,
      requirement: "You are rolling Initiative and don't have the Incapacitated condition.",
      effects: [
        Actions.on(ActionRole.Self, [Actions.descriptive('You gain a bonus to Initiative equal to the number rolled.')]),
        Actions.select({
          area: { type: AreaShape.Sphere, radius: 30 },
          targets: [ActionRelation.Ally],
          effects: [Actions.descriptive('It gains the same bonus.')],
        }),
      ],
    }),
  ],
})

export const LeadingEvasion = Abilities.defineAbility('bard/leading-evasion', {
  name: 'Leading Evasion',
  description: "You can't use this while you have the Incapacitated condition.",
  prerequisites: [Traits.traitPrerequisite(CollegeOfDance), Traits.traitPrerequisite(Level14)],
  effects: [
    CharacterEffects.descriptive(
      'When an effect lets you make a Dexterity saving throw to take only half damage, you take **no damage** on a success and only **half** on a failure.'
    ),
    CharacterEffects.descriptive('You can share this benefit with any creatures within 5 feet of you that are making the same save.'),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// College of Glamour

export const CollegeOfGlamour = Traits.defineTrait('bard/college-of-glamour', {
  name: 'College of Glamour',
  description: 'Bards who weave the **beguiling magic of the Feywild** into their performances, stirring wonder and dread alike.',
  tags: [BardSubclass],
  effects: [
    CharacterEffects.gainAbility(Spells.CharmPerson, null),
    CharacterEffects.gainAbility(Spells.MirrorImage, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [CharacterEffects.gainAbility(Spells.Command, null)]),
  ],
})

const beguiled = {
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
}

export const BeguilingMagic = Abilities.defineAbility('bard/beguiling-magic', {
  name: 'Beguiling Magic',
  description: 'You always have the **Charm Person** and **Mirror Image** spells prepared.',
  prerequisites: [Traits.traitPrerequisite(CollegeOfGlamour)],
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
      name: 'Beguile',
      description: 'You must be able to see the target.',
      class: ActionClass.Free,
      requirement: 'You just cast an Enchantment or Illusion spell using a spell slot.',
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
                  Actions.choose(
                    [
                      {
                        effects: [Actions.condition(Charmed, beguiled)],
                      },
                      {
                        effects: [Actions.condition(Frightened, beguiled)],
                      },
                    ],
                    {
                      by: ActionRole.Self,
                    }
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
      name: 'Restore Beguiling Magic',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [inspirationUse],
    }),
  ],
})

export const MantleOfInspiration = Abilities.defineAbility('bard/mantle-of-inspiration', {
  name: 'Mantle of Inspiration',
  prerequisites: [Traits.traitPrerequisite(CollegeOfGlamour)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
    inspirationUse,
  ],
  actions: [
    Actions.action({
      description: 'You roll the die once for all the creatures you choose.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 60,
          count: NumericExpressions.max([1, CharismaModifier.variable]),
          effects: [
            Actions.gainResource(TemporaryHitPointResourcePool, Actions.double(BardicInspirationDie)),
            Actions.descriptive('It can then use its Reaction to move up to its Speed without provoking Opportunity Attacks.'),
          ],
        }),
      ],
    }),
  ],
})

export const MantleOfMajesty = Abilities.defineAbility('bard/mantle-of-majesty', {
  name: 'Mantle of Majesty',
  description: 'You always have the **Command** spell prepared.',
  prerequisites: [Traits.traitPrerequisite(CollegeOfGlamour), Traits.traitPrerequisite(Level6)],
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
      name: 'Assume Mantle of Majesty',
      description: 'You cast **Command** without expending a spell slot, and take on an unearthly appearance.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Mantle of Majesty', {
            duration: [Concentration, ActionDurations.minutes(1)],
            effects: [
              CharacterEffects.descriptive('You can cast **Command** as a Bonus Action without expending a spell slot.'),
              CharacterEffects.descriptive('Creatures Charmed by you automatically fail their saves against the Command you cast with this feature.'),
            ],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Mantle of Majesty',
      description: 'Expend a level 3+ spell slot to regain an expended use of this feature.',
      class: ActionClass.Free,
    }),
  ],
})

export const UnbreakableMajesty = Abilities.defineAbility('bard/unbreakable-majesty', {
  name: 'Unbreakable Majesty',
  prerequisites: [Traits.traitPrerequisite(CollegeOfGlamour), Traits.traitPrerequisite(Level14)],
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'This ends early if you have the Incapacitated condition.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Unbreakable Majesty', {
            duration: ActionDurations.minutes(1),
            triggers: [
              Actions.trigger({
                event: TriggerEvent.HitByAttack,
                requirement: 'It is the first time the attacker hits you with an attack roll this turn.',
                effects: [
                  Actions.on(ActionRole.Object, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
                      defense: CharismaSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [Actions.descriptive('The attack misses instead.')],
                        failure: [],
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

// ---------------------------------------------------------------------------------------------------------------------
// College of Lore

export const BonusProficiencies = Traits.defineTrait('bard/bonus-proficiencies', {
  name: 'Bonus Proficiencies',
  effects: Array.from(
    {
      length: 3,
    },
    () => CharacterEffects.gainCharacterOption(SelectSkillProficiency)
  ),
})

export const SelectMagicalDiscovery = CharacterOptions.selectAbilityOption('bard/select-magical-discovery', {
  name: 'Magical Discoveries',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip, Spells.Rank1, Spells.Rank2, Spells.Rank3], [Cleric, Druid, Wizard]],
  },
})

export const MagicalDiscoveries = Traits.defineTrait('bard/magical-discoveries', {
  name: 'Magical Discoveries',
  description:
    'You always have the chosen spells prepared. Each must be a cantrip or of a level for which you have Bard spell slots. Whenever you gain a Bard level, you can replace one of them with another **Cleric**, **Druid**, or **Wizard** spell that meets these requirements.',
  effects: [CharacterEffects.gainCharacterOption(SelectMagicalDiscovery), CharacterEffects.gainCharacterOption(SelectMagicalDiscovery)],
})

export const CollegeOfLore = Traits.defineTrait('bard/college-of-lore', {
  name: 'College of Lore',
  description: 'Bards who **collect spells and secrets** from every source, and use their wit to expose lies and deflate the self-important.',
  tags: [BardSubclass],
  effects: [
    CharacterEffects.gainTrait(BonusProficiencies),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [CharacterEffects.gainTrait(MagicalDiscoveries)]),
  ],
})

export const CuttingWords = Abilities.defineAbility('bard/cutting-words', {
  name: 'Cutting Words',
  prerequisites: [Traits.traitPrerequisite(CollegeOfLore)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
    inspirationUse,
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      requirement: 'A creature you can see within 60 feet of you makes a damage roll, or succeeds on an ability check or attack roll.',
      effects: [
        Actions.modify(ModifyTarget.Roll, Actions.negative(BardicInspirationDie)),
        Actions.descriptive('This can turn a success into a failure.'),
      ],
    }),
  ],
})

export const PeerlessSkill = Abilities.defineAbility('bard/peerless-skill', {
  name: 'Peerless Skill',
  prerequisites: [Traits.traitPrerequisite(CollegeOfLore), Traits.traitPrerequisite(Level14)],
  costs: [inspirationUse],
  actions: [
    Actions.action({
      description: "If you still fail, the use of Bardic Inspiration isn't expended.",
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.FailsTest, tests: [AbilityCheck, AttackRoll] },
      effects: [Actions.modify(ModifyTarget.Roll, BardicInspirationDie)],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// College of Valor

export const MartialTraining = Traits.defineTrait('bard/martial-training', {
  name: 'Martial Training',
  effects: [
    CharacterEffects.gainTrait(Proficiencies.MartialWeapons),
    CharacterEffects.gainTrait(Proficiencies.MediumArmor),
    CharacterEffects.gainTrait(Proficiencies.Shields),
    CharacterEffects.descriptive('You can use a Simple or Martial weapon as a **Spellcasting Focus** for your Bard spells.'),
  ],
})

export const CollegeOfValor = Traits.defineTrait('bard/college-of-valor', {
  name: 'College of Valor',
  description: 'Bards who **sing the deeds of ancient heroes**, keeping their memory alive and inspiring new ones on the battlefield.',
  tags: [BardSubclass],
  effects: [CharacterEffects.gainTrait(MartialTraining)],
})

export const CombatInspiration = Abilities.defineAbility('bard/combat-inspiration', {
  name: 'Combat Inspiration',
  description: 'A creature that has a Bardic Inspiration die from you can also use it in one of these ways.',
  prerequisites: [Traits.traitPrerequisite(CollegeOfValor)],
  effects: [
    CharacterEffects.descriptive(
      '**Defense:** when an attack roll hits it, it can use its Reaction to roll the die and add the number to its AC against that attack, which can make the attack miss.'
    ),
    CharacterEffects.descriptive(
      "**Offense:** right after it hits a target with an attack roll, it can roll the die and add the number to the attack's damage against that target."
    ),
  ],
})

export const ExtraAttack = Abilities.defineAbility('bard/extra-attack', {
  name: 'Extra Attack',
  prerequisites: [Traits.traitPrerequisite(CollegeOfValor), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive('You can attack **twice**, instead of once, whenever you take the Attack action on your turn.'),
    CharacterEffects.descriptive(
      'You can replace **one** of those attacks with casting one of your **cantrips** that has a casting time of an action.'
    ),
  ],
})

export const BattleMagic = Abilities.defineAbility('bard/battle-magic', {
  name: 'Battle Magic',
  prerequisites: [Traits.traitPrerequisite(CollegeOfValor), Traits.traitPrerequisite(Level14)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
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

export const AllBardEntities = [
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
  BardSpellcasting,
  BardSubclass,
  BardicInspiration,
  JackOfAllTrades,
  FontOfInspiration,
  Countercharm,
  MagicalSecrets,
  SuperiorInspiration,
  WordsOfCreation,
  DazzlingFootwork,
  CollegeOfDance,
  InspiringMovement,
  TandemFootwork,
  LeadingEvasion,
  CollegeOfGlamour,
  BeguilingMagic,
  MantleOfInspiration,
  MantleOfMajesty,
  UnbreakableMajesty,
  BonusProficiencies,
  MagicalDiscoveries,
  CollegeOfLore,
  CuttingWords,
  PeerlessSkill,
  MartialTraining,
  CollegeOfValor,
  CombatInspiration,
  ExtraAttack,
  BattleMagic,
]
