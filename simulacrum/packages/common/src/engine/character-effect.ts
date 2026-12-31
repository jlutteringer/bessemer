export * from '@simulacrum/ruleset/character-effect'
import * as CharacterEffects from '@simulacrum/ruleset/character-effect'
import {
  CharacterEffect,
  CharacterEffectType,
  ConditionalEffect,
  GainAbilitiesEffect,
  GainAbilityEffect,
  ProgressionEffect,
} from '@simulacrum/ruleset/character-effect'
import { Modifier } from '@simulacrum/ruleset/attribute'
import { Objects } from '@bessemer/cornerstone'
import { Expressions } from '@bessemer/cornerstone/expression'
import * as ProgressionTables from '@simulacrum/common/engine/progression-table'
import * as Abilities from '@simulacrum/common/engine/ability'
import { Ability, AbilityReference } from '@simulacrum/common/engine/ability'
import { LoadoutTypeReference } from '@simulacrum/common/engine/loadout'
import { Source } from '@simulacrum/common/engine/source'

export const filter = <T extends CharacterEffect>(effects: Array<CharacterEffect>, type: CharacterEffectType<T>): Array<T> => {
  const matchingEffects = effects.filter((it) => it.type === type.type)
  return matchingEffects as Array<T>
}

export const getConditionals = (effects: Array<CharacterEffect>): Array<ConditionalEffect> => {
  return effects.flatMap((effect) => {
    switch (effect.type) {
      case CharacterEffects.CharacterEffectTypeEnum.Conditional:
        return [effect as ConditionalEffect]
      case CharacterEffects.CharacterEffectTypeEnum.Progression: {
        const progression = effect as ProgressionEffect
        return ProgressionTables.getRows(progression.effects).map(([level, row]) =>
          CharacterEffects.conditional(Expressions.greaterThanOrEqual(progression.level, level), row)
        )
      }
      default:
        return []
    }
  })
}

export const flatten = (effects: Array<CharacterEffect>): Array<CharacterEffect> => {
  return [...effects, ...getConditionals(effects).flatMap((it) => flatten(it.effects))]
}

export type GainedAbility = {
  ability: AbilityReference
  loadout: LoadoutTypeReference | null
  source: Source | null
}

export const getGainedAbilities = (effects: Array<CharacterEffect>, abilities: Array<Ability>): Array<GainedAbility> => {
  return effects.flatMap((effect) => {
    switch (effect.type) {
      case CharacterEffects.CharacterEffectTypeEnum.GainAbility: {
        const { ability, loadout, source = null } = effect as GainAbilityEffect
        return [{ ability, loadout, source }]
      }
      case CharacterEffects.CharacterEffectTypeEnum.GainAbilities: {
        const { filter, loadout, source = null } = effect as GainAbilitiesEffect
        return Abilities.applyFilter(abilities, filter).map((it) => ({ ability: it.id, loadout, source }))
      }
      default:
        return []
    }
  })
}

export const sourceEffects = (effects: Array<CharacterEffect>, source: Source): Array<CharacterEffect> => {
  return effects.map((it) => {
    return { ...it, source }
  })
}

export const sourceModifier = <T>(effect: { modifier: Modifier<T>; source?: Source }): Modifier<T> => {
  return Objects.isPresent(effect.source) ? { ...effect.modifier, source: effect.source } : effect.modifier
}

export const getModifiers = <E extends CharacterEffect & { modifier: Modifier<unknown> }>(
  effects: Array<CharacterEffect>,
  type: CharacterEffectType<E>,
  matches: (effect: E) => boolean
): Array<E['modifier']> => {
  return filter(effects, type).filter(matches).map(sourceModifier)
}
