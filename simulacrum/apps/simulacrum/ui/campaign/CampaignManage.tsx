'use client'

import { UuidV7 } from '@bessemer/cornerstone/uuid/uuid-v7'
import * as React from 'react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  Snackbar,
  Stack,
  TextField,
} from '@mui/material'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import { CampaignDto } from '@simulacrum/common/campaign/campaign'
import { UserSummaryDto } from '@simulacrum/common/user/user'
import { Confirmation, ConfirmDialog } from '@simulacrum/ui/components/ConfirmDialog'
import { getUserName } from '@simulacrum/ui/user/user-name'
import { deleteCampaign, removeMember, resetInviteCode, updateCampaign } from '@simulacrum/application/campaign/campaign-actions'
import { RunCampaignAction } from '@simulacrum/ui/campaign/CampaignDetail'
import { isGameMaster } from '@simulacrum/ui/campaign/campaign-model'

export const CampaignManage = ({
  campaign,
  currentUserId,
  inviteUrl,
  isPending,
  run,
}: {
  campaign: CampaignDto
  currentUserId: UuidV7
  inviteUrl: string
  isPending: boolean
  run: RunCampaignAction
}) => {
  const router = useRouter()
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const isOwner = isGameMaster(campaign, currentUserId)

  const confirmReset = () =>
    setConfirmation({
      title: 'Reset invite link?',
      message: "The current link will stop working. Members who already joined won't be affected.",
      action: 'Reset',
      onConfirm: () => resetInviteCode(campaign.id),
    })

  const confirmRemoveMember = (member: UserSummaryDto) =>
    setConfirmation({
      title: 'Remove member?',
      message: `${getUserName(member)} will be removed from the campaign, along with their characters.`,
      action: 'Remove',
      onConfirm: () => removeMember(campaign.id, member.id),
    })

  const confirmDelete = () =>
    setConfirmation({
      title: 'Delete campaign?',
      message: `"${campaign.name}" will be permanently deleted. Its characters will be kept, but removed from the campaign.`,
      action: 'Delete',
      onConfirm: async () => {
        await deleteCampaign(campaign.id)
        router.push('/campaigns')
      },
    })

  const confirmLeave = () =>
    setConfirmation({
      title: 'Leave campaign?',
      message: `You'll leave "${campaign.name}", and your characters will be removed from it.`,
      action: 'Leave',
      onConfirm: async () => {
        await removeMember(campaign.id, currentUserId)
        router.push('/campaigns')
      },
    })

  return (
    <Stack spacing={3}>
      {isOwner && (
        <CampaignName
          key={campaign.name}
          campaign={campaign}
          isPending={isPending}
          run={run}
        />
      )}

      <InviteLink
        inviteUrl={inviteUrl}
        action={
          isOwner && (
            <Button
              size="small"
              disabled={isPending}
              onClick={confirmReset}
            >
              Reset Link
            </Button>
          )
        }
      />

      <Card>
        <CardHeader title="Members" />
        <List disablePadding>
          {campaign.members.map((member) => (
            <ListItem
              key={member.id}
              secondaryAction={
                isGameMaster(campaign, member.id) ? (
                  <Chip
                    label="GM"
                    size="small"
                  />
                ) : (
                  isOwner && (
                    <Button
                      size="small"
                      color="error"
                      disabled={isPending}
                      onClick={() => confirmRemoveMember(member)}
                      aria-label={`Remove ${getUserName(member)}`}
                    >
                      Remove
                    </Button>
                  )
                )
              }
            >
              <ListItemText primary={getUserName(member)} />
            </ListItem>
          ))}
        </List>
      </Card>

      <Box>
        <Button
          color="error"
          variant="outlined"
          disabled={isPending}
          onClick={isOwner ? confirmDelete : confirmLeave}
        >
          {isOwner ? 'Delete Campaign' : 'Leave Campaign'}
        </Button>
      </Box>

      <ConfirmDialog
        confirmation={confirmation}
        onConfirm={({ onConfirm }) => {
          setConfirmation(null)
          run(onConfirm)
        }}
        onClose={() => setConfirmation(null)}
      />
    </Stack>
  )
}

const CampaignName = ({ campaign, isPending, run }: { campaign: CampaignDto; isPending: boolean; run: RunCampaignAction }) => {
  const [value, setValue] = useState(campaign.name)
  const name = value.trim()

  return (
    <Card>
      <CardHeader title="Name" />
      <CardContent
        component="form"
        onSubmit={(event: React.FormEvent) => {
          event.preventDefault()
          run(async () => {
            await updateCampaign(campaign.id, { name })
          })
        }}
        sx={{ display: 'flex', gap: 2 }}
      >
        <TextField
          size="small"
          fullWidth
          value={value}
          onChange={(event) => setValue(event.target.value)}
          slotProps={{ htmlInput: { 'aria-label': 'Campaign name' } }}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={name === '' || name === campaign.name || isPending}
        >
          Rename
        </Button>
      </CardContent>
    </Card>
  )
}

const InviteLink = ({ inviteUrl, action }: { inviteUrl: string; action: React.ReactNode }) => {
  const [copied, setCopied] = useState(false)

  return (
    <Card>
      <CardHeader
        title="Invite Players"
        subheader="Anyone signed in with this link can join the campaign."
        action={action}
      />
      <CardContent>
        <TextField
          value={inviteUrl}
          fullWidth
          size="small"
          slotProps={{
            htmlInput: { 'aria-label': 'Invite link' },
            input: {
              readOnly: true,
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="Copy invite link"
                    edge="end"
                    onClick={async () => {
                      await navigator.clipboard.writeText(inviteUrl)
                      setCopied(true)
                    }}
                  >
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
      </CardContent>
      <Snackbar
        open={copied}
        autoHideDuration={3000}
        onClose={() => setCopied(false)}
        message="Invite link copied"
      />
    </Card>
  )
}
