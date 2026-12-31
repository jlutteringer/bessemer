export * from '@simulacrum/ruleset/trait'
import { Trait, TraitReference } from '@simulacrum/ruleset/trait'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { TraitFilter } from '@simulacrum/ruleset/trait'
import * as Tags from '@simulacrum/common/engine/tag'
import { Arrays, Objects } from '@bessemer/cornerstone'
import * as Rulesets from '@simulacrum/common/engine/ruleset'
import { RulesetEntities } from '@simulacrum/ruleset'
import { Source } from '@simulacrum/common/engine/source'

export type TraitState = {
  trait: TraitReference
  copy: number
  source: Source
}

export const getTraits = (ruleset: Ruleset): Array<Trait> => {
  return Rulesets.getEntities(ruleset, RulesetEntities.RulesetEntityType.Trait)
}

export const getTraitById = (trait: TraitReference, ruleset: Ruleset): Trait => {
  return Rulesets.getEntityById(trait, ruleset)
}

export const getTraitsByIds = (traits: Array<TraitReference>, ruleset: Ruleset): Array<Trait> => {
  return traits.map((trait) => getTraitById(trait, ruleset))
}

export const matchesFilter = (trait: Trait, filter: TraitFilter): boolean => {
  return (
    Tags.matchesFilter(filter.tags, trait.tags) &&
    (Arrays.isEmpty(filter.specificOptions) || Arrays.contains(filter.specificOptions, trait.id)) &&
    (Objects.isNil(filter.universal) || trait.universal === filter.universal)
  )
}
