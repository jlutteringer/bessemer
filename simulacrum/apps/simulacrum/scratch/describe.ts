import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Area, AreaShape } from '@simulacrum/ruleset/targeting'
import { ResourceCostProps } from '@simulacrum/ruleset/resource-pool'
import { Maths, Objects, Strings } from '@bessemer/cornerstone'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { DamageType } from '@simulacrum/ruleset/damage'
import { Expression, NumericExpressions } from '@bessemer/cornerstone/expression'
import { RichTextJson } from '@bessemer/cornerstone/rich-text'
import { AbilityEffect, CharacterEffect, CharacterEffectTypeEnum } from '@simulacrum/ruleset/character-effect'
import {
  Action,
  ActionRole,
  ActionEffect,
  ActionEffectType,
  ActionType,
  ActionOutcome,
  ActionOutcomes,
  ActionChoice,
  ActionCondition,
  ActionConditionReference,
  ConditionBody,
  ActionFilterProps,
  ActionOverrides,
  ActionRange,
  ActionRelation,
  ActionRequirement,
  TargetType,
  ActionSelection,
  ActionTrigger,
  ActionConjure,
  ActionZone,
  AnyNumber,
  UnlimitedRange,
  TouchRange,
  AttackAction,
  ConditionDefinition,
  ConditionIdentity,
  getConditionDefinition,
  isConditionDefinition,
  ModifyTarget,
  Resolution,
  TriggeredAction,
  TriggerEvent,
  TurnBoundary,
  TriggerParty,
  PreviousTargets,
} from './action-model'
import { ActionDuration, ActionDurationPart, ActionDurationType } from './action-durations'
import { Examples } from './examples'

const toPlainText = (node: RichTextJson): string => {
  if (Objects.isPresent(node.text)) {
    return node.text
  }

  return (node.content ?? [])
    .map((it) => (it.type === 'text' ? toPlainText(it) : `${toPlainText(it)} `))
    .join('')
    .trim()
}

const referenceName = (reference: string): string => {
  return Strings.titleCase((reference.split(/[:/]/).pop() ?? reference).replace(/-/g, ' '))
}

const isPassive = (effect: CharacterEffect): effect is AbilityEffect => {
  return effect.type === CharacterEffectTypeEnum.Descriptive || effect.type === CharacterEffectTypeEnum.ModifyCharacteristic
}

const describePassive = (effect: AbilityEffect): string => {
  if (effect.type === CharacterEffectTypeEnum.Descriptive) {
    return toPlainText(effect.description)
  }

  const patch = record(effect.modifier.patch)
  const operands = (record(patch['value'])['operands'] as Array<Expression<unknown>> | undefined) ?? []
  const perStack = record(patch['value'])['expressionKey'] === 'Numeric.Multiply' && operands.some((it) => record(it)['name'] === 'condition-stacks')
  const scaled = perStack
    ? NumericExpressions.multiply(operands.filter((it) => record(it)['name'] !== 'condition-stacks') as Array<Expression<number>>)
    : patch['value']
  const value = formatExpression(scaled as Expression<unknown>)
  const reducer = record(patch['reducer'] ?? {})['expressionKey']
  const name = referenceName(effect.characteristic)
  if (patch['type'] === 'Set') {
    return `${name} becomes ${value}`
  }

  const suffix = perStack ? ' per stack' : ''
  return reducer === 'Numeric.Sum'
    ? `+${value} ${name}${suffix}`
    : reducer === 'Numeric.Multiply'
    ? `${name} ×${value}${suffix}`
    : `${name} modified by ${value}${suffix}`
}

type Vocabulary = {
  rangeUnit: [string, string]
  additionalOutcomes: Array<{ outcome: ActionOutcome; label: string; opposite: ActionOutcome }>
}

const KhydrianDrift: Vocabulary = {
  rangeUnit: ['square', 'squares'],
  additionalOutcomes: [],
}

const Dnd4e: Vocabulary = {
  rangeUnit: ['square', 'squares'],
  additionalOutcomes: [],
}

const Pf2e: Vocabulary = {
  rangeUnit: ['foot', 'feet'],
  additionalOutcomes: [
    { outcome: 'criticalSuccess', label: 'Critical Success', opposite: 'criticalFailure' },
    { outcome: 'criticalFailure', label: 'Critical Failure', opposite: 'criticalSuccess' },
  ],
}

type Context = {
  vocabulary: Vocabulary
  potency?: string
  current: string
  condition?: string
  bearer?: string
  currentIsPlace?: boolean
  extraDamage?: boolean
  object?: string
  attack?: string
}

const named = (entity: { name: string } | string): string => {
  return Strings.isString(entity) ? entity : entity.name
}

const describeAttack = (
  {
    offense,
    defense,
    attackBonus,
    roll,
  }: { offense?: { name: string }; defense?: { name: string }; attackBonus?: Expression<number>; roll?: Expression<number> | null },
  context: Context
): string => {
  const bonus = Objects.isNil(attackBonus) ? '' : `, with a bonus to the attack roll equal to ${formatExpression(attackBonus, context)}`
  const rolled = Objects.isNil(roll) ? '' : `, ${describeTestRoll(roll, context)}`
  return `**Attack:** ${offense ? named(offense) : 'its usual attack'} vs. ${defense ? named(defense) : 'its usual defense'}${rolled}${bonus}`
}

const describeTestRoll = (roll: Expression<number>, context: Context): string => {
  const it = record(roll)
  const operands = (it['operands'] as Array<Expression<unknown>> | undefined) ?? []
  const extreme = it['expressionKey'] === 'Numeric.Max' || it['expressionKey'] === 'Numeric.Min'
  if (extreme && operands.every((operand) => record(operand)['name'] === 'test-die')) {
    const pair = operands.length === 2
    const kept = it['expressionKey'] === 'Numeric.Max' ? (pair ? 'higher' : 'highest') : pair ? 'lower' : 'lowest'
    return `rolling ${pair ? 'twice' : `${operands.length} times`} and using the ${kept}`
  }

  return `rolling ${formatExpression(roll, context)}`
}

const conditionName = (condition: ConditionIdentity): string => {
  return isConditionDefinition(condition) ? getConditionDefinition(condition).name : named(condition)
}

const record = (value: unknown): Record<string, unknown> => {
  return value as Record<string, unknown>
}

