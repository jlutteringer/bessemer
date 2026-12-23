import { ActionOutcomeDefinition, ConditionDefinition } from '@simulacrum/ruleset/action'
import { Trait } from '@simulacrum/ruleset/trait'
import { AbilityTag, ActionTag, TestTag, ConditionTag, CreatureTag, TraitTag, ZoneTag } from '@simulacrum/ruleset/tag'
import { ResourcePoolDefinition } from '@simulacrum/ruleset/resource-pool'
import { LoadoutType } from '@simulacrum/ruleset/loadout'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { CharacterEffect } from '@simulacrum/ruleset/character-effect'
import { Ability } from '@simulacrum/ruleset/ability'
import { Characteristic, CharacteristicGroup } from '@simulacrum/ruleset/characteristic'
import { ContentEntity, ContentSection } from '@simulacrum/ruleset/content'
import { DamageType } from '@simulacrum/ruleset/damage'
import { Reference } from '@bessemer/cornerstone/reference'
import { RulesetEntity, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'
import { CharacterOption } from '@simulacrum/ruleset/character-option'
import { DistanceUnit } from '@simulacrum/ruleset/targeting'

export type RulesetEntityTypes = {
  [RulesetEntityType.TraitTag]: TraitTag
  [RulesetEntityType.AbilityTag]: AbilityTag
  [RulesetEntityType.ActionTag]: ActionTag
  [RulesetEntityType.ZoneTag]: ZoneTag
  [RulesetEntityType.CreatureTag]: CreatureTag
  [RulesetEntityType.ConditionTag]: ConditionTag
  [RulesetEntityType.Condition]: ConditionDefinition
  [RulesetEntityType.TestTag]: TestTag
  [RulesetEntityType.DamageType]: DamageType
  [RulesetEntityType.Trait]: Trait
  [RulesetEntityType.Ability]: Ability
  [RulesetEntityType.Characteristic]: Characteristic
  [RulesetEntityType.CharacteristicGroup]: CharacteristicGroup
  [RulesetEntityType.CharacterOption]: CharacterOption
  [RulesetEntityType.ResourcePool]: ResourcePoolDefinition
  [RulesetEntityType.LoadoutType]: LoadoutType
  [RulesetEntityType.Content]: ContentEntity
}

export type RulesetReference = Reference<'Ruleset'>
export type RulesetExtensionReference = Reference<'RulesetExtension'>

export type AbstractRuleset = {
  name: string
  entities: Array<RulesetEntity>
  progressionTable: ProgressionTable<CharacterEffect>
  content: Array<ContentSection>
}

/** How a ruleset words things: its distance unit, and any test outcomes beyond success and failure (PF2e's critical success and failure). */
export type RulesetVocabulary = {
  distanceUnit: DistanceUnit
  outcomes: Array<ActionOutcomeDefinition>
}

export type Ruleset = { id: RulesetReference; vocabulary: RulesetVocabulary } & AbstractRuleset

export type RulesetExtension = { id: RulesetExtensionReference } & AbstractRuleset & {
    ruleset: RulesetReference
  }

export type RulesetConfiguration = {
  id: RulesetReference
  extensions: Array<RulesetExtensionReference>
}
