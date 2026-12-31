import { AbilityReference } from '@simulacrum/ruleset/ability'
import { CharacterOptionReference } from '@simulacrum/ruleset/character-option'
import { TraitReference } from '@simulacrum/ruleset/trait'
import { ValueOf } from 'type-fest'

export const SourceType = {
  Ruleset: 'Ruleset',
  Trait: 'Trait',
  Ability: 'Ability',
  Option: 'Option',
} as const
export type SourceType = ValueOf<typeof SourceType>

export type Source =
  | { type: typeof SourceType.Ruleset }
  | { type: typeof SourceType.Trait; trait: TraitReference; copy: number }
  | { type: typeof SourceType.Ability; ability: AbilityReference }
  | { type: typeof SourceType.Option; option: CharacterOptionReference; source: Source }
