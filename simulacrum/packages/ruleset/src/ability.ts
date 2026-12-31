import { AbilityEffect, CharacterEffectTypeEnum, GainLoadoutSlotEffect } from '@simulacrum/ruleset/character-effect'
import * as ResourcePools from '@simulacrum/ruleset/resource-pool'
import { ResourceCost, ResourceCostProps, ResourcePool, ResourcePoolDefinition } from '@simulacrum/ruleset/resource-pool'
import { buildReference, RulesetEntity, RulesetEntityProps, RulesetEntityReference, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'
import { RichText } from '@bessemer/cornerstone/rich-text'
import { Expression, Expressions } from '@bessemer/cornerstone/expression'
import { Assertions, Objects, Patches, Tiptap } from '@bessemer/cornerstone'
import * as CharacterValues from '@simulacrum/ruleset/character-value'
import { Patch, Patchable } from '@bessemer/cornerstone/patch'
import * as Tags from '@simulacrum/ruleset/tag'
import { AbilityTag, AbilityTagReference, TagFilter, TagFilterProps } from '@simulacrum/ruleset/tag'
import { Action, ConditionDefinitions, TriggeredAction } from '@simulacrum/ruleset/action'
import { Ruleset } from '@simulacrum/ruleset/ruleset'
import * as Descriptions from '@simulacrum/ruleset/describe'
import { LoadoutType, LoadoutTypeReference } from '@simulacrum/ruleset/loadout'
import { ProgressionFilter } from '@simulacrum/ruleset/character-option'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'

export type AbilityReference = RulesetEntityReference<typeof RulesetEntityType.Ability>

export interface Ability extends RulesetEntity {
  id: AbilityReference

  tags: Array<AbilityTagReference>
  prerequisites: Array<Expression<boolean>>
  effects: Array<AbilityEffect | GainLoadoutSlotEffect>
  actions: Array<AbilityAction>
  triggers: Array<TriggeredAction>
  resource: ResourcePoolDefinition | null
  universal: boolean
  loadout: LoadoutTypeReference | null
}

/** An action an ability gives: the action model's Action, with the ability's costs when it has none of its own. */
export type AbilityAction = Action

export type AbilityProps = RulesetEntityProps & {
  tags?: Array<AbilityTag>
  prerequisites?: Array<Expression<boolean>>
  effects?: Array<AbilityEffect | GainLoadoutSlotEffect>
  actions?: Array<Action>
  triggers?: Array<TriggeredAction>

  resource?: ResourcePool
  costs?: Array<ResourceCostProps>

  universal?: boolean
  loadout?: LoadoutType
}

/** An action's costs are explicit: one with none of its own takes the ability's. */
const resolveAction = (action: Action, defaultCosts: Array<ResourceCost>): AbilityAction => {
  return action.costs.length === 0 ? { ...action, costs: defaultCosts } : action
}

type DefinedAbility<P extends AbilityProps> = Ability & (P extends { resource: ResourcePool } ? { resource: ResourcePoolDefinition } : {})

export const defineAbility = <P extends AbilityProps>(reference: string, props: P): DefinedAbility<P> => {
  const resource = Objects.isNil(props.resource) ? null : ResourcePools.defineResourcePool(reference, { name: props.name, ...props.resource })

  const costs = ResourcePools.resolveCosts(props.costs ?? [])

  Assertions.assert(
    !(props.effects ?? []).some((it) => it.type === CharacterEffectTypeEnum.GainLoadoutSlot && it.loadoutType === props.loadout?.id),
    () => `Ability ${reference} grants the type of loadout slot it takes`
  )

  return {
    id: buildReference(RulesetEntityType.Ability, reference),
    name: props.name,
    description: Objects.isNil(props.description) ? null : Tiptap.fromMarkdown(props.description),
    tags: (props.tags ?? []).map((it) => it.id),
    prerequisites: props.prerequisites ?? [],
    effects: props.effects ?? [],
    actions: (props.actions ?? []).map((it) => resolveAction(it, costs)),
    triggers: props.triggers ?? [],
    resource,
    universal: props.universal ?? true,
    loadout: props.loadout?.id ?? null,
  } as DefinedAbility<P>
}

/** The ability as text: its triggers, its actions, then the conditions they refer to. */
/** conditions: a creature's evaluated condition definitions, used in place of the shared ones. */
export const describe = (ability: Ability, ruleset: Ruleset, conditions: ConditionDefinitions = {}): RichText => {
  return Descriptions.describeAbility(ability, ruleset, conditions)
}

export const abilityPrerequisite = (ability: Ability): Expression<boolean> => {
  Assertions.assertPresent(
    ability,
    () => 'abilityPrerequisite received an undefined ability, usually a circular import referencing it before it is defined'
  )
  return Expressions.contains(CharacterValues.Abilities, [ability.id])
}

export type AbilityPatchProps = Required<Pick<AbilityProps, 'name' | 'tags' | 'prerequisites' | 'effects' | 'actions'>>

export const resolvePatch = (patch: Patch<AbilityPatchProps>): Patch<Ability> => {
  if (patch.type === Patches.PatchType.All) {
    return Patches.all(patch.patches.map(resolvePatch))
  }

  if (patch.type === Patches.PatchType.At) {
    // A whole list of actions or tags has to be resolved, which only a named property does
    Assertions.assert(patch.path.length > 1, () => `Ability patches must reach inside a property, or patch it by name: ${patch.path}`)
    return patch
  }

  if (patch.type !== Patches.PatchType.Patch) {
    throw new Error('Ability patches must patch individual properties')
  }

  const { actions, tags, ...properties } = patch.patch
  return Patches.patch<Ability>({
    ...properties,
    ...(Objects.isPresent(tags) ? { tags: mapListPatch<AbilityTag, AbilityTagReference>(tags, (it) => it.id) } : {}),
    ...(Objects.isPresent(actions) ? { actions: mapListPatch<Action, AbilityAction>(actions, (it) => resolveAction(it, [])) } : {}),
  })
}

const mapListPatch = <T, N>(patch: Patch<Array<T>> | Patchable<Array<T>>, mapper: (value: T) => N): Patch<Array<N>> => {
  if (!Patches.isPatch(patch) || !Patches.isValue(patch) || !Array.isArray(patch.value)) {
    throw new Error('Ability patches must set or concatenate a literal list')
  }

  return { ...patch, value: patch.value.map(mapper) } as Patch<Array<N>>
}

export type AbilityFilterProps = {
  tags?: TagFilterProps<AbilityTag>
  specificOptions?: Array<Ability>
}

export type AbilityFilter = {
  tags: TagFilter<AbilityTagReference>
  specificOptions: Array<AbilityReference>
}

export const filter = (props: AbilityFilterProps): AbilityFilter => {
  return {
    tags: Tags.filter(props.tags ?? []),
    specificOptions: (props.specificOptions ?? []).map((it) => it.id),
  }
}

export type AbilityProgressionFilter = ProgressionFilter<AbilityFilter>

export const progressionFilter = (level: Expression<number>, filters: ProgressionTable<AbilityFilterProps>): AbilityProgressionFilter => {
  return { level, filters: Object.fromEntries(Object.entries(filters).map(([row, it]) => [row, it.map(filter)])) }
}