const formatExpression = (expression: Expression<unknown>, context?: Context): string => {
  if (typeof expression === 'number') {
    return `${expression}`
  }

  const it = record(expression)
  switch (it['expressionKey']) {
    case 'Variable': {
      const name = String(it['name'])
      return name === 'potency'
        ? context?.potency ?? 'P'
        : name === 'test-damage'
        ? 'the same'
        : name === 'test-die'
        ? 'the die'
        : name === 'action-cost'
        ? 'its current cost'
        : name === 'condition-stacks'
        ? 'stacks'
        : name === 'attack-damage'
        ? `the damage of ${context?.attack ?? 'the attack'}`
        : name === 'attack-damage-dice'
        ? `the damage dice of ${context?.attack ?? 'the attack'}`
        : name === 'attack-damage-type'
        ? 'its damage type'
        : referenceName(name)
    }
    case 'Random.Dice':
      return `${formatExpression(it['count'] as Expression<number>, context)}d${it['sides']}`
    case 'Numeric.Max':
    case 'Numeric.Min':
      return `the ${it['expressionKey'] === 'Numeric.Max' ? 'highest' : 'lowest'} of ${(it['operands'] as Array<Expression<unknown>>)
        .map((operand) => formatExpression(operand, context))
        .join(', ')}`
    case 'Numeric.Round': {
      const value = record(it['value'])
      const operands = value['expressionKey'] === 'Numeric.Multiply' ? (value['operands'] as Array<Expression<unknown>>) : []
      if (operands.length === 2 && operands[1] === 0.5) {
        return `one-half ${formatExpression(operands[0]!, context)}`
      }

      return formatExpression(it['value'] as Expression<unknown>, context)
    }
    case 'Numeric.Sum': {
      const operands = it['operands'] as Array<Expression<unknown>>
      if (operands.length > 1 && operands.every((operand) => JSON.stringify(operand) === JSON.stringify(operands[0]))) {
        return `${operands.length}× ${formatExpression(operands[0]!, context)}`
      }

      return operands.map((operand) => formatExpression(operand, context)).join(' + ')
    }
    case 'Numeric.Multiply': {
      const operands = it['operands'] as Array<Expression<unknown>>
      if (operands.includes(-1)) {
        const negated = formatExpression(operands.find((operand) => operand !== -1)!, context)
        return negated.includes(' ') ? `−(${negated})` : `−${negated}`
      }

      const [amount, factor] = operands
      const plain =
        record(amount)['expressionKey'] === 'Variable' &&
        !['test-damage', 'attack-damage', 'attack-damage-dice'].includes(String(record(amount)['name']))
      if (operands.length === 2 && (factor === 0.5 || factor === 2) && !plain) {
        if (record(amount)['name'] === 'test-damage') {
          return factor === 0.5 ? 'half' : 'double'
        }

        const formatted = formatExpression(amount as Expression<unknown>, context)
        const inner = formatted.includes(' + ') ? `(${formatted})` : formatted
        return factor === 0.5 ? `half of ${inner}` : `2× ${inner}`
      }

      return operands.map((operand) => formatExpression(operand, context)).join(' × ')
    }
    case 'Roll.Amount': {
      const multiplier = it['potencyMultiplier'] as Expression<number> | undefined
      const parts = [
        Objects.isNil(it['dice']) ? null : formatExpression(it['dice'] as Expression<unknown>, context),
        Objects.isNil(multiplier) || multiplier === 0
          ? null
          : multiplier === 1
          ? context?.potency ?? 'P'
          : Objects.isNil(context?.potency)
          ? `${formatExpression(multiplier, context)}P`
          : `${formatExpression(multiplier, context)} × ${context.potency}`,
        Objects.isNil(it['bonus']) ? null : formatExpression(it['bonus'] as Expression<unknown>, context),
      ].filter((part) => Objects.isPresent(part))
      return parts.join(' + ')
    }
    case 'Roll.Total':
      return `the total of ${formatExpression(it['rolls'] as Expression<unknown>, context)}`
    case 'Array.Map':
      return `${formatExpression(record(it['mapper'])['body'] as Expression<unknown>, context)} of ${formatExpression(
        it['list'] as Expression<unknown>,
        context
      )}`
    case 'Array.Filter':
      return `${formatExpression(it['list'] as Expression<unknown>, context)} that are ${formatExpression(
        record(it['predicate'])['body'] as Expression<unknown>,
        context
      )}`
    case 'Creature.Conditions':
      return `the conditions on ${creatureName(it['creature'] as ActionRole, context)}`
    case 'Condition.Is':
      return referenceName(String(it['condition']))
    case 'Creature.OngoingDamage':
      return `the total ongoing damage of ${
        it['creature'] === ActionRole.Target ? context?.current ?? 'the target' : creatureName(it['creature'] as ActionRole, context)
      }'s ${referenceName(String(it['condition']))} conditions`
    case 'Condition.Damage':
      return 'the damage'
    case 'Equals': {
      const [left, right] = record(it['operands'])['items'] as Array<Expression<unknown>>
      const nearby = record(left)['expressionKey'] === 'Array.Length' && right === 0 ? formatNearby(record(left)['list'], false, context) : null
      if (Objects.isPresent(nearby)) {
        return `no ${nearby.noun} is ${nearby.where}`
      }

      return `${formatExpression(left!, context)} is ${formatExpression(right!, context)}`
    }
    case 'Array.Length': {
      const nearby = formatNearby(it['list'], true, context)
      return Objects.isPresent(nearby)
        ? `the number of ${nearby.noun} ${nearby.where}`
        : `the number of ${formatExpression(it['list'] as Expression<unknown>, context)}`
    }
    case 'Creature.Within':
      return `creatures within ${formatExpression(it['range'] as Expression<unknown>, context)} of ${creatureName(
        it['creature'] as ActionRole,
        context
      )}`
    case 'Creature.HasCondition': {
      const condition = String(it['condition'])
      const creature = it['creature'] === ActionRole.Target ? context?.current ?? 'the target' : creatureName(it['creature'] as ActionRole, context)
      return condition.startsWith('condition-definition:')
        ? `${creature} is affected by ${getConditionDefinition({ type: 'ConditionDefinition', id: condition }).name}`
        : `${creature} is ${referenceName(condition)}`
    }
    case 'Creature.HasTag':
      return `${
        it['creature'] === ActionRole.Target ? context?.current ?? 'the target' : creatureName(it['creature'] as ActionRole, context)
      } is ${referenceName(String(it['tag']))}`
    case 'Creature.IsRelation':
      return `${String(it['relation']).toLowerCase()}`
    default:
      return `[${String(it['expressionKey'])}]`
  }
}

/** "Allies within 5 squares of you": a Creature.Within list filtered by relation. */
const formatNearby = (list: unknown, plural: boolean, context?: Context): { noun: string; where: string } | null => {
  const filtered = record(list)
  const within = filtered['expressionKey'] === 'Array.Filter' ? record(filtered['list']) : null
  const relation = within?.['expressionKey'] === 'Creature.Within' ? record(record(filtered['predicate'])['body']) : null
  if (relation?.['expressionKey'] !== 'Creature.IsRelation') {
    return null
  }

  const range = within!['range'] as Expression<number>
  const distance = Objects.isNil(context) ? formatExpression(range) : formatDistance(range, context)
  return {
    noun: relationNoun([relation['relation'] as ActionRelation], plural, 'you'),
    where: `within ${distance} of ${creatureName(within!['creature'] as ActionRole, context)}`,
  }
}

const formatWithin = (range: ActionRange, context: Context, measuredFrom = ''): string => {
  return range === UnlimitedRange
    ? ''
    : range === TouchRange
    ? ` within reach${measuredFrom}`
    : ` within ${formatDistance(range, context)}${measuredFrom}`
}

const formatDistance = (range: Expression<number>, context: Context): string => {
  const [singular, plural] = context.vocabulary.rangeUnit
  return `${formatExpression(range)} ${range === 1 ? singular : plural}`
}

const formatSize = (size: Expression<number>, context: Context): string => {
  return `${formatExpression(size)}-${context.vocabulary.rangeUnit[0]}`
}

