'use client'

import { UuidV7 } from '@bessemer/cornerstone/uuid/uuid-v7'
import * as React from 'react'
import { useState, useTransition } from 'react'
import { ValueOf } from 'type-fest'
import { Alert, Box, Button, Tab, Tabs, Typography } from '@mui/material'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import { CampaignDto } from '@simulacrum/common/campaign/campaign'
import { CharacterSummaryDto } from '@simulacrum/common/character/character'
import { StandardPageHeader } from '@simulacrum/ui/layout/StandardPageHeader'
import { getRulesetLabel } from '@simulacrum/ui/ruleset/ruleset-label'
import { getUserName } from '@simulacrum/ui/user/user-name'
import { CampaignManage } from '@simulacrum/ui/campaign/CampaignManage'
import { CampaignParty } from '@simulacrum/ui/campaign/CampaignParty'
import { isGameMaster } from '@simulacrum/ui/campaign/campaign-model'

const CampaignTab = {
  Party: 'Party',
  Manage: 'Manage',
} as const
type CampaignTab = ValueOf<typeof CampaignTab>

/** Runs a change to the campaign, showing an error on the page if it fails. */
export type RunCampaignAction = (action: () => Promise<void>) => void

export const CampaignDetail = ({
  campaign,
  currentUserId,
  characters,
  hasRulebook,
  inviteUrl,
}: {
  campaign: CampaignDto
  currentUserId: UuidV7
  characters: Array<CharacterSummaryDto>
  hasRulebook: boolean
  inviteUrl: string
}) => {
  const [isPending, startTransition] = useTransition()
  const [failed, setFailed] = useState(false)
  const [tab, setTab] = useState<CampaignTab>(CampaignTab.Party)

  const run: RunCampaignAction = (action) => {
    setFailed(false)
    startTransition(async () => {
      try {
        await action()
      } catch {
        setFailed(true)
      }
    })
  }

  return (
    <Box>
      <StandardPageHeader
        title={campaign.name}
        content={
          hasRulebook && (
            <Button
              href={`/rulebook/${campaign.ruleset.id}`}
              target="_blank"
              rel="noopener"
              variant="outlined"
              startIcon={<MenuBookIcon />}
            >
              Rulebook
            </Button>
          )
        }
      />
      <Typography color="text.secondary">
        {getRulesetLabel(campaign.ruleset)} · {isGameMaster(campaign, currentUserId) ? "You're the GM" : `Run by ${getUserName(campaign.owner)}`}
      </Typography>

      <Tabs
        value={tab}
        onChange={(_, value: CampaignTab) => setTab(value)}
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
      >
        <Tab
          value={CampaignTab.Party}
          label="Party"
        />
        <Tab
          value={CampaignTab.Manage}
          label="Manage"
        />
      </Tabs>

      {failed && (
        <Alert
          severity="error"
          onClose={() => setFailed(false)}
          sx={{ mb: 2 }}
        >
          Something went wrong. Try again.
        </Alert>
      )}

      {tab === CampaignTab.Party ? (
        <CampaignParty
          campaign={campaign}
          currentUserId={currentUserId}
          characters={characters}
          isPending={isPending}
          run={run}
        />
      ) : (
        <CampaignManage
          campaign={campaign}
          currentUserId={currentUserId}
          inviteUrl={inviteUrl}
          isPending={isPending}
          run={run}
        />
      )}
    </Box>
  )
}
