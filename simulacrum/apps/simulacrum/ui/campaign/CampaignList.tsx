'use client'

import { UuidV7 } from '@bessemer/cornerstone/uuid/uuid-v7'
import * as React from 'react'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Box, Button, Card, CardActionArea, CardContent, Chip, Grid, Paper, TextField, Typography } from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlined'
import { Arrays } from '@bessemer/cornerstone'
import { CampaignDto } from '@simulacrum/common/campaign/campaign'
import { StandardPageHeader } from '@simulacrum/ui/layout/StandardPageHeader'
import { getRulesetLabel } from '@simulacrum/ui/ruleset/ruleset-label'
import { getCharacterName } from '@simulacrum/ui/character/character-name'
import { getUserName } from '@simulacrum/ui/user/user-name'
import { getPlayers, isGameMaster } from '@simulacrum/ui/campaign/campaign-model'

const getInviteCode = (value: string): string => {
  return value.trim().split('/').filter(Boolean).at(-1) ?? ''
}

export const CampaignList = ({ campaigns, currentUserId }: { campaigns: Array<CampaignDto>; currentUserId: UuidV7 }) => {
  const router = useRouter()
  const [invite, setInvite] = useState('')
  const inviteCode = getInviteCode(invite)

  return (
    <div>
      <StandardPageHeader
        title="Campaigns"
        content={
          <Button
            component={Link}
            href="/campaigns/new"
            variant="contained"
            startIcon={<AddCircleOutlineIcon />}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create a Campaign
          </Button>
        }
      />

      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault()
          if (inviteCode !== '') {
            router.push(`/campaigns/join/${encodeURIComponent(inviteCode)}`)
          }
        }}
        sx={{ display: 'flex', gap: 2, mb: 3 }}
      >
        <TextField
          size="small"
          placeholder="Paste an invite link or code"
          value={invite}
          onChange={(event) => setInvite(event.target.value)}
          sx={{ flexGrow: 1, maxWidth: { sm: '60%' } }}
        />
        <Button
          type="submit"
          variant="outlined"
          disabled={inviteCode === ''}
        >
          Join
        </Button>
      </Box>

      {Arrays.isEmpty(campaigns) ? (
        <Paper
          variant="outlined"
          sx={{ p: 4, textAlign: 'center' }}
        >
          <Typography gutterBottom>You aren&apos;t in any campaigns yet.</Typography>
          <Button
            component={Link}
            href="/campaigns/new"
            variant="contained"
          >
            Create a Campaign
          </Button>
        </Paper>
      ) : (
        <Grid
          container
          spacing={2}
        >
          {campaigns.map((campaign) => (
            <Grid
              key={campaign.id}
              size={{ xs: 12, sm: 6 }}
            >
              <CampaignCard
                campaign={campaign}
                currentUserId={currentUserId}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </div>
  )
}

const CampaignCard = ({ campaign, currentUserId }: { campaign: CampaignDto; currentUserId: UuidV7 }) => {
  const isOwner = isGameMaster(campaign, currentUserId)
  const players = getPlayers(campaign).length

  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea
        href={`/campaigns/${campaign.id}`}
        sx={{ height: '100%' }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography
              variant="h6"
              noWrap
              sx={{ flex: 1 }}
            >
              {campaign.name}
            </Typography>
            <Chip
              size="small"
              color={isOwner ? 'primary' : 'default'}
              label={isOwner ? 'GM' : 'Player'}
            />
          </Box>
          <Typography
            variant="body2"
            color="text.secondary"
            noWrap
            gutterBottom
          >
            {getRulesetLabel(campaign.ruleset)} · {players} {players === 1 ? 'player' : 'players'}
            {!isOwner && ` · Run by ${getUserName(campaign.owner)}`}
          </Typography>
          <Typography
            variant="body2"
            noWrap
          >
            {Arrays.isEmpty(campaign.characters) ? 'No characters yet' : campaign.characters.map(getCharacterName).join(', ')}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
