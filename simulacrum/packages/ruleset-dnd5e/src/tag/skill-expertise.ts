import { Tags, Attributes, CharacterEffects, Traits } from '@simulacrum/ruleset'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Patches } from '@bessemer/cornerstone'
import { Expressions } from '@bessemer/cornerstone/expression'
import { TraitReference } from '@simulacrum/ruleset/trait'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'

// FUTURE once skills are modelled as characteristics, these should require (and raise) a proficiency level rather than a specific
// proficiency trait
export const SkillExpertise = Tags.defineTraitTag('skill-expertise', { name: 'Skill Expertise' })

// The Boon of Skill gives proficiency in every skill without the individual traits. Feats import this file, so it goes by id.
const ProficientInAllSkills = 'trait:feat/boon-of-skill' as TraitReference

export const Acrobatics = Traits.defineTrait('skill-expertise/acrobatics', {
  name: 'Acrobatics (Expertise)',
  description: 'You have **Expertise** in Acrobatics: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Acrobatics), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Acrobatics,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const AnimalHandling = Traits.defineTrait('skill-expertise/animal-handling', {
  name: 'Animal Handling (Expertise)',
  description: 'You have **Expertise** in Animal Handling: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.AnimalHandling), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.AnimalHandling,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Arcana = Traits.defineTrait('skill-expertise/arcana', {
  name: 'Arcana (Expertise)',
  description: 'You have **Expertise** in Arcana: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Arcana), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Arcana,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Athletics = Traits.defineTrait('skill-expertise/athletics', {
  name: 'Athletics (Expertise)',
  description: 'You have **Expertise** in Athletics: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Athletics), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Athletics,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Deception = Traits.defineTrait('skill-expertise/deception', {
  name: 'Deception (Expertise)',
  description: 'You have **Expertise** in Deception: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Deception), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Deception,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const History = Traits.defineTrait('skill-expertise/history', {
  name: 'History (Expertise)',
  description: 'You have **Expertise** in History: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.History), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.History,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Insight = Traits.defineTrait('skill-expertise/insight', {
  name: 'Insight (Expertise)',
  description: 'You have **Expertise** in Insight: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Insight), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Insight,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Intimidation = Traits.defineTrait('skill-expertise/intimidation', {
  name: 'Intimidation (Expertise)',
  description: 'You have **Expertise** in Intimidation: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Intimidation), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Intimidation,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Investigation = Traits.defineTrait('skill-expertise/investigation', {
  name: 'Investigation (Expertise)',
  description: 'You have **Expertise** in Investigation: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Investigation), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Investigation,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Medicine = Traits.defineTrait('skill-expertise/medicine', {
  name: 'Medicine (Expertise)',
  description: 'You have **Expertise** in Medicine: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Medicine), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Medicine,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Nature = Traits.defineTrait('skill-expertise/nature', {
  name: 'Nature (Expertise)',
  description: 'You have **Expertise** in Nature: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Nature), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Nature,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Perception = Traits.defineTrait('skill-expertise/perception', {
  name: 'Perception (Expertise)',
  description: 'You have **Expertise** in Perception: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Perception), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Perception,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Performance = Traits.defineTrait('skill-expertise/performance', {
  name: 'Performance (Expertise)',
  description: 'You have **Expertise** in Performance: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Performance), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Performance,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Persuasion = Traits.defineTrait('skill-expertise/persuasion', {
  name: 'Persuasion (Expertise)',
  description: 'You have **Expertise** in Persuasion: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Persuasion), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Persuasion,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Religion = Traits.defineTrait('skill-expertise/religion', {
  name: 'Religion (Expertise)',
  description: 'You have **Expertise** in Religion: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Religion), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Religion,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const SleightOfHand = Traits.defineTrait('skill-expertise/sleight-of-hand', {
  name: 'Sleight of Hand (Expertise)',
  description: 'You have **Expertise** in Sleight of Hand: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.SleightOfHand), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SleightOfHand,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Stealth = Traits.defineTrait('skill-expertise/stealth', {
  name: 'Stealth (Expertise)',
  description: 'You have **Expertise** in Stealth: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Stealth), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Stealth,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const Survival = Traits.defineTrait('skill-expertise/survival', {
  name: 'Survival (Expertise)',
  description: 'You have **Expertise** in Survival: your Proficiency Bonus is doubled for any ability check you make with it.',
  prerequisites: [Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Survival), Traits.traitPrerequisite(ProficientInAllSkills)])],
  tags: [SkillExpertise],
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Survival,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.ProficiencyBonus.variable))
    ),
  ],
})

export const AllSkillExpertiseEntities = [
  SkillExpertise,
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
]
