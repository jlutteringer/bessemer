'use client'

import * as React from 'react'
import { Box, Grid, Link, Stack, Typography } from '@mui/material'
import { CharacterSheet } from '@simulacrum/common/engine/character/character'
import { Characteristics } from '@simulacrum/common/engine/engine'
import { RulesetEntityPopover } from '@simulacrum/ui/components/RulesetEntityPopover'
import { useRuleset } from '@simulacrum/ui/ruleset/use-ruleset'
import { getCharacteristicSections } from '@simulacrum/ui/character/builder/character-builder-model'

export const CharacterSummary = ({ character }: { character: CharacterSheet }) => {
  const ruleset = useRuleset()

  return (
    <Stack spacing={2}>
      {getCharacteristicSections(ruleset).map((section) => (
        <Box key={section.group?.id ?? 'ungrouped'}>
          <Typography
            variant="overline"
            color="text.secondary"
          >
            {section.group?.name ?? 'Characteristics'}
          </Typography>
          <Grid
            container
            columnSpacing={3}
            rowSpacing={0.5}
          >
            {section.characteristics.map((characteristic) => (
              <Grid
                key={characteristic.id}
                size={6}
                sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}
              >
                <RulesetEntityPopover
                  entity={characteristic}
                  trigger={
                    <Link
                      component="button"
                      type="button"
                      variant="body2"
                      color="inherit"
                      underline="hover"
                      sx={{ textAlign: 'left' }}
                    >
                      {characteristic.name}
                    </Link>
                  }
                />
                <Typography variant="subtitle2">{Characteristics.getCharacteristicValue(character, characteristic).value}</Typography>
              </Grid>
            ))}
          </Grid>
        </Box>
      ))}
    </Stack>
  )
}
