import { Tags } from '@simulacrum/ruleset'

export const AbilityCheck = Tags.defineTestTag('ability-check', { name: 'Ability Check' })

export const AttackRoll = Tags.defineTestTag('attack-roll', { name: 'Attack Roll' })

export const SavingThrow = Tags.defineTestTag('saving-throw', { name: 'Saving Throw' })

export const AllTestTags = [AbilityCheck, AttackRoll, SavingThrow]
