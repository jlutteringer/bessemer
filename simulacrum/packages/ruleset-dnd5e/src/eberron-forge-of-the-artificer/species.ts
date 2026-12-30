import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  CharacterValues,
  Loadout,
  Tags,
  Traits,
} from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, MovementType, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, UnarmedAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Piercing } from '@simulacrum/ruleset-dnd5e/damage-type'
import { CantripLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import { TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { Cleric, Druid, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { Darkvision, Medium, SelectSmallOrMedium, SelectSpellcastingAbility, Species } from '@simulacrum/ruleset-dnd5e/tag/species'
import * as Tools from '@simulacrum/ruleset-dnd5e/tag/tool'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import * as ArtisansTools from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'

const { ArmorClass, MeleeAttack, MovementSpeed, ProficiencyBonus, StrengthModifier } = PlayerCharacteristics

// ---------------------------------------------------------------------------------------------------------------------
// Changeling

export const SelectChangelingInstincts = CharacterOptions.selectTraitOption('species/changeling/select-instincts', {
  name: 'Changeling Instincts',
  filter: {
    specificOptions: [
      SkillProficiencies.Deception,
      SkillProficiencies.Insight,
      SkillProficiencies.Intimidation,
      SkillProficiencies.Performance,
      SkillProficiencies.Persuasion,
    ],
  },
})

export const Changeling = Traits.defineTrait('species/changeling', {
  name: 'Changeling',
  description:
    'People touched by the mutable essence of the Feywild, able to take on any face they like.\n\n**Creature Type:** Fey · **Size:** Medium (about 4–7 feet tall) or Small (about 2–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Changeling Instincts (two of Deception, Insight, Intimidation, Performance, and Persuasion), Shape-Shifter',
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainCharacterOption(SelectChangelingInstincts),
    CharacterEffects.gainCharacterOption(SelectChangelingInstincts),
  ],
})

export const ShapeShifter = Abilities.defineAbility('species/changeling/shape-shifter', {
  name: 'Shape-Shifter',
  prerequisites: [Traits.traitPrerequisite(Changeling)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
  actions: [
    Actions.action({
      name: 'Shape-Shift',
      description:
        "You choose the details of your new appearance and voice, including coloration, hair length, sex, height, and weight, and can switch between Medium and Small size. You can look like a member of another playable species, but none of your game statistics change.\n\nYou can't copy an individual you have never seen, the form must have your basic arrangement of limbs, and your clothing and equipment don't change.",
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Shape-Shifted', {
            duration: ActionDurations.unlimited(),
            effects: [CharacterEffects.descriptive('You have **Advantage** on Charisma checks.')],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Revert to True Form',
      class: ActionClass.Action,
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Kalashtar

export const DreamSkillLoadout = Loadout.defineLoadoutType('species/kalashtar/severed-from-dreams', {
  name: 'Severed from Dreams',
  description: 'Whenever you finish a Long Rest, you gain proficiency in one skill of your choice until you finish another.',
})

export const SeveredFromDreamsSkillProficiencyAcrobatics = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/acrobatics',
  {
    name: 'Acrobatics',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Acrobatics))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Acrobatics, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Acrobatics**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyAnimalHandling = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/animal-handling',
  {
    name: 'Animal Handling',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.AnimalHandling))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.AnimalHandling, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Animal Handling**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyArcana = Abilities.defineAbility('species/kalashtar/severed-from-dreams/skill-proficiency/arcana', {
  name: 'Arcana',
  universal: false,
  loadout: DreamSkillLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Arcana))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Arcana, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Arcana**.'),
  ],
})

export const SeveredFromDreamsSkillProficiencyAthletics = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/athletics',
  {
    name: 'Athletics',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Athletics))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Athletics, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Athletics**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyDeception = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/deception',
  {
    name: 'Deception',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Deception))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Deception, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Deception**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyHistory = Abilities.defineAbility('species/kalashtar/severed-from-dreams/skill-proficiency/history', {
  name: 'History',
  universal: false,
  loadout: DreamSkillLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.History))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.History, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **History**.'),
  ],
})

export const SeveredFromDreamsSkillProficiencyInsight = Abilities.defineAbility('species/kalashtar/severed-from-dreams/skill-proficiency/insight', {
  name: 'Insight',
  universal: false,
  loadout: DreamSkillLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Insight))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Insight, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Insight**.'),
  ],
})

