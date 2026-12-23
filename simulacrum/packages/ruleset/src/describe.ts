import { NumberOrInfinity } from '@bessemer/cornerstone/math'
import { Ruleset, RulesetVocabulary } from '@simulacrum/ruleset/ruleset'
import { Ability } from '@simulacrum/ruleset/ability'
import * as CharacterValues from '@simulacrum/ruleset/character-value'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Area, AreaShape } from '@simulacrum/ruleset/targeting'
import { ResourceCostProps } from '@simulacrum/ruleset/resource-pool'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { Potency } from '@simulacrum/ruleset/damage'
import {
  AbilityEffect,
  CharacterEffect,
  CharacterEffectTypeEnum,
  GainLoadoutSlotEffect,
  ModifyActionEffectCharacterEffect,
  ModifyResourcePoolEffect,
} from '@simulacrum/ruleset/character-effect'
import { Modifier } from '@simulacrum/ruleset/attribute'
import { Arrays, Maths, Objects, Patches, Strings } from '@bessemer/cornerstone'
import { CombinabilityType } from '@bessemer/cornerstone/combinable'
import {
  ArrayExpressions,
  Expression,
  ExpressionBuilders,
  Expressions,
  NumericExpressions,
  RandomExpressions,
} from '@bessemer/cornerstone/expression'
import { ExpressionMapper } from '@bessemer/cornerstone/expression/expression-mapper'
import {
  AndExpression,
  ContainsExpression,
  EqualsExpression,
  GreaterThanExpression,
  GreaterThanOrEqualExpression,
  ConditionalExpression,
  DescriptiveExpression,
  LessThanExpression,
  LessThanOrEqualExpression,
  ListExpression,
  NotExpression,
  OrExpression,
  VariableExpression,
} from '@bessemer/cornerstone/expression/core-expression'
import { PatchType } from '@bessemer/cornerstone/patch'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { RichTextJson } from '@bessemer/cornerstone/rich-text'
import {
  Action,
  ActionChoice,
  ActionCondition,
  ActionConditionReference,
  ActionConjure,
  ActionCost,
  ActionEffect,
  ActionEffectType,
  ActionEnd,
  ActionFilterProps,
  ActionOutcomeDefinition,
  ActionOutcomes,
  ActionOverrides,
  ActionRange,
  ActionRelation,
  ActionRequirement,
  ActionRole,
  ActionSelection,
  ActionTrigger,
  ActionType,
  ActionZone,
  AmountExpression,
  AttackAction,
  AttackDamage,
  AttackDamageDice,
  AttackDamageType,
  ConditionBody,
  ConditionDamageExpression,
  ConditionDefinition,
  ConditionDefinitions,
  ConditionIdentity,
  ConditionsExpression,
  ConditionStacks,
  CreaturesWithinExpression,
  DistanceExpression,
  getConditionDefinition,
  HasConditionExpression,
  HasTagExpression,
  isConditionDefinition,
  IsConditionExpression,
  IsRelationExpression,
  ModifyTarget,
  OngoingDamageExpression,
  PreviousTargets,
  Resolution,
  TargetType,
  TestDamage,
  TestDie,
  TotalExpression,
  TouchRange,
  ResourceAmountExpression,
  TriggeredAction,
  TriggeringDamage,
  TriggerEvent,
  TriggerParty,
  TurnBoundary,
} from '@simulacrum/ruleset/action'
import { ActionDuration, ActionDurationPart, ActionDurationType } from '@simulacrum/ruleset/action-duration'

// ---------------------------------------------------------------------------------------------------------------------
// Subjects: who a line is about, and the grammar that follows from it

/** Who the current line is about. Verbs and possessives follow from it rather than from its wording. */
type Subject = {
  /** How it is named mid-sentence: "you", "the target", "each of them". */
  text: string
  you: boolean
  /** How it reads in a condition: "a target" for "each target". */
  indefinite: string
}

const You: Subject = { text: 'you', you: true, indefinite: 'you' }

const one = (text: string): Subject => {
  return { text, you: false, indefinite: text }
}

const each = (noun: string): Subject => {
  return { text: `each ${noun}`, you: false, indefinite: `a ${noun}` }
}

/** "You take" / "The target takes". */
const says = (subject: Subject, verb: string, youVerb: string): string => {
  return `${Strings.capitalize(subject.text)} ${subject.you ? youVerb : verb}`
}

const possessive = (subject: Subject): string => {
  return subject.you ? 'Your' : `${Strings.capitalize(subject.text)}'s`
}

// ---------------------------------------------------------------------------------------------------------------------
// Scope: what the text being described is nested in

type Scope = {
  vocabulary: RulesetVocabulary
  /** A creature's evaluated condition definitions, used in place of the shared ones. */
  conditions: ConditionDefinitions
  subject: Subject
  /** The subject is a place (a zone), so a selection with no range takes the creatures in it. */
  place: boolean
  /** Damage in a used attack's outcomes adds to the attack's own. */
  extraDamage: boolean
  potency?: string
  /** The enclosing condition or zone, and the creature or place it is on. */
  condition?: string
  bearer?: string
  /** The other party to a trigger, named for its event. */
  object?: string
  /** The attack chosen by an enclosing withAttack: "your Melee Weapon attack". */
  attack?: string
}

const rootScope = (vocabulary: RulesetVocabulary, conditions: ConditionDefinitions): Scope => {
  return { vocabulary, conditions, subject: You, place: false, extraDamage: false }
}

const roleSubject = (role: ActionRole, scope: Scope | null): Subject => {
  switch (role) {
    case ActionRole.Self:
      return You
    case ActionRole.Target:
      return one('the target')
    case ActionRole.Subject:
      return one('the triggering creature')
    case ActionRole.Object:
      return one(scope?.object ?? 'the creature it targeted')
    case ActionRole.Bearer:
      return one(scope?.bearer ?? 'the affected creature')
    case ActionRole.Creator:
      return one('its creator')
  }
}

const roleName = (role: ActionRole, scope: Scope | null): string => {
  return roleSubject(role, scope).text
}

/** Who a check like hasTag is about: the current creature, or a role. */
const checkedName = (role: ActionRole, scope: Scope | null): string => {
  return role === ActionRole.Target ? scope?.subject.text ?? 'the target' : roleName(role, scope)
}

// ---------------------------------------------------------------------------------------------------------------------
// Lines: built as data, rendered once at the end

type Line = {
  depth: number
  /** Bold label before the text: Target, Trigger, Success. */
  label?: string
  /** Words before the label: "Then, " in "Then, **Target:** ...". */
  lead?: string
  text: string
}

const line = (depth: number, text: string, label?: string): Line => {
  return Objects.isNil(label) ? { depth, text } : { depth, text, label }
}

const body = (it: Line): string => {
  return `${it.lead ?? ''}${Objects.isNil(it.label) ? '' : `**${it.label}:** `}${it.text}`
}

const render = (lines: Array<Line>): string => {
  return lines.map((it) => `${'  '.repeat(it.depth)}${body(it)}`).join('\n')
}

/** Joins a lead onto a line: before its label, or into its sentence ("Then, creates ..."). */
const withLead = (it: Line, lead: string): Line => {
  return Objects.isPresent(it.label) ? { ...it, lead } : { ...it, text: `${lead}${it.text.charAt(0).toLowerCase()}${it.text.slice(1)}` }
}

// ---------------------------------------------------------------------------------------------------------------------
// Names and small formatters

const named = (entity: { name: string } | string): string => {
  return Strings.isString(entity) ? entity : entity.name
}

const referenceName = (reference: string): string => {
  return Strings.titleCase((reference.split(/[:/]/).pop() ?? reference).replace(/-/g, ' '))
}

const conditionName = (condition: ConditionIdentity): string => {
  return isConditionDefinition(condition) ? getConditionDefinition(condition).name : named(condition)
}