const formatArea = (area: Area, context: Context): string => {
  switch (area.type) {
    case AreaShape.Sphere:
      return `${formatSize(area.radius, context)} burst`
    case AreaShape.Cone:
      return `${formatSize(area.length, context)} cone`
    case AreaShape.Cube:
      return `${formatSize(area.size, context)} cube`
    default:
      return area.type
  }
}

const creatureName = (creature: ActionRole, context?: Context): string => {
  switch (creature) {
    case ActionRole.Self:
      return 'you'
    case ActionRole.Target:
      return 'the target'
    case ActionRole.Subject:
      return 'the triggering creature'
    case ActionRole.Object:
      return context?.object ?? 'the creature it targeted'
    case ActionRole.Bearer:
      return context?.bearer ?? 'the affected creature'
    case ActionRole.Creator:
      return 'its creator'
  }
}

const relationNoun = (relations: Array<ActionRelation> | undefined, plural: boolean, origin: string): string => {
  const targets = relations ?? [ActionRelation.Ally, ActionRelation.Enemy]
  const has = (relation: ActionRelation) => targets.includes(relation)
  const others =
    has(ActionRelation.Ally) && has(ActionRelation.Enemy)
      ? plural
        ? 'creatures'
        : 'creature'
      : has(ActionRelation.Ally)
      ? plural
        ? 'allies'
        : 'ally'
      : plural
      ? 'enemies'
      : 'enemy'
  if (!has(ActionRelation.Ally) && !has(ActionRelation.Enemy)) {
    return origin === 'you' ? 'yourself' : origin
  }

  return has(ActionRelation.Origin)
    ? `${origin === 'you' ? 'you' : origin} or ${plural ? '' : others.endsWith('creature') ? 'one ' : 'an '}${others}`
    : others
}

const typeNoun = (type: TargetType, plural: boolean): string => {
  return `${type.toLowerCase()}${plural ? 's' : ''}`
}

const selectionNoun = (selection: ActionSelection, plural: boolean, origin: string): string => {
  return selection.types
    .map((type) => (type === TargetType.Creature ? relationNoun(selection.targets, plural, origin) : typeNoun(type, plural)))
    .join(' or ')
}

const selectedType = (selection: ActionSelection): string | null => {
  return selection.types.includes(TargetType.Creature) ? null : selection.types.map((it) => typeNoun(it, false)).join(' or ')
}

const describeArea = (selection: ActionZone, context: Context): string => {
  const origin = Objects.isNil(selection.from) ? context.current : creatureName(selection.from, context)
  const measuredFrom = origin === 'you' ? '' : ` of ${origin}`
  const within = Objects.isNil(selection.range) ? '' : formatWithin(selection.range, context, measuredFrom)
  if (Objects.isNil(selection.area)) {
    return `a point${within}`
  }

  const size = formatArea(selection.area, context)
  return `a ${size} centered on a point${within}`
}

const describeZone = (zone: ActionZone, context: Context, depth: number): Array<string> => {
  const name = zone.name ?? 'the zone'
  const inner: Context = { ...context, current: 'a creature in it', condition: name, bearer: name, currentIsPlace: false }
  const isLasting = (it: ActionEffect): it is ActionCondition | ActionConditionReference =>
    (it.type === ActionEffectType.Condition || it.type === ActionEffectType.ConditionReference) && Objects.isNil(it.duration)
  const lasting = zone.ongoingEffects.filter(isLasting)
  const recurring = zone.ongoingEffects.filter((it) => !isLasting(it))
  return [
    `${indent(depth)}Creates ${name} in ${describeArea(zone, context)}${describeDuration(zone.duration, context)}.`,
    ...(zone.tags.length === 0 ? [] : [`${indent(depth + 1)}${name} is ${zone.tags.map(named).join(' and ')}.`]),
    ...describeZoneEffects(zone.immediateEffects, `When it appears, against each creature in ${name}:`, name, context, depth),
    ...(lasting.length === 0
      ? []
      : [`${indent(depth + 1)}Creatures in ${name} are ${lasting.map((it) => conditionName(it.condition)).join(' and ')}.`]),
    ...describeZoneEffects(recurring, `Ongoing, against each creature in ${name}:`, name, context, depth),
    ...describeZoneEffects(zone.endEffects, `When it ends, against each creature in ${name}:`, name, context, depth),
    ...[...zone.actions, ...upkeepActions(zone.duration)].flatMap((it) => describeAction(it, inner, depth + 1)),
  ]
}

const describeConjure = (conjuration: ActionConjure, context: Context, depth: number): Array<string> => {
  const { name, characteristics, effects, actions } = conjuration.creature
  const origin = Objects.isNil(conjuration.from) ? context.current : creatureName(conjuration.from, context)
  const within = Objects.isNil(conjuration.range) ? '' : formatWithin(conjuration.range, context, origin === 'you' ? '' : ` of ${origin}`)
  const stats = Object.entries(characteristics).map(
    ([reference, value]) => `${formatExpression(value as Expression<number>, context)} ${referenceName(reference)}`
  )
  const inner: Context = { ...context, current: name, bearer: name, currentIsPlace: false }
  return [
    `${indent(depth)}Conjures ${name} in an unoccupied space${within}${describeDuration(conjuration.duration, context)}.`,
    ...(stats.length === 0 ? [] : [`${indent(depth + 1)}${name} has ${stats.join(', ')}.`]),
    ...effects.filter(isPassive).map((it) => `${indent(depth + 1)}${describePassive(it)}`),
    ...(conjuration.onCreate.length === 0
      ? []
      : [`${indent(depth + 1)}When it appears:`, ...describeEffects(conjuration.onCreate, inner, depth + 2)]),
    ...[...actions, ...upkeepActions(conjuration.duration)].flatMap((it) => describeAction(it, inner, depth + 1)),
  ]
}

const describeZoneEffects = (effects: Array<ActionEffect>, header: string, name: string, context: Context, depth: number): Array<string> => {
  return [
    ...(effects.some((it) => it.type !== ActionEffectType.Select) ? [`${indent(depth + 1)}${header}`] : []),
    ...effects.flatMap((it) =>
      it.type === ActionEffectType.Select
        ? describeEffect(it, { ...context, current: name, currentIsPlace: true }, depth + 1)
        : describeEffect(it, { ...context, current: 'each of them', currentIsPlace: false }, depth + 2)
    ),
  ]
}

const usesAttack = (effects: Array<ActionEffect>): boolean => {
  return effects.some(
    (it) =>
      it.type === ActionEffectType.UseAttack ||
      (it.type === ActionEffectType.WithAttack && usesAttack(it.effects)) ||
      (it.type === ActionEffectType.Choose && it.options.some((option) => usesAttack(option.effects)))
  )
}