export const SeveredFromDreamsSkillProficiencyIntimidation = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/intimidation',
  {
    name: 'Intimidation',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Intimidation))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intimidation, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Intimidation**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyInvestigation = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/investigation',
  {
    name: 'Investigation',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Investigation))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Investigation, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Investigation**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyMedicine = Abilities.defineAbility('species/kalashtar/severed-from-dreams/skill-proficiency/medicine', {
  name: 'Medicine',
  universal: false,
  loadout: DreamSkillLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Medicine))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Medicine, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Medicine**.'),
  ],
})

export const SeveredFromDreamsSkillProficiencyNature = Abilities.defineAbility('species/kalashtar/severed-from-dreams/skill-proficiency/nature', {
  name: 'Nature',
  universal: false,
  loadout: DreamSkillLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Nature))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Nature, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Nature**.'),
  ],
})

export const SeveredFromDreamsSkillProficiencyPerception = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/perception',
  {
    name: 'Perception',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Perception))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Perception, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Perception**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyPerformance = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/performance',
  {
    name: 'Performance',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Performance))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Performance, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Performance**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyPersuasion = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/persuasion',
  {
    name: 'Persuasion',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Persuasion))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Persuasion, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Persuasion**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyReligion = Abilities.defineAbility('species/kalashtar/severed-from-dreams/skill-proficiency/religion', {
  name: 'Religion',
  universal: false,
  loadout: DreamSkillLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Religion))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Religion, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Religion**.'),
  ],
})

export const SeveredFromDreamsSkillProficiencySleightOfHand = Abilities.defineAbility(
  'species/kalashtar/severed-from-dreams/skill-proficiency/sleight-of-hand',
  {
    name: 'Sleight of Hand',
    universal: false,
    loadout: DreamSkillLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.SleightOfHand))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.SleightOfHand, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Sleight of Hand**.'),
    ],
  }
)

export const SeveredFromDreamsSkillProficiencyStealth = Abilities.defineAbility('species/kalashtar/severed-from-dreams/skill-proficiency/stealth', {
  name: 'Stealth',
  universal: false,
  loadout: DreamSkillLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Stealth))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Stealth, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Stealth**.'),
  ],
})

export const SeveredFromDreamsSkillProficiencySurvival = Abilities.defineAbility('species/kalashtar/severed-from-dreams/skill-proficiency/survival', {
  name: 'Survival',
  universal: false,
  loadout: DreamSkillLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Survival))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Survival, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Survival**.'),
  ],
})

const DreamSkills = [
  SeveredFromDreamsSkillProficiencyAcrobatics,
  SeveredFromDreamsSkillProficiencyAnimalHandling,
  SeveredFromDreamsSkillProficiencyArcana,
  SeveredFromDreamsSkillProficiencyAthletics,
  SeveredFromDreamsSkillProficiencyDeception,
  SeveredFromDreamsSkillProficiencyHistory,
  SeveredFromDreamsSkillProficiencyInsight,
  SeveredFromDreamsSkillProficiencyIntimidation,
  SeveredFromDreamsSkillProficiencyInvestigation,
  SeveredFromDreamsSkillProficiencyMedicine,
  SeveredFromDreamsSkillProficiencyNature,
  SeveredFromDreamsSkillProficiencyPerception,
  SeveredFromDreamsSkillProficiencyPerformance,
  SeveredFromDreamsSkillProficiencyPersuasion,
  SeveredFromDreamsSkillProficiencyReligion,
  SeveredFromDreamsSkillProficiencySleightOfHand,
  SeveredFromDreamsSkillProficiencyStealth,
  SeveredFromDreamsSkillProficiencySurvival,
]

export const Kalashtar = Traits.defineTrait('species/kalashtar', {
  name: 'Kalashtar',
  description:
    'People born of the union between humanity and renegade spirits from the plane of dreams, from which they draw instinct and minor psionic power.\n\n**Creature Type:** Aberration · **Size:** Medium (about 6–7 feet tall) · **Speed:** 30 feet\n\n**Traits:** Dual Mind, Mental Discipline, Mind Link, Severed from Dreams (one skill, chosen each Long Rest)',
  tags: [Species],
  effects: [
    CharacterEffects.gainTrait(Medium),
    CharacterEffects.gainLoadoutSlot(DreamSkillLoadout),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyAcrobatics),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyAnimalHandling),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyArcana),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyAthletics),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyDeception),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyHistory),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyInsight),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyIntimidation),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyInvestigation),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyMedicine),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyNature),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyPerception),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyPerformance),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyPersuasion),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyReligion),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencySleightOfHand),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencyStealth),
    CharacterEffects.gainAbility(SeveredFromDreamsSkillProficiencySurvival),
  ],
})

