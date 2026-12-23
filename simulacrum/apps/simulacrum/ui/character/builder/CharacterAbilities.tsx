'use client'

import * as React from 'react'
import { Button, Card, CardActions, CardContent, CardHeader, Grid, Stack, Typography } from '@mui/material'
import { Arrays, Objects } from '@bessemer/cornerstone'
import { CharacterSheet } from '@simulacrum/common/engine/character/character'
import { Ability } from '@simulacrum/common/engine/ability'
import { RulesetEntityContent, PassiveEffects } from '@simulacrum/ui/components/RulesetEntityContent'
import { getPassiveEffects } from '@simulacrum/ui/components/ruleset-entity-model'
import { useCharacterEvaluator } from '@simulacrum/ui/character/character-sheet-context'
import { useRuleset } from '@simulacrum/ui/ruleset/use-ruleset'
import { getPassiveTraits, LoadoutGroup } from '@simulacrum/ui/character/builder/character-builder-model'

export const CharacterAbilities = ({
  character,
  groups,
  onChoose,
  onChange,
}: {
  character: CharacterSheet
  groups: Array<LoadoutGroup>
  onChoose: (group: LoadoutGroup) => void
  onChange: (group: LoadoutGroup, abilities: Array<Ability>) => void
}) => {
  const ruleset = useRuleset()
  const evaluate = useCharacterEvaluator()
  const passiveTraits = getPassiveTraits(character, evaluate, ruleset)
  const alwaysAvailable = character.abilities.filter((it) => Objects.isNil(it.loadout)).map((it) => it.ability)
  const hasFeatures = !Arrays.isEmpty(passiveTraits) || !Arrays.isEmpty(alwaysAvailable)

  return (
    <Stack spacing={3}>
      {groups.map((group) => (
        <Card key={group.type.id}>
          <CardHeader
            title={group.type.name}
            sx={{ '& .MuiCardHeader-action': { ml: 1 } }}
            subheader={Arrays.isEmpty(group.abilities) ? 'Nothing available yet' : `${group.selected.length} of ${group.slots} chosen`}
            action={
              <Button
                variant={group.remaining > 0 ? 'contained' : 'outlined'}
                disabled={Arrays.isEmpty(group.abilities)}
                onClick={() => onChoose(group)}
                aria-label={`${getAction(group)} ${group.type.name}`}
              >
                {getAction(group)}
              </Button>
            }
          />
          {!Arrays.isEmpty(group.selected) && (
            <CardContent>
              <CardGrid>
                {group.selected.map((ability) => (
                  <EntityCard
                    key={ability.id}
                    name={ability.name}
                    onRemove={() =>
                      onChange(
                        group,
                        group.selected.filter((it) => it.id !== ability.id)
                      )
                    }
                  >
                    <RulesetEntityContent entity={ability} />
                  </EntityCard>
                ))}
              </CardGrid>
            </CardContent>
          )}
        </Card>
      ))}
      {hasFeatures && (
        <Card>
          <CardHeader
            title="Always Available"
            subheader="From your traits, without using a slot"
          />
          <CardContent>
            <CardGrid>
              {[
                ...alwaysAvailable.map((it) => (
                  <EntityCard
                    key={it.id}
                    name={it.name}
                  >
                    <RulesetEntityContent entity={it} />
                  </EntityCard>
                )),
                ...passiveTraits.map((it) => (
                  <EntityCard
                    key={it.id}
                    name={it.name}
                  >
                    <PassiveEffects effects={getPassiveEffects(it.effects, ruleset, evaluate)} />
                  </EntityCard>
                )),
              ]}
            </CardGrid>
          </CardContent>
        </Card>
      )}
      {Arrays.isEmpty(groups) && !hasFeatures && <Typography>Your choices on the Build tab haven&apos;t given you any abilities yet.</Typography>}
    </Stack>
  )
}

const getAction = (group: LoadoutGroup): string => {
  return group.remaining > 0 || Arrays.isEmpty(group.selected) ? 'Choose' : 'Change'
}

const CardGrid = ({ children }: { children: React.ReactNode }) => {
  return (
    <Grid
      container
      spacing={2}
    >
      {React.Children.map(children, (child) => (
        <Grid size={{ xs: 12, sm: 6 }}>{child}</Grid>
      ))}
    </Grid>
  )
}

const EntityCard = ({ name, onRemove, children }: { name: string; onRemove?: () => void; children: React.ReactNode }) => {
  return (
    <Card
      variant="outlined"
      sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <CardContent sx={{ flex: 1 }}>
        <Typography variant="h6">{name}</Typography>
        {children}
      </CardContent>
      {Objects.isPresent(onRemove) && (
        <CardActions>
          <Button
            size="small"
            onClick={onRemove}
            aria-label={`Remove ${name}`}
          >
            Remove
          </Button>
        </CardActions>
      )}
    </Card>
  )
}