const list = (items: Array<string>, conjunction = 'or'): string => {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} ${conjunction} ${items.at(-1)}`
}

const toPlainText = (node: RichTextJson): string => {
  if (Objects.isPresent(node.text)) {
    return node.text
  }

  return (node.content ?? [])
    .map((it) => (it.type === 'text' ? toPlainText(it) : `${toPlainText(it)} `))
    .join('')
    .trim()
}

// ---------------------------------------------------------------------------------------------------------------------
// Expressions

const variableName = (expression: Expression<unknown>): string | null => {
  return ExpressionBuilders.isType(expression, VariableExpression) ? expression.name : null
}

const isVariable = (expression: Expression<unknown>, variable: Expression<unknown>): boolean => {
  return Objects.isPresent(variableName(expression)) && variableName(expression) === variableName(variable)
}

/** Whether any part of the expression matches. */
const contains = (expression: unknown, matches: (it: Expression<unknown>) => boolean): boolean => {
  if (Array.isArray(expression)) {
    return expression.some((it) => contains(it, matches))
  }

  if (!Objects.isObject(expression)) {
    return false
  }

  return matches(expression as Expression<unknown>) || Object.values(expression).some((it) => contains(it, matches))
}

/** Whether the variable appears anywhere in the expression. */
const mentions = (expression: unknown, variable: Expression<unknown>): boolean => {
  return contains(expression, (it) => isVariable(it, variable))
}

/** An amount worked out from something else, read as "damage equal to X" rather than "X damage". */
const isComputed = (amount: Expression<number>): boolean => {
  return (
    contains(amount, (it) => ExpressionBuilders.isType(it, OngoingDamageExpression) || ExpressionBuilders.isType(it, ResourceAmountExpression)) ||
    [AttackDamage, AttackDamageDice, TriggeringDamage].some((it) => mentions(amount, it))
  )
}

const SpecialVariables: Array<{ variable: Expression<unknown>; name: (scope: Scope | null) => string }> = [
  { variable: Potency, name: (scope) => scope?.potency ?? 'P' },
  { variable: TestDamage, name: () => 'the same' },
  { variable: TestDie, name: () => 'the die' },
  { variable: ActionCost, name: () => 'its current cost' },
  { variable: TriggeringDamage, name: () => 'the triggering damage' },
  { variable: ConditionStacks, name: () => 'stacks' },
  { variable: AttackDamage, name: (scope) => `the damage of ${scope?.attack ?? 'the attack'}` },
  { variable: AttackDamageDice, name: (scope) => `the damage dice of ${scope?.attack ?? 'the attack'}` },
  { variable: AttackDamageType, name: () => 'its damage type' },
]

/** Formats a value that is a number or a variable; anything else formats as an expression. */
const Formatter = new ExpressionMapper<string, Scope | null>((value) => `${value}`)

const formatExpression = (expression: Expression<unknown>, scope: Scope | null = null): string => {
  return Formatter.map(expression, scope)
}

Formatter.register(DescriptiveExpression, ({ description }) => description)

Formatter.register(VariableExpression, ({ name }, _, scope) => {
  const special = SpecialVariables.find((it) => variableName(it.variable) === name)
  return Objects.isPresent(special) ? special.name(scope) : referenceName(name)
})

Formatter.register(RandomExpressions.DiceExpression, ({ count, sides }, map) => `${map(count)}d${sides}`)

const formatBounded = (operands: Array<Expression<number>>, map: (it: Expression<number>) => string, bound: string): string | null => {
  const limit = operands.find((it) => Maths.isNumber(it))
  const value = operands.find((it) => !Maths.isNumber(it))
  return operands.length === 2 && Objects.isPresent(limit) && Objects.isPresent(value) ? `${map(value)} (${bound} ${map(limit)})` : null
}

Formatter.register(
  NumericExpressions.MaxExpression,
  ({ operands }, map) => formatBounded(operands, map, 'minimum') ?? `the highest of ${list(operands.map(map), 'and')}`
)

Formatter.register(
  NumericExpressions.MinExpression,
  ({ operands }, map) => formatBounded(operands, map, 'maximum') ?? `the lowest of ${list(operands.map(map), 'and')}`
)

Formatter.register(NumericExpressions.RoundExpression, ({ value, roundingMode }, map) => {
  const halved = ExpressionBuilders.isType(value, NumericExpressions.MultiplyExpression) && value.operands.length === 2 && value.operands[1] === 0.5
  return `${halved ? `one-half ${map(value.operands[0]!)}` : map(value)}${roundingMode === RoundingMode.Ceiling ? ', rounded up' : ''}`
})

Formatter.register(NumericExpressions.SumExpression, ({ operands }, map) => {
  const [first] = operands
  if (operands.length > 1 && operands.every((it) => map(it) === map(first!))) {
    return `${operands.length}× ${map(first!)}`
  }

  return operands.map(map).join(' + ')
})

Formatter.register(NumericExpressions.MultiplyExpression, ({ operands }, map) => {
  if (operands.includes(-1)) {
    const negated = map(operands.find((it) => it !== -1)!)
    return negated.includes(' ') ? `−(${negated})` : `−${negated}`
  }

  const [amount, factor] = operands
  const plainVariable =
    Objects.isPresent(variableName(amount!)) && ![TestDamage, AttackDamage, AttackDamageDice].some((it) => isVariable(amount!, it))
  if (operands.length === 2 && (factor === 0.5 || factor === 2) && !plainVariable) {
    if (isVariable(amount!, TestDamage)) {
      return factor === 0.5 ? 'half' : 'double'
    }

    const formatted = map(amount!)
    const inner = formatted.includes(' + ') ? `(${formatted})` : formatted
    return factor === 0.5 ? `half of ${inner}` : `2× ${inner}`
  }

  return operands
    .map(map)
    .map((it) => (it.includes(' + ') ? `(${it})` : it))
    .join(' × ')
})

Formatter.register(AmountExpression, ({ dice, potencyMultiplier, bonus }, map, scope) => {
  const potency =
    potencyMultiplier === 0
      ? null
      : potencyMultiplier === 1
      ? scope?.potency ?? 'P'
      : Objects.isNil(scope?.potency)
      ? `${map(potencyMultiplier)}P`
      : `${map(potencyMultiplier)} × ${scope.potency}`
  return Arrays.fromNilable([Objects.isNil(dice) ? null : map(dice), potency, Objects.isNil(bonus) ? null : map(bonus)]).join(' + ')
})

Formatter.register(DistanceExpression, ({ creature }, _, scope) => `the distance to ${roleName(creature, scope)}`)

/** "the target is within 8 squares": a comparison, read as a distance when its left side is one. */
const registerComparison = (definition: typeof LessThanExpression, words: { distance: (distance: string) => string; value: string }): void => {
  Formatter.register(definition, ({ left, right }, map, scope) => {
    if (ExpressionBuilders.isType(left, DistanceExpression)) {
      const range = Objects.isNil(scope) ? map(right) : formatDistance(right as Expression<number>, scope)
      return `${roleName(left.creature, scope)} is ${words.distance(range)}`
    }

    return `${map(left)} is ${words.value} ${map(right)}`
  })
}

registerComparison(LessThanExpression, { distance: (it) => `closer than ${it}`, value: 'less than' })
registerComparison(LessThanOrEqualExpression, { distance: (it) => `within ${it}`, value: 'at most' })
registerComparison(GreaterThanExpression, { distance: (it) => `farther than ${it}`, value: 'more than' })
registerComparison(GreaterThanOrEqualExpression, { distance: (it) => `at least ${it} away`, value: 'at least' })

Formatter.register(AndExpression, ({ operands }, map) => operands.map(map).join(' and '))

Formatter.register(OrExpression, ({ operands }, map) => operands.map(map).join(' or '))

Formatter.register(NotExpression, ({ value }, map) => `not (${map(value)})`)

Formatter.register(ContainsExpression, ({ collection, operands }, map) => {
  const items = ExpressionBuilders.isType(operands, ListExpression) ? operands.items.map((it) => referenceName(`${it}`)) : [map(operands)]
  return `${map(collection)} include ${list(items, 'and')}`
})

Formatter.register(ResourceAmountExpression, ({ creature, resource }, _, scope) => {
  const name = checkedName(creature, scope)
  const owner = name === scope?.subject.text ? (scope.subject.you ? 'your' : 'its') : `${name}'s`
  return `${owner} ${referenceName(resource)}`
})

Formatter.register(TotalExpression, ({ rolls }, map) => `the total of ${map(rolls)}`)

Formatter.register(ArrayExpressions.MapExpression, ({ list, mapper }, map) => `${map(mapper.body)} of ${map(list)}`)

Formatter.register(ArrayExpressions.FilterExpression, ({ list, predicate }, map) => `${map(list)} that are ${map(predicate.body)}`)

Formatter.register(ConditionsExpression, ({ creature }, _, scope) => `the conditions on ${roleName(creature, scope)}`)

Formatter.register(IsConditionExpression, ({ condition }) => referenceName(condition))

Formatter.register(
  OngoingDamageExpression,
  ({ creature, condition }, _, scope) => `the total ongoing damage of ${checkedName(creature, scope)}'s ${referenceName(condition)} conditions`
)

Formatter.register(ConditionDamageExpression, () => 'the damage')

Formatter.register(EqualsExpression, ({ operands }, map, scope) => {
  const [left, right] = ExpressionBuilders.isType(operands, ListExpression) ? operands.items : []
  const nearby = ExpressionBuilders.isType(left!, ArrayExpressions.LengthExpression) && right === 0 ? formatNearby(left.list, false, scope) : null
  if (Objects.isPresent(nearby)) {
    return `no ${nearby.noun} is ${nearby.where}`
  }

  return `${map(left!)} is ${map(right!)}`
})

Formatter.register(ArrayExpressions.LengthExpression, ({ list }, map, scope) => {
  const nearby = formatNearby(list, true, scope)
  return Objects.isPresent(nearby) ? `the number of ${nearby.noun} ${nearby.where}` : `the number of ${map(list)}`
})

Formatter.register(CreaturesWithinExpression, ({ creature, range }, map, scope) => `creatures within ${map(range)} of ${roleName(creature, scope)}`)

Formatter.register(HasConditionExpression, ({ creature, condition }, _, scope) => {
  const name = checkedName(creature, scope)
  return condition.startsWith('condition-definition:')
    ? `${name} is affected by ${getConditionDefinition({ type: 'ConditionDefinition', id: condition }).name}`
    : `${name} is ${referenceName(condition)}`
})

Formatter.register(HasTagExpression, ({ creature, tag }, _, scope) => `${checkedName(creature, scope)} is ${referenceName(tag)}`)

