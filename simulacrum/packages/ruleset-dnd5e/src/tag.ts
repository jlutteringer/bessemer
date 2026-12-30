import { Tags } from '@simulacrum/ruleset'

export const Class = Tags.defineTraitTag('class', { name: 'Class' })

// Class tags, used to mark which class spell lists a spell is on
export const Bard = Tags.defineAbilityTag('bard', { name: 'Bard' })

export const Cleric = Tags.defineAbilityTag('cleric', { name: 'Cleric' })

export const Druid = Tags.defineAbilityTag('druid', { name: 'Druid' })

export const Paladin = Tags.defineAbilityTag('paladin', { name: 'Paladin' })

export const Ranger = Tags.defineAbilityTag('ranger', { name: 'Ranger' })

export const Sorcerer = Tags.defineAbilityTag('sorcerer', { name: 'Sorcerer' })

export const Warlock = Tags.defineAbilityTag('warlock', { name: 'Warlock' })

export const Wizard = Tags.defineAbilityTag('wizard', { name: 'Wizard' })

export const AllSpellListTags = [Bard, Cleric, Druid, Paladin, Ranger, Sorcerer, Warlock, Wizard]
