'use client'

import * as React from 'react'
import { IconButton } from '@mui/material'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { RulesetEntityPopover } from '@simulacrum/ui/components/RulesetEntityPopover'

export const RulesetEntityInfo = ({ entity }: { entity: RulesetEntity }) => {
  return (
    <RulesetEntityPopover
      entity={entity}
      trigger={
        <IconButton
          size="small"
          aria-label={`About ${entity.name}`}
        >
          <InfoOutlinedIcon fontSize="small" />
        </IconButton>
      }
    />
  )
}
