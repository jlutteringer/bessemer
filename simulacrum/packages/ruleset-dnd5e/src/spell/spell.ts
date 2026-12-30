import { AllCantrips } from '@simulacrum/ruleset-dnd5e/spell/cantrip'
import { AllRank1Spells } from '@simulacrum/ruleset-dnd5e/spell/rank-1'
import { AllRank2Spells } from '@simulacrum/ruleset-dnd5e/spell/rank-2'
import { AllRank3Spells } from '@simulacrum/ruleset-dnd5e/spell/rank-3'
import { AllRank4Spells } from '@simulacrum/ruleset-dnd5e/spell/rank-4'
import { AllRank5Spells } from '@simulacrum/ruleset-dnd5e/spell/rank-5'
import { AllRank6Spells } from '@simulacrum/ruleset-dnd5e/spell/rank-6'
import { AllRank7Spells } from '@simulacrum/ruleset-dnd5e/spell/rank-7'
import { AllRank8Spells } from '@simulacrum/ruleset-dnd5e/spell/rank-8'
import { AllRank9Spells } from '@simulacrum/ruleset-dnd5e/spell/rank-9'
import { AllSpellTags } from '@simulacrum/ruleset-dnd5e/spell/spell-common'

export * from '@simulacrum/ruleset-dnd5e/spell/spell-common'
export * from '@simulacrum/ruleset-dnd5e/spell/cantrip'
export * from '@simulacrum/ruleset-dnd5e/spell/rank-1'
export * from '@simulacrum/ruleset-dnd5e/spell/rank-2'
export * from '@simulacrum/ruleset-dnd5e/spell/rank-3'
export * from '@simulacrum/ruleset-dnd5e/spell/rank-4'
export * from '@simulacrum/ruleset-dnd5e/spell/rank-5'
export * from '@simulacrum/ruleset-dnd5e/spell/rank-6'
export * from '@simulacrum/ruleset-dnd5e/spell/rank-7'
export * from '@simulacrum/ruleset-dnd5e/spell/rank-8'
export * from '@simulacrum/ruleset-dnd5e/spell/rank-9'

export const All = [
  ...AllCantrips,
  ...AllRank1Spells,
  ...AllRank2Spells,
  ...AllRank3Spells,
  ...AllRank4Spells,
  ...AllRank5Spells,
  ...AllRank6Spells,
  ...AllRank7Spells,
  ...AllRank8Spells,
  ...AllRank9Spells,
]

export const AllSpellEntities = [...AllSpellTags, ...All]
