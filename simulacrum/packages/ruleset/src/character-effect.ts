import { Trait, TraitReference } from '@simulacrum/ruleset/trait'
import { ResourcePoolDefinition, ResourcePoolReference } from '@simulacrum/ruleset/resource-pool'
import { CharacterOption } from '@simulacrum/ruleset/character-option'
import * as Abilities from '@simulacrum/ruleset/ability'
import { Ability, AbilityFilter, AbilityFilterProps, AbilityPatchProps, AbilityReference } from '@simulacrum/ruleset/ability'
import { Characteristic, CharacteristicReference } from '@simulacrum/ruleset/characteristic'
import { Modifier } from '@simulacrum/ruleset/attribute'
import { RichText } from '@bessemer/cornerstone/rich-text'
import { LoadoutType, LoadoutTypeReference } from '@simulacrum/ruleset/loadout'
import { Expression } from '@bessemer/cornerstone/expression'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { ActionEffect, ActionEffectFilter } from '@simulacrum/ruleset/action'
import { Ruleset } from '@simulacrum/ruleset/ruleset'
import { Source } from '@simulacrum/ruleset/source'
import * as Descriptions from '@simulacrum/ruleset/describe'
import { ValueOf } from 'type-fest'
import { Patches, Tiptap } from '@bessemer/cornerstone'
import { Patch, PatchType } from '@bessemer/cornerstone/patch'

export const CharacterEffectTypeEnum = {
  Descriptive: 'Descriptive',
  GainCharacterOption: 'GainCharacterOption',
  GainTrait: 'GainTrait',
  GainCharacteristic: 'GainCharacteristic',
  ModifyCharacteristic: 'ModifyCharacteristic',
  GainAbility: 'GainAbility',
  GainAbilities: 'GainAbilities',
  ModifyAbilities: 'ModifyAbilities',
  GainResourcePool: 'GainResourcePool',
  ModifyResourcePool: 'ModifyResourcePool',
  GainLoadoutSlot: 'GainLoadoutSlot',
  Conditional: 'Conditional',
  Progression: 'Progression',
  ModifyActionEffect: 'ModifyActionEffect',
} as const
export type CharacterEffectTypeEnum = ValueOf<typeof CharacterEffectTypeEnum>

export interface CharacterEffect {
  type: CharacterEffectTypeEnum
  source?: Source
}

export type CharacterEffectType<T extends CharacterEffect> = { type: CharacterEffectTypeEnum }

export const Descriptive: CharacterEffectType<DescriptiveEffect> = { type: CharacterEffectTypeEnum.Descriptive }

export type DescriptiveEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.Descriptive
  description: RichText
}

export const GainCharacterOption: CharacterEffectType<GainCharacterOptionEffect> = { type: CharacterEffectTypeEnum.GainCharacterOption }

export type GainCharacterOptionEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.GainCharacterOption
  option: CharacterOption
  count: number
}

export const Conditional: CharacterEffectType<ConditionalEffect> = { type: CharacterEffectTypeEnum.Conditional }

export type ConditionalEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.Conditional
  condition: Expression<boolean>
  effects: Array<CharacterEffect>
}

export const Progression: CharacterEffectType<ProgressionEffect> = { type: CharacterEffectTypeEnum.Progression }

export type ProgressionEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.Progression
  level: Expression<number>
  effects: ProgressionTable<CharacterEffect>
}

export const GainTrait: CharacterEffectType<GainTraitEffect> = { type: CharacterEffectTypeEnum.GainTrait }

export type GainTraitEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.GainTrait
  trait: TraitReference
}

export const GainCharacteristic: CharacterEffectType<GainCharacteristicEffect> = { type: CharacterEffectTypeEnum.GainCharacteristic }

export type GainCharacteristicEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.GainCharacteristic
  characteristic: CharacteristicReference
}