export const DualMind = Abilities.defineAbility('species/kalashtar/dual-mind', {
  name: 'Dual Mind',
  prerequisites: [Traits.traitPrerequisite(Kalashtar)],
  effects: [CharacterEffects.descriptive('You have **Advantage** on Wisdom and Charisma saving throws.')],
})

export const MentalDiscipline = Abilities.defineAbility('species/kalashtar/mental-discipline', {
  name: 'Mental Discipline',
  prerequisites: [Traits.traitPrerequisite(Kalashtar)],
  effects: [CharacterEffects.descriptive('You have Resistance to **Psychic** damage.')],
})

export const MindLink = Abilities.defineAbility('species/kalashtar/mind-link', {
  name: 'Mind Link',
  prerequisites: [Traits.traitPrerequisite(Kalashtar)],
  effects: [CharacterEffects.descriptive('You have **telepathy** with a range of **10 feet × your level**.')],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
  actions: [
    Actions.action({
      name: 'Share Telepathy',
      description: 'You must be speaking telepathically to the target. You can end the effect early with another Magic action.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: NumericExpressions.multiply([10, CharacterValues.Level]),
          effects: [
            Actions.condition('Mind Link', {
              duration: ActionDurations.hours(1),
              effects: [CharacterEffects.descriptive('It can speak telepathically with you.')],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SeveredFromDreams = Abilities.defineAbility('species/kalashtar/severed-from-dreams', {
  name: 'Severed from Dreams',
  prerequisites: [Traits.traitPrerequisite(Kalashtar)],
  effects: [CharacterEffects.descriptive("You can't be the target of the *Dream* spell.")],
})

// ---------------------------------------------------------------------------------------------------------------------
// Khoravar

export const SkillVersatilityLoadout = Loadout.defineLoadoutType('species/khoravar/skill-versatility', {
  name: 'Skill Versatility',
  description: 'You have proficiency in one skill or with one tool of your choice. Whenever you finish a Long Rest, you can replace it with another.',
})

export const SkillVersatilitySkillProficiencyAcrobatics = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/acrobatics', {
  name: 'Acrobatics',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Acrobatics))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Acrobatics, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Acrobatics**.'),
  ],
})

export const SkillVersatilitySkillProficiencyAnimalHandling = Abilities.defineAbility(
  'species/khoravar/skill-versatility/skill-proficiency/animal-handling',
  {
    name: 'Animal Handling',
    universal: false,
    loadout: SkillVersatilityLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.AnimalHandling))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.AnimalHandling, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Animal Handling**.'),
    ],
  }
)

export const SkillVersatilitySkillProficiencyArcana = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/arcana', {
  name: 'Arcana',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Arcana))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Arcana, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Arcana**.'),
  ],
})

export const SkillVersatilitySkillProficiencyAthletics = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/athletics', {
  name: 'Athletics',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Athletics))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Athletics, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Athletics**.'),
  ],
})

export const SkillVersatilitySkillProficiencyDeception = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/deception', {
  name: 'Deception',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Deception))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Deception, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Deception**.'),
  ],
})

export const SkillVersatilitySkillProficiencyHistory = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/history', {
  name: 'History',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.History))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.History, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **History**.'),
  ],
})

export const SkillVersatilitySkillProficiencyInsight = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/insight', {
  name: 'Insight',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Insight))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Insight, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Insight**.'),
  ],
})

export const SkillVersatilitySkillProficiencyIntimidation = Abilities.defineAbility(
  'species/khoravar/skill-versatility/skill-proficiency/intimidation',
  {
    name: 'Intimidation',
    universal: false,
    loadout: SkillVersatilityLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Intimidation))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intimidation, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Intimidation**.'),
    ],
  }
)

export const SkillVersatilitySkillProficiencyInvestigation = Abilities.defineAbility(
  'species/khoravar/skill-versatility/skill-proficiency/investigation',
  {
    name: 'Investigation',
    universal: false,
    loadout: SkillVersatilityLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Investigation))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Investigation, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Investigation**.'),
    ],
  }
)

export const SkillVersatilitySkillProficiencyMedicine = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/medicine', {
  name: 'Medicine',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Medicine))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Medicine, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Medicine**.'),
  ],
})

export const SkillVersatilitySkillProficiencyNature = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/nature', {
  name: 'Nature',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Nature))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Nature, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Nature**.'),
  ],
})

export const SkillVersatilitySkillProficiencyPerception = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/perception', {
  name: 'Perception',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Perception))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Perception, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Perception**.'),
  ],
})

