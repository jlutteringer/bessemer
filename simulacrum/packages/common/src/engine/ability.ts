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
import { CharacterEffects } from '@simulacrum/common/engine/engine'
import { CharacterEffect } from '@simulacrum/common/engine/character-effect'
import { Source } from '@simulacrum/common/engine/source'

/** An ability as a creature has it: its modifiers applied, and its actions with the creature's action modifiers applied. */
export interface AbilityValue extends Ability {
  activeModifiers: Array<ModifierValue<Ability>>
  inactiveModifiers: Array<Modifier<Ability>>
}

export type AbilityState = {
  ability: AbilityValue
  loadout: LoadoutTypeReference | null
  sources: Array<Source>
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

/** Every ability in the ruleset, as the effects modify it. */
export const evaluateAbilities = (
  effects: Array<CharacterEffect>,
  evaluator: ExpressionEvaluator,
  ruleset: Ruleset
): Array<AttributeValue<Ability>> => {
  const abilities = getAbilities(ruleset)
  const modifiers = new Map<AbilityReference, Array<Modifier<Ability>>>()
  CharacterEffects.filter(effects, CharacterEffects.ModifyAbilities).forEach((effect) => {
    const { specificOptions } = effect.filter
    const candidates = Arrays.isEmpty(specificOptions) ? abilities : getAbilitiesByIds(specificOptions, ruleset)
    applyFilter(candidates, effect.filter).forEach(({ id }) => {
      modifiers.set(id, [...(modifiers.get(id) ?? []), CharacterEffects.sourceModifier(effect)])
    })
  })

  return abilities.map((it) => evaluateModifiers(it, modifiers.get(it.id) ?? [], evaluator))
}

export const isValue = (ability: Ability): ability is AbilityValue => {
  return 'activeModifiers' in ability
}

export const buildDefaultValue = (ability: Ability): AbilityValue => {
  return { ...ability, activeModifiers: [], inactiveModifiers: [] }
}

export const applyFilter = (abilities: Array<Ability>, filter: AbilityFilter): Array<Ability> => {
  return abilities.filter((it) => matchesFilter(it, filter))
}

export const matchesFilter = (ability: Ability, filter: AbilityFilter): boolean => {
  return (
    Tags.matchesFilter(filter.tags, ability.tags) && (Arrays.isEmpty(filter.specificOptions) || Arrays.contains(filter.specificOptions, ability.id))
  )
}
