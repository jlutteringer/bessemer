import { redirect } from 'next/navigation'
import { getSession } from '@simulacrum/application/auth/session'
import { getApiContext } from '@simulacrum/application/api'
import { CampaignList } from '@simulacrum/ui/campaign/CampaignList'
import { CampaignApi, UserApi } from '@simulacrum/common'

const CampaignsPage = async () => {
  const session = await getSession()
  if (!session) {
    redirect('/login')
  }

  const context = await getApiContext()
  const [campaigns, user] = await Promise.all([CampaignApi.listCampaigns(context), UserApi.fetchCurrentUser(context)])
  return (
    <CampaignList
      campaigns={campaigns}
      currentUserId={user.id}
    />
  )
}

export default CampaignsPage
