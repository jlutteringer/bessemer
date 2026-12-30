import { ContentSection } from '@simulacrum/ruleset/content'
import { CharacterOriginsContent } from '@simulacrum/ruleset-dnd5e/content/content-character-origins'
import { ClassesContent } from '@simulacrum/ruleset-dnd5e/content/content-classes'
import { CreatingACharacterContent } from '@simulacrum/ruleset-dnd5e/content/content-creating-a-character'
import { EquipmentContent } from '@simulacrum/ruleset-dnd5e/content/content-equipment'
import { FeatsContent } from '@simulacrum/ruleset-dnd5e/content/content-feats'
import { GlossaryContent } from '@simulacrum/ruleset-dnd5e/content/content-glossary'
import { PlayingTheGameContent } from '@simulacrum/ruleset-dnd5e/content/content-playing-the-game'
import { SpellsContent } from '@simulacrum/ruleset-dnd5e/content/content-spells'

export const AllContent: Array<ContentSection> = [
  ...PlayingTheGameContent,
  ...CreatingACharacterContent,
  ...ClassesContent,
  ...CharacterOriginsContent,
  ...FeatsContent,
  ...EquipmentContent,
  ...SpellsContent,
  ...GlossaryContent,
]