export const SkillVersatilitySkillProficiencyPerformance = Abilities.defineAbility(
  'species/khoravar/skill-versatility/skill-proficiency/performance',
  {
    name: 'Performance',
    universal: false,
    loadout: SkillVersatilityLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Performance))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Performance, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Performance**.'),
    ],
  }
)

export const SkillVersatilitySkillProficiencyPersuasion = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/persuasion', {
  name: 'Persuasion',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Persuasion))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Persuasion, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Persuasion**.'),
  ],
})

export const SkillVersatilitySkillProficiencyReligion = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/religion', {
  name: 'Religion',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Religion))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Religion, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Religion**.'),
  ],
})

export const SkillVersatilitySkillProficiencySleightOfHand = Abilities.defineAbility(
  'species/khoravar/skill-versatility/skill-proficiency/sleight-of-hand',
  {
    name: 'Sleight of Hand',
    universal: false,
    loadout: SkillVersatilityLoadout,
    prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.SleightOfHand))],
    effects: [
      CharacterEffects.modifyCharacteristic(PlayerCharacteristics.SleightOfHand, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
      CharacterEffects.descriptive('You have proficiency in **Sleight of Hand**.'),
    ],
  }
)

export const SkillVersatilitySkillProficiencyStealth = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/stealth', {
  name: 'Stealth',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Stealth))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Stealth, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Stealth**.'),
  ],
})

export const SkillVersatilitySkillProficiencySurvival = Abilities.defineAbility('species/khoravar/skill-versatility/skill-proficiency/survival', {
  name: 'Survival',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Survival))],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Survival, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have proficiency in **Survival**.'),
  ],
})

export const AlchemistsSupplies = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/alchemists-supplies', {
  name: "Alchemist's Supplies",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.AlchemistsSupplies))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Alchemist's Supplies**.")],
})

export const BrewersSupplies = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/brewers-supplies', {
  name: "Brewer's Supplies",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.BrewersSupplies))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Brewer's Supplies**.")],
})

export const CalligraphersSupplies = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/calligraphers-supplies', {
  name: "Calligrapher's Supplies",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CalligraphersSupplies))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Calligrapher's Supplies**.")],
})

export const CarpentersTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/carpenters-tools', {
  name: "Carpenter's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CarpentersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Carpenter's Tools**.")],
})

export const CartographersTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/cartographers-tools', {
  name: "Cartographer's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CartographersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Cartographer's Tools**.")],
})

export const CobblersTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/cobblers-tools', {
  name: "Cobbler's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CobblersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Cobbler's Tools**.")],
})

export const CooksUtensils = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/cooks-utensils', {
  name: "Cook's Utensils",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.CooksUtensils))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Cook's Utensils**.")],
})

export const GlassblowersTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/glassblowers-tools', {
  name: "Glassblower's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.GlassblowersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Glassblower's Tools**.")],
})

export const JewelersTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/jewelers-tools', {
  name: "Jeweler's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.JewelersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Jeweler's Tools**.")],
})

export const LeatherworkersTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/leatherworkers-tools', {
  name: "Leatherworker's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.LeatherworkersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Leatherworker's Tools**.")],
})

export const MasonsTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/masons-tools', {
  name: "Mason's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.MasonsTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Mason's Tools**.")],
})

export const PaintersSupplies = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/painters-supplies', {
  name: "Painter's Supplies",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.PaintersSupplies))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Painter's Supplies**.")],
})

export const PottersTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/potters-tools', {
  name: "Potter's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.PottersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Potter's Tools**.")],
})

export const SmithsTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/smiths-tools', {
  name: "Smith's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.SmithsTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Smith's Tools**.")],
})

export const TinkersTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/tinkers-tools', {
  name: "Tinker's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.TinkersTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Tinker's Tools**.")],
})

export const WeaversTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/weavers-tools', {
  name: "Weaver's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.WeaversTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Weaver's Tools**.")],
})

export const WoodcarversTools = Abilities.defineAbility('species/khoravar/skill-versatility/artisans-tools/woodcarvers-tools', {
  name: "Woodcarver's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(ArtisansTools.WoodcarversTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Woodcarver's Tools**.")],
})

export const DisguiseKit = Abilities.defineAbility('species/khoravar/skill-versatility/tool/disguise-kit', {
  name: 'Disguise Kit',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.DisguiseKit))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Disguise Kit**.')],
})