export const ModifyCharacteristic: CharacterEffectType<ModifyCharacteristicEffect> = { type: CharacterEffectTypeEnum.ModifyCharacteristic }

export type ModifyCharacteristicEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.ModifyCharacteristic
  characteristic: CharacteristicReference
  modifier: Modifier<unknown>
}

// The effects an ability can have
export type AbilityEffect = DescriptiveEffect | ModifyCharacteristicEffect | GainResourcePoolEffect

export const GainAbility: CharacterEffectType<GainAbilityEffect> = { type: CharacterEffectTypeEnum.GainAbility }

export type GainAbilityEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.GainAbility
  name: string
  ability: AbilityReference
  loadout: LoadoutTypeReference | null
}

export const GainAbilities: CharacterEffectType<GainAbilitiesEffect> = { type: CharacterEffectTypeEnum.GainAbilities }

export type GainAbilitiesEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.GainAbilities
  filter: AbilityFilter
  loadout: LoadoutTypeReference | null
}

export const GainResourcePool: CharacterEffectType<GainResourcePoolEffect> = { type: CharacterEffectTypeEnum.GainResourcePool }

export type GainResourcePoolEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.GainResourcePool
  resourcePool: ResourcePoolReference
}

export const ModifyResourcePool: CharacterEffectType<ModifyResourcePoolEffect> = { type: CharacterEffectTypeEnum.ModifyResourcePool }

export type ModifyResourcePoolEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.ModifyResourcePool
  resourcePool: ResourcePoolReference
  modifier: Modifier<unknown>
}

export const ModifyAbilities: CharacterEffectType<ModifyAbilitiesEffect> = { type: CharacterEffectTypeEnum.ModifyAbilities }

export type ModifyAbilitiesEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.ModifyAbilities
  filter: AbilityFilter
  modifier: Modifier<Ability>
}

export const ModifyActionEffect: CharacterEffectType<ModifyActionEffectCharacterEffect> = { type: CharacterEffectTypeEnum.ModifyActionEffect }

export type ModifyActionEffectCharacterEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.ModifyActionEffect
  filter: ActionEffectFilter
  modifier: Modifier<ActionEffect>
}

export const GainLoadoutSlot: CharacterEffectType<GainLoadoutSlotEffect> = { type: CharacterEffectTypeEnum.GainLoadoutSlot }

export type GainLoadoutSlotEffect = CharacterEffect & {
  type: typeof CharacterEffectTypeEnum.GainLoadoutSlot
  loadoutType: LoadoutTypeReference
  filter: AbilityFilter
  count: number
}

export const describe = (effect: CharacterEffect, ruleset: Ruleset): RichText | null => {
  return Descriptions.describeCharacterEffect(effect, ruleset)
}

export const describeCondition = (effect: ConditionalEffect, ruleset: Ruleset): RichText => {
  return Descriptions.describeEffectCondition(effect.condition, ruleset)
}

export const describeProgressionLevel = (effect: ProgressionEffect, level: number, ruleset: Ruleset): RichText => {
  return Descriptions.describeProgressionLevel(effect.level, level, ruleset)
}

export const descriptive = (description: string): DescriptiveEffect => {
  return {
    type: CharacterEffectTypeEnum.Descriptive,
    description: Tiptap.fromMarkdown(description),
  }
}

export const gainCharacterOption = (option: CharacterOption, props: { count?: number } = {}): GainCharacterOptionEffect => {
  return {
    type: CharacterEffectTypeEnum.GainCharacterOption,
    option,
    count: props.count ?? 1,
  }
}

export const conditional = (condition: Expression<boolean>, effects: Array<CharacterEffect>): ConditionalEffect => {
  return {
    type: CharacterEffectTypeEnum.Conditional,
    condition,
    effects,
  }
}

/** Each row's effects apply once the level reaches it. The level can be any number, such as the character's level or their level in a class. */
export const progression = (level: Expression<number>, effects: ProgressionTable<CharacterEffect>): ProgressionEffect => {
  return {
    type: CharacterEffectTypeEnum.Progression,
    level,
    effects,
  }
}

