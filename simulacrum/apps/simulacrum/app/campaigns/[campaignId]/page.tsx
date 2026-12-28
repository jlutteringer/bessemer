import { Uuid7 } from '@bessemer/cornerstone'
import { notFound, redirect } from 'next/navigation'
import { getSession } from '@simulacrum/application/auth/session'
import { getApiContext } from '@simulacrum/application/api'
import { CampaignDetail } from '@simulacrum/ui/campaign/CampaignDetail'
import { CampaignApi, CharacterApi, RulesetApi, UserApi } from '@simulacrum/common'

const CampaignPage = async ({ params }: { params: Promise<{ campaignId: string }> }) => {
  const { campaignId } = await params
  const session = await getSession()
  if (!session) {
    redirect('/login')
  }

  const id = Uuid7.Schema.safeParse(campaignId)
  if (!id.success) {
    notFound()
  }

  const context = await getApiContext()
  const [campaign, user, characters, rulesets] = await Promise.all([
    CampaignApi.fetchCampaign(id.data, context),
    UserApi.fetchCurrentUser(context),
    CharacterApi.listCharacters(context),
    RulesetApi.listRulesets(context),
  ])

  if (campaign === null) {
    notFound()
  }

  return (
    <CampaignDetail
      campaign={campaign}
      currentUserId={user.id}
      characters={characters}
      hasRulebook={rulesets.some((it) => it.id === campaign.ruleset.id && it.hasRulebook)}
      inviteUrl={`${process.env.AMPLIFY_APP_ORIGIN}/campaigns/join/${campaign.inviteCode}`}
    />
  )
}

export default CampaignPage