export const ForgeryKit = Abilities.defineAbility('species/khoravar/skill-versatility/tool/forgery-kit', {
  name: 'Forgery Kit',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.ForgeryKit))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Forgery Kit**.')],
})

export const HerbalismKit = Abilities.defineAbility('species/khoravar/skill-versatility/tool/herbalism-kit', {
  name: 'Herbalism Kit',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.HerbalismKit))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Herbalism Kit**.')],
})

export const NavigatorsTools = Abilities.defineAbility('species/khoravar/skill-versatility/tool/navigators-tools', {
  name: "Navigator's Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.NavigatorsTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Navigator's Tools**.")],
})

export const PoisonersKit = Abilities.defineAbility('species/khoravar/skill-versatility/tool/poisoners-kit', {
  name: "Poisoner's Kit",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.PoisonersKit))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Poisoner's Kit**.")],
})

export const ThievesTools = Abilities.defineAbility('species/khoravar/skill-versatility/tool/thieves-tools', {
  name: "Thieves' Tools",
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.ThievesTools))],
  effects: [CharacterEffects.descriptive("You have proficiency with **Thieves' Tools**.")],
})

export const Dice = Abilities.defineAbility('species/khoravar/skill-versatility/gaming-set/dice', {
  name: 'Dice',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.DiceSet))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Dice**.')],
})

export const Dragonchess = Abilities.defineAbility('species/khoravar/skill-versatility/gaming-set/dragonchess', {
  name: 'Dragonchess',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.DragonchessSet))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Dragonchess**.')],
})

export const PlayingCards = Abilities.defineAbility('species/khoravar/skill-versatility/gaming-set/playing-cards', {
  name: 'Playing Cards',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.PlayingCards))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Playing Cards**.')],
})

export const ThreeDragonAnte = Abilities.defineAbility('species/khoravar/skill-versatility/gaming-set/three-dragon-ante', {
  name: 'Three-Dragon Ante',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.ThreeDragonAnteSet))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Three-Dragon Ante**.')],
})

export const Bagpipes = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/bagpipes', {
  name: 'Bagpipes',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.Bagpipes))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Bagpipes**.')],
})

export const Drum = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/drum', {
  name: 'Drum',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.Drum))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Drum**.')],
})

export const Dulcimer = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/dulcimer', {
  name: 'Dulcimer',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.Dulcimer))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Dulcimer**.')],
})

export const Flute = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/flute', {
  name: 'Flute',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.Flute))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Flute**.')],
})

export const Horn = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/horn', {
  name: 'Horn',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.Horn))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Horn**.')],
})

export const Lute = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/lute', {
  name: 'Lute',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.Lute))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Lute**.')],
})

export const Lyre = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/lyre', {
  name: 'Lyre',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.Lyre))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Lyre**.')],
})

export const PanFlute = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/pan-flute', {
  name: 'Pan Flute',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.PanFlute))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Pan Flute**.')],
})

export const Shawm = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/shawm', {
  name: 'Shawm',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.Shawm))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Shawm**.')],
})

export const Viol = Abilities.defineAbility('species/khoravar/skill-versatility/musical-instrument/viol', {
  name: 'Viol',
  universal: false,
  loadout: SkillVersatilityLoadout,
  prerequisites: [Expressions.not(Traits.traitPrerequisite(Tools.Viol))],
  effects: [CharacterEffects.descriptive('You have proficiency with **Viol**.')],
})

