'use server'

import { UuidV7 } from '@bessemer/cornerstone/uuid/uuid-v7'
import { revalidatePath } from 'next/cache'
import { CharacterDto, CreateCharacterRequest, UpdateCharacterRequest } from '@simulacrum/common/character/character'
import { getApiContext } from '@simulacrum/application/api'
import { CharacterApi, Rulesets } from '@simulacrum/common'

const revalidate = () => {
  revalidatePath('/characters')
  revalidatePath('/campaigns', 'layout')
}

export const createCharacter = async (request: CreateCharacterRequest): Promise<CharacterDto> => {
  const created = await CharacterApi.createCharacter(request, await getApiContext())
  revalidate()
  return created
}

export const updateCharacter = async (characterId: UuidV7, request: UpdateCharacterRequest): Promise<CharacterDto | null> => {
  const updated = await CharacterApi.updateCharacter(characterId, request, await getApiContext())
  revalidate()
  return updated
}

export const copyCharacter = async (characterId: UuidV7): Promise<void> => {
  const context = await getApiContext()
  const character = await CharacterApi.fetchCharacter(characterId, context)
  if (character === null) {
    return
  }

  await CharacterApi.createCharacter(
    { ...character, name: `${character.name} (Copy)`, ruleset: Rulesets.toConfiguration(character.ruleset), campaignId: null },
    context
  )
  revalidate()
}

export const deleteCharacter = async (characterId: UuidV7): Promise<void> => {
  await CharacterApi.deleteCharacter(characterId, await getApiContext())
  revalidate()
}
