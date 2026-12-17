import { CharacterSheet } from '@simulacrum/common/engine/character/character'
import {
  Abilities,
  ActionEffects,
  Characteristics,
  Damage,
  CharacterEffects,
  Loadout,
  ResourcePools,
  Rulesets,
} from '@simulacrum/common/engine/engine'
import { CreatureAction } from '@simulacrum/common/engine/creature'
import { Trait } from '@simulacrum/common/engine/trait'
import { Ruleset } from '@simulacrum/common/engine/ruleset'
import { Ability, AbilityAction } from '@simulacrum/common/engine/ability'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Area, AreaShape, TargetSelection } from '@simulacrum/ruleset/targeting'
import { TagReference } from '@simulacrum/ruleset/tag'
import { Duration } from '@simulacrum/ruleset/duration'
import { ActionAmount, ActionEffect, ActionEffectType } from '@simulacrum/ruleset/action-effect'
import { ActionTest, ActionTestType } from '@simulacrum/ruleset/action-test'
import { Characteristic } from '@simulacrum/ruleset/characteristic'
import { CharacterEffectSource, CharacterEffectSourceType } from '@simulacrum/common/engine/character-effect'
import { ActionEffectValue } from '@simulacrum/common/engine/action-effect'
import { CooldownRate } from '@simulacrum/common/engine/resource-pool'
import { RulesetEntity, RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { RichTextJson } from '@bessemer/cornerstone/rich-text'
import * as Tiptap from '@bessemer/core/tiptap'
import {
  EvaluateExpression,
  Expression,
  ExpressionBuilders,
  ExpressionContext,
  Expressions,
  NumericExpressions,
  RandomExpressions,
} from '@bessemer/cornerstone/expression'
import { ExpressionMapper } from '@bessemer/cornerstone/expression/expression-mapper'
import { VariableExpression } from '@bessemer/cornerstone/expression/core-expression'
import { Potency } from '@simulacrum/ruleset/damage'
import { Arrays, Assertions, Maths, Objects } from '@bessemer/cornerstone'

export const getPassiveEffects = (trait: Trait, ruleset: Ruleset): Array<RichTextJson> => {
  const loadoutSlots = CharacterEffects.filter(trait.effects, CharacterEffects.GainLoadoutSlot).map((it) =>
    Tiptap.markdownToJson(`+1 ${Loadout.getLoadoutTypeById(it.loadoutType, ruleset).name} slot.`)
  )
  return [...loadoutSlots, ...CharacterEffects.filter(trait.effects, CharacterEffects.Descriptive).map((it) => it.description)]
}

/** What the action spends, each cost as a quantity of a resource pool, after its class unless that is a plain action. The ability's own uses are labelled with the ability. */
export const getActionLabel = (
  action: Pick<CreatureAction, 'action' | 'costs' | 'ability'>,
  ruleset: Ruleset,
  evaluate: EvaluateExpression | null
): string => {
  const ownPool = Objects.isNil(action.ability) ? null : Abilities.getAbilityById(action.ability, ruleset).resource?.id
  const costs = action.costs.flatMap(({ cost, resource }) => {
    if (Objects.isNil(resource) || resource === ownPool) {
      return []
    }

    const name = ResourcePools.getResourcePoolById(resource, ruleset).name
    const value = Maths.isNumber(cost) ? cost : evaluate?.(cost) ?? null
    const unit = value === 1 && name.endsWith('s') ? name.slice(0, -1) : name
    return [Objects.isNil(value) ? unit : `${value} ${unit}`]
  })

  const name = ActionClassNames[action.action]
  return (action.action === ActionClass.Action && costs.length > 0 ? costs : [name, ...costs]).join(' · ')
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
      .map((it) => ({ cost: it.cost, reference: it.resource ?? ability.resource?.id }))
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

export const getRangeLabel = ({ range, area }: TargetSelection, ruleset: Ruleset, evaluate: EvaluateExpression | null): string | null => {
  const distance = Maths.isNumber(range) ? range : evaluate?.(range) ?? null
  if (Objects.isNil(distance) || (Objects.isPresent(area) && distance === 0)) {
    return null
  }

  return distance <= 1 ? 'Touch' : `${distance} ${ruleset.distanceUnit.plural}`
}

const Ordinals = ['first', 'second', 'third', 'fourth', 'fifth']

export const getOriginLabel = (from: string, selectionKeys: Array<string>): string => {
  const index = selectionKeys.indexOf(from)
  return index === -1 ? 'another target' : `the ${Ordinals[index] ?? `#${index + 1}`} target`
}

export const getAreaLabel = (area: Area, ruleset: Ruleset, evaluate: EvaluateExpression | null): string | null => {
  const measure = (value: Expression<number>) => {
    const amount = Maths.isNumber(value) ? value : evaluate?.(value) ?? null
    return Objects.isNil(amount) ? null : `${amount}-${ruleset.distanceUnit.singular}`
  }

  switch (area.type) {
    case AreaShape.Sphere:
      return Objects.isNil(measure(area.radius)) ? null : `${measure(area.radius)} radius`
    case AreaShape.Cylinder:
      return Objects.isNil(measure(area.radius)) ? null : `${measure(area.radius)} radius cylinder`
    case AreaShape.Cone:
      return Objects.isNil(measure(area.length)) ? null : `${measure(area.length)} cone`
    case AreaShape.Cube:
      return Objects.isNil(measure(area.size)) ? null : `${measure(area.size)} cube`
    case AreaShape.Line:
      return Objects.isNil(measure(area.length)) ? null : `${measure(area.length)} line`
  }
}

export type TargetDescription =
  | { type: 'area'; label: string }
  | { type: 'targets'; amount: number | null; qualifiers: Array<Array<TagReference>>; noun: string }

export const getTargetDescription = (
  { count, filter, area }: TargetSelection,
  ruleset: Ruleset,
  evaluate: EvaluateExpression | null
): TargetDescription => {
  if (Objects.isPresent(area)) {
    return { type: 'area', label: getAreaLabel(area, ruleset, evaluate) ?? 'area' }
  }

  const amount = Maths.isNumber(count) ? count : evaluate?.(count) ?? null
  return { type: 'targets', amount, qualifiers: filter.tags, noun: amount === 1 ? 'target' : 'targets' }
}

export const getTestLabel = (test: ActionTest, ruleset: Ruleset, character: CharacterSheet | null): string => {
  const offense = Rulesets.getEntityById(test.offense, ruleset) as Characteristic
  const defense = Rulesets.getEntityById(test.defense, ruleset) as Characteristic
  const offenseValue = Objects.isNil(character) ? null : Characteristics.getCharacteristicValue(character, offense).value

  if (test.type === ActionTestType.Save) {
    const dc = Objects.isNil(offenseValue) ? '' : ` (${offenseValue})`
    return `${defense.name} save vs. ${offense.name}${dc}`
  }

  const modifier = Objects.isNil(offenseValue) ? '' : ` (${offenseValue >= 0 ? '+' : ''}${offenseValue})`
  return `${offense.name}${modifier} vs. ${defense.name}`
}

export const getDurationLabel = (duration: Duration | null, evaluate: EvaluateExpression | null): string | null => {
  if (Objects.isNil(duration)) {
    return 'Instant'
  }

  const rounds = Maths.isNumber(duration.rounds) ? duration.rounds : evaluate?.(duration.rounds) ?? null
  return Objects.isNil(rounds) ? null : `${rounds} ${rounds === 1 ? 'round' : 'rounds'}`
}

const getAllActionEffects = (action: AbilityAction): Array<ActionEffect> => {
  return [...action.effects, ...(action.test?.success ?? []), ...(action.test?.failure ?? [])].map((it) => it.value)
}

const getActionTexts = (action: AbilityAction): Array<RichTextJson> => {
  return [
    ...(Objects.isPresent(action.description) ? [action.description] : []),
    ...getAllActionEffects(action).flatMap((it) => (it.type === ActionEffectType.Descriptive ? [it.description] : [])),
  ]
}

export const hasDescribedActions = (ability: Ability): boolean => {
  return ability.actions.length > 1 && ability.actions.some((it) => Objects.isPresent(it.description) || !Arrays.isEmpty(getAllActionEffects(it)))
}

const DamageFormatter = new ExpressionMapper<string, void, number>((value) => String(value))

const formatSum = ({ operands }: { operands: Array<Expression<number>> }, map: (expression: Expression<number>) => string): string => {
  return operands.map((it, index) => (index === 0 ? map(it) : Maths.isNumber(it) && it < 0 ? ` − ${Math.abs(it)}` : ` + ${map(it)}`)).join('')
}

const containsDice = (value: unknown): boolean => {
  if (ExpressionBuilders.isType(value as Expression<number>, RandomExpressions.DiceExpression)) {
    return true
  }

  return (Objects.isObject(value) || Array.isArray(value)) && Object.values(value).some(containsDice)
}

const splitFactor = (amount: Expression<number>): { roll: Expression<number>; factor: Expression<number> } | null => {
  if (!ExpressionBuilders.isType(amount, NumericExpressions.MultiplyExpression) || !amount.operands.some(containsDice)) {
    return null
  }

  const [roll, ...rest] = [...amount.operands.filter(containsDice), ...amount.operands.filter((it) => !containsDice(it))]
  return { roll: roll!, factor: rest.length === 1 ? rest[0]! : NumericExpressions.multiply(rest) }
}

DamageFormatter.register(VariableExpression, ({ name }) => (name === Potency.name ? 'P' : name))
DamageFormatter.register(RandomExpressions.DiceExpression, ({ count, sides }, map) => `${map(count)}d${sides}`)
DamageFormatter.register(NumericExpressions.SumExpression, formatSum)
DamageFormatter.register(NumericExpressions.MultiplyExpression, (expression, map) => {
  const split = splitFactor(expression)
  return Objects.isNil(split)
    ? expression.operands.map(map).join('')
    : formatRollFactor(map(split.roll), split.roll, Maths.isNumber(split.factor) ? split.factor : map(split.factor))
})

const isCompoundRoll = (amount: Expression<number>): boolean => {
  return ExpressionBuilders.isType(amount, NumericExpressions.SumExpression)
}

const formatRollFactor = (label: string, roll: Expression<number>, factor: number | string): string => {
  if (Maths.isNumber(factor)) {
    return RandomExpressions.formatFactor(label, factor, isCompoundRoll(roll))
  }

  return `${isCompoundRoll(roll) ? `(${label})` : label} × ${factor}`
}

const formatDamage = (amount: Expression<number>): string => {
  return DamageFormatter.map(amount, undefined)
}

const getDamageTermLabel = (term: Expression<number>, context: ExpressionContext | null, isFirst: boolean): string => {
  const label = Objects.isPresent(splitFactor(term)) ? getRollLabel(term, context) : getLeafLabel(term, context)
  if (isFirst) {
    return label
  }

  return label.startsWith('-') ? ` − ${label.slice(1)}` : ` + ${label}`
}

const getLeafLabel = (term: Expression<number>, context: ExpressionContext | null): string => {
  const formula = formatDamage(term)
  const value = Objects.isNil(context) ? formula : RandomExpressions.format(Expressions.partial(term, context))
  return value === formula ? value : `${value}(${formula})`
}

const getRollLabel = (amount: Expression<number>, context: ExpressionContext | null): string => {
  const split = splitFactor(amount)
  if (Objects.isPresent(split)) {
    const factor = Maths.isNumber(split.factor) || Objects.isNil(context) ? split.factor : Expressions.evaluate(split.factor, context)
    return formatRollFactor(getRollLabel(split.roll, context), split.roll, Maths.isNumber(factor) ? factor : formatDamage(factor))
  }

  return getDamageTerms(amount)
    .map((it, index) => getDamageTermLabel(it, context, index === 0))
    .join('')
}

export const getDamageLabel = (damage: ActionAmount, context: ExpressionContext | null): string => {
  const hasPotency = Objects.isPresent(context) && Maths.isNumber(context.variables[Potency.name])
  return getRollLabel(damage.amount, hasPotency ? Damage.buildDamageContext(damage, context) : null)
}

const getDamageTerms = (amount: Expression<number>): Array<Expression<number>> => {
  return ExpressionBuilders.isType(amount, NumericExpressions.SumExpression) ? amount.operands : [amount]
}

const getEffectDamage = (effect: ActionEffect): ActionAmount | null => {
  return effect.type === ActionEffectType.Healing ? effect.healing : ActionEffects.getDamage(effect)
}

const getEffectDuration = (effect: ActionEffect): Duration | null => {
  return ActionEffects.getDuration(effect)
}

const getAmountChange = (previous: Expression<number>, next: Expression<number>): string => {
  const previousTerms = getDamageTerms(previous)
  const nextTerms = getDamageTerms(next)
  const isAppended = previousTerms.every((it, index) => Objects.deepEqual(it, nextTerms[index]))
  return isAppended
    ? nextTerms
        .slice(previousTerms.length)
        .map((it) => `+ ${formatDamage(it)}`)
        .join(' ')
    : `= ${formatDamage(next)}`
}

const getPotencyChange = (previous: Expression<number>, next: Expression<number>, evaluate: EvaluateExpression | null): string => {
  const difference = Objects.isNil(evaluate) ? null : evaluate(next) - evaluate(previous)
  return Maths.isNumber(difference) ? `${difference < 0 ? '−' : '+'} ${Math.abs(difference)} Potency` : 'modified Potency'
}

const getDamageChanges = (previous: ActionAmount | null, next: ActionAmount | null, evaluate: EvaluateExpression | null): Array<string> => {
  if (Objects.isNil(previous) || Objects.isNil(next)) {
    return []
  }

  return [
    ...(Objects.deepEqual(previous.amount, next.amount) ? [] : [`${getAmountChange(previous.amount, next.amount)} damage`]),
    ...(Objects.deepEqual(previous.potency, next.potency) ? [] : [getPotencyChange(previous.potency, next.potency, evaluate)]),
  ]
}

const getDurationChange = (previous: Duration | null, next: Duration | null, evaluate: EvaluateExpression | null): string => {
  const previousRounds = Objects.isNil(previous) || Objects.isNil(evaluate) ? null : evaluate(previous.rounds)
  const nextRounds = Objects.isNil(next) || Objects.isNil(evaluate) ? null : evaluate(next.rounds)
  if (Maths.isNumber(previousRounds) && Maths.isNumber(nextRounds)) {
    const difference = nextRounds - previousRounds
    return `${difference < 0 ? '−' : '+'} ${Math.abs(difference)} ${Math.abs(difference) === 1 ? 'round' : 'rounds'}`
  }

  return `= ${getDurationLabel(next, evaluate)}`
}

export const getEffectSourceEntity = (source: CharacterEffectSource | undefined, ruleset: Ruleset): RulesetEntity | null => {
  if (Objects.isNil(source) || source.type === CharacterEffectSourceType.Ruleset) {
    return null
  }

  return source.type === CharacterEffectSourceType.Trait
    ? Rulesets.getEntityById(source.trait, ruleset)
    : Rulesets.getEntityById(source.ability, ruleset)
}

export type ActionEffectBreakdown = {
  base: Array<{ label: string; value: string }>
  modifiers: Array<{ source: RulesetEntity | null; change: string }>
}

export const getActionEffectBreakdown = (
  value: ActionEffectValue,
  ruleset: Ruleset,
  evaluate: EvaluateExpression | null
): ActionEffectBreakdown | null => {
  if (Arrays.isEmpty(value.activeModifiers)) {
    return null
  }

  const initialDamage = getEffectDamage(value.initialValue)
  const initialDuration = getEffectDuration(value.initialValue)
  const isDurationModified = !Objects.deepEqual(initialDuration, getEffectDuration(value.value))

  const base = [
    ...(Objects.isNil(initialDamage)
      ? []
      : [{ label: value.initialValue.type === ActionEffectType.Healing ? 'Healing' : 'Damage', value: getDamageLabel(initialDamage, null) }]),
    ...(isDurationModified ? [{ label: 'Duration', value: getDurationLabel(initialDuration, evaluate) ?? '' }] : []),
  ]

  let previous = value.initialValue
  const modifiers = value.activeModifiers.map((it) => {
    const next = it.value
    const labels = [
      ...getDamageChanges(getEffectDamage(previous), getEffectDamage(next), evaluate),
      ...(!Objects.deepEqual(getEffectDuration(previous), getEffectDuration(next))
        ? [`${getDurationChange(getEffectDuration(previous), getEffectDuration(next), evaluate)} duration`]
        : []),
    ]

    previous = next
    return { source: getEffectSourceEntity(it.modifier.source, ruleset), change: labels.join(', ') }
  })

  return { base, modifiers }
}

export const getEntityTexts = (entity: RulesetEntity, ruleset: Ruleset): Array<RichTextJson> => {
  const description = Objects.isPresent(entity.description) ? [entity.description] : []

  if (Rulesets.isEntityType(entity, RulesetEntityType.Trait)) {
    return [...description, ...getPassiveEffects(entity, ruleset)]
  }

  if (Rulesets.isEntityType(entity, RulesetEntityType.Ability)) {
    return [
      ...description,
      ...CharacterEffects.filter(entity.effects, CharacterEffects.Descriptive).map((it) => it.description),
      ...entity.actions.flatMap(getActionTexts),
    ]
  }

  return description
}