const describeSelection = (selection: ActionSelection, context: Context): string => {
  const origin = Objects.isNil(selection.from) ? context.current : creatureName(selection.from, context)
  const tags = selection.filter.length === 0 ? '' : ` that is ${selection.filter.map(named).join(' and ')}`

  if (Objects.isNil(selection.range) && Objects.isNil(selection.area)) {
    if (Objects.isNil(selection.from) && context.currentIsPlace) {
      return `each creature in ${context.current}`
    }

    if (Objects.isPresent(selection.from)) {
      return `${creatureName(selection.from, context)}${
        selection.filter.length === 0 ? '' : `, if it is ${selection.filter.map(named).join(' and ')}`
      }`
    }

    if (usesAttack(selection.effects)) {
      const count = selection.count ?? 1
      const noun = (plural: boolean) => selectionNoun(selection, plural, origin)
      const quantity =
        count === AnyNumber ? `any number of ${noun(true)}` : count === 1 ? `one ${noun(false)}` : `up to ${formatExpression(count)} ${noun(true)}`
      const repeats = selection.repeats ? ' (the same creature can be chosen more than once)' : ''
      return `${quantity} within range${tags}${repeats}`
    }

    return context.current
  }

  const measuredFrom = origin === 'you' ? '' : ` of ${origin}`
  const only = selection.previous === PreviousTargets.Only
  if (Objects.isPresent(selection.area)) {
    const size = formatArea(selection.area, context)
    const placed = Objects.isNil(selection.range)
      ? origin === 'you'
        ? ' around you'
        : ` around ${origin}`
      : formatWithin(selection.range, context, measuredFrom)
    if (Objects.isNil(selection.count)) {
      return `each ${only ? 'target' : selectionNoun(selection, false, origin)}${tags} in a ${size}${placed}`
    }

    const chosen = selection.count === AnyNumber ? 'any number of' : `up to ${formatExpression(selection.count)}`
    return `${chosen} ${only ? 'the targets' : selectionNoun(selection, true, origin)}${tags}${only ? '' : ' of your choice'} in a ${size}${placed}`
  }

  const count = selection.count ?? 1
  const includesOrigin = selection.targets.includes(ActionRelation.Origin)
  const quantity =
    count === AnyNumber
      ? 'any number of'
      : count === 1
      ? includesOrigin
        ? ''
        : selection.targets?.length === 1 && selection.targets[0] === ActionRelation.Ally
        ? 'an'
        : 'one'
      : `up to ${formatExpression(count)}`
  const distinct = selection.previous === PreviousTargets.Exclude ? 'different' : ''
  const repeats = selection.repeats ? ' (the same creature can be chosen more than once)' : ''
  return `${[
    only ? (count === 1 ? 'one of' : quantity === 'any number of' ? quantity : `${quantity} of`) : quantity,
    distinct,
    only ? 'the targets' : selectionNoun(selection, count !== 1, origin),
  ]
    .filter((it) => it !== '')
    .join(' ')}${tags}${formatWithin(selection.range!, context, measuredFrom)}${repeats}`
}

