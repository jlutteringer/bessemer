export * from '@simulacrum/ruleset/loadout'
import { LoadoutType, LoadoutTypeReference } from '@simulacrum/ruleset/loadout'
import { Arrays, Objects } from '@bessemer/cornerstone'
import * as Abilities from '@simulacrum/common/engine/ability'
import { AbilityFilter, AbilityReference, AbilityState } from '@simulacrum/common/engine/ability'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import * as Rulesets from '@simulacrum/common/engine/ruleset'
import { Source } from '@simulacrum/common/engine/source'

export type LoadoutSlot = {
  type: LoadoutTypeReference
  filter: AbilityFilter
  ability: AbilityReference | null
  source: Source
}

/** The open slot `ability` would go in, preferring one that few abilities fit. */
export const findOpenSlot = (slots: Array<LoadoutSlot>, ability: AbilityState): LoadoutSlot | null => {
  const open = slots.filter(
    (it) => Objects.isNil(it.ability) && it.type === ability.loadout && !Arrays.isEmpty(Abilities.applyFilter([ability.ability], it.filter))
  )
  return open.find((it) => !Arrays.isEmpty(it.filter.tags) || !Arrays.isEmpty(it.filter.specificOptions)) ?? open[0] ?? null
}

export const getLoadoutTypeById = (reference: LoadoutTypeReference, ruleset: Ruleset): LoadoutType => {
  return Rulesets.getEntityById(reference, ruleset)
}