const VersatileSkills = [
  SkillVersatilitySkillProficiencyAcrobatics,
  SkillVersatilitySkillProficiencyAnimalHandling,
  SkillVersatilitySkillProficiencyArcana,
  SkillVersatilitySkillProficiencyAthletics,
  SkillVersatilitySkillProficiencyDeception,
  SkillVersatilitySkillProficiencyHistory,
  SkillVersatilitySkillProficiencyInsight,
  SkillVersatilitySkillProficiencyIntimidation,
  SkillVersatilitySkillProficiencyInvestigation,
  SkillVersatilitySkillProficiencyMedicine,
  SkillVersatilitySkillProficiencyNature,
  SkillVersatilitySkillProficiencyPerception,
  SkillVersatilitySkillProficiencyPerformance,
  SkillVersatilitySkillProficiencyPersuasion,
  SkillVersatilitySkillProficiencyReligion,
  SkillVersatilitySkillProficiencySleightOfHand,
  SkillVersatilitySkillProficiencyStealth,
  SkillVersatilitySkillProficiencySurvival,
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

const FeyGiftLists = [Cleric, Druid, Wizard]

export const FeyGift = Traits.defineTrait('species/khoravar/fey-gift', {
  name: 'Fey Gift',
  description:
    'You know the **Friends** cantrip. Whenever you finish a Long Rest, you can replace it with a different cantrip from the Cleric, Druid, or Wizard spell list.',
  effects: [
    CharacterEffects.gainLoadoutSlot(CantripLoadout, {
      filter: {
        tags: [Spells.Cantrip, FeyGiftLists],
      },
    }),
    CharacterEffects.gainAbility(Spells.AcidSplash, CantripLoadout),
    CharacterEffects.gainAbility(Spells.BladeWard, CantripLoadout),
    CharacterEffects.gainAbility(Spells.ChillTouch, CantripLoadout),
    CharacterEffects.gainAbility(Spells.DancingLights, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Druidcraft, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Elementalism, CantripLoadout),
    CharacterEffects.gainAbility(Spells.FireBolt, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Friends, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Guidance, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Light, CantripLoadout),
    CharacterEffects.gainAbility(Spells.MageHand, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Mending, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Message, CantripLoadout),
    CharacterEffects.gainAbility(Spells.MindSliver, CantripLoadout),
    CharacterEffects.gainAbility(Spells.MinorIllusion, CantripLoadout),
    CharacterEffects.gainAbility(Spells.PoisonSpray, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Prestidigitation, CantripLoadout),
    CharacterEffects.gainAbility(Spells.ProduceFlame, CantripLoadout),
    CharacterEffects.gainAbility(Spells.RayOfFrost, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Resistance, CantripLoadout),
    CharacterEffects.gainAbility(Spells.SacredFlame, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Shillelagh, CantripLoadout),
    CharacterEffects.gainAbility(Spells.ShockingGrasp, CantripLoadout),
    CharacterEffects.gainAbility(Spells.SpareTheDying, CantripLoadout),
    CharacterEffects.gainAbility(Spells.StarryWisp, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Thaumaturgy, CantripLoadout),
    CharacterEffects.gainAbility(Spells.ThornWhip, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Thunderclap, CantripLoadout),
    CharacterEffects.gainAbility(Spells.TollTheDead, CantripLoadout),
    CharacterEffects.gainAbility(Spells.TrueStrike, CantripLoadout),
    CharacterEffects.gainAbility(Spells.WordOfRadiance, CantripLoadout),
  ],
})

export const Khoravar = Traits.defineTrait('species/khoravar', {
  name: 'Khoravar',
  description:
    'Descendants of both humans and elves, with communities and traditions of their own, who often act as a bridge between peoples.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 4–6 feet tall) or Small (about 2–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Darkvision (60 feet), Fey Ancestry, Fey Gift, Lethargy Resilience, Skill Versatility (one skill or tool, changeable each Long Rest)',
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainCharacterOption(SelectSpellcastingAbility),
    CharacterEffects.gainTrait(FeyGift),
    CharacterEffects.gainLoadoutSlot(SkillVersatilityLoadout),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyAcrobatics),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyAnimalHandling),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyArcana),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyAthletics),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyDeception),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyHistory),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyInsight),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyIntimidation),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyInvestigation),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyMedicine),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyNature),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyPerception),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyPerformance),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyPersuasion),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyReligion),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencySleightOfHand),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencyStealth),
    CharacterEffects.gainAbility(SkillVersatilitySkillProficiencySurvival),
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

export const KhoravarFeyAncestry = Abilities.defineAbility('species/khoravar/fey-ancestry', {
  name: 'Fey Ancestry',
  prerequisites: [Traits.traitPrerequisite(Khoravar)],
  effects: [CharacterEffects.descriptive('You have **Advantage** on saving throws you make to avoid or end the Charmed condition.')],
})