const describeFilter = (filter: ActionFilterProps, attack: boolean): string => {
  const groups = filter.tags ?? []
  const alternatives = (group: Array<{ name: string }>): string => {
    const names = group.map(named)
    const list = names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`
    return groups.length > 1 && names.length > 1 ? `(${list})` : list
  }
  const tags = groups.map((group) => (Array.isArray(group) ? alternatives(group) : named(group)))
  return `a ${[...tags, attack ? 'attack' : 'action'].join(' ')}`
}

const plural = (amount: Expression<number>, unit: string): string => {
  return `${formatExpression(amount)} ${amount === 1 ? unit : `${unit}s`}`
}

const describeDurationPart = (part: ActionDurationPart, context: Context): string => {
  switch (part.type) {
    case ActionDurationType.Rounds: {
      if (Objects.isNil(part.anchor)) {
        return `for ${plural(part.amount, 'round')}`
      }

      const boundary = `the ${part.anchor.boundary === TurnBoundary.TurnStart ? 'start' : 'end'} of ${
        part.anchor.of === ActionRole.Self ? 'your' : 'its'
      }`
      if (part.amount === 0) {
        return `until ${boundary} turn`
      }

      return part.amount === 1 ? `until ${boundary} next turn` : `for ${plural(part.amount, 'round')}, until ${boundary} turn`
    }
    case ActionDurationType.Time:
      return `for ${plural(part.amount, part.unit.toLowerCase())}`
    case ActionDurationType.Until:
      switch (part.unit) {
        case GameTimeUnit.Encounter:
          return 'until the end of the encounter'
        case GameTimeUnit.ShortRest:
          return 'until the next short rest'
        case GameTimeUnit.LongRest:
          return 'until the next long rest'
        default:
          return `until the end of the ${part.unit.toLowerCase()}`
      }
    case ActionDurationType.Unlimited:
      return 'indefinitely'
    case ActionDurationType.While:
      return `while it is ${isConditionDefinition(part.condition) ? `affected by ${conditionName(part.condition)}` : conditionName(part.condition)}`
    case ActionDurationType.Ends: {
      const when = describeTrigger(part.trigger, { ...context, current: context.current === 'you' ? 'you' : 'it' }, true)
      if (Objects.isNil(part.test)) {
        return `until ${when}`
      }

      const { offense, defense, defenderRolls } = part.test
      return defenderRolls
        ? `until it succeeds on a ${named(defense)} save against your ${named(offense)}, made when ${when}`
        : `until it beats your ${named(offense)} with its ${named(defense)}, made when ${when}`
    }
    case ActionDurationType.Upkeep:
      return `until the end of your next turn, extended each time you use ${part.action.name ?? 'its upkeep action'}`
    case ActionDurationType.Tagged:
      return `(${part.tag.name.toLowerCase()})`
  }
}

const upkeepActions = (duration: ActionDuration | null): Array<Action> => {
  return (duration ?? []).flatMap((it) => (it.type === ActionDurationType.Upkeep ? [it.action] : []))
}

const describeDuration = (duration: ActionDuration | null, context: Context): string => {
  if (Objects.isNil(duration)) {
    return ''
  }

  const upkept = duration.some((it) => it.type === ActionDurationType.Upkeep)
  const isCap = (it: ActionDurationPart) => upkept && it.type === ActionDurationType.Time
  const timed = duration.filter((it) => it.type !== ActionDurationType.Tagged && !isCap(it)).map((it) => describeDurationPart(it, context))
  const caps = duration.filter(isCap).map((it) => describeDurationPart(it, context).replace(/^for /, 'for up to '))
  const tagged = duration.filter((it) => it.type === ActionDurationType.Tagged).map((it) => describeDurationPart(it, context))
  return [[timed.join(' or '), ...caps].filter((it) => it !== '').join(', '), ...tagged]
    .filter((it) => it !== '')
    .map((it) => ` ${it}`)
    .join('')
}

const describeOverrideDamage = ({ dice, potency, factor }: ActionOverrides, context: Context): string | null => {
  const scaled = Objects.isNil(factor) ? '' : factor === 0.5 ? 'half of ' : `${formatExpression(factor)}× `
  if (Objects.isNil(dice) && Objects.isNil(potency)) {
    return Objects.isNil(factor) ? null : `${subject(context, 'takes', 'take')} ${scaled}its usual damage.`
  }

  const rolled = Objects.isNil(dice) ? 'ability damage dice' : `${formatExpression(dice)}× ability damage dice`
  const amount = `${rolled} + ${potency ? referenceName(potency.id) : 'its usual modifier'}`
  return `${subject(context, 'takes', 'take')} ${scaled}${Objects.isNil(factor) ? amount : `(${amount})`} damage.`
}

const BaseOutcomes: Vocabulary['additionalOutcomes'] = [
  { outcome: 'success', label: 'Success', opposite: 'failure' },
  { outcome: 'failure', label: 'Failure', opposite: 'success' },
]

const withHit = (lines: Array<string>, hit: string | null, depth: number, save = false): Array<string> => {
  if (Objects.isNil(hit)) {
    return lines
  }

  const label = `**${BaseOutcomes[save ? 1 : 0]!.label}:**`
  const extra = lines.find((it) => it.trimStart().startsWith(label))
  const merged = `${indent(depth)}${label} ${hit}${Objects.isNil(extra) ? '' : ` ${extra.trim().replace(`${label} `, '')}`}`
  const rest = lines.filter((it) => it !== extra)
  const before = save ? rest.findIndex((it) => it.trimStart().startsWith(`**${BaseOutcomes[0]!.label}:**`)) + 1 : 0
  return [...rest.slice(0, before), merged, ...rest.slice(before)]
}

const describeOutcomes = ({ outcomes }: ActionOutcomes, context: Context, depth: number, save = false): Array<string> => {
  return [...BaseOutcomes, ...context.vocabulary.additionalOutcomes].flatMap(({ outcome, label, opposite }) => {
    const effects = outcomes[save ? opposite : outcome] ?? []
    return effects.length === 0 ? [] : [`${indent(depth)}**${label}:** ${inline(effects, context, depth)}`]
  })
}

const indent = (depth: number): string => {
  return '  '.repeat(depth)
}

const subject = (context: Context, verb: string, youVerb: string): string => {
  return `${Strings.capitalize(context.current)} ${context.current === 'you' ? youVerb : verb}`
}

const possessive = (context: Context): string => {
  return context.current === 'you' ? 'Your' : `${Strings.capitalize(context.current)}'s`
}

const units = (count: number, name: string): string => {
  return `${count} ${count === 1 && name.endsWith('s') ? name.slice(0, -1) : name}`
}

/** Reads the usual shapes (cost − N, max(floor, cost − N)) as "costs N fewer X (minimum floor)". */
const describeSetCost = (name: string, amount: Expression<number>, context: Context): string => {
  const isCost = (it: unknown) => record(it)['expressionKey'] === 'Variable' && record(it)['name'] === 'action-cost'
  const shift = (it: unknown): number | null => {
    const operands = (record(it)['operands'] as Array<unknown> | undefined) ?? []
    const delta = operands.find((operand) => !isCost(operand))
    return record(it)['expressionKey'] === 'Numeric.Sum' && operands.length === 2 && operands.some(isCost) && Maths.isNumber(delta) ? delta : null
  }
  const change = (delta: number) => {
    const [count, ...unit] = units(Math.abs(delta), name).split(' ')
    return `costs ${count} ${delta < 0 ? 'fewer' : 'more'} ${unit.join(' ')}`
  }

  const direct = shift(amount)
  if (Objects.isPresent(direct)) {
    return `The triggering action ${change(direct)}.`
  }

  const operands = (record(amount)['operands'] as Array<unknown> | undefined) ?? []
  const bound = operands.find(Maths.isNumber)
  const inner = operands.map(shift).find(Objects.isPresent)
  if (record(amount)['expressionKey'] === 'Numeric.Max' && operands.length === 2 && Maths.isNumber(bound) && Objects.isPresent(inner)) {
    return `The triggering action ${change(inner)} (minimum ${bound}).`
  }

  return `The triggering action's ${name} cost becomes ${formatExpression(amount, context)}.`
}

const describeEffects = (effects: Array<ActionEffect>, context: Context, depth: number): Array<string> => {
  return effects.flatMap((effect, index) => {
    const lines = describeEffect(effect, context, depth)
    return index === 0 ? lines.map((it, at) => (at === 0 ? it.replace('Then, against', 'Against') : it)) : lines
  })
}

const inline = (effects: Array<ActionEffect>, context: Context, depth: number): string => {
  const lines = describeEffects(effects, context, depth + 1)
  const [first = '', ...rest] = lines
  return [first.trim(), ...rest].join('\n')
}

const describeEffect = (effect: ActionEffect, outer: Context, depth: number): Array<string> => {
  const resets =
    effect.type === ActionEffectType.Select ||
    effect.type === ActionEffectType.Zone ||
    effect.type === ActionEffectType.Conjure ||
    effect.type === ActionEffectType.Condition ||
    effect.type === ActionEffectType.ConditionReference
  const context = resets ? { ...outer, extraDamage: false } : outer
  const line = (text: string) => [`${indent(depth)}${text}`]
  switch (effect.type) {
    case ActionEffectType.Test:
      return effect.defenderRolls
        ? [
            `${indent(depth)}**${named(effect.defense)} save** against your ${named(effect.offense)}`,
            ...describeOutcomes(effect, context, depth, true),
          ]
        : [
            `${indent(depth)}${describeAttack(effect, context)}${
              Objects.isNil(effect.against) ? '' : ` of ${creatureName(effect.against, context)}`
            }`,
            ...describeOutcomes(effect, context, depth),
          ]
    case ActionEffectType.UseAttack: {
      const actor = Objects.isNil(effect.by) ? 'You make' : `${Strings.capitalize(creatureName(effect.by, context))} makes`
      const against = effect.by === ActionRole.Target ? '' : ` against ${context.current}`
      const { offense, defense, attackBonus, damageBonus, range } = effect.overrides
      const outcomeContext = {
        ...(effect.by === ActionRole.Target ? { ...context, current: 'the creature it attacks' } : context),
        extraDamage: true,
      }
      return [
        `${indent(depth)}${actor} ${describeFilter(effect.filter, true)}${against}${
          Objects.isNil(range) ? '' : `, with a range of ${formatDistance(range, context)}`
        }${
          Objects.isNil(damageBonus)
            ? ''
            : `, adding ${Objects.isPresent(effect.by) && record(damageBonus)['expressionKey'] === 'Variable' ? 'your ' : ''}${formatExpression(
                damageBonus,
                context
              )} to its damage`
        }.`,
        ...(Objects.isPresent(offense) || Objects.isPresent(defense) || Objects.isPresent(attackBonus) || Objects.isPresent(effect.overrides.roll)
          ? [`${indent(depth)}${describeAttack(effect.overrides, context)}`]
          : []),
        ...withHit(describeOutcomes(effect, outcomeContext, depth), describeOverrideDamage(effect.overrides, outcomeContext), depth),
      ]
    }
    case ActionEffectType.WithAttack: {
      const attack = describeFilter(effect.filter, true)
      return effect.expend
        ? [line(`You expend ${attack}.`)[0]!, ...describeEffects(effect.effects, { ...context, attack: attack.replace(/^a /, 'that ') }, depth)]
        : describeEffects(effect.effects, { ...context, attack: attack.replace(/^a /, 'your ') }, depth)
    }
    case ActionEffectType.Select: {
      const single = Objects.isPresent(effect.from) && Objects.isNil(effect.range) && Objects.isNil(effect.area)
      if (single) {
        return describeEffects(effect.effects, { ...context, current: creatureName(effect.from!, context), currentIsPlace: false }, depth)
      }

      const [choice] = effect.effects
      if (
        effect.effects.length === 1 &&
        choice?.type === ActionEffectType.Choose &&
        choice.by === ActionRole.Target &&
        Objects.isNil(effect.count) &&
        Objects.isNil(effect.area)
      ) {
        const chooser = { ...context, current: describeSelection(effect, context), currentIsPlace: false }
        return describeChoice(choice, chooser, depth, (effects, at) =>
          describeEffects(effects, { ...context, current: 'it', currentIsPlace: false }, at)
        )
      }

      return [
        `${indent(depth)}Then, against ${describeSelection(effect, context)}:`,
        ...describeEffects(
          effect.effects,
          {
            ...context,
            current: Objects.isNil(effect.count) && Objects.isNil(effect.area) ? `that ${selectedType(effect) ?? 'creature'}` : 'each of them',
            currentIsPlace: false,
          },
          depth + 1
        ),
      ]
    }
    case ActionEffectType.Zone:
      return describeZone(effect, context, depth)
    case ActionEffectType.Conjure:
      return describeConjure(effect, context, depth)
    case ActionEffectType.Damage: {
      const typed = Objects.isPresent(effect.damageType) && Objects.isNil(record(effect.damageType)['expressionKey'])
      const type = typed ? `${named(effect.damageType as DamageType)} ` : ''
      const ofType = Objects.isPresent(effect.damageType) && !typed ? `, of ${formatExpression(effect.damageType, context)}` : ''
      const extra = context.extraDamage && !JSON.stringify(effect.amount).includes('"test-damage"')
      const computed =
        String(record(effect.amount)['expressionKey'] ?? '').startsWith('Creature.') || /"attack-damage(-dice)?"/.test(JSON.stringify(effect.amount))
      return line(
        computed
          ? `${subject(context, 'takes', 'take')} ${extra ? 'extra ' : ''}${type}damage equal to ${formatExpression(
              effect.amount,
              context
            )}${ofType}.`
          : `${subject(context, 'takes', 'take')} ${extra ? 'an extra ' : ''}${formatExpression(effect.amount, context)} ${type}damage${ofType}.`
      )
    }
    case ActionEffectType.GainResource:
      return line(`${subject(context, 'gains', 'gain')} ${formatExpression(effect.amount, context)} ${effect.resource.name.toLowerCase()}.`)
    case ActionEffectType.LoseResource:
      return line(`${subject(context, 'loses', 'lose')} ${formatExpression(effect.amount, context)} ${effect.resource.name.toLowerCase()}.`)
    case ActionEffectType.Move: {
      const mover = context.current === 'you' ? `You ${effect.movement.toLowerCase()}` : `${Strings.capitalize(effect.movement)} ${context.current}`
      const distance = Objects.isNil(effect.distance)
        ? null
        : `${context.current === 'you' && record(effect.distance)['expressionKey'] === 'Variable' ? 'your ' : ''}${formatDistance(
            effect.distance,
            context
          )}`
      const within = Objects.isNil(effect.destination)
        ? null
        : `within ${formatDistance(effect.destination.within, context)} of ${creatureName(effect.destination.of, context)}`
      const where = Objects.isNil(distance)
        ? `to a space ${within ?? 'anywhere'}`
        : Objects.isNil(within)
        ? distance
        : `up to ${distance}, ending ${within}`
      return line(`${mover} ${where}.`)
    }
    case ActionEffectType.ConditionReference: {
      const duration = effect.duration ?? getConditionDefinition(effect.condition).duration
      return line(`${subject(context, 'is', 'are')} affected by ${conditionName(effect.condition)}${describeDuration(duration, context)}.`)
    }
    case ActionEffectType.Condition: {
      const name = conditionName(effect.condition)
      return [
        `${indent(depth)}${subject(context, 'is', 'are')} ${Strings.isString(effect.condition) ? `affected by ${name}` : name}${describeStacks(
          effect.stacks,
          context
        )}${describeDuration(effect.duration, context)}.${Objects.isNil(effect.stacks) ? '' : ' It ends early if it has no stacks left.'}`,
        ...describeConditionBody(effect, name, context, depth, context.current === 'you' ? 'you' : undefined),
      ]
    }
    case ActionEffectType.Choose:
      return describeChoice(effect, context, depth, (effects, at) => describeEffects(effects, context, at))
    case ActionEffectType.When: {
      const predicate = formatExpression(effect.predicate, { ...context, current: context.current.replace(/^each /, 'a ') })
      const body = describeEffects(effect.effects, { ...context, current: 'it' }, depth + 1)
      if (effect.otherwise.length === 0 && body.length === 1) {
        const text = body[0]!.trim()
        return line(`If ${predicate}, ${text.charAt(0).toLowerCase()}${text.slice(1)}`)
      }

      return [
        `${indent(depth)}If ${predicate}:`,
        ...describeEffects(effect.effects, context, depth + 1),
        ...(effect.otherwise.length === 0 ? [] : [`${indent(depth)}Otherwise:`, ...describeEffects(effect.otherwise, context, depth + 1)]),
      ]
    }
    case ActionEffectType.Modify: {
      const what = effect.what === ModifyTarget.Roll ? 'roll' : 'damage'
      if (Maths.isNumber(effect.amount)) {
        return line(`The triggering ${what} is ${effect.amount < 0 ? 'reduced' : 'increased'} by ${Math.abs(effect.amount)}.`)
      }

      return line(`The triggering ${what} is modified by ${formatExpression(effect.amount, context)}.`)
    }
    case ActionEffectType.SetCost:
      return line(describeSetCost(effect.resource.name, effect.amount, context))
    case ActionEffectType.Redirect:
      return line(`The triggering attack targets ${context.current} instead.`)
    case ActionEffectType.Reroll:
      return line('Reroll the triggering roll and use the new result.')
    case ActionEffectType.Cancel:
      return line('The triggering action has no effect.')
    case ActionEffectType.End:
      return line(
        Objects.isNil(effect.condition)
          ? `${context.condition ?? 'This effect'} ends.`
          : `${possessive(context)} ${conditionName(effect.condition)} ends.`
      )
    case ActionEffectType.Destroy:
      return line(`${Strings.capitalize(context.current)} is destroyed.`)
    case ActionEffectType.Stacks: {
      const removing = Maths.isNumber(effect.amount) && effect.amount < 0
      const amount = Maths.isNumber(effect.amount) ? Math.abs(effect.amount) : effect.amount
      const stacks = `${formatExpression(amount, context)} ${amount === 1 ? 'stack' : 'stacks'}`
      return line(`${removing ? 'Remove' : 'Add'} ${stacks} ${removing ? 'from' : 'to'} ${context.condition ?? 'this effect'}.`)
    }
    case ActionEffectType.TestDuration:
      return line(`${subject(context, 'makes', 'make')} ${effect.tag.test ?? `a test against ${effect.tag.name}`}.`)
    case ActionEffectType.Refund:
      return line('This use is not expended.')
    case ActionEffectType.Descriptive:
      return line(effect.description)
  }
}

const describeParty = (party: TriggerParty | null, fallback: string, context: Context): string => {
  if (Objects.isNil(party)) {
    return fallback
  }

  if (Strings.isString(party)) {
    return creatureName(party, context)
  }

  const anyone = party.targets.length === 3
  const noun = anyone ? 'creature' : relationNoun(party.targets, false, 'you')
  const article = noun.startsWith('you') ? '' : /^[aeiou]/.test(noun) ? 'an ' : 'a '
  const tags = party.filter.length === 0 ? '' : ` that is ${party.filter.map(named).join(' and ')}`
  return `${article}${noun}${tags}${Objects.isNil(party.range) ? '' : formatWithin(party.range, context)}`
}

const describeTrigger = (trigger: ActionTrigger, context: Context, onCondition: boolean): string => {
  const subject = describeParty(trigger.subject, onCondition ? context.current : 'you', context)
  const object = describeParty(trigger.object, 'a creature', context)
  const source = Objects.isNil(trigger.source) ? '' : ` with ${describeFilter(trigger.source, false)}`
  const you = subject === 'you'
  const typeNames = trigger.damageTypes.map((it) => named(it).toLowerCase())
  const damageTypes = typeNames.length <= 1 ? typeNames.join('') : `${typeNames.slice(0, -1).join(', ')} or ${typeNames.at(-1)}`
  const verb = (singular: string, plural: string) => `${subject} ${you ? plural : singular}`
  switch (trigger.event) {
    case TriggerEvent.TurnStart:
      return you ? 'you start your turn' : `${subject} starts its turn`
    case TriggerEvent.TurnEnd:
      return you ? 'you end your turn' : `${subject} ends its turn`
    case TriggerEvent.FailsSave:
      return `${verb('fails', 'fail')} a saving throw against ${context.condition ?? 'this effect'}`
    case TriggerEvent.Attacks:
      return `${verb('attacks', 'attack')} ${object}${source}`
    case TriggerEvent.HitsWithAttack:
      return `${verb('hits', 'hit')} with an attack${source}`
    case TriggerEvent.HitByAttack:
      return `${verb('is', 'are')} hit by an attack${Objects.isNil(trigger.object) ? '' : ` from ${object}`}${source}${
        damageTypes === '' ? '' : ` that deals ${damageTypes} damage`
      }`
    case TriggerEvent.MissedByAttack:
      return `an attack misses ${subject}`
    case TriggerEvent.TakesDamage:
      return `${verb('takes', 'take')} ${damageTypes === '' ? '' : `${damageTypes} `}damage${source}`
    case TriggerEvent.UsesAction:
      return `${verb('uses', 'use')} ${Objects.isNil(trigger.source) ? 'an action' : describeFilter(trigger.source, false)}`
    case TriggerEvent.FailsTest: {
      const tests = trigger.tests.map((it) => named(it).toLowerCase())
      const kind = tests.length === 0 ? 'check' : tests.length === 1 ? tests[0] : `${tests.slice(0, -1).join(', ')} or ${tests.at(-1)}`
      return `${verb('fails', 'fail')} a ${kind}`
    }
  }
}

const describeTriggerLine = (trigger: ActionTrigger, context: Context, depth: number): string => {
  return `${indent(depth)}**Trigger:** ${Strings.capitalize(describeTrigger(trigger, context, Objects.isPresent(context.condition)))}${
    Objects.isNil(trigger.requirement) ? '' : ` · Requirement: ${describeRequirement(trigger.requirement, context)}`
  }`
}

const describeTriggered = (triggered: TriggeredAction, context: Context, depth: number): Array<string> => {
  return [describeTriggerLine(triggered, context, depth), ...describeResolution(triggered, withTriggerObject(triggered, context), depth, true)]
}

/** The other party to a trigger, named for its event: the creature that dealt the damage, not the one it targeted. */
const withTriggerObject = (trigger: ActionTrigger, context: Context): Context => {
  return trigger.event === TriggerEvent.TakesDamage || trigger.event === TriggerEvent.HitByAttack
    ? { ...context, object: trigger.event === TriggerEvent.TakesDamage ? 'the creature that dealt the damage' : 'the attacker' }
    : context
}

const describeRequirement = (requirement: ActionRequirement, context: Context): string => {
  return Strings.isString(requirement) ? requirement : `${Strings.capitalize(formatExpression(requirement, context))}.`
}

const ActionClassNames: Record<ActionClass, string> = {
  [ActionClass.Action]: 'Action',
  [ActionClass.Free]: 'Free Action',
  [ActionClass.Interrupt]: 'Interrupt',
  [ActionClass.Reaction]: 'Reaction',
  [ActionClass.Activity]: 'Activity',
}

/** Name and class in bold, then each cost as a quantity of a pool. A plain action that spends something shows only what it spends. */
const describeHeader = (action: { name: string | null; class: ActionClass; costs: Array<ResourceCostProps> }): string => {
  const costs = action.costs.flatMap(({ cost, resource }) =>
    Objects.isNil(resource)
      ? []
      : [`${formatExpression(cost)} ${cost === 1 && resource.name.endsWith('s') ? resource.name.slice(0, -1) : resource.name}`]
  )
  const showClass = !(action.class === ActionClass.Action && costs.length > 0)
  const bold = [action.name, showClass ? ActionClassNames[action.class] : null].filter(Boolean)
  const [first = '', ...rest] = costs
  return bold.length === 0 ? [`**${first}**`, ...rest].join(' · ') : [`**${bold.join(' · ')}**`, ...costs].join(' · ')
}

const describeAttackAction = (action: AttackAction, context: Context, depth: number): Array<string> => {
  const potency = Objects.isNil(action.potency) ? '' : ` + ${referenceName(action.potency.id)}`
  const damage = `The target takes ${formatExpression(action.dice)}${potency} ${named(action.damageType)} damage.`
  const target: Context = { ...context, current: 'the target', currentIsPlace: false }
  return [
    `${indent(depth)}${describeHeader(action)}`,
    `${indent(depth)}**Target:** One creature${formatWithin(action.range, context)}`,
    action.defenderRolls
      ? `${indent(depth + 1)}**${named(action.defense)} save** against your ${named(action.offense)}`
      : `${indent(depth + 1)}${describeAttack(action, context)}`,
    ...withHit(describeOutcomes(action, target, depth + 1, action.defenderRolls), damage, depth + 1, action.defenderRolls),
    ...describeEffects(action.effects, target, depth + 1),
  ]
}

export const describeAction = (action: Action, context: Context, depth = 0): Array<string> => {
  if (action.type === ActionType.Attack) {
    return describeAttackAction(action, context, depth)
  }

  const lines: Array<string> = [
    `${indent(depth)}${describeHeader(action)}${
      Objects.isNil(action.requirement) ? '' : ` · Requirement: ${describeRequirement(action.requirement, context)}`
    }`,
  ]
  if (Objects.isPresent(action.trigger)) {
    lines.push(describeTriggerLine(action.trigger, context, depth))
  }

  return [...lines, ...describeResolution(action, Objects.isNil(action.trigger) ? context : withTriggerObject(action.trigger, context), depth)]
}

const describeStacks = (stacks: Expression<number> | null, context: Context): string => {
  return Objects.isNil(stacks) ? '' : ` (${formatExpression(stacks, context)} ${stacks === 1 ? 'stack' : 'stacks'})`
}

const describeConditionBody = (
  body: ConditionBody,
  name: string,
  context: Context,
  depth: number,
  bearer = 'the affected creature'
): Array<string> => {
  const inner: Context = {
    ...context,
    current: bearer,
    condition: name,
    bearer,
    currentIsPlace: false,
  }
  return [
    ...body.effects.map((it) => `${indent(depth + 1)}${describePassive(it)}`),
    ...(body.ongoingEffects.length === 0 ? [] : [`${indent(depth + 1)}Ongoing:`, ...describeEffects(body.ongoingEffects, inner, depth + 2)]),
    ...(body.endEffects.length === 0 ? [] : [`${indent(depth + 1)}When it ends:`, ...describeEffects(body.endEffects, inner, depth + 2)]),
    ...body.triggers.flatMap((it) => describeTriggered(it, inner, depth + 1)),
    ...[...body.actions, ...upkeepActions(body.duration)].flatMap((it) => describeAction(it, inner, depth + 1)),
  ]
}

const describeDefinition = (definition: ConditionDefinition, context: Context): Array<string> => {
  const tags = definition.tags.length === 0 ? '' : ` (${definition.tags.map(named).join(', ')})`
  return [
    `**${definition.name}** · Condition${tags}${describeDuration(definition.duration, context)}`,
    ...describeConditionBody(definition, definition.name, context, 0),
  ]
}

type ReferencedDefinition = { definition: ConditionDefinition; potency: string | undefined }

const referencedDefinitions = (
  value: unknown,
  potency: string | undefined = undefined,
  found: Map<string, ReferencedDefinition> = new Map()
): Map<string, ReferencedDefinition> => {
  if (isConditionDefinition(value)) {
    if (!found.has(value.id)) {
      const definition = getConditionDefinition(value)
      found.set(value.id, { definition, potency })
      referencedDefinitions({ ...definition, type: undefined }, potency, found)
    }
  } else if (Array.isArray(value)) {
    value.forEach((it) => referencedDefinitions(it, potency, found))
  } else if (Objects.isObject(value)) {
    const resolution = value as Partial<Resolution>
    const applied = Objects.isPresent(resolution.targeting) && Objects.isPresent(resolution.potency) ? referenceName(resolution.potency.id) : potency
    Object.values(value).forEach((it) => referencedDefinitions(it, applied, found))
  }

  return found
}

const describeChoice = (
  choice: ActionChoice,
  context: Context,
  depth: number,
  describeEffects: (effects: Array<ActionEffect>, depth: number) => Array<string>
): Array<string> => {
  const chooser = Objects.isNil(choice.by)
    ? 'You'
    : Strings.capitalize(choice.by === ActionRole.Target ? context.current : creatureName(choice.by, context))
  if (choice.optional && choice.options.length === 1) {
    const lines = describeEffects(choice.options[0]!.effects, depth)
    const only = lines.length === 1 ? lines[0]!.trim() : null
    if (only?.startsWith(`${chooser} `)) {
      return [`${indent(depth)}${chooser} can ${only.slice(chooser.length + 1)}`]
    }

    return [`${indent(depth)}${chooser} can:`, ...describeEffects(choice.options[0]!.effects, depth + 1)]
  }

  const verb = choice.optional ? 'can choose' : Objects.isNil(choice.by) ? 'choose' : 'chooses'
  return [
    `${indent(depth)}${chooser} ${verb} one:`,
    ...choice.options.flatMap((option) => {
      const [first = '', ...rest] = describeEffects(option.effects, depth + 2)
      const label = Objects.isNil(option.label) ? '' : `**${option.label}:**`
      if (label !== '' && first.trim().startsWith('**Target:**')) {
        return [`${indent(depth + 1)}- ${label}`, first, ...rest]
      }

      return [`${indent(depth + 1)}- ${label === '' ? '' : `${label} `}${first.trim()}`, ...rest]
    }),
  ]
}

const isFixedSelection = (selection: ActionSelection, context: Context): boolean => {
  return (
    Objects.isNil(selection.range) &&
    Objects.isNil(selection.area) &&
    Objects.isNil(selection.count) &&
    selection.filter.length === 0 &&
    (Objects.isPresent(selection.from) || (!context.currentIsPlace && !usesAttack(selection.effects)))
  )
}

const describeTargeting = (targeting: Array<ActionEffect>, context: Context, depth: number, omitFixed = false): Array<string> => {
  return targeting.flatMap((it, index) => {
    const lines = describeTargetingStep(it, context, depth, omitFixed)
    if (index === 0 || lines.length === 0) {
      return lines
    }

    const [first, ...rest] = lines
    const text = first!.trimStart()
    const then = text.startsWith('**') ? text : `${text.charAt(0).toLowerCase()}${text.slice(1)}`
    return [`${indent(depth)}Then, ${then}`, ...rest]
  })
}

const describeTargetingStep = (it: ActionEffect, context: Context, depth: number, omitFixed: boolean): Array<string> => {
  switch (it.type) {
    case ActionEffectType.Zone:
      return describeZone(it, context, depth)
    case ActionEffectType.Conjure:
      return describeConjure(it, context, depth)
    case ActionEffectType.Choose:
      return describeChoice(it, context, depth, (effects, at) => describeTargeting(effects, context, at, omitFixed))
    case ActionEffectType.Select: {
      const target = describeSelection(it, context)
      const many = Objects.isNil(it.count) ? Objects.isPresent(it.area) : it.count !== 1
      const fixed = isFixedSelection(it, context)
      const current =
        fixed || (Objects.isNil(it.range) && Objects.isNil(it.area) && Objects.isPresent(it.from))
          ? target
          : many
          ? 'each target'
          : `the ${selectedType(it) ?? 'target'}`
      const shown = !(fixed && omitFixed)
      return [
        ...(shown ? [`${indent(depth)}**Target:** ${target === 'you' ? 'Self' : Strings.capitalize(target)}`] : []),
        ...it.effects.flatMap((effect) => describeEffect(effect, { ...context, current, currentIsPlace: false }, shown ? depth + 1 : depth)),
      ]
    }
    default:
      return describeEffect(it, context, depth)
  }
}

const describeResolution = (resolution: Resolution, context: Context, depth: number, omitFixed = false): Array<string> => {
  const inner = Objects.isNil(resolution.potency) ? context : { ...context, potency: referenceName(resolution.potency.id) }
  return describeTargeting(resolution.targeting, inner, depth, omitFixed).filter((it) => it.trim() !== '')
}

const vocabularyFor = (name: string): Vocabulary => {
  return name.includes('(4e)') ? Dnd4e : name.includes('(PF2e)') ? Pf2e : KhydrianDrift
}

export const describeExample = (example: (typeof Examples)[number]): string => {
  const context: Context = { vocabulary: vocabularyFor(example.name), current: 'you' }
  return [
    `## ${example.name}`,
    '',
    ...(example.triggers ?? []).flatMap((it) => [...describeTriggered(it, context, 0), '']),
    ...(example.actions ?? []).flatMap((action) => [
      ...describeAction(action.costs.length === 0 ? { ...action, costs: example.costs ?? [] } : action, context),
      '',
    ]),
    ...[...referencedDefinitions(example).values()].flatMap(({ definition, potency }) => [
      ...describeDefinition(definition, { ...context, potency }),
      '',
    ]),
  ].join('\n')
}

if (process.argv[1]?.endsWith('describe.ts')) {
  console.log(Examples.map(describeExample).join('\n'))
}
