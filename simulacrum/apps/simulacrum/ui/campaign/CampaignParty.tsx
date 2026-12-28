'use client'

import { UuidV7 } from '@bessemer/cornerstone/uuid/uuid-v7'
import * as React from 'react'
import { useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardHeader,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlined'
import { Arrays } from '@bessemer/cornerstone'
import { CampaignDto } from '@simulacrum/common/campaign/campaign'
import { CharacterSummaryDto } from '@simulacrum/common/character/character'
import { getCharacterName } from '@simulacrum/ui/character/character-name'
import { getUserName } from '@simulacrum/ui/user/user-name'
import { addCharacter, removeCharacter } from '@simulacrum/application/campaign/campaign-actions'
import { Rulesets } from '@simulacrum/common'
import { RunCampaignAction } from '@simulacrum/ui/campaign/CampaignDetail'
import { getPlayersWithoutCharacters, isGameMaster } from '@simulacrum/ui/campaign/campaign-model'

export const CampaignParty = ({
  campaign,
  currentUserId,
  characters,
  isPending,
  run,
}: {
  campaign: CampaignDto
  currentUserId: UuidV7
  characters: Array<CharacterSummaryDto>
  isPending: boolean
  run: RunCampaignAction
}) => {
  const [isAdding, setIsAdding] = useState(false)
  const waitingOn = getPlayersWithoutCharacters(campaign)

  return (
    <Stack spacing={3}>
      {Arrays.isEmpty(campaign.characters) ? (
        <Paper
          variant="outlined"
          sx={{ p: 4, textAlign: 'center' }}
        >
          <Typography>No characters have joined yet.</Typography>
        </Paper>
      ) : (
        <Grid
          container
          spacing={2}
        >
          {campaign.characters.map((character) => (
            <Grid
              key={character.id}
              size={{ xs: 12, sm: 6, md: 4 }}
            >
              <PartyCharacterCard
                character={character}
                isOwn={character.owner.id === currentUserId}
                canRemove={character.owner.id === currentUserId || isGameMaster(campaign, currentUserId)}
                isPending={isPending}
                onRemove={() => run(() => removeCharacter(campaign.id, character.id))}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {!Arrays.isEmpty(waitingOn) && (
        <Typography
          variant="body2"
          color="text.secondary"
        >
          Still to add a character: {waitingOn.map(getUserName).join(', ')}
        </Typography>
      )}

      <Box>
        <Button
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
          disabled={isPending}
          onClick={() => setIsAdding(true)}
        >
          Add a Character
        </Button>
      </Box>

      <AddCharacterDialog
        campaign={campaign}
        characters={characters}
        open={isAdding}
        onAdd={(character) => {
          setIsAdding(false)
          run(() => addCharacter(campaign.id, character.id))
        }}
        onClose={() => setIsAdding(false)}
      />
    </Stack>
  )
}

const PartyCharacterCard = ({
  character,
  isOwn,
  canRemove,
  isPending,
  onRemove,
}: {
  character: CharacterSummaryDto
  isOwn: boolean
  canRemove: boolean
  isPending: boolean
  onRemove: () => void
}) => {
  const name = getCharacterName(character)

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        avatar={<Avatar>{name.charAt(0).toUpperCase()}</Avatar>}
        title={name}
        subheader={`Level ${character.level} · ${isOwn ? 'You' : getUserName(character.owner)}`}
        slotProps={{ title: { variant: 'h6', noWrap: true }, subheader: { noWrap: true }, content: { sx: { minWidth: 0 } } }}
        sx={{ flex: 1 }}
      />
      {canRemove && (
        <CardActions>
          {isOwn && (
            <Button
              size="small"
              href={`/characters/${character.id}/builder`}
            >
              Edit
            </Button>
          )}
          <Button
            size="small"
            disabled={isPending}
            onClick={onRemove}
            aria-label={`Remove ${name} from the campaign`}
          >
            Remove
          </Button>
        </CardActions>
      )}
    </Card>
  )
}

const AddCharacterDialog = ({
  campaign,
  characters,
  open,
  onAdd,
  onClose,
}: {
  campaign: CampaignDto
  characters: Array<CharacterSummaryDto>
  open: boolean
  onAdd: (character: CharacterSummaryDto) => void
  onClose: () => void
}) => {
  const eligible = characters.filter(
    (it) => it.campaignId === null && Rulesets.isSameConfiguration(Rulesets.toConfiguration(it.ruleset), Rulesets.toConfiguration(campaign.ruleset))
  )

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>Add a Character</DialogTitle>
      <DialogContent dividers>
        {Arrays.isEmpty(eligible) ? (
          <Typography variant="body2">
            You have no characters to add. Characters must use this campaign&apos;s ruleset and extensions, and can only be in one campaign.
          </Typography>
        ) : (
          <List disablePadding>
            {eligible.map((character) => (
              <ListItemButton
                key={character.id}
                onClick={() => onAdd(character)}
              >
                <ListItemText
                  primary={getCharacterName(character)}
                  secondary={`Level ${character.level}`}
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button
          href={`/characters/new?campaign=${campaign.id}`}
          sx={{ mr: 'auto' }}
        >
          Create a Character
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  )
}
