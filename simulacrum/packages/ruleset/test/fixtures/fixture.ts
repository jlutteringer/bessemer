import { Characteristics, Damage, ResourcePools, Tags } from '@simulacrum/ruleset'
import { Characteristic } from '@simulacrum/ruleset/characteristic'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { ObjectPaths } from '@bessemer/cornerstone'

/** A characteristic with the same reference and name as the ruleset's, so descriptions read the same. */
export const characteristic = (reference: string, name: string, path: string): Characteristic => {
  return Characteristics.defineCharacteristic({
    template: Characteristics.defineTemplate(reference, { name, path: ObjectPaths.from(path) }),
    baseValue: 0,
  })
}

export const perTurn: ResourcePool['refresh'] = [{ period: GameTimeUnit.Turn, amount: RelativeAmount.All }]

export const economyPool = (reference: string, name: string, size = 1, period: GameTimeUnit = GameTimeUnit.Turn) => {
  return ResourcePools.defineResourcePool(reference, { name, size, refresh: [{ period, amount: RelativeAmount.All }] })
}

export const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const placeholderTag = (name: string) => Tags.defineActionTag(`test/${slug(name)}`, { name })
export const placeholderCreatureTag = (name: string) => Tags.defineCreatureTag(`test/${slug(name)}`, { name })
export const placeholderConditionTag = (name: string) => Tags.defineConditionTag(`test/${slug(name)}`, { name })
export const placeholderZoneTag = (name: string) => Tags.defineZoneTag(`test/${slug(name)}`, { name })
export const placeholderTestTag = (name: string) => Tags.defineTestTag(`test/${slug(name)}`, { name })
export const placeholderDamageType = (name: string) => Damage.defineDamageType(`test/${slug(name)}`, { name })
export const placeholderResource = (name: string) => ResourcePools.defineResourcePool(`test/${slug(name)}`, { name, size: 0, refresh: [] })