Formatter.register(IsRelationExpression, ({ relation }) => relation.toLowerCase())

/** "Allies within 5 squares of you": a Creature.Within list filtered by relation. */
const formatNearby = (list: Expression<Array<unknown>>, plural: boolean, scope: Scope | null): { noun: string; where: string } | null => {
  if (!ExpressionBuilders.isType(list, ArrayExpressions.FilterExpression) || !ExpressionBuilders.isType(list.list, CreaturesWithinExpression)) {
    return null
  }

  const relation = list.predicate.body
  if (!ExpressionBuilders.isType(relation, IsRelationExpression)) {
    return null
  }

  const within = list.list
  const distance = Objects.isNil(scope) ? formatExpression(within.range) : formatDistance(within.range, scope)
  return {
    noun: relationNoun([relation.relation], plural, You),
    where: `within ${distance} of ${roleName(within.creature, scope)}`,
  }
}

const formatSigned = (value: Expression<number>, scope: Scope | null = null): string => {
  return Maths.isNumber(value) ? `${value < 0 ? '−' : '+'}${Math.abs(value)}` : `+${formatExpression(value, scope)}`
}

const formatDistance = (range: Expression<NumberOrInfinity>, scope: Scope): string => {
  const { singular, plural } = scope.vocabulary.distanceUnit
  return `${formatExpression(range)} ${range === 1 ? singular : plural}`
}

const formatWithin = (range: ActionRange, scope: Scope, measuredFrom = ''): string => {
  return Maths.isInfinity(range)
    ? ''
    : range === TouchRange
    ? ` within reach${measuredFrom}`
    : ` within ${formatDistance(range, scope)}${measuredFrom}`
}

const formatSize = (size: Expression<number>, scope: Scope): string => {
  return `${formatExpression(size)}-${scope.vocabulary.distanceUnit.singular}`
}

const formatArea = (area: Area, scope: Scope): string => {
  switch (area.type) {
    case AreaShape.Sphere:
      return `${formatSize(area.radius, scope)} burst`
    case AreaShape.Cone:
      return `${formatSize(area.length, scope)} cone`
    case AreaShape.Cube:
      return `${formatSize(area.size, scope)} cube`
    default:
      return area.type
  }
}

const quantity = (amount: Expression<number>, unit: string): string => {
  return `${formatExpression(amount)} ${amount === 1 ? unit : `${unit}s`}`
}

const resourceAmount = (amount: Expression<number>, name: string, scope: Scope): string => {
  if (Maths.isNumber(amount)) {
    return units(amount, name.toLowerCase())
  }

  return isComputed(amount)
    ? `${name.toLowerCase()} equal to ${formatExpression(amount, scope)}`
    : `${formatExpression(amount, scope)} ${name.toLowerCase()}`
}

const units = (count: number, name: string): string => {
  return `${count} ${count === 1 && name.endsWith('s') ? name.slice(0, -1) : name}`
}

// ---------------------------------------------------------------------------------------------------------------------
// Passive effects

const isPassive = (effect: CharacterEffect): effect is AbilityEffect => {
  return (
    effect.type === CharacterEffectTypeEnum.Descriptive ||
    effect.type === CharacterEffectTypeEnum.ModifyCharacteristic ||
    effect.type === CharacterEffectTypeEnum.GainResourcePool
  )
}

const describePassive = (effect: AbilityEffect, nameOf: (reference: string) => string = referenceName): string => {
  if (effect.type === CharacterEffectTypeEnum.Descriptive) {
    return toPlainText(effect.description)
  }

  if (effect.type === CharacterEffectTypeEnum.GainResourcePool) {
    return `Has a ${nameOf(effect.resourcePool)} pool.`
  }

  return `${describeCharacteristicPatch(effect.modifier, nameOf(effect.characteristic))}${describeModifierCondition(effect.modifier)}`
}

const describeModifierCondition = ({ condition }: Modifier<unknown>): string => {
  return Objects.isNil(condition) ? '' : ` while ${formatExpression(condition)}`
}

const addedTo = ({ patch }: Modifier<unknown>, field: string): Expression<number> | null => {
  const fieldPatch = patch.type === PatchType.Patch ? (patch.patch as Record<string, unknown>)[field] : null
  return Patches.isPatch(fieldPatch) &&
    fieldPatch.type === PatchType.Apply &&
    ExpressionBuilders.isType(fieldPatch.reducer, NumericExpressions.SumExpression)
    ? (fieldPatch.value as Expression<number>)
    : null
}

const describeCharacteristicPatch = ({ patch, combinability }: Modifier<unknown>, name: string): string => {
  if (patch.type === PatchType.Patch) {
    return `${name} is modified`
  }

  const value = patch.value as Expression<number>
  const perStack =
    ExpressionBuilders.isType(value, NumericExpressions.MultiplyExpression) && value.operands.some((it) => isVariable(it, ConditionStacks))
  const factors = perStack ? value.operands.filter((it) => !isVariable(it, ConditionStacks)) : [value]
  const scaled = factors.length === 1 ? factors[0]! : NumericExpressions.multiply(factors)
  if (patch.type === PatchType.Set) {
    return `${name} becomes ${formatExpression(scaled)}`
  }

  const suffix = perStack ? ' per stack' : ''
  if (ExpressionBuilders.isType(patch.reducer, NumericExpressions.SumExpression)) {
    const kind = combinability.type === CombinabilityType.Singleton ? combinability.class : null
    if (!Maths.isNumber(scaled)) {
      const as = Objects.isNil(kind) ? '' : ` as ${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind} bonus`
      return `Adds ${formatExpression(scaled)} to ${name}${as}${suffix}`
    }

    const target = Objects.isNil(kind) ? name : `${kind} ${scaled < 0 ? 'penalty' : 'bonus'} to ${name}`
    return `${formatSigned(scaled)} ${target}${suffix}`
  }

  return ExpressionBuilders.isType(patch.reducer, NumericExpressions.MultiplyExpression)
    ? `${name} ×${formatExpression(scaled)}${suffix}`
    : `${name} modified by ${formatExpression(scaled)}${suffix}`
}

const describeActionEffectModifier = ({ filter, modifier }: ModifyActionEffectCharacterEffect, nameOf: (reference: string) => string): string => {
  const tags = filter.abilityTags.map((group) => list(group.map(nameOf))).join(' ')
  const sources = [...(filter.abilities.length === 0 ? [] : [list(filter.abilities.map(nameOf))]), ...(tags === '' ? [] : [`${tags} abilities`])]
  const from = `${sources.length === 0 ? '' : ` from ${sources.join(' and ')}`}${describeModifierCondition(modifier)}`
  const damage = [list(filter.damageTypes.map(nameOf)), 'damage'].filter((it) => it !== '').join(' ')
  const isDamage = filter.effectTypes.includes(ActionEffectType.Damage)
  const subject = isDamage ? damage : [list(filter.conditions.map(nameOf)), 'conditions'].filter((it) => it !== '').join(' ')

  const amount = addedTo(modifier, 'amount')
  const potency = addedTo(modifier, 'potency')
  const extension = addedTo(modifier, 'extension')
  const changes = [
    ...(Objects.isNil(amount) ? [] : [`${formatSigned(amount)} ${subject}${from}`]),
    ...(Objects.isNil(potency) ? [] : [`${formatSigned(potency)} Potency for ${subject}${from}`]),
    ...(Objects.isNil(extension) ? [] : [`${Strings.capitalize(subject)}${from} last ${quantity(extension, 'round')} longer.`]),
  ]
  return changes.length === 0 ? `${Strings.capitalize(subject)}${from} is modified` : changes.join('; ')
}

// ---------------------------------------------------------------------------------------------------------------------
// Selections

const relationNoun = (relations: Array<ActionRelation> | undefined, plural: boolean, origin: Subject): string => {
  const targets = relations ?? [ActionRelation.Ally, ActionRelation.Enemy]
  const has = (relation: ActionRelation) => targets.includes(relation)
  if (!has(ActionRelation.Ally) && !has(ActionRelation.Enemy)) {
    return origin.you ? 'yourself' : origin.text
  }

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
  return has(ActionRelation.Origin) ? `${origin.text} or ${plural ? '' : others.endsWith('creature') ? 'one ' : 'an '}${others}` : others
}

const typeNoun = (type: TargetType, plural: boolean): string => {
  return `${type.toLowerCase()}${plural ? 's' : ''}`
}

const selectionNoun = (selection: ActionSelection, plural: boolean, origin: Subject): string => {
  return selection.types
    .map((type) => (type === TargetType.Creature ? relationNoun(selection.targets, plural, origin) : typeNoun(type, plural)))
    .join(' or ')
}

/** "zone" for a selection of zones; null for one that can pick creatures. */
const selectedType = (selection: ActionSelection): string | null => {
  return selection.types.includes(TargetType.Creature) ? null : selection.types.map((it) => typeNoun(it, false)).join(' or ')
}

const usesAttack = (effects: Array<ActionEffect>): boolean => {
  return effects.some(
    (it) =>
      it.type === ActionEffectType.UseAttack ||
      (it.type === ActionEffectType.WithAttack && usesAttack(it.effects)) ||
      (it.type === ActionEffectType.Choose && it.options.some((option) => usesAttack(option.effects)))
  )
}

