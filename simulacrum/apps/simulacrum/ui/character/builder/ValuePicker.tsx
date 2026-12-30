'use client'

import * as React from 'react'
import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Theme,
  Typography,
  useMediaQuery,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CheckIcon from '@mui/icons-material/Check'
import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'
import { Arrays, Objects } from '@bessemer/cornerstone'
import { CharacterOptionValue } from '@simulacrum/common/engine/character/character-option'
import { Tags } from '@simulacrum/common/engine/engine'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { RulesetEntityContent } from '@simulacrum/ui/components/RulesetEntityContent'
import { RulesetEntityInfo } from '@simulacrum/ui/components/RulesetEntityInfo'
import { useRuleset } from '@simulacrum/ui/ruleset/use-ruleset'
import { getValueCaption } from '@simulacrum/ui/character/builder/character-builder-model'

export type ValuePickerProps = {
  /** The option or loadout type being filled. */
  entity: RulesetEntity
  title?: string
  values: Array<CharacterOptionValue>
  selected: Array<CharacterOptionValue>
  /** How many can be selected. With one, choosing replaces what's there and closes the picker. */
  count: number
  canAdd: (value: CharacterOptionValue) => boolean
  onChange: (values: Array<CharacterOptionValue>) => void
  onClose: () => void
}

