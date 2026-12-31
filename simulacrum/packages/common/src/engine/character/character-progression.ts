import { AbilityReference } from '@simulacrum/common/engine/ability'
import { CharacterEffect, GainAbilityEffect } from '@simulacrum/common/engine/character-effect'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { TraitReference, TraitState } from '@simulacrum/common/engine/trait'
import { CharacterChoice, CharacterReplacement, SelectAbilityOption } from '@simulacrum/common/engine/character/character-option'
import { CharacterEffects, CharacterOptions, ProgressionTables, Traits } from '@simulacrum/common/engine/engine'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { Source, SourceType } from '@simulacrum/common/engine/source'

export type CharacterProgress = {
  traits: ProgressionTable<TraitState>
  choices: ProgressionTable<CharacterChoice>
  replacements: ProgressionTable<CharacterReplacement>
  gainedEffects: ProgressionTable<CharacterEffect>
}

export const buildEffectsTable = (level: number, progress: CharacterProgress, ruleset: Ruleset): ProgressionTable<CharacterEffect> => {
  return ProgressionTables.mapRows(ProgressionTables.fromRecord(ruleset.progressionTable, level), (effects, rowLevel) => {
    return [
      ...CharacterEffects.sourceEffects(effects, { type: SourceType.Ruleset }),
      ...(progress.traits[rowLevel] ?? []).flatMap(({ trait, copy }) =>
        CharacterEffects.sourceEffects(Traits.getTraitById(trait, ruleset).effects, { type: SourceType.Trait, trait, copy })
      ),
      ...(progress.gainedEffects[rowLevel] ?? []),
    ]
  })
}

export const hasSource = (source: Source, traits: Array<TraitState>): boolean => {
  switch (source.type) {
    case SourceType.Trait:
      return traits.some((it) => it.trait === source.trait && it.copy === source.copy)
    case SourceType.Option:
      return hasSource(source.source, traits)
    default:
      return true
  }
}

/** Takes away a trait and everything it gave. Choices stay, as a record of what was picked. */
export const loseTrait = (progress: CharacterProgress, trait: TraitReference, copy: number): CharacterProgress => {
  const kept = ProgressionTables.getValues(progress.traits).reduce<Array<TraitState>>((kept, it) => {
    const isLost = (it.trait === trait && it.copy === copy) || !hasSource(it.source, kept)
    return isLost ? kept : [...kept, it]
  }, [])

  return {
    ...progress,
    traits: ProgressionTables.mapRows(progress.traits, (row) => row.filter((it) => kept.includes(it))),
    gainedEffects: ProgressionTables.mapRows(progress.gainedEffects, (row) => row.filter((it) => hasSource(it.source!, kept))),
  }
}

export const loseAbility = (progress: CharacterProgress, option: SelectAbilityOption, ability: AbilityReference): CharacterProgress => {
  const isLost = (effect: CharacterEffect) =>
    CharacterOptions.isPickedThrough(effect.source, option) && (effect as GainAbilityEffect).ability === ability
  return { ...progress, gainedEffects: ProgressionTables.mapRows(progress.gainedEffects, (row) => row.filter((it) => !isLost(it))) }
}
