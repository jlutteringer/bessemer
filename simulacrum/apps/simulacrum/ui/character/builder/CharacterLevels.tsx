'use client'

import * as React from 'react'
import { useState } from 'react'
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Chip, Divider, Stack, Typography } from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { Arrays, Maps, Objects } from '@bessemer/cornerstone'
import { CharacterSheet } from '@simulacrum/common/engine/character/character'
import { CharacterOption, CharacterOptionValue } from '@simulacrum/common/engine/character/character-option'
import { RulesetEntityInfo } from '@simulacrum/ui/components/RulesetEntityInfo'
import { RulesetEntityPopover } from '@simulacrum/ui/components/RulesetEntityPopover'
import { RuleLinkTrigger } from '@simulacrum/ui/components/SimulacrumRichText'
import { useRuleset } from '@simulacrum/ui/ruleset/use-ruleset'
import { ChoiceGroup, countRemaining, getGrants, isTrait, ReplacementGroup } from '@simulacrum/ui/character/builder/character-builder-model'

type ChoiceHandlers = {
  onChoose: (group: ChoiceGroup) => void
  onChange: (group: ChoiceGroup, values: Array<CharacterOptionValue>) => void
  onReplace: (group: ReplacementGroup) => void
  onUndoReplace: (group: ReplacementGroup) => void
}

export const CharacterLevels = ({
  character,
  groups,
  replacements,
  ...handlers
}: { character: CharacterSheet; groups: Array<ChoiceGroup>; replacements: Array<ReplacementGroup> } & ChoiceHandlers) => {
  const [expanded, setExpanded] = useState<Array<number>>(() => [groups.find((it) => it.remaining > 0)?.level ?? 1])

  return (
    <Box>
      {Arrays.range([1, character.level]).map((level) => (
        <LevelAccordion
          key={level}
          level={level}
          character={character}
          groups={groups.filter((it) => it.level === level)}
          replacements={replacements.filter((it) => it.level === level)}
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
  replacements,
  expanded,
  onToggle,
  onChoose,
  onChange,
  onReplace,
  onUndoReplace,
}: {
  level: number
  character: CharacterSheet
  groups: Array<ChoiceGroup>
  replacements: Array<ReplacementGroup>
  expanded: boolean
  onToggle: (expanded: boolean) => void
} & ChoiceHandlers) => {
  const remaining = countRemaining(groups)
  const selected = [
    ...Maps.groupBy([...groups.flatMap((it) => it.selected), ...Arrays.fromNilable(replacements.map((it) => it.selected))], (it) => it.id).values(),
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
        {Arrays.isEmpty(groups) && Arrays.isEmpty(replacements) ? (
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
                onChoose={onChoose}
                onChange={onChange}
              />
            ))}
            {replacements.map((group) => (
              <ReplacementRow
                key={group.key}
                group={group}
                character={character}
                onReplace={onReplace}
                onUndoReplace={onUndoReplace}
              />
            ))}
          </Stack>
        )}
      </AccordionDetails>
    </Accordion>
  )
}

const ChoiceRow = ({
  group,
  character,
  onChoose,
  onChange,
}: { group: ChoiceGroup; character: CharacterSheet } & Pick<ChoiceHandlers, 'onChoose' | 'onChange'>) => {
  const { option, level, choices, selected, remaining } = group
  const action = remaining > 0 ? 'Choose' : 'Change'

  return (
    <OptionRow
      option={option}
      level={level}
      character={character}
      progress={choices.length > 1 ? `${selected.length}/${choices.length}` : null}
      picks={selected.map((value, index) => ({
        value,
        label: value.name,
        onDelete: () =>
          onChange(
            group,
            selected.filter((_, it) => it !== index)
          ),
      }))}
      button={
        <Button
          variant={remaining > 0 ? 'contained' : 'outlined'}
          onClick={() => onChoose(group)}
          aria-label={`${action} ${option.name}, level ${level}`}
        >
          {action}
        </Button>
      }
    />
  )
}

const ReplacementRow = ({
  group,
  character,
  onReplace,
  onUndoReplace,
}: { group: ReplacementGroup; character: CharacterSheet } & Pick<ChoiceHandlers, 'onReplace' | 'onUndoReplace'>) => {
  const { option, level, replaced, selected } = group

  return (
    <OptionRow
      option={option}
      level={level}
      character={character}
      picks={
        Objects.isNil(selected) ? [] : [{ value: selected, label: `${replaced?.name} → ${selected.name}`, onDelete: () => onUndoReplace(group) }]
      }
      button={
        <Button
          variant="outlined"
          onClick={() => onReplace(group)}
          aria-label={`${option.name}, level ${level}`}
        >
          {Objects.isNil(selected) ? 'Replace' : 'Change'}
        </Button>
      }
    />
  )
}

const OptionRow = ({
  option,
  level,
  character,
  progress = null,
  picks,
  button,
}: {
  option: CharacterOption
  level: number
  character: CharacterSheet
  progress?: string | null
  picks: Array<{ value: CharacterOptionValue; label: string; onDelete: () => void }>
  button: React.ReactNode
}) => {
  const ruleset = useRuleset()
  const grants = Arrays.dedupeBy(
    picks
      .map((it) => it.value)
      .filter(isTrait)
      .flatMap((it) => getGrants(it, level, character.traits, ruleset)),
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
            {Objects.isPresent(progress) && ` (${progress})`}
          </Typography>
          <RulesetEntityInfo entity={option} />
        </Box>
        {!Arrays.isEmpty(picks) && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {picks.map(({ value, label, onDelete }, index) => (
              <RulesetEntityPopover
                key={index}
                entity={value}
                trigger={
                  <Chip
                    clickable
                    label={label}
                    onDelete={onDelete}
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
            {grants.map((grant, index) => (
              <React.Fragment key={grant.entity.id}>
                {index > 0 && ', '}
                <RulesetEntityPopover
                  entity={grant.entity}
                  trigger={<RuleLinkTrigger>{grant.entity.name}</RuleLinkTrigger>}
                />
                {grant.level !== level && ` (from level ${grant.level})`}
              </React.Fragment>
            ))}
          </Typography>
        )}
      </Stack>
      {button}
    </Box>
  )
}
