'use client'

import { UuidV7 } from '@bessemer/cornerstone/uuid/uuid-v7'
import * as React from 'react'
import { useMemo, useState } from 'react'
import { ValueOf } from 'type-fest'
import { useRouter } from 'next/navigation'
import { Control, Controller, useForm, useWatch } from 'react-hook-form'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Tab,
  Tabs,
  TextField,
  TextFieldProps,
  Theme,
  Typography,
  useMediaQuery,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import SaveIcon from '@mui/icons-material/Save'
import { Arrays, Objects } from '@bessemer/cornerstone'
import { CharacterRecord, CharacterSheet } from '@simulacrum/common/engine/character/character'
import { Characteristics, Characters, ProgressionTables } from '@simulacrum/common/engine/engine'
import { Ability } from '@simulacrum/common/engine/ability'
import { CharacterOptionValue, ReplacementCandidate } from '@simulacrum/common/engine/character/character-option'
import { LoadoutTypeReference } from '@simulacrum/common/engine/loadout'
import { RulesetConfiguration } from '@simulacrum/common/engine/ruleset'
import { RulesetSummary } from '@simulacrum/common/ruleset/ruleset'
import { StandardPageHeader } from '@simulacrum/ui/layout/StandardPageHeader'
import { CampaignSummaryDto } from '@simulacrum/common/campaign/campaign'
import { CharacterDto } from '@simulacrum/common/character/character'
import { createCharacter, updateCharacter } from '@simulacrum/application/character/character-actions'
import { RulesetEntityInfo } from '@simulacrum/ui/components/RulesetEntityInfo'
import { CharacterSheetContext } from '@simulacrum/ui/character/character-sheet-context'
import { RulesetContext, useRuleset } from '@simulacrum/ui/ruleset/use-ruleset'
import { useFetchRuleset } from '@simulacrum/ui/ruleset/use-fetch-ruleset'
import { RulesetPicker } from '@simulacrum/ui/ruleset/RulesetPicker'
import { Rulesets } from '@simulacrum/common'
import { CharacterAbilities } from '@simulacrum/ui/character/builder/CharacterAbilities'
import { CharacterLevels } from '@simulacrum/ui/character/builder/CharacterLevels'
import { CharacterSummary } from '@simulacrum/ui/character/builder/CharacterSummary'
import { ValuePicker, ValuePickerProps } from '@simulacrum/ui/character/builder/ValuePicker'
import {
  ChoiceGroup,
  countRemaining,
  getChoiceValues,
  getChoiceGroups,
  getInitialValueCharacteristics,
  getInitialValueFieldName,
  getLoadoutGroups,
  getReplacementChoices,
  getReplacementGroups,
  isTrait,
  LoadoutGroup,
  newCharacter,
  ReplacementGroup,
  selectChoiceValues,
  selectLoadoutAbilities,
  selectReplacement,
  setLevel,
} from '@simulacrum/ui/character/builder/character-builder-model'

export const CharacterBuilder = ({
  character,
  rulesets,
  campaign = null,
}: {
  character: CharacterDto | null
  rulesets: Array<RulesetSummary>
  /** The campaign a new character joins, using its ruleset. Without one, the player chooses a ruleset. */
  campaign?: CampaignSummaryDto | null
}) => {
  const [newCharacterConfiguration, setNewCharacterConfiguration] = useState<RulesetConfiguration | null>(
    Objects.isNil(campaign) ? null : Rulesets.toConfiguration(campaign.ruleset)
  )
  const configuration = Objects.isPresent(character) ? Rulesets.toConfiguration(character.ruleset) : newCharacterConfiguration

  const { data: ruleset, isPending: isRulesetPending } = useFetchRuleset(configuration ?? null)

  if (Objects.isPresent(configuration) && isRulesetPending) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (Objects.isNil(configuration)) {
    return (
      <RulesetSelection
        rulesets={rulesets}
        onSelect={setNewCharacterConfiguration}
      />
    )
  }

  if (Objects.isNil(ruleset)) {
    return <Alert severity="error">This character's ruleset could not be loaded.</Alert>
  }

  return (
    <RulesetContext.Provider value={ruleset}>
      <CharacterEditor
        key={character?.id ?? ruleset.id}
        characterId={character?.id ?? null}
        configuration={configuration}
        campaignId={campaign?.id ?? null}
        initialCharacter={character ?? newCharacter(ruleset)}
      />
    </RulesetContext.Provider>
  )
}