export const LethargyResilience = Abilities.defineAbility('species/khoravar/lethargy-resilience', {
  name: 'Lethargy Resilience',
  prerequisites: [Traits.traitPrerequisite(Khoravar)],
  resource: { size: 1, refresh: [] },
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      description: 'You regain the use after you finish **1d4 Long Rests**.',
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.FailsTest, tests: [SavingThrow], requirement: 'The save is to avoid or end the Unconscious condition.' },
      effects: [Actions.descriptive('You succeed instead.')],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Shifter

export const SelectBestialInstincts = CharacterOptions.selectTraitOption('species/shifter/select-bestial-instincts', {
  name: 'Bestial Instincts',
  filter: {
    specificOptions: [SkillProficiencies.Acrobatics, SkillProficiencies.Athletics, SkillProficiencies.Intimidation, SkillProficiencies.Survival],
  },
})

export const ShiftingOption = Tags.defineTraitTag('species/shifter/shifting', { name: 'Shifting Option' })

export const SelectShiftingOption = CharacterOptions.selectTraitOption('species/shifter/select-shifting', {
  name: 'Shifting Option',
  filter: { tags: [ShiftingOption] },
})

export const BeasthideShifting = Abilities.defineAbility('species/shifter/shifting/beasthide', {
  name: 'Shifting (Beasthide)',
  universal: false,
  resource: {
    size: ProficiencyBonus.variable,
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Shift',
      description: 'You assume a more bestial appearance. You can revert early as a **Bonus Action**.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(
            TemporaryHitPointResourcePool,
            NumericExpressions.sum([RandomExpressions.dice(1, 6), NumericExpressions.multiply([2, ProficiencyBonus.variable])])
          ),
          Actions.condition('Shifted', {
            duration: ActionDurations.minutes(1),
            effects: [Actions.bonus(ArmorClass, 1)],
          }),
        ]),
      ],
    }),
  ],
})

export const Beasthide = Traits.defineTrait('species/shifter/shifting-option/beasthide', {
  name: 'Beasthide',
  description: 'Shifting gives you 1d6 more Temporary Hit Points, and +1 to Armor Class while it lasts.',
  tags: [ShiftingOption],
  effects: [CharacterEffects.gainAbility(BeasthideShifting)],
})

export const LongtoothShifting = Abilities.defineAbility('species/shifter/shifting/longtooth', {
  name: 'Shifting (Longtooth)',
  universal: false,
  resource: {
    size: ProficiencyBonus.variable,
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Shift',
      description: 'You assume a more bestial appearance. You can revert early as a **Bonus Action**.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.multiply([2, ProficiencyBonus.variable])),
          Actions.condition('Shifted', {
            duration: ActionDurations.minutes(1),
            effects: [],
          }),
        ]),
        Actions.descriptive('You can make a Fang Strike as part of the same Bonus Action.'),
      ],
    }),
    Actions.attack({
      name: 'Fang Strike',
      description:
        "You can use this while you're shifted, on turns after the one on which you shifted. It is an Unarmed Strike, and you can have it deal its normal damage instead.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
      tags: [UnarmedAttack, Melee],
      range: 5,
      offense: MeleeAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Piercing,
      potency: StrengthModifier,
    }),
  ],
})

export const Longtooth = Traits.defineTrait('species/shifter/shifting-option/longtooth', {
  name: 'Longtooth',
  description: 'You can strike with your fangs when you shift, and as a Bonus Action on later turns while shifted.',
  tags: [ShiftingOption],
  effects: [CharacterEffects.gainAbility(LongtoothShifting)],
})

export const SwiftstrideShifting = Abilities.defineAbility('species/shifter/shifting/swiftstride', {
  name: 'Shifting (Swiftstride)',
  universal: false,
  resource: {
    size: ProficiencyBonus.variable,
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Shift',
      description: 'You assume a more bestial appearance. You can revert early as a **Bonus Action**.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.multiply([2, ProficiencyBonus.variable])),
          Actions.condition('Shifted', {
            duration: ActionDurations.minutes(1),
            effects: [Actions.bonus(MovementSpeed, 10)],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Swift Step',
      description: "This movement doesn't provoke Opportunity Attacks.",
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
      ],
      requirement: "You're shifted.",
      trigger: {
        event: TriggerEvent.TurnEnd,
        subject: {
          range: 5,
          targets: [ActionRelation.Ally, ActionRelation.Enemy],
        },
      },
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Move, 10)])],
    }),
  ],
})

export const Swiftstride = Traits.defineTrait('species/shifter/shifting-option/swiftstride', {
  name: 'Swiftstride',
  description: 'While shifted, your Speed increases by 10 feet, and you can slip away from creatures near you as a Reaction.',
  tags: [ShiftingOption],
  effects: [CharacterEffects.gainAbility(SwiftstrideShifting)],
})

