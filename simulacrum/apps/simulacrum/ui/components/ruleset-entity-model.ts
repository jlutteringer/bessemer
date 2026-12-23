import { CharacterSheet } from '@simulacrum/common/engine/character/character'
import { Abilities, Actions, CharacterEffects, ResourcePools, Rulesets } from '@simulacrum/common/engine/engine'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { Ability, AbilityAction } from '@simulacrum/common/engine/ability'
import { CreatureAction } from '@simulacrum/common/engine/creature'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ActionType, ConditionDefinitions } from '@simulacrum/ruleset/action'
import { CharacterEffect, CharacterEffectSource, CharacterEffectSourceType } from '@simulacrum/common/engine/character-effect'
import { CooldownRate } from '@simulacrum/common/engine/resource-pool'
import { RulesetEntity, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { RichTextJson } from '@bessemer/cornerstone/rich-text'
import * as Tiptap from '@bessemer/core/tiptap'
import { EvaluateExpression } from '@bessemer/cornerstone/expression'
import { Arrays, Assertions, Maths, Objects } from '@bessemer/cornerstone'

const withLabel = (text: RichTextJson, label: string): RichTextJson => {
  const lead = { type: 'text', text: `${label}: `, marks: [{ type: 'bold' }] }
  const [first, ...rest] = text.content ?? []
  return first?.type === 'paragraph'
    ? { ...text, content: [{ ...first, content: [lead, ...(first.content ?? [])] }, ...rest] }
    : { ...text, content: [{ type: 'paragraph', content: [lead] }, ...(text.content ?? [])] }
}

export const getActiveEffects = (effects: Array<CharacterEffect>, evaluate: EvaluateExpression): Array<CharacterEffect> => {
  return effects.flatMap((effect) => {
    const [conditional] = CharacterEffects.filter([effect], CharacterEffects.Conditional)
    if (Objects.isNil(conditional)) {
      return [effect]
    }

    return evaluate(conditional.condition) ? getActiveEffects(conditional.effects, evaluate) : []
  })
}

export const getPassiveEffects = (effects: Array<CharacterEffect>, ruleset: Ruleset, evaluate: EvaluateExpression | null): Array<RichTextJson> => {
  const visible = Objects.isNil(evaluate) ? effects : getActiveEffects(effects, evaluate)
  return visible.flatMap((effect) => {
    const [conditional] = CharacterEffects.filter([effect], CharacterEffects.Conditional)
    if (Objects.isPresent(conditional)) {
      const label = CharacterEffects.describeCondition(conditional, ruleset)
      return getPassiveEffects(conditional.effects, ruleset, evaluate).map((it) => withLabel(it, label))
    }

    const [descriptive] = CharacterEffects.filter([effect], CharacterEffects.Descriptive)
    if (Objects.isPresent(descriptive)) {
      return [descriptive.description]
    }

    const text = CharacterEffects.describe(effect, ruleset)
    return Objects.isNil(text) ? [] : [Tiptap.markdownToJson(text)]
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

export const getAbilityResourceLabels = (ability: Ability, sheet: CharacterSheet, evaluate: EvaluateExpression, ruleset: Ruleset): Array<string> => {
  const costs = Arrays.dedupeBy(
    ability.actions
      .flatMap((it) => it.costs)
      .map((it) => ({ cost: it.cost, reference: it.resource?.id ?? ability.resource?.id }))
      .filter((it) => Objects.isNil(it.reference) || it.reference === ability.resource?.id || Objects.isPresent(sheet.resources[it.reference])),
    (it) => it.reference
  )

  return costs.map(({ cost, reference }) => {
    Assertions.assertPresent(reference, () => `Ability [${ability.id}] has a cost without a resource, but no resource of its own`)
    const resource = sheet.resources[reference] ?? ResourcePools.getResourcePoolById(reference, ruleset)
    const costValue = evaluate(cost)

    if (resource.id !== ability.resource?.id) {
      return `${resource.name}: ${costValue}`
    }

    return [
      `Uses: ${evaluate(resource.size)}`,
      ...(costValue === 1 ? [] : [`costs ${costValue}`]),
      ...getRecoveryLabels(resource.refresh, evaluate),
    ].join(' · ')
  })
}

/** An action's described text as rich text: one paragraph per line, keeping its indentation. */
const toRichText = (text: string): RichTextJson | null => {
  const lines = text.split('\n').filter((it) => it.trim() !== '')
  if (Arrays.isEmpty(lines)) {
    return null
  }

  return Tiptap.markdownToJson(lines.map((it) => it.replace(/^( +)/, (indent) => '\u00a0'.repeat(indent.length))).join('\n\n'))
}

/** An action's modelled rules (requirement, trigger, targets and effects) as rich text, or null when it has none. */
export const getActionRules = (action: AbilityAction, ruleset: Ruleset, conditions: ConditionDefinitions = {}): RichTextJson | null => {
  return toRichText(Actions.describeBody(action, ruleset, conditions))
}

export const hasDescribedActions = (ability: Ability): boolean => {
  return (
    ability.actions.length > 1 &&
    ability.actions.some((it) => Objects.isPresent(it.description) || it.type === ActionType.Attack || !Arrays.isEmpty(it.targeting))
  )
}

export const getEffectSourceEntity = (source: CharacterEffectSource | undefined, ruleset: Ruleset): RulesetEntity | null => {
  if (Objects.isNil(source) || source.type === CharacterEffectSourceType.Ruleset) {
    return null
  }

  return source.type === CharacterEffectSourceType.Trait
    ? Rulesets.getEntityById(source.trait, ruleset)
    : Rulesets.getEntityById(source.ability, ruleset)
}

export const getEntityTexts = (entity: RulesetEntity, ruleset: Ruleset): Array<RichTextJson> => {
  const description = Objects.isPresent(entity.description) ? [entity.description] : []

  if (Rulesets.isEntityType(entity, RulesetEntityType.Trait)) {
    return [...description, ...getPassiveEffects(entity.effects, ruleset, null)]
  }

  if (Rulesets.isEntityType(entity, RulesetEntityType.Ability)) {
    return [
      ...description,
      ...getPassiveEffects(entity.effects, ruleset, null),
      ...entity.actions.flatMap((it) => Arrays.fromNilable([it.description, getActionRules(it, ruleset)])),
    ]
  }

  return description
}