const RulesetSelection = ({ rulesets, onSelect }: { rulesets: Array<RulesetSummary>; onSelect: (configuration: RulesetConfiguration) => void }) => {
  const [configuration, setConfiguration] = useState<RulesetConfiguration | null>(null)

  return (
    <Box>
      <StandardPageHeader title="New Character" />
      <Card>
        <CardHeader
          title="Choose a Ruleset"
          subheader="The rules your character is built with, and any optional extensions to include. These can't be changed later."
        />
        <CardContent>
          <RulesetPicker
            rulesets={rulesets}
            value={configuration}
            onChange={setConfiguration}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button
              variant="contained"
              disabled={Objects.isNil(configuration)}
              onClick={() => Objects.isPresent(configuration) && onSelect(configuration)}
            >
              Create Character
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

const BuilderTab = {
  Build: 'Build',
  Abilities: 'Abilities',
  Summary: 'Summary',
} as const
type BuilderTab = ValueOf<typeof BuilderTab>

/** What the open picker is filling, looked up again after each change since a choice can add or remove others. */
type PickerTarget = { choice: string } | { replacement: string; replaces?: string } | { loadout: LoadoutTypeReference }

const CharacterEditor = ({
  characterId,
  configuration,
  campaignId,
  initialCharacter,
}: {
  characterId: UuidV7 | null
  configuration: RulesetConfiguration
  campaignId: UuidV7 | null
  initialCharacter: CharacterRecord
}) => {
  const ruleset = useRuleset()
  const router = useRouter()
  const isDesktop = useMediaQuery((theme: Theme) => theme.breakpoints.up('md'), { defaultMatches: true })
  const [selectedTab, setSelectedTab] = useState<BuilderTab>(BuilderTab.Build)
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null)
  const [showSaved, setShowSaved] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const { control, handleSubmit, reset, getValues, setValue, formState } = useForm<CharacterRecord>({
    defaultValues: initialCharacter,
    mode: 'onChange',
  })

  const characterRecord = useWatch({ control }) as CharacterRecord
  const character = useMemo(() => Characters.buildCharacterDefinition(characterRecord, ruleset), [characterRecord, ruleset])
  const characterContext = useMemo(
    () => ({ character, expressionContext: Characters.buildExpressionContext(character, ruleset) }),
    [character, ruleset]
  )
  const choiceGroups = useMemo(() => getChoiceGroups(character, ruleset), [character, ruleset])
  const replacementGroups = useMemo(() => getReplacementGroups(character, ruleset), [character, ruleset])
  const loadoutGroups = useMemo(() => getLoadoutGroups(character, ruleset), [character, ruleset])
  const pickedChoice = Objects.isPresent(pickerTarget) && 'choice' in pickerTarget ? pickerTarget.choice : null
  const choiceValues = useMemo(() => {
    const group = choiceGroups.find((it) => it.key === pickedChoice)
    return Objects.isNil(group) ? [] : getChoiceValues(character, group, ruleset)
  }, [character, choiceGroups, pickedChoice, ruleset])
  const pickedReplacement = Objects.isPresent(pickerTarget) && 'replacement' in pickerTarget ? pickerTarget.replacement : null
  const replacementChoices = useMemo(() => {
    const group = replacementGroups.find((it) => it.key === pickedReplacement)
    return Objects.isNil(group) ? [] : getReplacementChoices(character, group, ruleset)
  }, [character, replacementGroups, pickedReplacement, ruleset])
  const hasUnsavedChanges = characterId === null || formState.isDirty
  const tab = selectedTab === BuilderTab.Summary && isDesktop ? BuilderTab.Build : selectedTab

  const applyCharacter = (updated: CharacterRecord) => {
    setValue('level', updated.level, { shouldDirty: true })
    setValue('selections', updated.selections, { shouldDirty: true })
    setValue('selectedAbilities', updated.selectedAbilities, { shouldDirty: true })
  }

  const changeChoices = (group: ChoiceGroup, values: Array<CharacterOptionValue>) =>
    applyCharacter(selectChoiceValues(getValues(), group, values, ruleset))
  const changeReplacement = (group: ReplacementGroup, replaces: ReplacementCandidate | null, value: CharacterOptionValue | null) =>
    applyCharacter(selectReplacement(getValues(), group, replaces, value, ruleset))
  const changeLoadout = (group: LoadoutGroup, abilities: Array<Ability>) =>
    applyCharacter(selectLoadoutAbilities(getValues(), group.type.id, abilities, ruleset))

  const getReplacementPickerProps = (group: ReplacementGroup, replaces?: string): Omit<ValuePickerProps, 'onClose'> => {
    const base = { entity: group.option, count: 1, canAdd: () => true }
    const choice = replacementChoices.find((it) => it.value.id === replaces)
    if (Objects.isNil(choice)) {
      return {
        ...base,
        title: `${group.option.name}: What to Lose`,
        values: replacementChoices.map((it) => it.value),
        selected: [],
        onChange: ([value]) => setPickerTarget({ replacement: group.key, replaces: value?.id }),
      }
    }

    return {
      ...base,
      title: `${group.option.name}: What Replaces ${choice.value.name}`,
      values: choice.replacements,
      selected: choice.value.id === group.replaced?.id ? Arrays.fromNilable([group.selected]) : [],
      onChange: ([value]) => changeReplacement(group, choice.candidate, value ?? null),
    }
  }

  const getPickerProps = (target: PickerTarget): Omit<ValuePickerProps, 'onClose'> | null => {
    if ('choice' in target) {
      const group = choiceGroups.find((it) => it.key === target.choice)
      if (Objects.isNil(group)) {
        return null
      }

      const nextChoice = group.choices.find((it) => Objects.isNil(it.selection))
      return {
        entity: group.option,
        values: choiceValues,
        selected: group.selected,
        count: group.choices.length,
        canAdd: (value) =>
          nextChoice?.values.includes(value.id) === true &&
          ((isTrait(value) && value.repeatable) || !group.selected.some((it) => it.id === value.id)),
        onChange: (values) => changeChoices(group, values),
      }
    }

    if ('replacement' in target) {
      const group = replacementGroups.find((it) => it.key === target.replacement)
      return Objects.isNil(group) ? null : getReplacementPickerProps(group, target.replaces)
    }

    const group = loadoutGroups.find((it) => it.type.id === target.loadout)
    return Objects.isNil(group)
      ? null
      : {
          entity: group.type,
          values: group.abilities,
          selected: group.selected,
          count: group.slots,
          canAdd: (value) => group.available.some((it) => it.id === value.id),
          onChange: (values) =>
            changeLoadout(
              group,
              values.filter((it): it is Ability => !isTrait(it))
            ),
        }
  }

  const picker = Objects.isNil(pickerTarget) ? null : getPickerProps(pickerTarget)

  const handleSave = handleSubmit(async (values) => {
    try {
      if (characterId === null) {
        const created = await createCharacter({ ...values, ruleset: configuration, campaignId })
        reset(values)
        router.replace(`/characters/${created.id}/builder`)
      } else {
        await updateCharacter(characterId, values)
        reset(values)
      }

      setShowSaved(true)
    } catch {
      setSaveFailed(true)
    }
  })

  return (
    <CharacterSheetContext.Provider value={characterContext}>
      <Paper sx={{ position: 'sticky', top: 0, zIndex: 'appBar', mb: 3 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, px: 2, pt: 1.5 }}>
          <IconButton
            href="/characters"
            edge="start"
            aria-label="Back to characters"
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography
            variant="h5"
            component="h1"
            noWrap
            sx={{ flex: 1 }}
          >
            {characterRecord.name.trim() || 'New Character'}
          </Typography>
          {hasUnsavedChanges && (
            <Chip
              label={isDesktop ? 'Unsaved changes' : 'Unsaved'}
              size="small"
            />
          )}
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            loading={formState.isSubmitting}
          >
            Save
          </Button>
        </Box>
        <Tabs
          value={tab}
          onChange={(_, value: BuilderTab) => {
            setSelectedTab(value)
            window.scrollTo({ top: 0 })
          }}
          sx={{ px: 1 }}
        >
          <Tab
            value={BuilderTab.Build}
            label={
              <TabLabel
                label="Build"
                remaining={countRemaining(choiceGroups)}
                isDesktop={isDesktop}
              />
            }
          />
          <Tab
            value={BuilderTab.Abilities}
            label={
              <TabLabel
                label="Abilities"
                remaining={countRemaining(loadoutGroups)}
                isDesktop={isDesktop}
              />
            }
          />
          {!isDesktop && (
            <Tab
              value={BuilderTab.Summary}
              label="Summary"
            />
          )}
        </Tabs>
      </Paper>

      <Grid
        container
        spacing={3}
      >
        <Grid size={{ xs: 12, md: 8 }}>
          {tab === BuilderTab.Build && (
            <Stack spacing={3}>
              <CharacterDetails
                character={character}
                control={control}
                onLevelChange={(level) => applyCharacter(setLevel(getValues(), level, ruleset))}
              />
              <CharacterLevels
                character={character}
                groups={choiceGroups}
                replacements={replacementGroups}
                onChoose={(group) => setPickerTarget({ choice: group.key })}
                onChange={changeChoices}
                onReplace={(group) => setPickerTarget({ replacement: group.key })}
                onUndoReplace={(group) => changeReplacement(group, null, null)}
              />
            </Stack>
          )}
          {tab === BuilderTab.Abilities && (
            <CharacterAbilities
              character={character}
              groups={loadoutGroups}
              onChoose={(group) => setPickerTarget({ loadout: group.type.id })}
              onChange={changeLoadout}
            />
          )}
          {tab === BuilderTab.Summary && (
            <Card>
              <CardContent>
                <CharacterSummary character={character} />
              </CardContent>
            </Card>
          )}
        </Grid>
        <Grid
          size={4}
          sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'flex-end' }}
        >
          {/* Sticks by its bottom edge, so a summary taller than the screen can be scrolled to its end. The minimum height keeps a shorter one under the header. */}
          <Box sx={{ position: 'sticky', bottom: 24, width: '100%', minHeight: 'calc(100vh - 152px)' }}>
            <Card>
              <CardContent>
                <CharacterSummary character={character} />
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </Grid>

      {Objects.isPresent(picker) && (
        <ValuePicker
          key={Objects.isPresent(pickerTarget) && 'replacement' in pickerTarget ? pickerTarget.replaces : undefined}
          {...picker}
          onClose={() => setPickerTarget((current) => (current === pickerTarget ? null : current))}
        />
      )}

      <Snackbar
        open={showSaved}
        autoHideDuration={3000}
        onClose={() => setShowSaved(false)}
        message="Character saved"
      />
      <Snackbar
        open={saveFailed}
        autoHideDuration={5000}
        onClose={() => setSaveFailed(false)}
      >
        <Alert
          severity="error"
          onClose={() => setSaveFailed(false)}
        >
          The character couldn&apos;t be saved. Try again.
        </Alert>
      </Snackbar>
    </CharacterSheetContext.Provider>
  )
}