export const WildhuntShifting = Abilities.defineAbility('species/shifter/shifting/wildhunt', {
  name: 'Shifting (Wildhunt)',
  universal: false,
  resource: {
    size: ProficiencyBonus.variable,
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Shift',
      description: 'You assume a more bestial appearance. You can revert early as a **Bonus Action**.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.multiply([2, ProficiencyBonus.variable])),
          Actions.condition('Shifted', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('You have **Advantage** on Wisdom checks.'),
              CharacterEffects.descriptive(
                "No creature within 30 feet of you can have Advantage on an attack roll against you unless you're Incapacitated."
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const Wildhunt = Traits.defineTrait('species/shifter/shifting-option/wildhunt', {
  name: 'Wildhunt',
  description: "While shifted, you have Advantage on Wisdom checks, and creatures near you can't have Advantage on attack rolls against you.",
  tags: [ShiftingOption],
  effects: [CharacterEffects.gainAbility(WildhuntShifting)],
})

export const Shifter = Traits.defineTrait('species/shifter', {
  name: 'Shifter',
  description:
    'Descendants of lycanthropes, with bestial features they can briefly bring to the fore by "shifting."\n\n**Creature Type:** Humanoid · **Size:** Medium (about 4–7 feet tall) or Small (about 2–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Bestial Instincts (Acrobatics, Athletics, Intimidation, or Survival), Darkvision (60 feet), Shifting',
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainCharacterOption(SelectBestialInstincts),
    CharacterEffects.gainCharacterOption(SelectShiftingOption),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Warforged

export const IntegratedProtection = Traits.defineTrait('species/warforged/integrated-protection', {
  name: 'Integrated Protection',
  description: "Armor you have donned can't be removed against your will while you're alive.",
  effects: [CharacterEffects.modifyCharacteristic(ArmorClass, Attributes.modifier(Patches.sum(1)))],
})

export const SelectSpecializedDesignSkill = CharacterOptions.selectTraitOption('species/warforged/select-specialized-design-skill', {
  name: 'Specialized Design: Skill',
  filter: { tags: [SkillProficiencies.SkillProficiency] },
})

export const SelectSpecializedDesignTool = CharacterOptions.selectTraitOption('species/warforged/select-specialized-design-tool', {
  name: 'Specialized Design: Tool',
  filter: { tags: [Tools.AllTools] },
})

export const Warforged = Traits.defineTrait('species/warforged', {
  name: 'Warforged',
  description:
    "Sentient beings of wood, metal, and stone, built as weapons for the Last War.\n\n**Creature Type:** Construct · **Size:** Medium (about 6–8 feet tall) or Small (about 3–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Construct Resilience, Integrated Protection, Sentry's Rest, Specialized Design (one skill and one tool), Tireless",
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainTrait(IntegratedProtection),
    CharacterEffects.gainCharacterOption(SelectSpecializedDesignSkill),
    CharacterEffects.gainCharacterOption(SelectSpecializedDesignTool),
  ],
})

export const ConstructResilience = Abilities.defineAbility('species/warforged/construct-resilience', {
  name: 'Construct Resilience',
  prerequisites: [Traits.traitPrerequisite(Warforged)],
  effects: [
    CharacterEffects.descriptive('You have Resistance to **Poison** damage.'),
    CharacterEffects.descriptive('You have **Advantage** on saving throws to avoid or end the Poisoned condition.'),
  ],
})

export const SentrysRest = Abilities.defineAbility('species/warforged/sentrys-rest', {
  name: "Sentry's Rest",
  prerequisites: [Traits.traitPrerequisite(Warforged)],
  effects: [
    CharacterEffects.descriptive("You don't need to sleep, and magic can't put you to sleep."),
    CharacterEffects.descriptive(
      'You can finish a Long Rest in **6 hours** if you spend them inactive and motionless. You appear inert during that time but stay conscious.'
    ),
  ],
})

export const Tireless = Abilities.defineAbility('species/warforged/tireless', {
  name: 'Tireless',
  prerequisites: [Traits.traitPrerequisite(Warforged)],
  effects: [CharacterEffects.descriptive("You don't gain Exhaustion levels from dehydration, malnutrition, or suffocation.")],
})

export const AllEberronSpeciesEntities: Array<RulesetEntity> = [
  Changeling,
  ShapeShifter,
  Kalashtar,
  DualMind,
  MentalDiscipline,
  MindLink,
  SeveredFromDreams,
  DreamSkillLoadout,
  ...DreamSkills,
  Khoravar,
  KhoravarFeyAncestry,
  FeyGift,
  LethargyResilience,
  SkillVersatilityLoadout,
  ...VersatileSkills,
  Shifter,
  ShiftingOption,
  Beasthide,
  BeasthideShifting,
  Longtooth,
  LongtoothShifting,
  Swiftstride,
  SwiftstrideShifting,
  Wildhunt,
  WildhuntShifting,
  Warforged,
  ConstructResilience,
  IntegratedProtection,
  SentrysRest,
  Tireless,
]