/** A selection that names who it is rather than choosing: Self, the triggering creature, the zone's creatures. */
const isFixedSelection = (selection: ActionSelection, scope: Scope): boolean => {
  return (
    Objects.isNil(selection.range) &&
    Objects.isNil(selection.area) &&
    Objects.isNil(selection.count) &&
    selection.filter.length === 0 &&
    (Objects.isPresent(selection.from) || (!scope.place && !usesAttack(selection.effects)))
  )
}

const describeSelection = (selection: ActionSelection, scope: Scope): string => {
  const origin = Objects.isNil(selection.from) ? scope.subject : roleSubject(selection.from, scope)
  const tags = selection.filter.length === 0 ? '' : ` that is ${selection.filter.map(named).join(' and ')}`
  const repeats = selection.repeats ? ' (the same creature can be chosen more than once)' : ''

  if (Objects.isNil(selection.range) && Objects.isNil(selection.area)) {
    if (Objects.isNil(selection.from) && scope.place) {
      return `each creature in ${scope.subject.text}`
    }

    if (Objects.isPresent(selection.from)) {
      return `${origin.text}${selection.filter.length === 0 ? '' : `, if it is ${selection.filter.map(named).join(' and ')}`}`
    }

    if (usesAttack(selection.effects)) {
      const count = selection.count ?? 1
      const noun = (plural: boolean) => selectionNoun(selection, plural, origin)
      const chosen = Maths.isInfinity(count)
        ? `any number of ${noun(true)}`
        : count === 1
        ? `one ${noun(false)}`
        : `up to ${formatExpression(count)} ${noun(true)}`
      return `${chosen} within range${tags}${repeats}`
    }

    return scope.subject.text
  }

  const measuredFrom = origin.you ? '' : ` of ${origin.text}`
  const only = selection.previous === PreviousTargets.Only
  if (Objects.isPresent(selection.area)) {
    const size = formatArea(selection.area, scope)
    const placed = Objects.isNil(selection.range) ? ` around ${origin.text}` : formatWithin(selection.range, scope, measuredFrom)
    if (Objects.isNil(selection.count)) {
      return `each ${only ? 'target' : selectionNoun(selection, false, origin)}${tags} in a ${size}${placed}`
    }

    const chosen = Maths.isInfinity(selection.count) ? 'any number of' : `up to ${formatExpression(selection.count)}`
    return `${chosen} ${only ? 'the targets' : selectionNoun(selection, true, origin)}${tags}${only ? '' : ' of your choice'} in a ${size}${placed}`
  }

  const count = selection.count ?? 1
  const article = selection.targets.includes(ActionRelation.Origin)
    ? ''
    : selection.targets.length === 1 && selection.targets[0] === ActionRelation.Ally
    ? 'an'
    : 'one'
  const amount = Maths.isInfinity(count) ? 'any number of' : count === 1 ? article : `up to ${formatExpression(count)}`
  const words = [
    only ? (count === 1 ? 'one of' : amount === 'any number of' ? amount : `${amount} of`) : amount,
    selection.previous === PreviousTargets.Exclude ? 'different' : '',
    only ? 'the targets' : selectionNoun(selection, count !== 1, origin),
  ]
  return `${words.filter((it) => it !== '').join(' ')}${tags}${formatWithin(selection.range!, scope, measuredFrom)}${repeats}`
}

/** "Melee Weapon attack", "(Light Blade, Crossbow or Sling) attack": the noun phrase, without an article. */
const describeFilter = (filter: ActionFilterProps, attack: boolean): string => {
  const groups = filter.tags ?? []
  const alternatives = (group: Array<{ name: string }>): string => {
    const names = group.map(named)
    return groups.length > 1 && names.length > 1 ? `(${list(names)})` : list(names)
  }
  const tags = groups.map((group) => (Array.isArray(group) ? alternatives(group) : named(group)))
  return [...tags, attack ? 'attack' : 'action'].join(' ')
}

// ---------------------------------------------------------------------------------------------------------------------
// Durations

