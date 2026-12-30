export * from '@simulacrum/ruleset/character-effect'
import { CharacterEffect, CharacterEffectSource, CharacterEffectType } from '@simulacrum/ruleset/character-effect'
import { Modifier } from '@simulacrum/ruleset/attribute'
import { Objects } from '@bessemer/cornerstone'
import * as CharacterEffects from '@simulacrum/ruleset/character-effect'
import { GainAbilitiesEffect, GainAbilityEffect } from '@simulacrum/ruleset/character-effect'
import * as Abilities from '@simulacrum/common/engine/ability'
import { AbilityReference } from '@simulacrum/common/engine/ability'
import { LoadoutTypeReference } from '@simulacrum/common/engine/loadout'
import { Ruleset } from '@simulacrum/common/engine/ruleset'

export const filter = <T extends CharacterEffect>(effects: Array<CharacterEffect>, type: CharacterEffectType<T>): Array<T> => {
  const matchingEffects = effects.filter((it) => it.type === type.type)
  return matchingEffects as Array<T>
}

export type GainedAbility = {
  ability: AbilityReference
  loadout: LoadoutTypeReference | null
}

/** Every ability the effects give, whether by name or by filter. An ability given more than once is listed each time. */
export const getGainedAbilities = (effects: Array<CharacterEffect>, ruleset: Ruleset): Array<GainedAbility> => {
  return effects.flatMap((effect) => {
    switch (effect.type) {
      case CharacterEffects.CharacterEffectTypeEnum.GainAbility: {
        const { ability, loadout } = effect as GainAbilityEffect
        return [{ ability, loadout }]
      }
      case CharacterEffects.CharacterEffectTypeEnum.GainAbilities: {
        const { filter, loadout } = effect as GainAbilitiesEffect
        return Abilities.applyFilter(Abilities.getAbilities(ruleset), filter).map((it) => ({ ability: it.id, loadout }))
      }
      default:
        return []
    }
  })
}

export const sourceEffects = (effects: Array<CharacterEffect>, source: CharacterEffectSource): Array<CharacterEffect> => {
  return effects.map((it) => {
    return { ...it, source }
  })
}

export const sourceModifier = <T>(effect: { modifier: Modifier<T>; source?: CharacterEffectSource }): Modifier<T> => {
  return Objects.isPresent(effect.source) ? { ...effect.modifier, source: effect.source } : effect.modifier
}

export const getModifiers = <E extends CharacterEffect & { modifier: Modifier<unknown> }>(
  effects: Array<CharacterEffect>,
  type: CharacterEffectType<E>,
  matches: (effect: E) => boolean
): Array<E['modifier']> => {
  return filter(effects, type).filter(matches).map(sourceModifier)
}
