import { CharacterSheet } from '@simulacrum/common/engine/character/character'
import { Abilities, Actions, CharacterEffects, ProgressionTables, Rulesets } from '@simulacrum/common/engine/engine'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { Ability } from '@simulacrum/common/engine/ability'
import { CreatureAction } from '@simulacrum/common/engine/creature'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ActionType } from '@simulacrum/ruleset/action'
import { CharacterEffect } from '@simulacrum/common/engine/character-effect'
import { Source, SourceType } from '@simulacrum/common/engine/source'
import { CooldownRate } from '@simulacrum/common/engine/resource-pool'
import { RulesetEntity, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { RichText, RichTextMarkType, RichTextNodeType } from '@bessemer/cornerstone/rich-text'
import { EvaluateExpression } from '@bessemer/cornerstone/expression'
import { Arrays, Maths, Objects } from '@bessemer/cornerstone'

const withLabel = (text: RichText, label: RichText): RichText => {
  const labelText = (label.content ?? []).flatMap((it) => it.content ?? [])
  const lead = [...labelText, { type: RichTextNodeType.Text, text: ': ' }].map((it) => ({
    ...it,
    marks: [...(it.marks ?? []), { type: RichTextMarkType.Bold }],
  }))
  const [first, ...rest] = text.content ?? []
  return first?.type === RichTextNodeType.Paragraph
    ? { ...text, content: [{ ...first, content: [...lead, ...(first.content ?? [])] }, ...rest] }
    : { ...text, content: [{ type: RichTextNodeType.Paragraph, content: lead }, ...(text.content ?? [])] }
}

export const getActiveEffects = (effects: Array<CharacterEffect>, evaluate: EvaluateExpression): Array<CharacterEffect> => {
  return effects.flatMap((effect) => {
    const conditionals = CharacterEffects.getConditionals([effect])
    if (Arrays.isEmpty(conditionals)) {
      return [effect]
    }

    return conditionals.flatMap((it) => (evaluate(it.condition) ? getActiveEffects(it.effects, evaluate) : []))
  })
}

export const getPassiveEffects = (effects: Array<CharacterEffect>, ruleset: Ruleset, evaluate: EvaluateExpression | null): Array<RichText> => {
  const visible = Objects.isNil(evaluate) ? effects : getActiveEffects(effects, evaluate)
  return visible.flatMap((effect) => {
    const [conditional] = CharacterEffects.filter([effect], CharacterEffects.Conditional)
    if (Objects.isPresent(conditional)) {
      const label = CharacterEffects.describeCondition(conditional, ruleset)
      return getPassiveEffects(conditional.effects, ruleset, evaluate).map((it) => withLabel(it, label))
    }

    const [progression] = CharacterEffects.filter([effect], CharacterEffects.Progression)
    if (Objects.isPresent(progression)) {
      return ProgressionTables.getRows(progression.effects).flatMap(([level, row]) => {
        const label = CharacterEffects.describeProgressionLevel(progression, level, ruleset)
        return getPassiveEffects(row, ruleset, evaluate).map((it) => withLabel(it, label))
      })
    }

    return Arrays.fromNilable([CharacterEffects.describe(effect, ruleset)])
  })
}

/** What the action spends, each cost as a quantity of a resource pool, after its class unless that is a plain action. The ability's own uses are labelled with the ability. */
export const getActionLabel = (
  action: Pick<CreatureAction, 'class' | 'costs' | 'ability'>,
  ruleset: Ruleset,
  evaluate: EvaluateExpression | null
): string => {
  const ownPool = Objects.isNil(action.ability) ? null : Abilities.getAbilityById(action.ability, ruleset).resource?.id
  const costs = action.costs.flatMap(({ cost, resource }) => {
    if (Objects.isNil(resource) || resource.id === ownPool) {
      return []
    }

    const value = Maths.isNumber(cost) ? cost : evaluate?.(cost) ?? null
    const unit = value === 1 && resource.name.endsWith('s') ? resource.name.slice(0, -1) : resource.name
    return [Objects.isNil(value) ? unit : `${value} ${unit}`]
  })

  const name = ActionClassNames[action.class]
  return (action.class === ActionClass.Action && costs.length > 0 ? costs : [name, ...costs]).join(' · ')
}

const ActionClassNames: Record<ActionClass, string> = {
  [ActionClass.Action]: 'Action',
  [ActionClass.Free]: 'Free Action',
  [ActionClass.Interrupt]: 'Interrupt',
  [ActionClass.Reaction]: 'Reaction',
  [ActionClass.Activity]: 'Activity',
}

const RecoveryPeriods: Record<GameTimeUnit, string> = {
  [GameTimeUnit.Turn]: 'Turn',
  [GameTimeUnit.Round]: 'Round',
  [GameTimeUnit.Encounter]: 'Encounter',
  [GameTimeUnit.ShortRest]: 'Short Rest',
  [GameTimeUnit.LongRest]: 'Long Rest',
  [GameTimeUnit.Day]: 'Day',
}

const isRelativeAmount = (amount: CooldownRate['amount']): amount is RelativeAmount => {
  return Object.values(RelativeAmount).includes(amount as RelativeAmount)
}

const getRecoveryLabels = (refresh: Array<CooldownRate>, evaluate: EvaluateExpression): Array<string> => {
  const periodOrder = Object.keys(RecoveryPeriods)
  return Arrays.sortBy(refresh, (it) => periodOrder.indexOf(it.period)).map((it) => {
    const amount = isRelativeAmount(it.amount) ? it.amount : String(evaluate(it.amount))
    return `${amount} / ${RecoveryPeriods[it.period]}`
  })
}

/** The ability's own limited uses. What it spends from other pools is on each action. */
export const getAbilityUsesLabel = (ability: Ability, sheet: CharacterSheet, evaluate: EvaluateExpression): string | null => {
  if (Objects.isNil(ability.resource)) {
    return null
  }

  const resource = sheet.resources[ability.resource.id] ?? ability.resource
  const cost = ability.actions.flatMap((it) => it.costs).find((it) => Objects.isNil(it.resource) || it.resource.id === resource.id)
  const amount = Objects.isNil(cost) ? 1 : evaluate(cost.cost)
  return [`Uses: ${evaluate(resource.size)}`, ...(amount === 1 ? [] : [`costs ${amount}`]), ...getRecoveryLabels(resource.refresh, evaluate)].join(
    ' · '
  )
}

export const hasDescribedActions = (ability: Ability): boolean => {
  return (
    ability.actions.length > 1 &&
    ability.actions.some((it) => Objects.isPresent(it.description) || it.type === ActionType.Attack || !Arrays.isEmpty(it.effects))
  )
}

export const getSourceEntity = (source: Source | undefined, ruleset: Ruleset): RulesetEntity | null => {
  switch (source?.type) {
    case SourceType.Trait:
      return Rulesets.getEntityById(source.trait, ruleset)
    case SourceType.Ability:
      return Rulesets.getEntityById(source.ability, ruleset)
    case SourceType.Option:
      return getSourceEntity(source.source, ruleset)
    default:
      return null
  }
}

export const getEntityTexts = (entity: RulesetEntity, ruleset: Ruleset): Array<RichText> => {
  const description = Objects.isPresent(entity.description) ? [entity.description] : []

  if (Rulesets.isEntityType(entity, RulesetEntityType.Trait)) {
    return [...description, ...getPassiveEffects(entity.effects, ruleset, null)]
  }

  if (Rulesets.isEntityType(entity, RulesetEntityType.Ability)) {
    return [
      ...description,
      ...getPassiveEffects(entity.effects, ruleset, null),
      ...entity.actions.flatMap((it) => Arrays.fromNilable([it.description, Actions.describeBody(it, ruleset)])),
    ]
  }

  return description
}