export const gainTrait = (trait: Trait): GainTraitEffect => {
  return {
    type: CharacterEffectTypeEnum.GainTrait,
    trait: trait.id,
  }
}

export const gainAbility = (ability: Ability, loadout?: LoadoutType | null): GainAbilityEffect => {
  return {
    type: CharacterEffectTypeEnum.GainAbility,
    name: `Gain Ability: ${ability.name}`,
    ability: ability.id,
    loadout: loadout === undefined ? ability.loadout : loadout?.id ?? null,
  }
}

/** Gains every ability in the ruleset, extensions included, that matches the filter by the tags it has for the character. */
export const gainAbilities = (filter: AbilityFilterProps, loadout: LoadoutType | null = null): GainAbilitiesEffect => {
  return {
    type: CharacterEffectTypeEnum.GainAbilities,
    filter: Abilities.filter(filter),
    loadout: loadout?.id ?? null,
  }
}

export const gainCharacteristic = (characteristic: Characteristic): GainCharacteristicEffect => {
  return {
    type: CharacterEffectTypeEnum.GainCharacteristic,
    characteristic: characteristic.id,
  }
}

export const modifyCharacteristic = (characteristic: Characteristic, modifier: Modifier<unknown>): ModifyCharacteristicEffect => {
  return {
    type: CharacterEffectTypeEnum.ModifyCharacteristic,
    characteristic: characteristic.id,
    modifier,
  }
}

export const gainResourcePool = (resourcePool: ResourcePoolDefinition): GainResourcePoolEffect => {
  return {
    type: CharacterEffectTypeEnum.GainResourcePool,
    resourcePool: resourcePool.id,
  }
}

export const modifyAbility = (ability: Ability, modifier: Modifier<AbilityPatchProps>): ModifyAbilitiesEffect => {
  assertPathsExist(ability, modifier.patch)
  return modifyAbilities({ specificOptions: [ability] }, modifier)
}

/** A path that leads nowhere fails here, rather than once a character has the modifier. */
const assertPathsExist = (ability: Ability, patch: Patch<AbilityPatchProps>) => {
  if (patch.type === PatchType.All) {
    patch.patches.forEach((it) => assertPathsExist(ability, it))
  } else if (patch.type === PatchType.At) {
    Patches.getValueAt(ability, patch.path)
  }
}

/** Modifies every ability that matches the filter by the tags it was defined with. */
export const modifyAbilities = (filter: AbilityFilterProps, modifier: Modifier<AbilityPatchProps>): ModifyAbilitiesEffect => {
  return {
    type: CharacterEffectTypeEnum.ModifyAbilities,
    filter: Abilities.filter(filter),
    modifier: { ...modifier, patch: Abilities.resolvePatch(modifier.patch) },
  }
}

export const modifyResourcePool = (resourcePool: ResourcePoolDefinition, modifier: Modifier<unknown>): ModifyResourcePoolEffect => {
  return {
    type: CharacterEffectTypeEnum.ModifyResourcePool,
    resourcePool: resourcePool.id,
    modifier,
  }
}

export const gainLoadoutSlot = (loadoutType: LoadoutType, props: { filter?: AbilityFilterProps; count?: number } = {}): GainLoadoutSlotEffect => {
  return {
    type: CharacterEffectTypeEnum.GainLoadoutSlot,
    loadoutType: loadoutType.id,
    filter: Abilities.filter(props.filter ?? {}),
    count: props.count ?? 1,
  }
}

export const modifyActionEffect = <E extends ActionEffect>(filter: ActionEffectFilter, modifier: Modifier<E>): ModifyActionEffectCharacterEffect => {
  return {
    type: CharacterEffectTypeEnum.ModifyActionEffect,
    filter,
    modifier: modifier as Modifier<ActionEffect>,
  }
}