const describeDurationPart = (part: ActionDurationPart, scope: Scope): string => {
  switch (part.type) {
    case ActionDurationType.Rounds: {
      if (Objects.isNil(part.anchor)) {
        return `for ${quantity(part.amount, 'round')}`
      }

      const boundary = `the ${part.anchor.boundary === TurnBoundary.TurnStart ? 'start' : 'end'} of ${
        part.anchor.of === ActionRole.Self ? 'your' : 'its'
      }`
      if (part.amount === 0) {
        return `until ${boundary} turn`
      }

      return part.amount === 1 ? `until ${boundary} next turn` : `for ${quantity(part.amount, 'round')}, until ${boundary} turn`
    }
    case ActionDurationType.Time:
      return `for ${quantity(part.amount, part.unit.toLowerCase())}`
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
      const when = describeTrigger(part.trigger, { ...scope, subject: scope.subject.you ? You : one('it') }, true)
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

/** " for 3 rounds or until …, for up to 1 minute (save ends)": empty for an instantaneous effect. */
const describeDuration = (duration: ActionDuration | null, scope: Scope): string => {
  if (Objects.isNil(duration)) {
    return ''
  }

  const upkept = duration.some((it) => it.type === ActionDurationType.Upkeep)
  const isCap = (it: ActionDurationPart) => upkept && it.type === ActionDurationType.Time
  const isTagged = (it: ActionDurationPart) => it.type === ActionDurationType.Tagged
  const timed = duration.filter((it) => !isTagged(it) && !isCap(it)).map((it) => describeDurationPart(it, scope))
  const caps = duration.filter(isCap).map((it) => `for up to ${describeDurationPart(it, scope).slice('for '.length)}`)
  const tagged = duration.filter(isTagged).map((it) => describeDurationPart(it, scope))
  return [[timed.join(' or '), ...caps].filter((it) => it !== '').join(', '), ...tagged]
    .filter((it) => it !== '')
    .map((it) => ` ${it}`)
    .join('')
}

const describeStacks = (stacks: Expression<number> | null, scope: Scope): string => {
  return Objects.isNil(stacks) ? '' : ` (${formatExpression(stacks, scope)} ${stacks === 1 ? 'stack' : 'stacks'})`
}

// ---------------------------------------------------------------------------------------------------------------------
// Tests and outcomes

const BaseOutcomes: Array<ActionOutcomeDefinition> = [
  { outcome: 'success', label: 'Success', opposite: 'failure' },
  { outcome: 'failure', label: 'Failure', opposite: 'success' },
]

const describeTestRoll = (roll: Expression<number>, scope: Scope): string => {
  if (ExpressionBuilders.isType(roll, ConditionalExpression)) {
    const otherwise = isVariable(roll.ifFalse, TestDie) ? '' : `, otherwise ${describeTestRoll(roll.ifFalse as Expression<number>, scope)}`
    return `${describeTestRoll(roll.ifTrue as Expression<number>, scope)} if ${formatExpression(roll.predicate, scope)}${otherwise}`
  }

  if (isVariable(roll, TestDie)) {
    return 'rolling normally'
  }

  if (ExpressionBuilders.isType(roll, DescriptiveExpression)) {
    return `with ${roll.description}`
  }

  const highest = ExpressionBuilders.isType(roll, NumericExpressions.MaxExpression)
  const lowest = ExpressionBuilders.isType(roll, NumericExpressions.MinExpression)
  const operands = highest || lowest ? roll.operands : []
  if (operands.length > 0 && operands.every((it) => isVariable(it, TestDie))) {
    const pair = operands.length === 2
    const kept = highest ? (pair ? 'higher' : 'highest') : pair ? 'lower' : 'lowest'
    return `rolling ${pair ? 'twice' : `${operands.length} times`} and using the ${kept}`
  }

  return `rolling ${formatExpression(roll, scope)}`
}

const describeAttack = (
  {
    offense,
    defense,
    attackBonus,
    roll,
  }: { offense?: { name: string }; defense?: { name: string }; attackBonus?: Expression<number>; roll?: Expression<number> | null },
  scope: Scope
): string => {
  const bonus = Objects.isNil(attackBonus) ? '' : `, with a bonus to the attack roll equal to ${formatExpression(attackBonus, scope)}`
  const rolled = Objects.isNil(roll) ? '' : `, ${describeTestRoll(roll, scope)}`
  return `${offense ? named(offense) : 'its usual attack'} vs. ${defense ? named(defense) : 'its usual defense'}${rolled}${bonus}`
}

/** An outcome's labelled line and the lines that continue it. */
type Outcome = { label: string; lines: Array<Line> }

/** One outcome per result with effects. With save, they read from the defender's side (its success is your failure). */
const describeOutcomeGroups = ({ outcomes }: ActionOutcomes, scope: Scope, depth: number, save = false): Array<Outcome> => {
  return [...BaseOutcomes, ...scope.vocabulary.outcomes].flatMap(({ outcome, label, opposite }) => {
    const effects = outcomes[save ? opposite : outcome] ?? []
    if (effects.length === 0) {
      return []
    }

    const [first, ...rest] = describeEffects(effects, scope, depth + 1)
    return [{ label, lines: [line(depth, body(first!), label), ...rest] }]
  })
}

const describeOutcomes = (outcomes: ActionOutcomes, scope: Scope, depth: number, save = false): Array<Line> => {
  return describeOutcomeGroups(outcomes, scope, depth, save).flatMap((it) => it.lines)
}

/** Puts the attack's own damage at the front of its success outcome (failure, for a save), which comes first. */
const withHit = (outcomes: Array<Outcome>, hit: string | null, depth: number, save = false): Array<Line> => {
  if (Objects.isNil(hit)) {
    return outcomes.flatMap((it) => it.lines)
  }

  const label = BaseOutcomes[save ? 1 : 0]!.label
  const existing = outcomes.find((it) => it.label === label)
  const [first, ...continued] = existing?.lines ?? []
  const merged: Outcome = { label, lines: [line(depth, Objects.isNil(first) ? hit : `${hit} ${first.text}`, label), ...continued] }
  const others = outcomes.filter((it) => it !== existing)
  const at = save ? others.findIndex((it) => it.label === BaseOutcomes[0]!.label) + 1 : 0
  return [...others.slice(0, at), merged, ...others.slice(at)].flatMap((it) => it.lines)
}

const describeOverrideDamage = ({ dice, potency, factor }: ActionOverrides, scope: Scope): string | null => {
  const scaled = Objects.isNil(factor) ? '' : factor === 0.5 ? 'half of ' : `${formatExpression(factor)}× `
  if (Objects.isNil(dice) && Objects.isNil(potency)) {
    return Objects.isNil(factor) ? null : `${says(scope.subject, 'takes', 'take')} ${scaled}its usual damage.`
  }

  const rolled = Objects.isNil(dice) ? 'ability damage dice' : `${formatExpression(dice)}× ability damage dice`
  const amount = `${rolled} + ${potency ? referenceName(potency.id) : 'its usual modifier'}`
  return `${says(scope.subject, 'takes', 'take')} ${scaled}${Objects.isNil(factor) ? amount : `(${amount})`} damage.`
}

// ---------------------------------------------------------------------------------------------------------------------
// Effects

const describeEffects = (effects: Array<ActionEffect>, scope: Scope, depth: number): Array<Line> => {
  return effects.flatMap((effect, index) => describeEffect(effect, scope, depth, index === 0))
}

/** first: the effect opens its block, so a nested selection reads "Against ..." rather than "Then, against ...". */
const describeEffect = (effect: ActionEffect, outer: Scope, depth: number, first = false): Array<Line> => {
  const resets: Array<ActionEffectType> = [
    ActionEffectType.Select,
    ActionEffectType.Zone,
    ActionEffectType.Conjure,
    ActionEffectType.Condition,
    ActionEffectType.ConditionReference,
  ]
  const scope = resets.includes(effect.type) ? { ...outer, extraDamage: false } : outer
  const sentence = (text: string): Array<Line> => [line(depth, text)]
  const subject = scope.subject

  switch (effect.type) {
    case ActionEffectType.Test:
      return [
        effect.defenderRolls
          ? line(depth, `**${named(effect.defense)} save** against your ${named(effect.offense)}`)
          : line(depth, `${describeAttack(effect, scope)}${Objects.isNil(effect.against) ? '' : ` of ${roleName(effect.against, scope)}`}`, 'Attack'),
        ...describeOutcomes(effect, scope, depth, effect.defenderRolls),
      ]
    case ActionEffectType.UseAttack: {
      const actor = Objects.isNil(effect.by) ? 'You make' : `${Strings.capitalize(roleName(effect.by, scope))} makes`
      const against = effect.by === ActionRole.Target ? '' : ` against ${subject.text}`
      const { offense, defense, attackBonus, damageBonus, range } = effect.overrides
      const outcomeScope: Scope = {
        ...(effect.by === ActionRole.Target ? { ...scope, subject: one('the creature it attacks') } : scope),
        extraDamage: true,
      }
      const yours = Objects.isPresent(effect.by) && Objects.isPresent(damageBonus) && Objects.isPresent(variableName(damageBonus)) ? 'your ' : ''
      const overridden = [offense, defense, attackBonus, effect.overrides.roll].some(Objects.isPresent)
      return [
        line(
          depth,
          `${actor} a ${describeFilter(effect.filter, true)}${against}${
            Objects.isNil(range) ? '' : `, with a range of ${formatDistance(range, scope)}`
          }${Objects.isNil(damageBonus) ? '' : `, adding ${yours}${formatExpression(damageBonus, scope)} to its damage`}.`
        ),
        ...(overridden ? [line(depth, describeAttack(effect.overrides, scope), 'Attack')] : []),
        ...withHit(describeOutcomeGroups(effect, outcomeScope, depth), describeOverrideDamage(effect.overrides, outcomeScope), depth),
      ]
    }
    case ActionEffectType.WithAttack: {
      const attack = describeFilter(effect.filter, true)
      return effect.expend
        ? [line(depth, `You expend a ${attack}.`), ...describeEffects(effect.effects, { ...scope, attack: `that ${attack}` }, depth)]
        : describeEffects(effect.effects, { ...scope, attack: `your ${attack}` }, depth)
    }
    case ActionEffectType.Select:
      return describeNestedSelection(effect, scope, depth, first)
    case ActionEffectType.Zone:
      return describeZone(effect, scope, depth)
    case ActionEffectType.Conjure:
      return describeConjure(effect, scope, depth)
    case ActionEffectType.Damage: {
      const damageType = effect.damageType
      const type = Objects.isPresent(damageType) && !ExpressionBuilders.isExpression(damageType) ? `${named(damageType)} ` : ''
      const ofType = Objects.isPresent(damageType) && ExpressionBuilders.isExpression(damageType) ? `, of ${formatExpression(damageType, scope)}` : ''
      const extra = scope.extraDamage && !mentions(effect.amount, TestDamage)
      const computed = isComputed(effect.amount)
      const potency = effect.potency === 0 ? '' : ` (Potency ${formatSigned(effect.potency, scope)})`
      const amount = formatExpression(effect.amount, scope)
      return sentence(
        computed
          ? `${says(subject, 'takes', 'take')} ${extra ? 'extra ' : ''}${type}damage equal to ${amount}${ofType}${potency}.`
          : `${says(subject, 'takes', 'take')} ${extra ? 'an extra ' : ''}${amount} ${type}damage${ofType}${potency}.`
      )
    }
    case ActionEffectType.GainResource:
      return sentence(`${says(subject, 'gains', 'gain')} ${resourceAmount(effect.amount, effect.resource.name, scope)}.`)
    case ActionEffectType.LoseResource:
      return sentence(`${says(subject, 'loses', 'lose')} ${resourceAmount(effect.amount, effect.resource.name, scope)}.`)
    case ActionEffectType.Move: {
      const mover = subject.you ? `You ${effect.movement.toLowerCase()}` : `${Strings.capitalize(effect.movement)} ${subject.text}`
      const yours = subject.you && Objects.isPresent(effect.distance) && Objects.isPresent(variableName(effect.distance)) ? 'your ' : ''
      const distance = Objects.isNil(effect.distance) ? null : `${yours}${formatDistance(effect.distance, scope)}`
      const within = Objects.isNil(effect.destination)
        ? null
        : `within ${formatDistance(effect.destination.within, scope)} of ${roleName(effect.destination.of, scope)}`
      const where = Objects.isNil(distance)
        ? `to a space ${within ?? 'anywhere'}`
        : Objects.isNil(within)
        ? distance
        : `up to ${distance}, ending ${within}`
      return sentence(`${mover} ${where}.`)
    }
    case ActionEffectType.ConditionReference: {
      const duration = effect.duration ?? getConditionDefinition(effect.condition).duration
      return sentence(
        `${says(subject, 'is', 'are')} affected by ${conditionName(effect.condition)}${describeDuration(duration, scope)}${describeExtension(
          effect.extension,
          scope
        )}.`
      )
    }
    case ActionEffectType.Condition:
      return describeCondition(effect, scope, depth)
    case ActionEffectType.Choose:
      return describeChoice(effect, scope, depth, (effects, at) => describeEffects(effects, scope, at))
    case ActionEffectType.When: {
      const predicate = formatExpression(effect.predicate, { ...scope, subject: one(subject.indefinite) })
      const inline = describeEffects(effect.effects, { ...scope, subject: one('it') }, depth + 1)
      if (effect.otherwise.length === 0 && inline.length === 1) {
        return [{ ...withLead(inline[0]!, `If ${predicate}, `), depth }]
      }

      return [
        line(depth, `If ${predicate}:`),
        ...describeEffects(effect.effects, scope, depth + 1),
        ...(effect.otherwise.length === 0 ? [] : [line(depth, 'Otherwise:'), ...describeEffects(effect.otherwise, scope, depth + 1)]),
      ]
    }
    case ActionEffectType.Modify: {
      const what = effect.what === ModifyTarget.Roll ? 'roll' : 'damage'
      const negated = ExpressionBuilders.isType(effect.amount, NumericExpressions.MultiplyExpression) ? effect.amount.operands : []
      if (effect.what === ModifyTarget.Damage && negated.includes(-1) && negated.some((it) => isVariable(it, TriggeringDamage))) {
        return sentence('The triggering damage is prevented.')
      }

      return sentence(
        Maths.isNumber(effect.amount)
          ? `The triggering ${what} is ${effect.amount < 0 ? 'reduced' : 'increased'} by ${Math.abs(effect.amount)}.`
          : `The triggering ${what} is modified by ${formatExpression(effect.amount, scope)}.`
      )
    }
    case ActionEffectType.SetCost:
      return sentence(describeSetCost(effect.resource.name, effect.amount, scope))
    case ActionEffectType.Redirect:
      return sentence(`The triggering attack targets ${subject.text} instead.`)
    case ActionEffectType.Reroll:
      return sentence('Reroll the triggering roll and use the new result.')
    case ActionEffectType.Negate:
      return sentence(`The triggering action has no effect on ${subject.text}.`)
    case ActionEffectType.End:
      return sentence(describeEnd(effect, scope))
    case ActionEffectType.Expire:
      return sentence(`${scope.condition ?? 'This effect'} ends.`)
    case ActionEffectType.Destroy:
      return sentence(`${Strings.capitalize(subject.text)} is destroyed.`)
    case ActionEffectType.Stacks: {
      const removing = Maths.isNumber(effect.amount) && effect.amount < 0
      const amount = Maths.isNumber(effect.amount) ? Math.abs(effect.amount) : effect.amount
      const stacks = `${formatExpression(amount, scope)} ${amount === 1 ? 'stack' : 'stacks'}`
      return sentence(`${removing ? 'Remove' : 'Add'} ${stacks} ${removing ? 'from' : 'to'} ${scope.condition ?? 'this effect'}.`)
    }
    case ActionEffectType.TestDuration:
      return sentence(`${says(subject, 'makes', 'make')} ${effect.tag.test ?? `a test against ${effect.tag.name}`}.`)
    case ActionEffectType.Refund:
      return sentence('This use is not expended.')
    case ActionEffectType.Descriptive:
      return sentence(effect.description)
  }
}

/** "The target's Burning ends", or the subject choosing which of its conditions end. */
const describeEnd = ({ filter, count, optional, by }: ActionEnd, scope: Scope): string => {
  const subject = scope.subject
  const names = filter.map(conditionName)
  if (Objects.isNil(count) || (Maths.isInfinity(count) && !optional)) {
    return names.length === 0
      ? `All of ${possessive(subject).toLowerCase()} conditions end.`
      : `${possessive(subject)} ${list(names, 'and')} ${names.length === 1 ? 'ends' : 'end'}.`
  }

  const chooser = Objects.isNil(by) ? You : by === ActionRole.Target ? subject : roleSubject(by, scope)
  const own = chooser.text === subject.text
  const noun = `${names.length === 0 ? '' : `${list(names)} `}${count === 1 ? 'condition' : 'conditions'}`
  const amount = Maths.isInfinity(count)
    ? 'any number of'
    : count === 1
    ? 'one'
    : optional
    ? `up to ${formatExpression(count, scope)}`
    : formatExpression(count, scope)
  const where = own ? `affecting ${subject.you ? 'you' : 'it'}` : `on ${subject.text}`
  return optional
    ? `${says(chooser, 'can end', 'can end')} ${amount} ${noun} ${where}.`
    : `${says(chooser, 'ends', 'end')} ${amount} ${noun} of ${chooser.you ? 'your' : 'its'} choice ${where}.`
}

/** A selection nested in effects: "Against one creature within 5 squares:" and its effects below. */
const describeNestedSelection = (selection: ActionSelection, scope: Scope, depth: number, first: boolean): Array<Line> => {
  if (Objects.isPresent(selection.from) && Objects.isNil(selection.range) && Objects.isNil(selection.area)) {
    return describeEffects(selection.effects, { ...scope, subject: roleSubject(selection.from, scope), place: false }, depth)
  }

  const [choice] = selection.effects
  if (
    selection.effects.length === 1 &&
    choice?.type === ActionEffectType.Choose &&
    choice.by === ActionRole.Target &&
    Objects.isNil(selection.count) &&
    Objects.isNil(selection.area)
  ) {
    const chooser: Scope = { ...scope, subject: one(describeSelection(selection, scope)), place: false }
    return describeChoice(choice, chooser, depth, (effects, at) => describeEffects(effects, { ...scope, subject: one('it'), place: false }, at))
  }

  const subject =
    Objects.isNil(selection.count) && Objects.isNil(selection.area) ? one(`that ${selectedType(selection) ?? 'creature'}`) : one('each of them')
  return [
    line(depth, `${first ? 'Against' : 'Then, against'} ${describeSelection(selection, scope)}:`),
    ...describeEffects(selection.effects, { ...scope, subject, place: false }, depth + 1),
  ]
}

/** Reads the usual shapes (cost − N, max(floor, cost − N)) as "costs N fewer X (minimum floor)". */
const describeSetCost = (name: string, amount: Expression<number>, scope: Scope): string => {
  const shift = (it: Expression<number>): number | null => {
    if (!ExpressionBuilders.isType(it, NumericExpressions.SumExpression) || it.operands.length !== 2) {
      return null
    }

    const delta = it.operands.find((operand) => !isVariable(operand, ActionCost))
    return it.operands.some((operand) => isVariable(operand, ActionCost)) && Maths.isNumber(delta) ? delta : null
  }
  const change = (delta: number) => {
    const [count, ...unit] = units(Math.abs(delta), name).split(' ')
    return `costs ${count} ${delta < 0 ? 'fewer' : 'more'} ${unit.join(' ')}`
  }

  const direct = shift(amount)
  if (Objects.isPresent(direct)) {
    return `The triggering action ${change(direct)}.`
  }

  if (ExpressionBuilders.isType(amount, NumericExpressions.MaxExpression) && amount.operands.length === 2) {
    const bound = amount.operands.find(Maths.isNumber)
    const inner = amount.operands.map(shift).find(Objects.isPresent)
    if (Maths.isNumber(bound) && Objects.isPresent(inner)) {
      return `The triggering action ${change(inner)} (minimum ${bound}).`
    }
  }

  return `The triggering action's ${name} cost becomes ${formatExpression(amount, scope)}.`
}

const describeExtension = (extension: Expression<number>, scope: Scope): string => {
  return extension === 0 ? '' : `, extended by ${formatExpression(extension, scope)} ${extension === 1 ? 'round' : 'rounds'}`
}

const describeCondition = (effect: ActionCondition, scope: Scope, depth: number): Array<Line> => {
  const name = conditionName(effect.condition)
  const extension = describeExtension(effect.extension, scope)
  const ends = Objects.isNil(effect.stacks) ? '' : ' It ends early if it has no stacks left.'
  return [
    line(
      depth,
      `${says(scope.subject, 'is', 'are')} ${Strings.isString(effect.condition) ? `affected by ${name}` : name}${describeStacks(
        effect.stacks,
        scope
      )}${describeDuration(effect.duration, scope)}${extension}.${ends}`
    ),
    ...describeConditionBody(effect, name, scope, depth, scope.subject.you ? You : undefined),
  ]
}

/** What a condition does while it lasts, with the creature it is on as the subject. */
const describeConditionBody = (
  body: ConditionBody,
  name: string,
  scope: Scope,
  depth: number,
  bearer: Subject = one('the affected creature')
): Array<Line> => {
  const inner: Scope = { ...scope, subject: bearer, condition: name, bearer: bearer.text, place: false }
  return [
    ...body.effects.filter(isPassive).map((it) => line(depth + 1, describePassive(it))),
    ...(body.ongoingEffects.length === 0 ? [] : [line(depth + 1, 'Ongoing:'), ...describeEffects(body.ongoingEffects, inner, depth + 2)]),
    ...(body.endEffects.length === 0 ? [] : [line(depth + 1, 'When it ends:'), ...describeEffects(body.endEffects, inner, depth + 2)]),
    ...body.triggers.flatMap((it) => describeTriggered(it, inner, depth + 1)),
    ...[...body.actions, ...upkeepActions(body.duration)].flatMap((it) => describeActionLines(it, inner, depth + 1)),
  ]
}

const describeChoice = (
  choice: ActionChoice,
  scope: Scope,
  depth: number,
  describeOption: (effects: Array<ActionEffect>, depth: number) => Array<Line>
): Array<Line> => {
  const chooser = Objects.isNil(choice.by)
    ? 'You'
    : Strings.capitalize(choice.by === ActionRole.Target ? scope.subject.text : roleName(choice.by, scope))
  if (choice.optional && choice.options.length === 1) {
    const lines = describeOption(choice.options[0]!.effects, depth)
    const only = lines.length === 1 && Objects.isNil(lines[0]!.label) ? lines[0]!.text : null
    if (Objects.isPresent(only) && only.startsWith(`${chooser} `)) {
      return [line(depth, `${chooser} can ${only.slice(chooser.length + 1)}`)]
    }

    return [line(depth, `${chooser} can:`), ...describeOption(choice.options[0]!.effects, depth + 1)]
  }

  const verb = choice.optional ? 'can choose' : Objects.isNil(choice.by) ? 'choose' : 'chooses'
  return [
    line(depth, `${chooser} ${verb} one:`),
    ...choice.options.flatMap((option) => {
      const [first, ...rest] = describeOption(option.effects, depth + 2)
      const label = Objects.isNil(option.label) ? '' : `**${option.label}:**`
      if (Objects.isNil(first)) {
        return [line(depth + 1, `- ${label}`)]
      }

      if (label !== '' && first.label === 'Target') {
        return [line(depth + 1, `- ${label}`), first, ...rest]
      }

      return [line(depth + 1, `- ${label === '' ? '' : `${label} `}${body(first)}`), ...rest]
    }),
  ]
}

// ---------------------------------------------------------------------------------------------------------------------
// Zones and conjurations

const describeArea = (zone: ActionZone, scope: Scope): string => {
  const origin = Objects.isNil(zone.from) ? scope.subject : roleSubject(zone.from, scope)
  const within = Objects.isNil(zone.range) ? '' : formatWithin(zone.range, scope, origin.you ? '' : ` of ${origin.text}`)
  return Objects.isNil(zone.area) ? `a point${within}` : `a ${formatArea(zone.area, scope)} centered on a point${within}`
}

const describeZone = (zone: ActionZone, scope: Scope, depth: number): Array<Line> => {
  const name = zone.name ?? 'the zone'
  const inner: Scope = { ...scope, subject: one('a creature in it'), condition: name, bearer: name, place: false }
  const isLasting = (it: ActionEffect): it is ActionCondition | ActionConditionReference =>
    (it.type === ActionEffectType.Condition || it.type === ActionEffectType.ConditionReference) && Objects.isNil(it.duration)
  const lasting = zone.ongoingEffects.filter(isLasting)
  const recurring = zone.ongoingEffects.filter((it) => !isLasting(it))
  return [
    line(depth, `Creates ${name} in ${describeArea(zone, scope)}${describeDuration(zone.duration, scope)}.`),
    ...(zone.tags.length === 0 ? [] : [line(depth + 1, `${name} is ${zone.tags.map(named).join(' and ')}.`)]),
    ...describeZoneEffects(zone.immediateEffects, `When it appears, against each creature in ${name}:`, name, scope, depth),
    ...(lasting.length === 0 ? [] : [line(depth + 1, `Creatures in ${name} are ${lasting.map((it) => conditionName(it.condition)).join(' and ')}.`)]),
    ...describeZoneEffects(recurring, `Ongoing, against each creature in ${name}:`, name, scope, depth),
    ...describeZoneEffects(zone.endEffects, `When it ends, against each creature in ${name}:`, name, scope, depth),
    ...[...zone.actions, ...upkeepActions(zone.duration)].flatMap((it) => describeActionLines(it, inner, depth + 1)),
  ]
}

/** A zone's effects on the creatures in it; a selection among them is measured from the zone. */
const describeZoneEffects = (effects: Array<ActionEffect>, header: string, name: string, scope: Scope, depth: number): Array<Line> => {
  return [
    ...(effects.some((it) => it.type !== ActionEffectType.Select) ? [line(depth + 1, header)] : []),
    ...effects.flatMap((it) =>
      it.type === ActionEffectType.Select
        ? describeEffect(it, { ...scope, subject: one(name), place: true }, depth + 1)
        : describeEffect(it, { ...scope, subject: one('each of them'), place: false }, depth + 2)
    ),
  ]
}

const describeConjure = (conjuration: ActionConjure, scope: Scope, depth: number): Array<Line> => {
  const { name, characteristics, effects, actions } = conjuration.creature
  const origin = Objects.isNil(conjuration.from) ? scope.subject : roleSubject(conjuration.from, scope)
  const within = Objects.isNil(conjuration.range) ? '' : formatWithin(conjuration.range, scope, origin.you ? '' : ` of ${origin.text}`)
  const stats = Object.entries(characteristics).map(([reference, value]) => `${formatExpression(value, scope)} ${referenceName(reference)}`)
  const inner: Scope = { ...scope, subject: one(name), bearer: name, place: false }
  return [
    line(depth, `Conjures ${name} in an unoccupied space${within}${describeDuration(conjuration.duration, scope)}.`),
    ...(stats.length === 0 ? [] : [line(depth + 1, `${name} has ${stats.join(', ')}.`)]),
    ...effects.filter(isPassive).map((it) => line(depth + 1, describePassive(it))),
    ...(conjuration.onCreate.length === 0 ? [] : [line(depth + 1, 'When it appears:'), ...describeEffects(conjuration.onCreate, inner, depth + 2)]),
    ...[...actions, ...upkeepActions(conjuration.duration)].flatMap((it) => describeActionLines(it, inner, depth + 1)),
  ]
}

// ---------------------------------------------------------------------------------------------------------------------
// Triggers

const describeParty = (party: TriggerParty | null, fallback: Subject, scope: Scope): Subject => {
  if (Objects.isNil(party)) {
    return fallback
  }

  if (Strings.isString(party)) {
    return roleSubject(party, scope)
  }

  const noun = party.targets.length === 3 ? 'creature' : relationNoun(party.targets, false, You)
  const article = noun.startsWith('you') ? '' : /^[aeiou]/.test(noun) ? 'an ' : 'a '
  const tags = party.filter.length === 0 ? '' : ` that is ${party.filter.map(named).join(' and ')}`
  return one(`${article}${noun}${tags}${Objects.isNil(party.range) ? '' : formatWithin(party.range, scope)}`)
}

/** "an enemy within 1 square starts its turn": onCondition when the trigger belongs to a condition, so its subject defaults to the bearer. */
const describeTrigger = (trigger: ActionTrigger, scope: Scope, onCondition: boolean): string => {
  const subject = describeParty(trigger.subject, onCondition ? scope.subject : You, scope)
  const object = describeParty(trigger.object, one('a creature'), scope).text
  const source = Objects.isNil(trigger.source) ? '' : ` with a ${describeFilter(trigger.source, false)}`
  const damageTypes = list(trigger.damageTypes.map((it) => named(it).toLowerCase()))
  const verb = (singular: string, plural: string) => `${subject.text} ${subject.you ? plural : singular}`
  switch (trigger.event) {
    case TriggerEvent.TurnStart:
      return subject.you ? 'you start your turn' : `${subject.text} starts its turn`
    case TriggerEvent.TurnEnd:
      return subject.you ? 'you end your turn' : `${subject.text} ends its turn`
    case TriggerEvent.FailsSave:
      return `${verb('fails', 'fail')} a saving throw against ${scope.condition ?? 'this effect'}`
    case TriggerEvent.Attacks:
      return `${verb('attacks', 'attack')} ${object}${source}`
    case TriggerEvent.HitsWithAttack:
      return `${verb('hits', 'hit')} with an attack${source}`
    case TriggerEvent.HitByAttack:
      return `${verb('is', 'are')} hit by an attack${Objects.isNil(trigger.object) ? '' : ` from ${object}`}${source}${
        damageTypes === '' ? '' : ` that deals ${damageTypes} damage`
      }`
    case TriggerEvent.MissedByAttack:
      return `an attack misses ${subject.text}`
    case TriggerEvent.TakesDamage:
      return `${verb('takes', 'take')} ${damageTypes === '' ? '' : `${damageTypes} `}damage${source}`
    case TriggerEvent.UsesAction:
      return `${verb('uses', 'use')} ${Objects.isNil(trigger.source) ? 'an action' : `a ${describeFilter(trigger.source, false)}`}`
    case TriggerEvent.FailsTest: {
      const tests = trigger.tests.map((it) => named(it).toLowerCase())
      return `${verb('fails', 'fail')} a ${tests.length === 0 ? 'check' : list(tests)}`
    }
  }
}

const describeRequirement = (requirement: ActionRequirement, scope: Scope): string => {
  return Strings.isString(requirement) ? requirement : `${Strings.capitalize(formatExpression(requirement, scope))}.`
}

const describeTriggerLine = (trigger: ActionTrigger, scope: Scope, depth: number): Line => {
  const requirement = Objects.isNil(trigger.requirement) ? '' : ` · Requirement: ${describeRequirement(trigger.requirement, scope)}`
  return line(depth, `${Strings.capitalize(describeTrigger(trigger, scope, Objects.isPresent(scope.condition)))}${requirement}`, 'Trigger')
}

/** The other party to a trigger, named for its event: the creature that dealt the damage, not the one it targeted. */
const withTriggerObject = (trigger: ActionTrigger, scope: Scope): Scope => {
  switch (trigger.event) {
    case TriggerEvent.TakesDamage:
      return { ...scope, object: 'the creature that dealt the damage' }
    case TriggerEvent.HitByAttack:
      return { ...scope, object: 'the attacker' }
    default:
      return scope
  }
}

const describeTriggered = (triggered: TriggeredAction, scope: Scope, depth: number): Array<Line> => {
  return [describeTriggerLine(triggered, scope, depth), ...describeResolution(triggered, withTriggerObject(triggered, scope), depth, true)]
}

// ---------------------------------------------------------------------------------------------------------------------
// Actions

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
  const bold = Arrays.fromNilable([action.name, showClass ? ActionClassNames[action.class] : null])
  const [first = '', ...rest] = costs
  return bold.length === 0 ? [`**${first}**`, ...rest].join(' · ') : [`**${bold.join(' · ')}**`, ...costs].join(' · ')
}

const describeAttackAction = (action: AttackAction, scope: Scope, depth: number): Array<Line> => {
  const potency = Objects.isNil(action.potency) ? '' : ` + ${referenceName(action.potency.id)}`
  const damage = `The target takes ${formatExpression(action.dice)}${potency} ${named(action.damageType)} damage.`
  const target: Scope = { ...scope, subject: one('the target'), place: false }
  return [
    line(depth, describeHeader(action)),
    line(depth, `One creature${formatWithin(action.range, scope)}`, 'Target'),
    action.defenderRolls
      ? line(depth + 1, `**${named(action.defense)} save** against your ${named(action.offense)}`)
      : line(depth + 1, describeAttack(action, scope), 'Attack'),
    ...withHit(describeOutcomeGroups(action, target, depth + 1, action.defenderRolls), damage, depth + 1, action.defenderRolls),
    ...describeEffects(action.effects, target, depth + 1),
  ]
}

/** One step of an action's targeting: what it picks (its Target line) and what happens to it. */
const describeTargetingStep = (step: ActionEffect, scope: Scope, depth: number, omitFixed: boolean): Array<Line> => {
  switch (step.type) {
    case ActionEffectType.Zone:
      return describeZone(step, scope, depth)
    case ActionEffectType.Conjure:
      return describeConjure(step, scope, depth)
    case ActionEffectType.Choose:
      return describeChoice(step, scope, depth, (effects, at) => describeTargeting(effects, scope, at, omitFixed))
    case ActionEffectType.Select: {
      const target = describeSelection(step, scope)
      const many = Objects.isNil(step.count) ? Objects.isPresent(step.area) : step.count !== 1
      const fixed = isFixedSelection(step, scope)
      const fromRole = Objects.isNil(step.range) && Objects.isNil(step.area) && Objects.isPresent(step.from)
      const subject: Subject =
        Objects.isPresent(step.from) && fromRole
          ? { ...roleSubject(step.from, scope), text: target }
          : fixed
          ? scope.subject
          : many
          ? each('target')
          : one(`the ${selectedType(step) ?? 'target'}`)
      const shown = !(fixed && omitFixed)
      return [
        ...(shown ? [line(depth, subject.you && target === 'you' ? 'Self' : Strings.capitalize(target), 'Target')] : []),
        ...step.effects.flatMap((effect) => describeEffect(effect, { ...scope, subject, place: false }, shown ? depth + 1 : depth)),
      ]
    }
    default:
      return describeEffect(step, scope, depth)
  }
}

/** The targeting steps in order, each after the first read as "Then, ...". */
const describeTargeting = (targeting: Array<ActionEffect>, scope: Scope, depth: number, omitFixed = false): Array<Line> => {
  return targeting.flatMap((step, index) => {
    const [first, ...rest] = describeTargetingStep(step, scope, depth, omitFixed)
    if (Objects.isNil(first)) {
      return []
    }

    return index === 0 ? [first, ...rest] : [withLead(first, 'Then, '), ...rest]
  })
}

const describeResolution = (resolution: Resolution, scope: Scope, depth: number, omitFixed = false): Array<Line> => {
  const inner = Objects.isNil(resolution.potency) ? scope : { ...scope, potency: referenceName(resolution.potency.id) }
  return describeTargeting(resolution.targeting, inner, depth, omitFixed).filter((it) => body(it).trim() !== '')
}

const describeActionLines = (action: Action, scope: Scope, depth = 0): Array<Line> => {
  if (action.type === ActionType.Attack) {
    return describeAttackAction(action, scope, depth)
  }

  const requirement = Objects.isNil(action.requirement) ? '' : ` · Requirement: ${describeRequirement(action.requirement, scope)}`
  return [
    line(depth, `${describeHeader(action)}${requirement}`),
    ...(Objects.isNil(action.trigger) ? [] : [describeTriggerLine(action.trigger, scope, depth)]),
    ...describeResolution(action, Objects.isNil(action.trigger) ? scope : withTriggerObject(action.trigger, scope), depth),
  ]
}

// ---------------------------------------------------------------------------------------------------------------------
// Condition definitions an ability refers to

const describeDefinition = (definition: ConditionDefinition, scope: Scope): Array<Line> => {
  const tags = definition.tags.length === 0 ? '' : ` (${definition.tags.map(named).join(', ')})`
  return [
    line(0, `**${definition.name}** · Condition${tags}${describeDuration(definition.duration, scope)}`),
    ...describeConditionBody(definition, definition.name, scope, 0),
  ]
}

type ReferencedDefinition = { definition: ConditionDefinition; potency: string | undefined }

/** Every condition definition the value refers to, however deeply, with the potency in effect where it is applied. */
const referencedDefinitions = (
  value: unknown,
  conditions: ConditionDefinitions,
  potency: string | undefined = undefined,
  found: Map<string, ReferencedDefinition> = new Map()
): Map<string, ReferencedDefinition> => {
  if (isConditionDefinition(value)) {
    if (!found.has(value.id)) {
      const definition = conditions[value.id] ?? getConditionDefinition(value)
      found.set(value.id, { definition, potency })
      referencedDefinitions({ ...definition, type: undefined }, conditions, potency, found)
    }
  } else if (Array.isArray(value)) {
    value.forEach((it) => referencedDefinitions(it, conditions, potency, found))
  } else if (Objects.isObject(value)) {
    const resolution = value as Partial<Resolution>
    const applied = Objects.isPresent(resolution.targeting) && Objects.isPresent(resolution.potency) ? referenceName(resolution.potency.id) : potency
    Object.values(value).forEach((it) => referencedDefinitions(it, conditions, applied, found))
  }

  return found
}

// ---------------------------------------------------------------------------------------------------------------------
// Entry points (public through Actions.describe, Actions.describeBody, Abilities.describe and CharacterEffects.describe)

/** The whole ability as text: its triggers, its actions, then the conditions they refer to. */
export const describeAbility = (ability: Ability, vocabulary: RulesetVocabulary, conditions: ConditionDefinitions): string => {
  const scope = rootScope(vocabulary, conditions)
  const blocks = [
    ...ability.triggers.map((it) => describeTriggered(it, scope, 0)),
    ...ability.actions.map((it) => describeActionLines(it, scope)),
    ...[...referencedDefinitions(ability, conditions).values()].map(({ definition, potency }) =>
      describeDefinition(definition, { ...scope, potency })
    ),
  ]
  return blocks.map(render).join('\n\n')
}

/** One action's rules below its header: its requirement, then its trigger, targets and effects. */
export const describeActionBody = (action: Action, vocabulary: RulesetVocabulary, conditions: ConditionDefinitions): string => {
  const scope = rootScope(vocabulary, conditions)
  const requirement =
    action.type === ActionType.Composite && Objects.isPresent(action.requirement)
      ? [line(0, describeRequirement(action.requirement, scope), 'Requirement')]
      : []
  return render([...requirement, ...describeActionLines(action, scope).slice(1)])
}

/** One action as text, from its header down. */
export const describeAction = (action: Action, vocabulary: RulesetVocabulary, conditions: ConditionDefinitions): string => {
  return render(describeActionLines(action, rootScope(vocabulary, conditions)))
}

const entityNamer = (ruleset: Ruleset): ((reference: string) => string) => {
  return (reference) => {
    const name = ruleset.entities.find((it) => it.id === reference)?.name
    const scheme = reference.split(':')[0]
    const shared = ruleset.entities.filter((it) => it.name === name && it.id.split(':')[0] === scheme).length > 1
    return Objects.isNil(name) || shared ? referenceName(reference) : name
  }
}

export const describeEffectCondition = (condition: Expression<boolean>, ruleset: Ruleset): string => {
  const nameOf = entityNamer(ruleset)
  const possessions = (it: Expression<unknown>): Array<string> | null => {
    return ExpressionBuilders.isType(it, ContainsExpression) &&
      [CharacterValues.Traits, CharacterValues.Abilities].some((variable) => isVariable(it.collection, variable)) &&
      ExpressionBuilders.isType(it.operands, ListExpression)
      ? it.operands.items.map((item) => nameOf(`${item}`))
      : null
  }

  const required = possessions(condition)
  if (Objects.isPresent(required)) {
    return `With ${list(required, 'and')}`
  }

  const excluded = ExpressionBuilders.isType(condition, NotExpression) ? possessions(condition.value) : null
  return Objects.isPresent(excluded) ? `Without ${list(excluded, 'and')}` : `While ${formatExpression(condition)}`
}

export const describeCharacterEffect = (effect: CharacterEffect, ruleset: Ruleset): string | null => {
  const nameOf = entityNamer(ruleset)

  if (isPassive(effect)) {
    return describePassive(effect, nameOf)
  }

  switch (effect.type) {
    case CharacterEffectTypeEnum.ModifyActionEffect:
      return describeActionEffectModifier(effect as ModifyActionEffectCharacterEffect, nameOf)
    case CharacterEffectTypeEnum.GainLoadoutSlot:
      return `+1 ${nameOf((effect as GainLoadoutSlotEffect).loadoutType)} slot.`
    case CharacterEffectTypeEnum.ModifyResourcePool: {
      const { modifier, resourcePool } = effect as ModifyResourcePoolEffect
      const size = addedTo(modifier, 'size')
      return Objects.isNil(size) ? null : `${formatSigned(size)} ${nameOf(resourcePool)}${describeModifierCondition(modifier)}`
    }
    default:
      return null
  }
}
