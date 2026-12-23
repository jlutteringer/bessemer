import { CharacterSummaryDto } from '@simulacrum/common/character/character'

export const getCharacterName = (character: Pick<CharacterSummaryDto, 'name'>): string => {
  return character.name.trim() || 'Unnamed Character'
}
