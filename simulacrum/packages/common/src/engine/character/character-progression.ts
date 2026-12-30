import { Objects } from '@bessemer/cornerstone'
import { CharacterEffect, CharacterEffectSourceType } from '@simulacrum/common/engine/character-effect'
import { ProgressionTable } from '@simulacrum/ruleset/progression-table'
import { TraitReference } from '@simulacrum/common/engine/trait'
import { CharacterChoice } from '@simulacrum/common/engine/character/character-option'
import { Abilities, CharacterEffects, CharacterOptions, Loadout, ProgressionTables, Traits } from '@simulacrum/common/engine/engine'
import { Ruleset } from '@simulacrum/common/engine/ruleset'

export type CharacterProgress = {
  traits: ProgressionTable<TraitReference>
  choices: ProgressionTable<CharacterChoice>
  conditionalEffects: ProgressionTable<CharacterEffect>
}

export const buildEffectsTable = (level: number, progress: CharacterProgress, ruleset: Ruleset): ProgressionTable<CharacterEffect> => {
  const selectedAbilities = CharacterOptions.getSelectedAbilities(ProgressionTables.capAtLevel(progress.choices, level))

  return ProgressionTables.mapRows(ProgressionTables.fromRecord(ruleset.progressionTable, level), (effects, rowLevel) => {
    const levelTraits = (progress.traits[rowLevel] ?? []).map((it) => Traits.getTraitById(it, ruleset))
    const gainedAbilities = selectedAbilities
      .filter((it) => it.level === rowLevel)
      .map(({ option, ability }) => {
        const loadout = Objects.isNil(option.loadout) ? option.loadout : Loadout.getLoadoutTypeById(option.loadout, ruleset)
        return CharacterEffects.gainAbility(Abilities.getAbilityById(ability, ruleset), loadout)
      })

    return [
      ...CharacterEffects.sourceEffects(effects, { type: CharacterEffectSourceType.Ruleset }),
      ...levelTraits.flatMap((trait) => CharacterEffects.sourceEffects(trait.effects, { type: CharacterEffectSourceType.Trait, trait: trait.id })),
      ...gainedAbilities,
      ...(progress.conditionalEffects[rowLevel] ?? []),
    ]
  })
}
