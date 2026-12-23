'use client'

import * as React from 'react'
import { useContext } from 'react'
import { Box, Divider, Stack, Typography } from '@mui/material'
import { Bolt } from '@mui/icons-material'
import { Arrays, Objects } from '@bessemer/cornerstone'
import { RulesetEntity, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'
import { Ability, AbilityAction, AbilityValue } from '@simulacrum/common/engine/ability'
import { CreatureAction } from '@simulacrum/common/engine/creature'
import { Trait } from '@simulacrum/common/engine/trait'
import { RichTextJson } from '@bessemer/cornerstone/rich-text'
import { Characteristic } from '@simulacrum/ruleset/characteristic'
import { Abilities, Characteristics, CharacterEffects, Rulesets } from '@simulacrum/common/engine/engine'
import { PatchType } from '@bessemer/cornerstone/patch'
import { EvaluateExpression, Expressions, NumericExpressions } from '@bessemer/cornerstone/expression'
import { SimulacrumRichText } from '@simulacrum/ui/components/SimulacrumRichText'
import { AttributeBreakdown } from '@simulacrum/ui/components/AttributeBreakdown'
import { ExpressionFormat } from '@simulacrum/ui/components/ExpressionFormat'
import { useRuleset } from '@simulacrum/ui/ruleset/use-ruleset'
import { CharacterSheetContext } from '@simulacrum/ui/character/character-sheet-context'
import {
  getAbilityResourceLabels,
  getActionLabel,
  getActionRules,
  getEffectSourceEntity,
  getPassiveEffects,
  hasDescribedActions,
} from '@simulacrum/ui/components/ruleset-entity-model'

export const RulesetEntityContent = ({ entity }: { entity: RulesetEntity }) => {
  if (Rulesets.isEntityType(entity, RulesetEntityType.Trait)) {
    return <TraitContent trait={entity} />
  }

  if (Rulesets.isEntityType(entity, RulesetEntityType.Ability)) {
    return <AbilityContent ability={entity} />
  }

  if (Rulesets.isEntityType(entity, RulesetEntityType.Characteristic)) {
    return <CharacteristicContent characteristic={entity} />
  }

  return Objects.isPresent(entity.description) ? <SimulacrumRichText text={entity.description} /> : null
}

const CharacteristicContent = ({ characteristic }: { characteristic: Characteristic }) => {
  const ruleset = useRuleset()
  const characterContext = useContext(CharacterSheetContext)
  const modifiers = Objects.isNil(characterContext)
    ? []
    : Characteristics.getCharacteristicValue(characterContext.character, characteristic).activeModifiers
  const base = Objects.isNil(characteristic.baseValue) ? [] : [{ label: null, value: <ExpressionFormat expression={characteristic.baseValue} /> }]
  const modifierLines = modifiers.flatMap(({ modifier }) => {
    const patch = modifier.patch
    if (patch.type === PatchType.Patch) {
      return []
    }

    const operator = patch.type === PatchType.Set ? '= ' : ModifierOperators[patch.reducer.expressionKey] ?? ''
    return [
      {
        source: getEffectSourceEntity(modifier.source, ruleset),
        change: (
          <>
            {operator}
            <ExpressionFormat expression={patch.value} />
          </>
        ),
      },
    ]
  })
  const hasValues = !Arrays.isEmpty(base) || !Arrays.isEmpty(modifierLines)

  return (
    <>
      <AttributeBreakdown
        base={base}
        modifiers={modifierLines}
      />
      {hasValues && Objects.isPresent(characteristic.description) && <Divider sx={{ my: 1 }} />}
      {Objects.isPresent(characteristic.description) && <SimulacrumRichText text={characteristic.description} />}
    </>
  )
}

const ModifierOperators: Record<string, string> = {
  [NumericExpressions.SumExpression.expressionKey]: '+',
  [NumericExpressions.MultiplyExpression.expressionKey]: '×',
  [NumericExpressions.MaxExpression.expressionKey]: 'at least ',
  [NumericExpressions.MinExpression.expressionKey]: 'at most ',
}

const TraitContent = ({ trait }: { trait: Trait }) => {
  const ruleset = useRuleset()
  const passiveEffects = getPassiveEffects(trait, ruleset)
  return (
    <>
      {Objects.isPresent(trait.description) && <SimulacrumRichText text={trait.description} />}
      {!Arrays.isEmpty(passiveEffects) && (
        <>
          <Divider sx={{ my: 1 }} />
          <PassiveEffects effects={passiveEffects} />
        </>
      )}
    </>
  )
}

export const PassiveEffects = ({ effects }: { effects: Array<RichTextJson> }) => {
  return (
    <>
      <Typography variant="caption">Passive</Typography>
      {effects.map((it, index) => (
        <SimulacrumRichText
          key={index}
          text={it}
        />
      ))}
    </>
  )
}

const AbilityContent = ({ ability: entity }: { ability: Ability }) => {
  const ruleset = useRuleset()
  const characterContext = useContext(CharacterSheetContext)
  const ability = Abilities.isValue(entity)
    ? entity
    : characterContext?.character.abilities.find((it) => it.ability.id === entity.id)?.ability ?? Abilities.buildDefaultValue(entity)
  const evaluate = Objects.isNil(characterContext) ? null : Expressions.evaluator(characterContext.expressionContext)
  const resourceLabels =
    Objects.isNil(characterContext) || Objects.isNil(evaluate) ? [] : getAbilityResourceLabels(ability, characterContext.character, evaluate, ruleset)

  return (
    <>
      {Objects.isPresent(ability.description) && (
        <SimulacrumRichText
          text={ability.description}
          variant="body2"
        />
      )}
      {!Arrays.isEmpty(CharacterEffects.filter(ability.effects, CharacterEffects.Descriptive)) && <Typography variant="caption">Passive</Typography>}
      {CharacterEffects.filter(ability.effects, CharacterEffects.Descriptive).map((it, index) => (
        <SimulacrumRichText
          key={index}
          text={it.description}
          variant="body2"
        />
      ))}
      {!Arrays.isEmpty(resourceLabels) && (
        <Typography
          variant="caption"
          component="p"
        >
          {resourceLabels.join(' · ')}
        </Typography>
      )}
      {hasDescribedActions(ability) ? (
        <AbilityActions
          ability={ability}
          evaluate={evaluate}
        />
      ) : (
        ability.actions.map((it, index) => (
          <React.Fragment key={index}>
            <ActionDetails
              action={{ ...it, ability: ability.id }}
              evaluate={evaluate}
            />
            {Objects.isPresent(it.description) && (
              <SimulacrumRichText
                text={it.description}
                variant="body2"
              />
            )}
            <ActionRules action={it} />
          </React.Fragment>
        ))
      )}
    </>
  )
}

const AbilityActions = ({ ability, evaluate }: { ability: AbilityValue; evaluate: EvaluateExpression | null }) => {
  return (
    <Stack
      spacing={1.5}
      divider={<Divider flexItem />}
      sx={{ mt: 1 }}
    >
      {ability.actions.map((action, index) => (
        <Box key={index}>
          {Objects.isPresent(action.name) && <Typography variant="subtitle2">{action.name}</Typography>}
          <ActionDetails
            action={{ ...action, ability: ability.id }}
            evaluate={evaluate}
          />
          {Objects.isPresent(action.description) && (
            <SimulacrumRichText
              text={action.description}
              variant="body2"
            />
          )}
          <ActionRules action={action} />
        </Box>
      ))}
    </Stack>
  )
}

const ActionRules = ({ action }: { action: AbilityAction }) => {
  const ruleset = useRuleset()
  const characterContext = useContext(CharacterSheetContext)
  const rules = getActionRules(action, ruleset, characterContext?.character.conditions)
  return Objects.isNil(rules) ? null : (
    <SimulacrumRichText
      text={rules}
      variant="body2"
    />
  )
}

const ActionDetails = ({ action, evaluate }: { action: AbilityAction & Pick<CreatureAction, 'ability'>; evaluate: EvaluateExpression | null }) => {
  const ruleset = useRuleset()

  return (
    <Stack
      spacing={0.25}
      sx={{ my: 1 }}
    >
      <ActionDetail icon={Bolt}>
        {getActionLabel(action, ruleset, evaluate)}
        {Objects.isPresent(action.annotation) && ` · ${action.annotation}`}
      </ActionDetail>
    </Stack>
  )
}

const ActionDetail = ({ icon: Icon, children }: { icon: typeof Bolt; children: React.ReactNode }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, color: 'text.secondary' }}>
      <Icon sx={{ fontSize: 16, mt: '2px' }} />
      <Typography variant="body2">{children}</Typography>
    </Box>
  )
}
