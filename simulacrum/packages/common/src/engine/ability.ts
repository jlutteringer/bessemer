export * from '@simulacrum/ruleset/ability'
import { Ability, AbilityReference } from '@simulacrum/ruleset/ability'
import { LoadoutTypeReference } from '@simulacrum/common/engine/loadout'
import { ExpressionEvaluator } from '@bessemer/cornerstone/expression/expression-evaluator'
import * as Attributes from '@simulacrum/common/engine/attribute'
import { Attribute, AttributeValue, Modifier, ModifierValue } from '@simulacrum/common/engine/attribute'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { AbilityFilter } from '@simulacrum/ruleset/ability'
import * as Tags from '@simulacrum/common/engine/tag'
import { Arrays, Objects } from '@bessemer/cornerstone'
import * as Rulesets from '@simulacrum/common/engine/ruleset'
import { RulesetEntities } from '@simulacrum/ruleset'

/** An ability as a creature has it: its modifiers applied, and its actions with the creature's action modifiers applied. */
export interface AbilityValue extends Ability {
  activeModifiers: Array<ModifierValue<Ability>>
  inactiveModifiers: Array<Modifier<Ability>>
}

export type AbilityState = {
  ability: AbilityValue
  loadout: LoadoutTypeReference | null
}

export const getAbilities = (ruleset: Ruleset): Array<Ability> => {
  return Rulesets.getEntities(ruleset, RulesetEntities.RulesetEntityType.Ability)
}

export const getAbilityById = (reference: AbilityReference, ruleset: Ruleset): Ability => {
  return Rulesets.getEntityById(reference, ruleset)
}

export const getAbilitiesByIds = (abilities: Array<AbilityReference>, ruleset: Ruleset): Array<Ability> => {
  return abilities.map((it) => getAbilityById(it, ruleset))
}

const buildAttribute = (ability: Ability): Attribute<Ability> => {
  return Attributes.attribute(ability)
}

export const evaluateModifiers = (ability: Ability, modifiers: Array<Modifier<Ability>>, evaluator: ExpressionEvaluator): AttributeValue<Ability> => {
  return Attributes.evaluateAttribute(buildAttribute(ability), modifiers, evaluator)
}

export const isValue = (ability: Ability): ability is AbilityValue => {
  return 'activeModifiers' in ability
}

export const buildDefaultValue = (ability: Ability): AbilityValue => {
  return { ...ability, activeModifiers: [], inactiveModifiers: [] }
}

export const applyFilter = (abilities: Array<Ability>, filter: AbilityFilter): Array<Ability> => {
  let filteredAbilities = abilities
  if (!Arrays.isEmpty(filter.tags)) {
    filteredAbilities = filteredAbilities.filter((it) => Tags.matchesFilter(filter.tags, it.tags))
  }
  if (!Arrays.isEmpty(filter.specificOptions)) {
    filteredAbilities = filteredAbilities.filter((it) => Arrays.contains(filter.specificOptions, it.id))
  }

  return filteredAbilities
}
