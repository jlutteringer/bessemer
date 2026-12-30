'use client'

import * as React from 'react'
import { useState } from 'react'
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Chip, Divider, Stack, Typography } from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { Arrays, Maps } from '@bessemer/cornerstone'
import { CharacterSheet } from '@simulacrum/common/engine/character/character'
import { CharacterOptionType, CharacterOptionValue } from '@simulacrum/common/engine/character/character-option'
import { RulesetEntityInfo } from '@simulacrum/ui/components/RulesetEntityInfo'
import { RulesetEntityPopover } from '@simulacrum/ui/components/RulesetEntityPopover'
import { RuleLinkTrigger } from '@simulacrum/ui/components/SimulacrumRichText'
import { useRuleset } from '@simulacrum/ui/ruleset/use-ruleset'
import { ChoiceGroup, countRemaining, getGrants, isTrait } from '@simulacrum/ui/character/builder/character-builder-model'

type ChoiceHandlers = {
  onChoose: (group: ChoiceGroup) => void
  onChange: (group: ChoiceGroup, values: Array<CharacterOptionValue>) => void
}

export const CharacterLevels = ({ character, groups, ...handlers }: { character: CharacterSheet; groups: Array<ChoiceGroup> } & ChoiceHandlers) => {
  const [expanded, setExpanded] = useState<Array<number>>(() => [groups.find((it) => it.remaining > 0)?.level ?? 1])

  return (
    <Box>
      {Arrays.range([1, character.level]).map((level) => (
        <LevelAccordion
          key={level}
          level={level}
          character={character}
          groups={groups.filter((it) => it.level === level)}
          expanded={expanded.includes(level)}
          onToggle={(open) => setExpanded((current) => (open ? [...current, level] : current.filter((it) => it !== level)))}
          {...handlers}
        />
      ))}
    </Box>
  )
}

const LevelAccordion = ({
  level,
  character,
  groups,
  expanded,
  onToggle,
  ...handlers
}: {
  level: number
  character: CharacterSheet
  groups: Array<ChoiceGroup>
  expanded: boolean
  onToggle: (expanded: boolean) => void
} & ChoiceHandlers) => {
  const remaining = countRemaining(groups)
  const selected = [
    ...Maps.groupBy(
      groups.flatMap((it) => it.selected),
      (it) => it.id
    ).values(),
  ]
  const summary = selected.map((it) => (it.length > 1 ? `${it[0]!.name} ×${it.length}` : it[0]!.name)).join(', ')

  return (
    <Accordion
      expanded={expanded}
      onChange={(_, open) => onToggle(open)}
      slotProps={{ transition: { unmountOnExit: true } }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{ '& .MuiAccordionSummary-content': { minWidth: 0 } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', minWidth: 0, pr: 1 }}>
          <Typography
            variant="h6"
            component="span"
            noWrap
            sx={{ flexShrink: 0 }}
          >
            Level {level}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            noWrap
            sx={{ flex: 1 }}
          >
            {!expanded && summary}
          </Typography>
          {remaining > 0 && (
            <Chip
              size="small"
              color="primary"
              label={`${remaining} left`}
            />
          )}
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        {Arrays.isEmpty(groups) ? (
          <Typography variant="body2">No choices at this level.</Typography>
        ) : (
          <Stack
            spacing={2}
            divider={<Divider flexItem />}
          >
            {groups.map((group) => (
              <ChoiceRow
                key={group.key}
                group={group}
                character={character}
                {...handlers}
              />
            ))}
          </Stack>
        )}
      </AccordionDetails>
    </Accordion>
  )
}

const ChoiceRow = ({ group, character, onChoose, onChange }: { group: ChoiceGroup; character: CharacterSheet } & ChoiceHandlers) => {
  const ruleset = useRuleset()
  const { option, choices, selected, remaining } = group
  const isMultiple = choices.length > 1
  const isReplacement = option.type === CharacterOptionType.Replace
  const action = isReplacement && Arrays.isEmpty(selected) ? 'Replace' : remaining > 0 ? 'Choose' : 'Change'
  const grants = Arrays.dedupeBy(
    selected.filter(isTrait).flatMap((it) => getGrants(it, group.level, character.traits, ruleset)),
    (it) => it.entity.id
  )

  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
      <Stack
        spacing={1}
        sx={{ flex: 1, minWidth: 0 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography variant="subtitle1">
            {option.name}
            {isMultiple && ` (${selected.length}/${choices.length})`}
          </Typography>
          <RulesetEntityInfo entity={option} />
        </Box>
        {!Arrays.isEmpty(selected) && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {selected.map((value, index) => (
              <RulesetEntityPopover
                key={index}
                entity={value}
                trigger={
                  <Chip
                    clickable
                    label={isReplacement ? `${choices[index]!.replaced?.name} → ${value.name}` : value.name}
                    onDelete={() =>
                      onChange(
                        group,
                        selected.filter((_, it) => it !== index)
                      )
                    }
                  />
                }
              />
            ))}
          </Box>
        )}
        {!Arrays.isEmpty(grants) && (
          <Typography
            variant="body2"
            color="text.secondary"
          >
            {'Also gives '}
            {grants.map(({ entity, level }, index) => (
              <React.Fragment key={entity.id}>
                {index > 0 && ', '}
                <RulesetEntityPopover
                  entity={entity}
                  trigger={<RuleLinkTrigger>{entity.name}</RuleLinkTrigger>}
                />
                {level !== group.level && ` (from level ${level})`}
              </React.Fragment>
            ))}
          </Typography>
        )}
      </Stack>
      <Button
        variant={remaining > 0 ? 'contained' : 'outlined'}
        onClick={() => onChoose(group)}
        aria-label={isReplacement ? `${option.name}, level ${group.level}` : `${action} ${option.name}, level ${group.level}`}
      >
        {action}
      </Button>
    </Box>
  )
}