export const ValuePicker = ({ entity, title = entity.name, values, selected, count, canAdd, onChange, onClose }: ValuePickerProps) => {
  const ruleset = useRuleset()
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'))
  const [search, setSearch] = useState('')
  const [tags, setTags] = useState<Array<string>>([])
  const [focused, setFocused] = useState<CharacterOptionValue | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const deferredSearch = useDeferredValue(search)

  const entries = useMemo(() => values.map((value) => ({ value, caption: getValueCaption(value, ruleset) })), [values, ruleset])
  const tagOptions = useMemo(
    () =>
      Arrays.dedupeBy(
        values.flatMap((it) => it.tags.map((tag) => Tags.getTagById(tag, ruleset))),
        (it) => it.id
      ),
    [values, ruleset]
  )
  const matches = useMemo(() => {
    const terms = deferredSearch.toLowerCase().split(/\s+/)
    return entries.filter(({ value, caption }) => {
      const text = `${value.name} ${caption}`.toLowerCase()
      return terms.every((it) => text.includes(it)) && tags.every((tag) => value.tags.some((it) => it === tag))
    })
  }, [entries, deferredSearch, tags])

  const isMatch = (value: CharacterOptionValue | null | undefined) => matches.some((it) => it.value.id === value?.id)
  const shown = [focused, selected[0]].find(isMatch) ?? matches[0]?.value ?? null
  const showDetails = !isMobile || Objects.isPresent(focused)
  const isSingle = count === 1

  const isSelected = (value: CharacterOptionValue) => selected.some((it) => it.id === value.id)
  const isAddable = (value: CharacterOptionValue) => (isSingle ? !isSelected(value) : canAdd(value))

  const add = (value: CharacterOptionValue) => {
    if (isAddable(value)) {
      onChange(isSingle ? [value] : [...selected, value])
    }

    if (isSingle) {
      onClose()
    }
  }

  // Kept in a ref so the rows' handler never changes, and picking one doesn't render the whole list again
  const addRef = useRef(add)
  useEffect(() => {
    addRef.current = add
  })
  const addFromRow = useCallback((value: CharacterOptionValue) => addRef.current(value), [])

  const remove = (index: number) => onChange(selected.filter((_, it) => it !== index))

  const onSearchKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && Objects.isPresent(shown)) {
      event.preventDefault()
      add(shown)
    }

    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step !== 0) {
      event.preventDefault()
      const index = matches.findIndex((it) => it.value.id === shown?.id)
      setFocused(matches[index + step]?.value ?? shown)
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      fullScreen={isMobile}
      slotProps={{
        paper: { sx: isMobile ? undefined : { height: '80vh' } },
        transition: { onEntered: () => !isMobile && searchRef.current?.focus() },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {title}
        {!isSingle && ` (${selected.length}/${count})`}
        {Objects.isPresent(entity.description) && <RulesetEntityInfo entity={entity} />}
        <IconButton
          edge="end"
          aria-label="Close"
          onClick={onClose}
          sx={{ ml: 'auto' }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent
        dividers
        sx={{ display: 'flex', p: 0, overflow: 'hidden' }}
      >
        <Stack sx={{ display: isMobile && showDetails ? 'none' : 'flex', width: { xs: '100%', md: '40%' }, minHeight: 0 }}>
          <Stack
            spacing={1.5}
            sx={{ p: 2 }}
          >
            <TextField
              inputRef={searchRef}
              size="small"
              fullWidth
              placeholder="Search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={onSearchKeyDown}
              slotProps={{
                htmlInput: { 'aria-label': `Search ${title}` },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
            {tagOptions.length > 1 && (
              <Autocomplete
                multiple
                size="small"
                options={tagOptions}
                value={tagOptions.filter((it) => tags.includes(it.id))}
                onChange={(_, value) => setTags(value.map((it) => it.id))}
                getOptionLabel={(it) => it.name}
                getOptionKey={(it) => it.id}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Tags"
                  />
                )}
              />
            )}
          </Stack>
          <Divider />
          <List
            dense
            disablePadding
            sx={{ flex: 1, overflowY: 'auto' }}
          >
            {matches.map(({ value, caption }) => (
              <ValueRow
                key={value.id}
                value={value}
                caption={tagOptions.length > 1 ? caption : null}
                isShown={value.id === shown?.id && !isMobile}
                isSelected={isSelected(value)}
                onFocus={setFocused}
                onAdd={addFromRow}
              />
            ))}
            {Arrays.isEmpty(matches) && (
              <Typography
                variant="body2"
                sx={{ p: 2 }}
              >
                {Arrays.isEmpty(values) ? 'Nothing is available yet.' : 'Nothing matches.'}
              </Typography>
            )}
          </List>
          {!isSingle && !Arrays.isEmpty(selected) && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, p: 2, borderTop: 1, borderColor: 'divider' }}>
              {selected.map((value, index) => (
                <Chip
                  key={index}
                  size="small"
                  label={value.name}
                  onDelete={() => remove(index)}
                />
              ))}
            </Box>
          )}
        </Stack>
        <Divider
          orientation="vertical"
          flexItem
          sx={{ display: { xs: 'none', md: 'block' } }}
        />
        {showDetails && (
          <Box
            key={shown?.id}
            sx={{ flex: 1, minWidth: 0, p: 3, overflowY: 'auto' }}
          >
            {Objects.isPresent(shown) && (
              <>
                <Typography variant="h5">{shown.name}</Typography>
                <Typography
                  variant="caption"
                  component="p"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  {getValueCaption(shown, ruleset)}
                </Typography>
                <RulesetEntityContent entity={shown} />
              </>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ display: isMobile && isSingle && !showDetails ? 'none' : undefined }}>
        {isMobile && showDetails && (
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => setFocused(null)}
            sx={{ mr: 'auto' }}
          >
            Back
          </Button>
        )}
        {showDetails && Objects.isPresent(shown) && isSelected(shown) && (
          <Button
            color="error"
            onClick={() => remove(selected.findIndex((it) => it.id === shown.id))}
          >
            Remove
          </Button>
        )}
        {!isSingle && <Button onClick={onClose}>Done</Button>}
        {showDetails && Objects.isPresent(shown) && (
          <Button
            variant="contained"
            disabled={!isAddable(shown)}
            onClick={() => add(shown)}
          >
            {isSingle ? 'Choose' : 'Add'} {shown.name}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

const ValueRow = memo(
  ({
    value,
    caption,
    isShown,
    isSelected,
    onFocus,
    onAdd,
  }: {
    value: CharacterOptionValue
    caption: string | null
    isShown: boolean
    isSelected: boolean
    onFocus: (value: CharacterOptionValue) => void
    onAdd: (value: CharacterOptionValue) => void
  }) => {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
      if (isShown) {
        ref.current?.scrollIntoView({ block: 'nearest' })
      }
    }, [isShown])

    return (
      <ListItemButton
        ref={ref}
        selected={isShown}
        onClick={() => onFocus(value)}
        onDoubleClick={() => onAdd(value)}
      >
        <ListItemText
          primary={value.name}
          secondary={caption}
        />
        {isSelected && (
          <CheckIcon
            color="primary"
            fontSize="small"
            titleAccess="Selected"
          />
        )}
      </ListItemButton>
    )
  }
)
