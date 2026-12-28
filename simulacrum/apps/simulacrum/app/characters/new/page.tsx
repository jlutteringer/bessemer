import { Objects, Uuid7 } from '@bessemer/cornerstone'
import { notFound, redirect } from 'next/navigation'
import { getSession } from '@simulacrum/application/auth/session'
import { getApiContext } from '@simulacrum/application/api'
import { CharacterBuilder } from '@simulacrum/ui/character/builder/CharacterBuilder'
import { CampaignApi, RulesetApi, Rulesets } from '@simulacrum/common'

const NewCharacterPage = async ({ searchParams }: { searchParams: Promise<{ campaign?: string }> }) => {
  const { campaign: campaignId } = await searchParams
  const session = await getSession()
  if (!session) {
    redirect('/login')
  }

  const context = await getApiContext()
  if (Objects.isNil(campaignId)) {
    return (
      <CharacterBuilder
        character={null}
        rulesets={await RulesetApi.listRulesets(context)}
      />
    )
  }

  const id = Uuid7.Schema.safeParse(campaignId)
  const campaign = id.success ? await CampaignApi.fetchCampaign(id.data, context) : null
  if (campaign === null) {
    notFound()
  }

  return (
    <CharacterBuilder
      character={null}
      rulesets={[]}
      campaign={campaign}
    />
  )
}

export default NewCharacterPage