const TabLabel = ({ label, remaining, isDesktop }: { label: string; remaining: number; isDesktop: boolean }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {label}
      {remaining > 0 && (
        <Chip
          size="small"
          label={isDesktop ? `${remaining} left` : remaining}
        />
      )}
    </Box>
  )
}

const CharacterDetails = ({
  character,
  control,
  onLevelChange,
}: {
  character: CharacterSheet
  control: Control<CharacterRecord>
  onLevelChange: (level: number) => void
}) => {
  const ruleset = useRuleset()

  return (
    <Card>
      <CardContent>
        <Grid
          container
          spacing={2}
        >
          <Grid size={{ xs: 8, sm: 9 }}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Name"
                  fullWidth
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 4, sm: 3 }}>
            <TextField
              select
              label="Level"
              fullWidth
              value={character.level}
              onChange={(event) => onLevelChange(Number(event.target.value))}
            >
              {Arrays.range([1, ProgressionTables.getMaxLevel(ruleset.progressionTable)]).map((level) => (
                <MenuItem
                  key={level}
                  value={level}
                >
                  {level}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          {getInitialValueCharacteristics(ruleset).map((characteristic) => (
            <Grid
              key={characteristic.id}
              size={{ xs: 6, sm: 4 }}
            >
              <Controller
                name={getInitialValueFieldName(characteristic)}
                control={control}
                render={({ field, fieldState }) => {
                  const value = typeof field.value === 'number' ? field.value : 0
                  const total = Characteristics.getCharacteristicValue(character, characteristic).value
                  const increase = total - value

                  return (
                    <NumberField
                      name={field.name}
                      inputRef={field.ref}
                      value={value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      label={characteristic.name}
                      fullWidth
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <RulesetEntityInfo entity={characteristic} />
                            </InputAdornment>
                          ),
                        },
                      }}
                      error={fieldState.invalid}
                      helperText={fieldState.error?.message ?? (increase !== 0 ? `${increase > 0 ? '+' : ''}${increase} → ${total}` : undefined)}
                    />
                  )
                }}
              />
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  )
}

const NumberField = ({
  value,
  onChange,
  onBlur,
  ...props
}: Omit<TextFieldProps, 'value' | 'onChange' | 'onBlur' | 'type'> & { value: number; onChange: (value: number) => void; onBlur: () => void }) => {
  const [text, setText] = useState(String(value))
  const displayed = Number(text) === value ? text : String(value)

  return (
    <TextField
      {...props}
      type="number"
      value={displayed}
      onChange={(event) => {
        setText(event.target.value)
        onChange(Number(event.target.value))
      }}
      onBlur={() => {
        setText(String(value))
        onBlur()
      }}
    />
  )
}
