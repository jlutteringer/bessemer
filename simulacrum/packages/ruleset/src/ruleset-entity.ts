import Zod from 'zod'
import { Uris } from '@bessemer/cornerstone'
import { ValueOf } from 'type-fest'
import { RichTextJson, RichTextJsonSchema } from '@bessemer/cornerstone/rich-text'
import { Brand } from '@bessemer/cornerstone/brand'

export const RulesetEntityType = {
  ActionClass: 'action-class',
  TraitTag: 'trait-tag',
  AbilityTag: 'ability-tag',
  ActionTag: 'action-tag',
  ZoneTag: 'zone-tag',
  CreatureTag: 'creature-tag',
  ConditionTag: 'condition-tag',
  TestTag: 'test-tag',
  DamageType: 'damage-type',
  Trait: 'trait',
  Ability: 'ability',
  Characteristic: 'characteristic',
  CharacteristicGroup: 'characteristic-group',
  CharacterOption: 'character-option',
  ResourcePool: 'resource-pool',
  LoadoutType: 'loadout-type',
  Content: 'content',
} as const

export type RulesetEntityType = ValueOf<typeof RulesetEntityType>

const RulesetEntityTypes = new Set<string>(Object.values(RulesetEntityType))

export const isRulesetEntityType = (value: string): value is RulesetEntityType => {
  return RulesetEntityTypes.has(value)
}

export type RulesetEntityReference<T extends RulesetEntityType = RulesetEntityType> = string & Brand<'RulesetEntityReference', T>

export const RulesetEntitySchema = Zod.object({
  id: Zod.string().transform((it) => it as RulesetEntityReference),
  name: Zod.string(),
  description: RichTextJsonSchema.nullable(),
})

export type RulesetEntity = {
  id: RulesetEntityReference
  name: string
  description: RichTextJson | null
}

export type RulesetEntityProps = {
  name: string
  description?: string
}

export const buildReference = <T extends RulesetEntityType>(type: T, reference: string): RulesetEntityReference<T> => {
  return Uris.format({ scheme: type, location: { path: reference } }) as string as RulesetEntityReference<T>
}
