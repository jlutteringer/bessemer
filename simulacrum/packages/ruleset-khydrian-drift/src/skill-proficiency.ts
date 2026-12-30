import { Tags, Attributes, CharacterEffects, Traits } from '@simulacrum/ruleset'
import {
  Athletics,
  Charm,
  Coercion,
  Computers,
  Coordination,
  Deception,
  Discipline,
  GridRunning,
  Investigation,
  Leadership,
  Lore,
  Mechanics,
  Medicine,
  Navigation,
  Performance,
  Piloting,
  ProficiencyBonus,
  Statecraft,
  Stealth,
  Streetwise,
  Survival,
  Vigilance,
} from '@simulacrum/ruleset-khydrian-drift/characteristic'
import { Patches } from '@bessemer/cornerstone'

export const SkillProficiency = Tags.defineTraitTag('skill-proficiency', { name: 'Skill Proficiency' })

export const AthleticsProficiency = Traits.defineTrait('skill-proficiency/athletics', {
  name: 'Athletics',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Athletics, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const CharmProficiency = Traits.defineTrait('skill-proficiency/charm', {
  name: 'Charm',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Charm, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const CoercionProficiency = Traits.defineTrait('skill-proficiency/coercion', {
  name: 'Coercion',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Coercion, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const ComputersProficiency = Traits.defineTrait('skill-proficiency/computers', {
  name: 'Computers',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Computers, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const CoordinationProficiency = Traits.defineTrait('skill-proficiency/coordination', {
  name: 'Coordination',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Coordination, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const DeceptionProficiency = Traits.defineTrait('skill-proficiency/deception', {
  name: 'Deception',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Deception, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const DisciplineProficiency = Traits.defineTrait('skill-proficiency/discipline', {
  name: 'Discipline',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Discipline, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const GridRunningProficiency = Traits.defineTrait('skill-proficiency/grid-running', {
  name: 'Grid Running',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(GridRunning, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const InvestigationProficiency = Traits.defineTrait('skill-proficiency/investigation', {
  name: 'Investigation',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Investigation, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const LeadershipProficiency = Traits.defineTrait('skill-proficiency/leadership', {
  name: 'Leadership',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Leadership, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const LoreProficiency = Traits.defineTrait('skill-proficiency/lore', {
  name: 'Lore',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Lore, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const MechanicsProficiency = Traits.defineTrait('skill-proficiency/mechanics', {
  name: 'Mechanics',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Mechanics, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const MedicineProficiency = Traits.defineTrait('skill-proficiency/medicine', {
  name: 'Medicine',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Medicine, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const NavigationProficiency = Traits.defineTrait('skill-proficiency/navigation', {
  name: 'Navigation',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Navigation, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const PerformanceProficiency = Traits.defineTrait('skill-proficiency/performance', {
  name: 'Performance',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Performance, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const PilotingProficiency = Traits.defineTrait('skill-proficiency/piloting', {
  name: 'Piloting',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Piloting, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const StatecraftProficiency = Traits.defineTrait('skill-proficiency/statecraft', {
  name: 'Statecraft',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Statecraft, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const StealthProficiency = Traits.defineTrait('skill-proficiency/stealth', {
  name: 'Stealth',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Stealth, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const StreetwiseProficiency = Traits.defineTrait('skill-proficiency/streetwise', {
  name: 'Streetwise',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Streetwise, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const SurvivalProficiency = Traits.defineTrait('skill-proficiency/survival', {
  name: 'Survival',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Survival, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const VigilanceProficiency = Traits.defineTrait('skill-proficiency/vigilance', {
  name: 'Vigilance',
  tags: [SkillProficiency],
  universal: false,
  effects: [CharacterEffects.modifyCharacteristic(Vigilance, Attributes.modifier(Patches.sum(ProficiencyBonus.variable)))],
})

export const AllSkillProficiencies = [
  AthleticsProficiency,
  CharmProficiency,
  CoercionProficiency,
  ComputersProficiency,
  CoordinationProficiency,
  DeceptionProficiency,
  DisciplineProficiency,
  GridRunningProficiency,
  InvestigationProficiency,
  LeadershipProficiency,
  LoreProficiency,
  MechanicsProficiency,
  MedicineProficiency,
  NavigationProficiency,
  PerformanceProficiency,
  PilotingProficiency,
  StatecraftProficiency,
  StealthProficiency,
  StreetwiseProficiency,
  SurvivalProficiency,
  VigilanceProficiency,
]
