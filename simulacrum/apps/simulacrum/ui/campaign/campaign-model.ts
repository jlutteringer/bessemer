import { UuidV7 } from '@bessemer/cornerstone/uuid/uuid-v7'
import { CampaignDto } from '@simulacrum/common/campaign/campaign'
import { UserSummaryDto } from '@simulacrum/common/user/user'

export const isGameMaster = (campaign: CampaignDto, userId: UuidV7): boolean => {
  return campaign.owner.id === userId
}

export const getPlayers = (campaign: CampaignDto): Array<UserSummaryDto> => {
  return campaign.members.filter((it) => !isGameMaster(campaign, it.id))
}

export const getPlayersWithoutCharacters = (campaign: CampaignDto): Array<UserSummaryDto> => {
  return getPlayers(campaign).filter((player) => !campaign.characters.some((it) => it.owner.id === player.id))
}
