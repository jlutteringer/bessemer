import { NumberOrInfinity } from '@bessemer/cornerstone/math'
import { Ruleset, RulesetVocabulary } from '@simulacrum/ruleset/ruleset'
import { Ability } from '@simulacrum/ruleset/ability'
import * as CharacterValues from '@simulacrum/ruleset/character-value'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Area, AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { Potency } from '@simulacrum/ruleset/damage'
import { Tag } from '@simulacrum/ruleset/tag'
import {
  AbilityEffect,
  CharacterEffect,
  CharacterEffectTypeEnum,
  DescriptiveEffect,
  GainAbilitiesEffect,
  GainAbilityEffect,
  GainLoadoutSlotEffect,
  ModifyActionEffectCharacterEffect,
  ModifyResourcePoolEffect,
} from '@simulacrum/ruleset/character-effect'
import { Modifier } from '@simulacrum/ruleset/attribute'
import { Arrays, Assertions, Maths, Objects, Patches, Strings, Tiptap } from '@bessemer/cornerstone'
import { RulesetEntityType } from '@simulacrum/ruleset/ruleset-entity'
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
  StepsExpression,
  LessThanExpression,
  LessThanOrEqualExpression,
  ListExpression,
  NotExpression,
  OrExpression,
  VariableExpression,
} from '@bessemer/cornerstone/expression/core-expression'
import { PatchType } from '@bessemer/cornerstone/patch'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { RichText, RichTextNodeType } from '@bessemer/cornerstone/rich-text'
import {
  Action,
  ActionChoice,
  ActionCondition,
  ActionConjure,
  ActionCost,
  ActionDamage,
  ActionEffect,
  ActionEffectType,
  ActionEnd,
  ActionFilterProps,
  ActionModify,
  ActionMove,
  ActionOn,
  ActionOutcomeDefinition,
  ActionOutcomes,
  ActionOverrides,
  ActionRelation,
  ActionRequirement,
  ActionRole,
  ActionSelection,
  ActionTest,
  ActionTrigger,
  ActionType,
  ActionUseAttack,
  ActionWhen,
  ActionWithAttack,
  ActionZone,
  AmountExpression,
  AttackRange,
  AttackAction,
  AttackDamage,
  AttackDamageDice,
  AttackDamageType,
  ConditionBody,
  ConditionDamageExpression,
  ConditionDefinition,
  ConditionDefinitionReference,
  ConditionDefinitions,
  ConditionIdentity,
  ConditionsExpression,
  ConditionStacks,
  CreaturesWithinExpression,
  DistanceExpression,
  HasConditionExpression,
  HasTagExpression,
  isConditionDefinition,
  IsConditionExpression,
  IsRelationExpression,
  ModifyTarget,
  OngoingDamageExpression,
  PreviousTargets,
  Resolution,
  SelectionRange,
  TargetType,
  TestDamage,
  TestDie,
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

/** "you take" / "the target takes", from the form that goes with "you". */
const does = (subject: Subject, verb: string): string => {
  const singular = verb === 'are' ? 'is' : `${verb}s`
  return `${subject.text} ${subject.you ? verb : singular}`
}

/** does, at the start of a sentence. */
const says = (subject: Subject, verb: string): string => {
  return Strings.capitalize(does(subject, verb))
}

const its = (subject: Subject): string => {
  return subject.you ? 'your' : 'its'
}

const possessive = (subject: Subject): string => {
  return subject.you ? 'Your' : `${Strings.capitalize(subject.text)}'s`
}

// ---------------------------------------------------------------------------------------------------------------------
// Scope: what the text being described is nested in

type Scope = {
  vocabulary: RulesetVocabulary
  definitionOf: (reference: ConditionDefinitionReference) => ConditionDefinition
  nameOf: (reference: string) => string
  /** The entity's name as a link, or as plain text when the ruleset doesn't have it. */
  linkTo: (entity: { id: string; name: string }) => string
  /** The name of the entity a reference is to, as a link when the ruleset has it. */
  linkReference: (reference: string) => string
  subject: Subject
  /** Damage in a used attack's outcomes adds to the attack's own. */
  extraDamage: boolean
  /** The characteristic whose value is added as potency. */
  potency?: string
  /** The enclosing condition or zone, and the creature or place it is on. */
  condition?: string
  bearer?: string
  /** The other party to a trigger, named for its event. */
  object?: string
  /** The attack chosen by an enclosing withAttack: "your Melee Weapon attack". */
  attack?: string
}

/** conditions: a creature's evaluated condition definitions, used in place of the ruleset's. */
const rootScope = (ruleset: Ruleset, conditions: ConditionDefinitions): Scope => {
  const definitionOf = ({ id }: ConditionDefinitionReference): ConditionDefinition => {
    const definition = conditions[id] ?? (ruleset.entities.find((it) => it.id === id) as ConditionDefinition | undefined)
    Assertions.assertPresent(definition, () => `Unknown condition definition: ${id}`)
    return definition
  }

  const linkTo = ({ id, name }: { id: string; name: string }): string => {
    return ruleset.entities.some((it) => it.id === id) ? `[${name}](${id})` : name
  }

  const linkReference = (reference: string): string => {
    const name = ruleset.entities.find((it) => it.id === reference)?.name
    if (Objects.isNil(name)) {
      return referenceName(reference)
    }

    const scheme = reference.split(':')[0]
    const shared = ruleset.entities.filter((it) => it.name === name && it.id.split(':')[0] === scheme).length > 1
    return `[${shared ? referenceName(reference) : name}](${reference})`
  }

  return { vocabulary: ruleset.vocabulary, definitionOf, nameOf: referenceName, linkTo, linkReference, subject: You, extraDamage: false }
}

/** The scope with someone else as its subject. */
const about = (scope: Scope, subject: Subject): Scope => {
  return { ...scope, subject }
}

const roleSubject = (role: ActionRole, scope: Scope): Subject => {
  switch (role) {
    case ActionRole.Self:
      return You
    case ActionRole.Target:
      return one('the target')
    case ActionRole.Subject:
      return one('the triggering creature')
    case ActionRole.Object:
      return one(scope.object ?? 'the creature it targeted')
    case ActionRole.Bearer:
      return one(scope.bearer ?? 'the affected creature')
    case ActionRole.Creator:
      return one('its creator')
  }
}

/** Where a range is measured from: a role, or the current subject. */
const originOf = (from: ActionRole | null | undefined, scope: Scope): Subject => {
  return Objects.isNil(from) ? scope.subject : roleSubject(from, scope)
}

const roleName = (role: ActionRole, scope: Scope): string => {
  return roleSubject(role, scope).text
}

/** Who a check or choice is about: the current subject for the target, or another role. */
const checkedSubject = (role: ActionRole, scope: Scope): Subject => {
  return role === ActionRole.Target ? scope.subject : roleSubject(role, scope)
}

const checkedName = (role: ActionRole, scope: Scope): string => {
  return checkedSubject(role, scope).text
}

const chooserOf = (by: ActionRole | null | undefined, scope: Scope): Subject => {
  return Objects.isNil(by) ? You : checkedSubject(by, scope)
}

// ---------------------------------------------------------------------------------------------------------------------
// Blocks: built as data, rendered once at the end

/** A line of text and the blocks nested under it. */
type Block = {
  /** Bold label before the text: Target, Trigger, Success. */
  label?: string
  /** Words before the label: "Then, " in "Then, **Target:** ...". */
  lead?: string
  text: string
  children: Array<Block>
}

const block = (text: string, children: Array<Block> = [], label?: string): Block => {
  return Objects.isNil(label) ? { text, children } : { text, children, label }
}

/** A heading over its blocks, or nothing when there are none. */
const section = (heading: string, children: Array<Block>): Array<Block> => {
  return Arrays.isEmpty(children) ? [] : [block(heading, children)]
}

/** Folds blocks into one: the first becomes its line, and the rest are nested under it. */
const fold = ([first, ...rest]: Array<Block>, label?: string): Block => {
  return Objects.isNil(first) ? block('', [], label) : block(body(first), [...first.children, ...rest], label)
}

/** Blocks after a bold label: the first continues its line, unless it has a label of its own. */
const labelled = (label: string, blocks: Array<Block>): Array<Block> => {
  const [first] = blocks
  if (Objects.isNil(first)) {
    return []
  }

  return [Objects.isPresent(first.label) ? block('', blocks, label) : fold(blocks, label)]
}

const body = (it: Block): string => {
  return `${it.lead ?? ''}${Objects.isNil(it.label) ? '' : `**${it.label}:** `}${it.text}`
}

const renderBlock = (it: Block): Array<RichText> => {
  const text = Tiptap.fromMarkdown(body(it)).content ?? []
  return Arrays.isEmpty(it.children)
    ? text
    : [
        ...text,
        {
          type: RichTextNodeType.BulletList,
          content: it.children.map((child) => ({ type: RichTextNodeType.ListItem, content: renderBlock(child) })),
        },
      ]
}

const render = (blocks: Array<Block>): RichText => {
  return { type: RichTextNodeType.Doc, content: blocks.flatMap(renderBlock) }
}

/** Joins a lead onto a block: before its label, or into its sentence ("Then, creates ..."). */
const withLead = (it: Block, lead: string): Block => {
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

const potencyName = ({ potency, linkReference }: Scope): string | null => {
  return Objects.isNil(potency) ? null : linkReference(potency)
}

const conditionName = (condition: ConditionIdentity, scope: Scope): string => {
  return isConditionDefinition(condition) ? scope.definitionOf(condition).name : named(condition)
}

/** The condition's name, linked to its rules unless it's defined by the ability that applies it. */
const conditionLink = (condition: ConditionIdentity, scope: Scope): string => {
  return Strings.isString(condition) || isConditionDefinition(condition) ? conditionName(condition, scope) : scope.linkTo(condition)
}

const conditionReferenceLink = (reference: string, scope: Scope): string => {
  return isDefinitionReference(reference) ? scope.nameOf(reference) : scope.linkTo({ id: reference, name: referenceName(reference) })
}

const isDefinitionReference = (reference: string): boolean => {
  return reference.startsWith(`${RulesetEntityType.Condition}:`)
}

const list = (items: Array<string>, conjunction = 'or'): string => {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} ${conjunction} ${items.at(-1)}`
}

/** Text for a value that may be missing: empty without it. */
const optional = <T>(value: T | null | undefined, text: (value: T) => string): string => {
  return Objects.isNil(value) ? '' : text(value)
}

/** A tag's name, linked when it is a condition. */
const tagName = (tag: Tag, scope: Scope): string => {
  return tag.id.startsWith(`${RulesetEntityType.ConditionTag}:`) ? scope.linkTo(tag) : tag.name
}

/** " that is Prone and Bloodied": empty without tags. */
const thatIs = (tags: Array<Tag>, scope: Scope): string => {
  return Arrays.isEmpty(tags)
    ? ''
    : ` that is ${list(
        tags.map((it) => tagName(it, scope)),
        'and'
      )}`
}

/** A bare variable reads as something its owner has: "your Movement Speed". */
const isVariable = (expression: Expression<unknown> | null | undefined): boolean => {
  return Objects.isPresent(expression) && Objects.isPresent(Expressions.getVariableName(expression))
}

/** Joins words with spaces, leaving out the empty ones. */
const words = (...parts: Array<string>): string => {
  return parts.filter((it) => it !== '').join(' ')
}

const withArticle = (noun: string): string => {
  return `${/^[aeiou]/.test(noun) ? 'an' : 'a'} ${noun}`
}

const toPlainText = (node: RichText): string => {
  if (Objects.isPresent(node.text)) {
    return node.text
  }

  return (node.content ?? [])
    .map((it) => (it.type === RichTextNodeType.Text ? toPlainText(it) : `${toPlainText(it)} `))
    .join('')
    .trim()
}

// ---------------------------------------------------------------------------------------------------------------------
// Expressions

/** An amount worked out from something else, read as "damage equal to X" rather than "X damage". */
const isComputed = (amount: Expression<number>): boolean => {
  return (
    Expressions.some(
      amount,
      (it) => ExpressionBuilders.isType(it, OngoingDamageExpression) || ExpressionBuilders.isType(it, ResourceAmountExpression)
    ) || [AttackDamage, AttackDamageDice, TriggeringDamage].some((it) => Expressions.mentions(amount, it))
  )
}

const SpecialVariables: Array<{ variable: Expression<unknown>; name: (scope: Scope) => string }> = [
  { variable: Potency, name: (scope) => potencyName(scope) ?? 'P' },
  { variable: TestDamage, name: () => 'the same' },
  { variable: TestDie, name: () => 'the die' },
  { variable: ActionCost, name: () => 'its current cost' },
  { variable: TriggeringDamage, name: () => 'the triggering damage' },
  { variable: ConditionStacks, name: () => 'stacks' },
  { variable: AttackDamage, name: (scope) => `the damage of ${scope.attack ?? 'the attack'}` },
  { variable: AttackDamageDice, name: (scope) => `the damage dice of ${scope.attack ?? 'the attack'}` },
  { variable: AttackDamageType, name: () => 'its damage type' },
]

/** Formats a value that is a number or a variable; anything else formats as an expression. */
const Formatter = new ExpressionMapper<string, Scope>((value) => `${value}`)

const formatExpression = (expression: Expression<unknown>, scope: Scope): string => {
  return Formatter.map(expression, scope)
}

Formatter.register(DescriptiveExpression, ({ description }) => description)

Formatter.register(VariableExpression, ({ name }, _, scope) => {
  const special = SpecialVariables.find((it) => Expressions.getVariableName(it.variable) === name)
  return Objects.isPresent(special) ? special.name(scope) : scope.linkReference(name)
})

Formatter.register(RandomExpressions.DiceExpression, ({ count, sides }, map) => {
  if (ExpressionBuilders.isType(count, StepsExpression)) {
    const steps = Objects.mapValues(count.steps, (it) => (it === 0 ? 0 : RandomExpressions.dice(it as Expression<number>, sides)))
    return map(Expressions.steps(count.value, steps))
  }

  return `${map(count)}d${sides}`
})

/** "1d10 (2d10 at level 5, 3d10 at level 11)" */
Formatter.register(StepsExpression, ({ value, steps }, map) => {
  const name = Expressions.isVariable(value, CharacterValues.Level) ? 'level' : map(value)
  const [first, ...rest] = Object.entries(steps)
  const later = rest.map(([key, it]) => `${map(it)} at ${name} ${key}`).join(', ')
  return first![1] === 0 ? later : `${map(first![1])} (${later})`
})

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
  const plainVariable = isVariable(amount) && ![TestDamage, AttackDamage, AttackDamageDice].some((it) => Expressions.isVariable(amount!, it))
  if (operands.length === 2 && (factor === 0.5 || factor === 2) && !plainVariable) {
    if (Expressions.isVariable(amount!, TestDamage)) {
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
      ? potencyName(scope) ?? 'P'
      : Objects.isNil(scope.potency)
      ? `${map(potencyMultiplier)}P`
      : `${map(potencyMultiplier)} × ${potencyName(scope)}`
  return Arrays.fromNilable([Objects.isNil(dice) ? null : map(dice), potency, Objects.isNil(bonus) ? null : map(bonus)]).join(' + ')
})

Formatter.register(DistanceExpression, ({ creature }, _, scope) => `the distance to ${roleName(creature, scope)}`)

/** "the target is within 8 squares": a comparison, read as a distance when its left side is one. */
const registerComparison = (definition: typeof LessThanExpression, reads: { distance: (distance: string) => string; value: string }): void => {
  Formatter.register(definition, ({ left, right }, map, scope) => {
    if (ExpressionBuilders.isType(left, DistanceExpression)) {
      return `${roleName(left.creature, scope)} is ${reads.distance(formatDistance(right as Expression<number>, scope))}`
    }

    return `${map(left)} is ${reads.value} ${map(right)}`
  })
}

registerComparison(LessThanExpression, { distance: (it) => `closer than ${it}`, value: 'less than' })
registerComparison(LessThanOrEqualExpression, { distance: (it) => `within ${it}`, value: 'at most' })
registerComparison(GreaterThanExpression, { distance: (it) => `farther than ${it}`, value: 'more than' })
registerComparison(GreaterThanOrEqualExpression, { distance: (it) => `at least ${it} away`, value: 'at least' })

Formatter.register(AndExpression, ({ operands }, map) => operands.map(map).join(' and '))

Formatter.register(OrExpression, ({ operands }, map) => operands.map(map).join(' or '))

Formatter.register(NotExpression, ({ value }, map) => `not (${map(value)})`)

Formatter.register(ContainsExpression, ({ collection, operands }, map, scope) => {
  const items = ExpressionBuilders.isType(operands, ListExpression) ? operands.items.map((it) => scope.nameOf(`${it}`)) : [map(operands)]
  return `${map(collection)} include ${list(items, 'and')}`
})

Formatter.register(ResourceAmountExpression, ({ creature, resource }, _, scope) => {
  const name = checkedName(creature, scope)
  const owner = name === scope.subject.text ? its(scope.subject) : `${name}'s`
  return `${owner} ${scope.nameOf(resource)}`
})

Formatter.register(ArrayExpressions.MapExpression, ({ list, mapper }, map) => `${map(mapper.body)} of ${map(list)}`)

Formatter.register(ArrayExpressions.FilterExpression, ({ list, predicate }, map) => `${map(list)} that are ${map(predicate.body)}`)

Formatter.register(ConditionsExpression, ({ creature }, _, scope) => `the conditions on ${roleName(creature, scope)}`)

Formatter.register(IsConditionExpression, ({ condition }, _, scope) => conditionReferenceLink(condition, scope))

Formatter.register(
  OngoingDamageExpression,
  ({ creature, condition }, _, scope) =>
    `the total ongoing damage of ${checkedName(creature, scope)}'s ${conditionReferenceLink(condition, scope)} conditions`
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
  return `${name} is ${isDefinitionReference(condition) ? 'affected by ' : ''}${conditionReferenceLink(condition, scope)}`
})

Formatter.register(HasTagExpression, ({ creature, tag }, _, scope) => `${checkedName(creature, scope)} is ${scope.nameOf(tag)}`)

Formatter.register(IsRelationExpression, ({ relation }) => relation.toLowerCase())

/** "Allies within 5 squares of you": a Creature.Within list filtered by relation. */
const formatNearby = (list: Expression<Array<unknown>>, plural: boolean, scope: Scope): { noun: string; where: string } | null => {
  if (!ExpressionBuilders.isType(list, ArrayExpressions.FilterExpression) || !ExpressionBuilders.isType(list.list, CreaturesWithinExpression)) {
    return null
  }

  const relation = list.predicate.body
  if (!ExpressionBuilders.isType(relation, IsRelationExpression)) {
    return null
  }

  const within = list.list
  return {
    noun: relationNoun([relation.relation], plural, You),
    where: `within ${formatDistance(within.range, scope)} of ${roleName(within.creature, scope)}`,
  }
}

const formatSigned = (value: Expression<number>, scope: Scope): string => {
  return Maths.isNumber(value) ? `${value < 0 ? '−' : '+'}${Math.abs(value)}` : `+${formatExpression(value, scope)}`
}

const formatDistance = (range: Expression<NumberOrInfinity>, scope: Scope): string => {
  const { singular, plural } = scope.vocabulary.distanceUnit
  return `${formatExpression(range, scope)} ${range === 1 ? singular : plural}`
}

/** " within 8 squares of the target": empty when the range is unlimited or the area says where it is. */
const formatWithin = (range: SelectionRange | null | undefined, scope: Scope, origin: Subject = You): string => {
  const measuredFrom = origin.you ? '' : ` of ${origin.text}`
  if (Objects.isNil(range) || Maths.isInfinity(range)) {
    return ''
  }

  switch (range) {
    case TouchRange:
      return ` within reach${measuredFrom}`
    case AttackRange:
      return ' within range'
    default:
      return ` within ${formatDistance(range, scope)}${measuredFrom}`
  }
}

const formatSize = (size: Expression<number>, scope: Scope): string => {
  return `${formatExpression(size, scope)}-${scope.vocabulary.distanceUnit.singular}`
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

/** "1 round", "2 rounds". */
const quantity = (amount: Expression<number>, unit: string, scope: Scope): string => {
  return `${formatExpression(amount, scope)} ${amount === 1 ? unit : `${unit}s`}`
}

/** The name of a pool, which is plural, for an amount of it: "Major Action" for 1. */
const poolUnit = (amount: Expression<number>, name: string): string => {
  return amount === 1 && name.endsWith('s') ? name.slice(0, -1) : name
}

const resourceAmount = (amount: Expression<number>, name: string, scope: Scope): string => {
  if (Maths.isNumber(amount)) {
    return `${amount} ${poolUnit(amount, name.toLowerCase())}`
  }

  return isComputed(amount)
    ? `${name.toLowerCase()} equal to ${formatExpression(amount, scope)}`
    : `${formatExpression(amount, scope)} ${name.toLowerCase()}`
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

const describePassive = (effect: AbilityEffect, scope: Scope): string => {
  if (effect.type === CharacterEffectTypeEnum.Descriptive) {
    return toPlainText(effect.description)
  }

  if (effect.type === CharacterEffectTypeEnum.GainResourcePool) {
    return `Has a ${scope.nameOf(effect.resourcePool)} pool.`
  }

  const change = describeCharacteristicPatch(effect.modifier, scope.nameOf(effect.characteristic), scope)
  return `${change}${describeModifierCondition(effect.modifier, scope)}`
}

/** describePassive as a sentence about the creature a condition or conjuration gives it to. */
const describeLasting = (effect: AbilityEffect, owner: Subject, scope: Scope): string => {
  if (effect.type === CharacterEffectTypeEnum.Descriptive) {
    return describePassive(effect, scope)
  }

  if (effect.type === CharacterEffectTypeEnum.GainResourcePool) {
    return `${owner.you ? 'You have' : 'It has'} a ${scope.nameOf(effect.resourcePool)} pool.`
  }

  const { patch } = effect.modifier
  if (patch.type !== PatchType.Set) {
    return `${describePassive(effect, scope)}.`
  }

  const value = patch.value as Expression<number>
  const name = `${Strings.capitalize(its(owner))} ${scope.nameOf(effect.characteristic)}`
  const becomes = words(isVariable(value) ? its(owner) : '', formatExpression(value, scope))
  return `${name} becomes ${becomes}${describeModifierCondition(effect.modifier, scope)}.`
}

const describeModifierCondition = ({ condition }: Modifier<unknown>, scope: Scope): string => {
  return optional(condition, (it) => ` while ${formatExpression(it, scope)}`)
}

const addedTo = ({ patch }: Modifier<unknown>, field: string): Expression<number> | null => {
  const fieldPatch = patch.type === PatchType.Patch ? (patch.patch as Record<string, unknown>)[field] : null
  return Patches.isPatch(fieldPatch) &&
    fieldPatch.type === PatchType.Apply &&
    ExpressionBuilders.isType(fieldPatch.reducer, NumericExpressions.SumExpression)
    ? (fieldPatch.value as Expression<number>)
    : null
}

const describeCharacteristicPatch = ({ patch, combinability }: Modifier<unknown>, name: string, scope: Scope): string => {
  if (!Patches.isValue(patch)) {
    return `${name} is modified`
  }

  const value = patch.value as Expression<number>
  const perStack =
    ExpressionBuilders.isType(value, NumericExpressions.MultiplyExpression) &&
    value.operands.some((it) => Expressions.isVariable(it, ConditionStacks))
  const factors = perStack ? value.operands.filter((it) => !Expressions.isVariable(it, ConditionStacks)) : [value]
  const scaled = factors.length === 1 ? factors[0]! : NumericExpressions.multiply(factors)
  if (patch.type === PatchType.Set) {
    return `${name} becomes ${formatExpression(scaled, scope)}`
  }

  const suffix = perStack ? ' per stack' : ''
  if (ExpressionBuilders.isType(patch.reducer, NumericExpressions.SumExpression)) {
    const kind = combinability.type === CombinabilityType.Singleton ? combinability.class : null
    if (!Maths.isNumber(scaled)) {
      const as = optional(kind, (it) => ` as ${withArticle(it)} bonus`)
      return `Adds ${formatExpression(scaled, scope)} to ${name}${as}${suffix}`
    }

    const target = Objects.isNil(kind) ? name : `${kind} ${scaled < 0 ? 'penalty' : 'bonus'} to ${name}`
    return `${formatSigned(scaled, scope)} ${target}${suffix}`
  }

  return ExpressionBuilders.isType(patch.reducer, NumericExpressions.MultiplyExpression)
    ? `${name} ×${formatExpression(scaled, scope)}${suffix}`
    : `${name} modified by ${formatExpression(scaled, scope)}${suffix}`
}

const describeActionEffectModifier = ({ filter, modifier }: ModifyActionEffectCharacterEffect, scope: Scope): string => {
  const { nameOf } = scope
  const tags = filter.abilityTags.map((group) => list(group.map(nameOf))).join(' ')
  const sources = [list(filter.abilities.map(nameOf)), tags === '' ? '' : `${tags} abilities`].filter((it) => it !== '')
  const from = `${sources.length === 0 ? '' : ` from ${sources.join(' and ')}`}${describeModifierCondition(modifier, scope)}`
  const subject = filter.effectTypes.includes(ActionEffectType.Damage)
    ? words(list(filter.damageTypes.map(nameOf)), 'damage')
    : words(list(filter.conditions.map(nameOf)), 'conditions')

  const changes = [
    optional(addedTo(modifier, 'amount'), (it) => `${formatSigned(it, scope)} ${subject}${from}`),
    optional(addedTo(modifier, 'potency'), (it) => `${formatSigned(it, scope)} Potency for ${subject}${from}`),
    optional(addedTo(modifier, 'extension'), (it) => `${Strings.capitalize(subject)}${from} last ${quantity(it, 'round', scope)} longer.`),
  ].filter((it) => it !== '')
  return changes.length === 0 ? `${Strings.capitalize(subject)}${from} is modified` : changes.join('; ')
}

// ---------------------------------------------------------------------------------------------------------------------
// Selections

const relationNoun = (relations: Array<ActionRelation> | undefined, plural: boolean, origin: Subject): string => {
  const targets = relations ?? [ActionRelation.Ally, ActionRelation.Enemy]
  const ally = targets.includes(ActionRelation.Ally)
  const enemy = targets.includes(ActionRelation.Enemy)
  if (!ally && !enemy) {
    return origin.you ? 'yourself' : origin.text
  }

  const [singular, plurals] = ally && enemy ? ['creature', 'creatures'] : ally ? ['ally', 'allies'] : ['enemy', 'enemies']
  if (!targets.includes(ActionRelation.Origin)) {
    return plural ? plurals : singular
  }

  return `${origin.text} or ${plural ? plurals : ally && enemy ? `one ${singular}` : withArticle(singular)}`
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

const describeSelection = (selection: ActionSelection, scope: Scope): string => {
  const origin = originOf(selection.from, scope)
  const tags = thatIs(selection.filter, scope)
  const repeats = selection.repeats ? ' (the same creature can be chosen more than once)' : ''

  const only = selection.previous === PreviousTargets.Only
  if (Objects.isPresent(selection.area)) {
    const size = formatArea(selection.area, scope)
    const placed = Objects.isNil(selection.range) ? ` around ${origin.text}` : formatWithin(selection.range, scope, origin)
    if (Objects.isNil(selection.count)) {
      return `each ${only ? 'target' : selectionNoun(selection, false, origin)}${tags} in a ${size}${placed}`
    }

    const chosen = Maths.isInfinity(selection.count) ? 'any number of' : `up to ${formatExpression(selection.count, scope)}`
    return `${chosen} ${only ? 'the targets' : selectionNoun(selection, true, origin)}${tags}${only ? '' : ' of your choice'} in a ${size}${placed}`
  }

  const count = selection.count ?? 1
  const article = selection.targets.includes(ActionRelation.Origin)
    ? ''
    : selection.targets.length === 1 && selection.targets[0] === ActionRelation.Ally
    ? 'an'
    : 'one'
  const amount = Maths.isInfinity(count) ? 'any number of' : count === 1 ? article : `up to ${formatExpression(count, scope)}`
  const chosen = words(
    only ? (count === 1 ? 'one of' : amount === 'any number of' ? amount : `${amount} of`) : amount,
    selection.previous === PreviousTargets.Exclude ? 'different' : '',
    only ? 'the targets' : selectionNoun(selection, count !== 1, origin)
  )
  return `${chosen}${tags}${formatWithin(selection.range, scope, origin)}${repeats}`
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
        return `for ${quantity(part.amount, 'round', scope)}`
      }

      const boundary = `the ${part.anchor.boundary === TurnBoundary.TurnStart ? 'start' : 'end'} of ${
        part.anchor.of === ActionRole.Self ? 'your' : 'its'
      }`
      if (part.amount === 0) {
        return `until ${boundary} turn`
      }

      return part.amount === 1 ? `until ${boundary} next turn` : `for ${quantity(part.amount, 'round', scope)}, until ${boundary} turn`
    }
    case ActionDurationType.Time:
      return `for ${quantity(part.amount, part.unit.toLowerCase(), scope)}`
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
      return `while it is ${isConditionDefinition(part.condition) ? 'affected by ' : ''}${conditionLink(part.condition, scope)}`
    case ActionDurationType.Ends: {
      const when = describeTrigger(part.trigger, about(scope, scope.subject.you ? You : one('it')), true)
      if (Objects.isNil(part.test)) {
        return `until ${when}`
      }

      const { offense, defense, defenderRolls } = part.test
      return defenderRolls
        ? `until it succeeds on a ${scope.linkTo(defense)} save against your ${scope.linkTo(offense)}, made when ${when}`
        : `until it beats your ${scope.linkTo(offense)} with its ${scope.linkTo(defense)}, made when ${when}`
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
  const timed = duration.flatMap((it) =>
    it.type === ActionDurationType.Tagged || (upkept && it.type === ActionDurationType.Time) ? [] : [describeDurationPart(it, scope)]
  )
  const caps = duration.flatMap((it) =>
    upkept && it.type === ActionDurationType.Time ? [`for up to ${quantity(it.amount, it.unit.toLowerCase(), scope)}`] : []
  )
  const tagged = duration.flatMap((it) => (it.type === ActionDurationType.Tagged ? [describeDurationPart(it, scope)] : []))
  const text = words([timed.join(' or '), ...caps].filter((it) => it !== '').join(', '), ...tagged)
  return text === '' ? '' : ` ${text}`
}

const describeStacks = (stacks: Expression<number> | null, scope: Scope): string => {
  return optional(stacks, (it) => ` (${quantity(it, 'stack', scope)})`)
}

// ---------------------------------------------------------------------------------------------------------------------
// Tests and outcomes

const BaseOutcomes: Array<ActionOutcomeDefinition> = [
  { outcome: 'success', label: 'Success', opposite: 'failure' },
  { outcome: 'failure', label: 'Failure', opposite: 'success' },
]

const describeTestRoll = (roll: Expression<number>, scope: Scope): string => {
  if (ExpressionBuilders.isType(roll, ConditionalExpression)) {
    const otherwise = Expressions.isVariable(roll.ifFalse, TestDie)
      ? ''
      : `, otherwise ${describeTestRoll(roll.ifFalse as Expression<number>, scope)}`
    return `${describeTestRoll(roll.ifTrue as Expression<number>, scope)} if ${formatExpression(roll.predicate, scope)}${otherwise}`
  }

  if (Expressions.isVariable(roll, TestDie)) {
    return 'rolling normally'
  }

  if (ExpressionBuilders.isType(roll, DescriptiveExpression)) {
    return `with ${roll.description}`
  }

  const highest = ExpressionBuilders.isType(roll, NumericExpressions.MaxExpression)
  const lowest = ExpressionBuilders.isType(roll, NumericExpressions.MinExpression)
  const operands = highest || lowest ? roll.operands : []
  if (operands.length > 0 && operands.every((it) => Expressions.isVariable(it, TestDie))) {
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
  }: {
    offense?: { id: string; name: string }
    defense?: { id: string; name: string }
    attackBonus?: Expression<number>
    roll?: Expression<number> | null
  },
  scope: Scope
): string => {
  const bonus = optional(attackBonus, (it) => `, with a bonus to the attack roll equal to ${formatExpression(it, scope)}`)
  const rolled = optional(roll, (it) => `, ${describeTestRoll(it, scope)}`)
  return `${offense ? scope.linkTo(offense) : 'its usual attack'} vs. ${defense ? scope.linkTo(defense) : 'its usual defense'}${rolled}${bonus}`
}

/** The line for the roll itself: the attacker's attack, or the defender's save. */
const describeTest = (
  test: { offense: { id: string; name: string }; defense: { id: string; name: string }; defenderRolls: boolean; roll?: Expression<number> | null },
  scope: Scope,
  against: ActionRole | null = null
): Block => {
  return test.defenderRolls
    ? block(`**${scope.linkTo(test.defense)} save** against your ${scope.linkTo(test.offense)}`)
    : block(`${describeAttack(test, scope)}${optional(against, (it) => ` of ${roleName(it, scope)}`)}`, [], 'Attack')
}

/** One labelled block per result with effects. With save, they read from the defender's side (its success is your failure). */
const describeOutcomes = ({ outcomes }: ActionOutcomes, scope: Scope, save = false): Array<Block> => {
  return [...BaseOutcomes, ...scope.vocabulary.outcomes].flatMap(({ outcome, label, opposite }) => {
    const effects = outcomes[save ? opposite : outcome] ?? []
    return Arrays.isEmpty(effects) ? [] : [fold(describeEffects(effects, scope), label)]
  })
}

/** Puts the attack's own damage at the front of its success outcome (failure, for a save), which comes first. */
const withHit = (outcomes: Array<Block>, hit: string | null, save = false): Array<Block> => {
  if (Objects.isNil(hit)) {
    return outcomes
  }

  const label = BaseOutcomes[save ? 1 : 0]!.label
  const existing = outcomes.find((it) => it.label === label)
  const merged = Objects.isNil(existing) ? block(hit, [], label) : { ...existing, text: `${hit} ${existing.text}` }
  const others = outcomes.filter((it) => it !== existing)
  const at = save ? others.findIndex((it) => it.label === BaseOutcomes[0]!.label) + 1 : 0
  return [...others.slice(0, at), merged, ...others.slice(at)]
}

const describeOverrideDamage = ({ dice, potency, factor }: ActionOverrides, scope: Scope): string | null => {
  const scaled = optional(factor, (it) => (it === 0.5 ? 'half of ' : `${formatExpression(it, scope)}× `))
  if (Objects.isNil(dice) && Objects.isNil(potency)) {
    return Objects.isNil(factor) ? null : `${says(scope.subject, 'take')} ${scaled}its usual damage.`
  }

  const rolled = Objects.isNil(dice) ? 'ability damage dice' : `${formatExpression(dice, scope)}× ability damage dice`
  const amount = `${rolled} + ${potency ? scope.linkReference(potency.id) : 'its usual modifier'}`
  return `${says(scope.subject, 'take')} ${scaled}${Objects.isNil(factor) ? amount : `(${amount})`} damage.`
}

// ---------------------------------------------------------------------------------------------------------------------
// Effects

/** Effects that are a single sentence; the rest nest other effects. */
type SentenceEffect = Exclude<
  ActionEffect,
  | ActionTest
  | ActionUseAttack
  | ActionWithAttack
  | ActionSelection
  | ActionOn
  | ActionZone
  | ActionConjure
  | ActionCondition
  | ActionChoice
  | ActionWhen
>

const describeEffects = (effects: Array<ActionEffect>, scope: Scope): Array<Block> => {
  return effects.flatMap((effect, index) => describeEffect(effect, scope, index === 0))
}

/** first: the effect opens its block, so a nested selection reads "Against ..." rather than "Then, against ...". */
const describeEffect = (effect: ActionEffect, scope: Scope, first = false): Array<Block> => {
  // Damage in these is no longer part of an enclosing attack's
  const separate: Scope = { ...scope, extraDamage: false }
  switch (effect.type) {
    case ActionEffectType.Test:
      return [describeTest(effect, scope, effect.against), ...describeOutcomes(effect, scope, effect.defenderRolls)]
    case ActionEffectType.UseAttack:
      return describeUseAttack(effect, scope)
    case ActionEffectType.WithAttack: {
      const attack = describeFilter(effect.filter, true)
      return effect.expend
        ? [block(`You expend a ${attack}.`), ...describeEffects(effect.effects, { ...scope, attack: `that ${attack}` })]
        : describeEffects(effect.effects, { ...scope, attack: `your ${attack}` })
    }
    case ActionEffectType.Select:
      return [describeNestedSelection(effect, separate, first)]
    case ActionEffectType.On:
      return describeEffects(effect.effects, about(separate, roleSubject(effect.role, scope)))
    case ActionEffectType.Zone:
      return [describeZone(effect, separate)]
    case ActionEffectType.Conjure:
      return [describeConjure(effect, separate)]
    case ActionEffectType.Condition:
      return [describeCondition(effect, separate)]
    case ActionEffectType.Choose:
      return [describeChoice(effect, scope, (effects) => describeEffects(effects, scope))]
    case ActionEffectType.When:
      return describeWhen(effect, scope)
    default:
      return [block(describeSentence(effect, scope))]
  }
}

const describeSentence = (effect: SentenceEffect, scope: Scope): string => {
  const subject = scope.subject
  switch (effect.type) {
    case ActionEffectType.Damage:
      return describeDamage(effect, scope)
    case ActionEffectType.GainResource:
      return `${says(subject, 'gain')} ${resourceAmount(effect.amount, effect.resource.name, scope)}.`
    case ActionEffectType.LoseResource:
      return `${says(subject, 'lose')} ${resourceAmount(effect.amount, effect.resource.name, scope)}.`
    case ActionEffectType.Move:
      return describeMove(effect, scope)
    case ActionEffectType.Modify:
      return describeModify(effect, scope)
    case ActionEffectType.SetCost:
      return describeSetCost(effect.resource.name, effect.amount, scope)
    case ActionEffectType.Redirect:
      return `The triggering attack targets ${subject.text} instead.`
    case ActionEffectType.Reroll:
      return 'Reroll the triggering roll and use the new result.'
    case ActionEffectType.Negate:
      return `The triggering action has no effect on ${subject.text}.`
    case ActionEffectType.End:
      return describeEnd(effect, scope)
    case ActionEffectType.Expire:
      return `${scope.condition ?? 'This effect'} ends.`
    case ActionEffectType.Destroy:
      return `${says(subject, 'are')} destroyed.`
    case ActionEffectType.Stacks: {
      const removing = Maths.isNumber(effect.amount) && effect.amount < 0
      const amount = Maths.isNumber(effect.amount) ? Math.abs(effect.amount) : effect.amount
      return `${removing ? 'Remove' : 'Add'} ${quantity(amount, 'stack', scope)} ${removing ? 'from' : 'to'} ${scope.condition ?? 'this effect'}.`
    }
    case ActionEffectType.TestDuration:
      return `${says(subject, 'make')} ${effect.tag.test ?? `a test against ${effect.tag.name}`}.`
    case ActionEffectType.Refund:
      return 'This use is not expended.'
    case ActionEffectType.Descriptive:
      return effect.description
  }
}

const describeUseAttack = (effect: ActionUseAttack, scope: Scope): Array<Block> => {
  const { offense, defense, attackBonus, damageBonus, range, roll } = effect.overrides
  const targetAttacks = effect.by === ActionRole.Target
  const attacker = Objects.isNil(effect.by) ? You : roleSubject(effect.by, scope)
  const against = targetAttacks ? '' : ` against ${scope.subject.text}`
  const reach = optional(range, (it) => `, with a range of ${formatDistance(it, scope)}`)
  const yours = Objects.isPresent(effect.by) && isVariable(damageBonus) ? 'your ' : ''
  const bonus = optional(damageBonus, (it) => `, adding ${yours}${formatExpression(it, scope)} to its damage`)
  const outcomeScope: Scope = { ...(targetAttacks ? about(scope, one('the creature it attacks')) : scope), extraDamage: true }
  return [
    block(`${says(attacker, 'make')} a ${describeFilter(effect.filter, true)}${against}${reach}${bonus}.`),
    ...([offense, defense, attackBonus, roll].some(Objects.isPresent) ? [block(describeAttack(effect.overrides, scope), [], 'Attack')] : []),
    ...withHit(describeOutcomes(effect, outcomeScope), describeOverrideDamage(effect.overrides, outcomeScope)),
  ]
}

const describeWhen = ({ predicate, effects, otherwise }: ActionWhen, scope: Scope): Array<Block> => {
  const condition = `If ${formatExpression(predicate, about(scope, one(scope.subject.indefinite)))}`
  const inline = describeEffects(effects, about(scope, one('it')))
  if (Arrays.isEmpty(otherwise) && inline.length === 1 && Arrays.isEmpty(inline[0]!.children)) {
    return [withLead(inline[0]!, `${condition}, `)]
  }

  return [block(`${condition}:`, describeEffects(effects, scope)), ...section('Otherwise:', describeEffects(otherwise, scope))]
}

const describeDamage = ({ amount, damageType, potency }: ActionDamage, scope: Scope): string => {
  const typed = Objects.isPresent(damageType) && !ExpressionBuilders.isExpression(damageType) ? scope.linkTo(damageType) : ''
  const ofType = ExpressionBuilders.isExpression(damageType) ? `, of ${formatExpression(damageType, scope)}` : ''
  const withPotency = potency === 0 ? '' : ` (Potency ${formatSigned(potency, scope)})`
  const extra = scope.extraDamage && !Expressions.mentions(amount, TestDamage)
  const formatted = formatExpression(amount, scope)
  const damage = isComputed(amount)
    ? words(extra ? 'extra' : '', typed, `damage equal to ${formatted}`)
    : words(extra ? 'an extra' : '', formatted, typed, 'damage')
  return `${says(scope.subject, 'take')} ${damage}${ofType}${withPotency}.`
}

const describeMove = ({ movement, distance, destination }: ActionMove, scope: Scope): string => {
  const subject = scope.subject
  const mover = subject.you ? `You ${movement.toLowerCase()}` : `${Strings.capitalize(movement)} ${subject.text}`
  const within = optional(destination, (it) => `within ${formatDistance(it.within, scope)} of ${roleName(it.of, scope)}`)
  if (Objects.isNil(distance)) {
    return `${mover} to a space ${Strings.isEmpty(within) ? 'anywhere' : within}.`
  }

  const length = `${subject.you && isVariable(distance) ? 'your ' : ''}${formatDistance(distance, scope)}`
  if (!Strings.isEmpty(within)) {
    return `${mover} up to ${length}, ending ${within}.`
  }

  return `${mover} ${distance === 1 ? '' : 'up to '}${length}.`
}

const describeModify = ({ what, amount }: ActionModify, scope: Scope): string => {
  const name = what === ModifyTarget.Roll ? 'roll' : 'damage'
  if (Maths.isNumber(amount)) {
    return `The triggering ${name} is ${amount < 0 ? 'reduced' : 'increased'} by ${Math.abs(amount)}.`
  }

  const factors = ExpressionBuilders.isType(amount, NumericExpressions.MultiplyExpression) ? amount.operands : []
  const prevented = what === ModifyTarget.Damage && factors.includes(-1) && factors.some((it) => Expressions.isVariable(it, TriggeringDamage))
  return prevented ? 'The triggering damage is prevented.' : `The triggering ${name} is modified by ${formatExpression(amount, scope)}.`
}

/** "The target's Burning ends", or the subject choosing which of its conditions end. */
const describeEnd = ({ filter, count, optional, by }: ActionEnd, scope: Scope): string => {
  const subject = scope.subject
  const names = filter.map((it) => conditionLink(it, scope))
  if (Objects.isNil(count) || (Maths.isInfinity(count) && !optional)) {
    return names.length === 0
      ? `All of ${possessive(subject).toLowerCase()} conditions end.`
      : `${possessive(subject)} ${list(names, 'and')} ${names.length === 1 ? 'ends' : 'end'}.`
  }

  const chooser = chooserOf(by, scope)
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
    ? `${Strings.capitalize(chooser.text)} can end ${amount} ${noun} ${where}.`
    : `${says(chooser, 'end')} ${amount} ${noun} of ${its(chooser)} choice ${where}.`
}

/** A selection nested in effects: "Against one creature within 5 squares:" and its effects below. */
const describeNestedSelection = (selection: ActionSelection, scope: Scope, first: boolean): Block => {
  const [choice] = selection.effects
  if (
    selection.effects.length === 1 &&
    choice?.type === ActionEffectType.Choose &&
    choice.by === ActionRole.Target &&
    Objects.isNil(selection.count) &&
    Objects.isNil(selection.area)
  ) {
    const chooser: Scope = about(scope, one(describeSelection(selection, scope)))
    return describeChoice(choice, chooser, (effects) => describeEffects(effects, about(scope, one('it'))))
  }

  const subject =
    Objects.isNil(selection.count) && Objects.isNil(selection.area) ? one(`that ${selectedType(selection) ?? 'creature'}`) : one('each of them')
  return block(
    `${first ? 'Against' : 'Then, against'} ${describeSelection(selection, scope)}:`,
    describeEffects(selection.effects, about(scope, subject))
  )
}

/** Reads the usual shapes (cost − N, max(floor, cost − N)) as "costs N fewer X (minimum floor)". */
const describeSetCost = (name: string, amount: Expression<number>, scope: Scope): string => {
  const shift = (it: Expression<number>): number | null => {
    if (!ExpressionBuilders.isType(it, NumericExpressions.SumExpression) || it.operands.length !== 2) {
      return null
    }

    const delta = it.operands.find((operand) => !Expressions.isVariable(operand, ActionCost))
    return it.operands.some((operand) => Expressions.isVariable(operand, ActionCost)) && Maths.isNumber(delta) ? delta : null
  }
  const change = (delta: number): string => {
    const count = Math.abs(delta)
    return `costs ${count} ${delta < 0 ? 'fewer' : 'more'} ${poolUnit(count, name)}`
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

const describeCondition = (effect: ActionCondition, scope: Scope): Block => {
  const { condition, stacks, extension } = effect
  const name = conditionName(condition, scope)
  const definition = isConditionDefinition(condition) ? scope.definitionOf(condition) : null
  const affected = Strings.isString(condition) || Objects.isPresent(definition) ? `affected by ${name}` : conditionLink(condition, scope)
  const duration = describeDuration(effect.duration ?? definition?.duration ?? null, scope)
  const extended = extension === 0 ? '' : `, extended by ${quantity(extension, 'round', scope)}`
  const ends = Objects.isNil(stacks) ? '' : ' It ends early if it has no stacks left.'
  return block(
    `${says(scope.subject, 'are')} ${affected}${describeStacks(stacks, scope)}${duration}${extended}.${ends}`,
    describeConditionBody(effect, name, scope, scope.subject.you ? You : undefined)
  )
}

/** What a condition does while it lasts, with the creature it is on as the subject. */
const describeConditionBody = (
  condition: ConditionBody,
  name: string,
  scope: Scope,
  bearer: Subject = one('the affected creature')
): Array<Block> => {
  const inner: Scope = { ...scope, subject: bearer, condition: name, bearer: bearer.text }
  return [
    ...condition.effects.filter(isPassive).map((it) => block(describeLasting(it, bearer, scope))),
    ...labelled('Ongoing', describeEffects(condition.ongoingEffects, inner)),
    ...labelled('When it ends', describeEffects(condition.endEffects, inner)),
    ...condition.triggers.flatMap((it) => describeTriggered(it, inner)),
    ...[...condition.actions, ...upkeepActions(condition.duration)].flatMap((it) => describeActionBlocks(it, inner)),
  ]
}

const describeChoice = (choice: ActionChoice, scope: Scope, describeOption: (effects: Array<ActionEffect>) => Array<Block>): Block => {
  const subject = chooserOf(choice.by, scope)
  const chooser = Strings.capitalize(subject.text)
  const [only] = choice.options
  if (choice.optional && choice.options.length === 1) {
    const blocks = describeOption(only!.effects)
    const [first] = blocks
    const isSentence = blocks.length === 1 && Objects.isNil(first!.label) && Arrays.isEmpty(first!.children)
    return isSentence && first!.text.startsWith(`${chooser} `)
      ? block(`${chooser} can ${first!.text.slice(chooser.length + 1)}`)
      : block(`${chooser} can:`, blocks)
  }

  return block(
    `${choice.optional ? `${chooser} can choose` : says(subject, 'choose')} one:`,
    choice.options.map(({ effects, label }) => {
      const blocks = describeOption(effects)
      return Objects.isPresent(label) && blocks[0]?.label === 'Target' ? block('', blocks, label) : fold(blocks, label ?? undefined)
    })
  )
}

// ---------------------------------------------------------------------------------------------------------------------
// Zones and conjurations

const describeArea = (zone: ActionZone, scope: Scope): string => {
  const origin = originOf(zone.from, scope)
  const within = formatWithin(zone.range, scope, origin)
  return Objects.isNil(zone.area) ? `a point${within}` : `a ${formatArea(zone.area, scope)} centered on a point${within}`
}

const describeZone = (zone: ActionZone, scope: Scope): Block => {
  const name = zone.name ?? 'the zone'
  const inner: Scope = { ...scope, subject: one('a creature in it'), condition: name, bearer: name }
  const isLasting = (it: ActionEffect): it is ActionCondition => it.type === ActionEffectType.Condition && Objects.isNil(it.duration)
  const lasting = zone.ongoingEffects.filter(isLasting)
  const recurring = zone.ongoingEffects.filter((it) => !isLasting(it))
  return block(`Creates ${name} in ${describeArea(zone, scope)}${describeDuration(zone.duration, scope)}.`, [
    ...(zone.tags.length === 0 ? [] : [block(`${name} is ${zone.tags.map(scope.linkTo).join(' and ')}.`)]),
    ...describeZoneEffects(zone.immediateEffects, `When it appears, against each creature in ${name}:`, name, scope),
    ...(lasting.length === 0 ? [] : [block(`Creatures in ${name} are ${lasting.map((it) => conditionLink(it.condition, scope)).join(' and ')}.`)]),
    ...describeZoneEffects(recurring, `Ongoing, against each creature in ${name}:`, name, scope),
    ...describeZoneEffects(zone.endEffects, `When it ends, against each creature in ${name}:`, name, scope),
    ...[...zone.actions, ...upkeepActions(zone.duration)].flatMap((it) => describeActionBlocks(it, inner)),
  ])
}

/** A zone's effects on the creatures in it; a selection among them is measured from the zone. */
const describeZoneEffects = (effects: Array<ActionEffect>, header: string, name: string, scope: Scope): Array<Block> => {
  const selections = effects.filter((it) => it.type === ActionEffectType.Select)
  const direct = effects.filter((it) => it.type !== ActionEffectType.Select)
  return [
    ...section(
      header,
      direct.flatMap((it) => describeEffect(it, about(scope, one('each of them'))))
    ),
    ...selections.flatMap((it) => describeEffect(it, about(scope, one(name)))),
  ]
}

const describeConjure = (conjuration: ActionConjure, scope: Scope): Block => {
  const { name, characteristics, effects, actions } = conjuration.creature
  const origin = originOf(conjuration.from, scope)
  const within = formatWithin(conjuration.range, scope, origin)
  const stats = Object.entries(characteristics).map(([reference, value]) => `${formatExpression(value, scope)} ${referenceName(reference)}`)
  const inner: Scope = { ...scope, subject: one(name), bearer: name }
  return block(`Conjures ${name} in an unoccupied space${within}${describeDuration(conjuration.duration, scope)}.`, [
    ...(stats.length === 0 ? [] : [block(`${name} has ${stats.join(', ')}.`)]),
    ...effects.filter(isPassive).map((it) => block(describeLasting(it, inner.subject, scope))),
    ...labelled('When it appears', describeEffects(conjuration.onCreate, inner)),
    ...[...actions, ...upkeepActions(conjuration.duration)].flatMap((it) => describeActionBlocks(it, inner)),
  ])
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
  return one(`${noun.startsWith('you') ? noun : withArticle(noun)}${thatIs(party.filter, scope)}${formatWithin(party.range, scope)}`)
}

/** "an enemy within 1 square starts its turn": onCondition when the trigger belongs to a condition, so its subject defaults to the bearer. */
const describeTrigger = (trigger: ActionTrigger, scope: Scope, onCondition: boolean): string => {
  const subject = describeParty(trigger.subject, onCondition ? scope.subject : You, scope)
  const object = describeParty(trigger.object, one('a creature'), scope).text
  const source = optional(trigger.source, (it) => ` with a ${describeFilter(it, false)}`)
  const damageTypes = list(trigger.damageTypes.map((it) => named(it).toLowerCase()))
  switch (trigger.event) {
    case TriggerEvent.TurnStart:
      return `${does(subject, 'start')} ${its(subject)} turn`
    case TriggerEvent.TurnEnd:
      return `${does(subject, 'end')} ${its(subject)} turn`
    case TriggerEvent.FailsSave:
      return `${does(subject, 'fail')} a saving throw against ${scope.condition ?? 'this effect'}`
    case TriggerEvent.Attacks:
      return `${does(subject, 'attack')} ${object}${source}`
    case TriggerEvent.HitsWithAttack:
      return `${does(subject, 'hit')} with an attack${source}`
    case TriggerEvent.HitByAttack:
      return `${does(subject, 'are')} hit by an attack${optional(trigger.object, () => ` from ${object}`)}${source}${
        damageTypes === '' ? '' : ` that deals ${damageTypes} damage`
      }`
    case TriggerEvent.MissedByAttack:
      return `an attack misses ${subject.text}`
    case TriggerEvent.TakesDamage:
      return `${does(subject, 'take')} ${words(damageTypes, 'damage')}${source}`
    case TriggerEvent.UsesAction:
      return `${does(subject, 'use')} ${Objects.isNil(trigger.source) ? 'an action' : `a ${describeFilter(trigger.source, false)}`}`
    case TriggerEvent.FailsTest: {
      const tests = trigger.tests.map((it) => named(it).toLowerCase())
      return `${does(subject, 'fail')} a ${tests.length === 0 ? 'check' : list(tests)}`
    }
  }
}

const describeRequirement = (requirement: ActionRequirement, scope: Scope): string => {
  return Strings.isString(requirement) ? requirement : `${Strings.capitalize(formatExpression(requirement, scope))}.`
}

const describeTriggerLine = (trigger: ActionTrigger, scope: Scope): Block => {
  const requirement = optional(trigger.requirement, (it) => ` · Requirement: ${describeRequirement(it, scope)}`)
  return block(`${Strings.capitalize(describeTrigger(trigger, scope, Objects.isPresent(scope.condition)))}${requirement}`, [], 'Trigger')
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

const describeTriggered = (triggered: TriggeredAction, scope: Scope): Array<Block> => {
  return [describeTriggerLine(triggered, scope), ...describeResolution(triggered, withTriggerObject(triggered, scope), true)]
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
const describeHeader = (action: Action, scope: Scope): Block => {
  const costs = action.costs.flatMap(({ cost, resource }) =>
    Objects.isNil(resource) ? [] : [`${formatExpression(cost, scope)} ${poolUnit(cost, resource.name)}`]
  )
  const showClass = action.class !== ActionClass.Action || Arrays.isEmpty(costs)
  const title = Arrays.fromNilable([action.name, showClass ? ActionClassNames[action.class] : null])
  const [bold, plain] = Arrays.isEmpty(title) ? [costs.slice(0, 1), costs.slice(1)] : [title, costs]
  const requirement =
    action.type === ActionType.Attack || Objects.isNil(action.requirement) ? [] : [`Requirement: ${describeRequirement(action.requirement, scope)}`]
  return block([`**${bold.join(' · ')}**`, ...plain, ...requirement].join(' · '))
}

const describeAttackAction = (action: AttackAction, scope: Scope): Block => {
  const potency = optional(action.potency, (it) => ` + ${scope.linkReference(it.id)}`)
  const damage = `The target takes ${formatExpression(action.dice, scope)}${potency} ${scope.linkTo(action.damageType)} damage.`
  const target: Scope = about(scope, one('the target'))
  return block(
    `One creature${formatWithin(action.range, scope)}`,
    [
      describeTest(action, scope),
      ...withHit(describeOutcomes(action, target, action.defenderRolls), damage, action.defenderRolls),
      ...describeEffects(action.effects, target),
    ],
    'Target'
  )
}

/** One of an action's own effects: a creature it picks or names gets a Target line. omitNamed leaves that out for a named one. */
const describeStep = (step: ActionEffect, scope: Scope, omitNamed: boolean): Array<Block> => {
  switch (step.type) {
    case ActionEffectType.Choose:
      return [describeChoice(step, scope, (effects) => describeSteps(effects, scope, omitNamed))]
    case ActionEffectType.On: {
      const subject = roleSubject(step.role, scope)
      const effects = describeEffects(step.effects, about(scope, subject))
      return omitNamed ? effects : [block(subject.you ? 'Self' : Strings.capitalize(subject.text), effects, 'Target')]
    }
    case ActionEffectType.Select: {
      const many = Objects.isNil(step.count) ? Objects.isPresent(step.area) : step.count !== 1
      const subject = many ? each('target') : one(`the ${selectedType(step) ?? 'target'}`)
      return [
        block(
          Strings.capitalize(describeSelection(step, scope)),
          step.effects.flatMap((effect) => describeEffect(effect, about(scope, subject))),
          'Target'
        ),
      ]
    }
    default:
      return describeEffect(step, scope)
  }
}

const StepTypes: Array<ActionEffectType> = [
  ActionEffectType.Select,
  ActionEffectType.On,
  ActionEffectType.Zone,
  ActionEffectType.Conjure,
  ActionEffectType.Choose,
]

/** An action's own effects in order. Each new target, zone or choice after the first reads as "Then, ...". */
const describeSteps = (effects: Array<ActionEffect>, scope: Scope, omitNamed = false): Array<Block> => {
  return effects.flatMap((step, index) => {
    const [first, ...rest] = describeStep(step, scope, omitNamed)
    if (Objects.isNil(first)) {
      return []
    }

    return index === 0 || !StepTypes.includes(step.type) ? [first, ...rest] : [withLead(first, 'Then, '), ...rest]
  })
}

const describeResolution = (resolution: Resolution, scope: Scope, omitNamed = false): Array<Block> => {
  const inner = Objects.isNil(resolution.potency) ? scope : { ...scope, potency: resolution.potency.id }
  return describeSteps(resolution.effects, inner, omitNamed).filter((it) => body(it).trim() !== '')
}

/** What an action does, below its header: its trigger, targets and effects. */
const describeActionRules = (action: Action, scope: Scope): Array<Block> => {
  if (action.type === ActionType.Attack) {
    return [describeAttackAction(action, scope)]
  }

  return Objects.isNil(action.trigger)
    ? describeResolution(action, scope)
    : [describeTriggerLine(action.trigger, scope), ...describeResolution(action, withTriggerObject(action.trigger, scope))]
}

const describeActionBlocks = (action: Action, scope: Scope): Array<Block> => {
  return [describeHeader(action, scope), ...describeActionRules(action, scope)]
}

// ---------------------------------------------------------------------------------------------------------------------
// Condition definitions an ability refers to

const describeDefinition = (definition: ConditionDefinition, scope: Scope): Block => {
  const tags = definition.tags.length === 0 ? '' : ` (${definition.tags.map((it) => tagName(it, scope)).join(', ')})`
  return block(
    `**${definition.name}** · Condition${tags}${describeDuration(definition.duration, scope)}`,
    describeConditionBody(definition, definition.name, scope)
  )
}

type ReferencedDefinition = { definition: ConditionDefinition; potency: string | undefined }

/** Every condition definition the value refers to, however deeply, with the potency in effect where it is applied. */
const referencedDefinitions = (
  value: unknown,
  scope: Scope,
  potency: string | undefined = undefined,
  found: Map<string, ReferencedDefinition> = new Map()
): Map<string, ReferencedDefinition> => {
  if (isConditionDefinition(value)) {
    if (!found.has(value.id)) {
      const definition = scope.definitionOf(value)
      found.set(value.id, { definition, potency })
      referencedDefinitions({ ...definition, type: undefined }, scope, potency, found)
    }
  } else if (Array.isArray(value)) {
    value.forEach((it) => referencedDefinitions(it, scope, potency, found))
  } else if (Objects.isObject(value)) {
    const resolution = value as Partial<Resolution>
    const applied = Objects.isPresent(resolution.effects) && Objects.isPresent(resolution.potency) ? resolution.potency.id : potency
    Object.values(value).forEach((it) => referencedDefinitions(it, scope, applied, found))
  }

  return found
}

// ---------------------------------------------------------------------------------------------------------------------
// Entry points (public through Actions.describe, Actions.describeBody, Abilities.describe and CharacterEffects.describe)

/** The whole ability: its triggers, its actions, then the conditions they refer to. */
export const describeAbility = (ability: Ability, ruleset: Ruleset, conditions: ConditionDefinitions): RichText => {
  const scope = rootScope(ruleset, conditions)
  return render([
    ...ability.triggers.flatMap((it) => describeTriggered(it, scope)),
    ...ability.actions.flatMap((it) => describeActionBlocks(it, scope)),
    ...[...referencedDefinitions(ability, scope).values()].map(({ definition, potency }) => describeDefinition(definition, { ...scope, potency })),
  ])
}

/** One action's rules below its header: its requirement, then its trigger, targets and effects. */
export const describeActionBody = (action: Action, ruleset: Ruleset, conditions: ConditionDefinitions): RichText | null => {
  const scope = rootScope(ruleset, conditions)
  const requirement =
    action.type === ActionType.Composite && Objects.isPresent(action.requirement)
      ? [block(describeRequirement(action.requirement, scope), [], 'Requirement')]
      : []
  const blocks = [...requirement, ...describeActionRules(action, scope)]
  return Arrays.isEmpty(blocks) ? null : render(blocks)
}

/** One action, from its header down. */
export const describeAction = (action: Action, ruleset: Ruleset, conditions: ConditionDefinitions): RichText => {
  return render(describeActionBlocks(action, rootScope(ruleset, conditions)))
}

/** A scope whose names link to their entities. */
const linkedScope = (ruleset: Ruleset): Scope => {
  const scope = rootScope(ruleset, {})
  return { ...scope, nameOf: scope.linkReference }
}

export const describeEffectCondition = (condition: Expression<boolean>, ruleset: Ruleset): RichText => {
  const scope = linkedScope(ruleset)
  const possessions = (it: Expression<unknown>): Array<string> | null => {
    return ExpressionBuilders.isType(it, ContainsExpression) &&
      [CharacterValues.Traits, CharacterValues.Abilities].some((variable) => Expressions.isVariable(it.collection, variable)) &&
      ExpressionBuilders.isType(it.operands, ListExpression)
      ? it.operands.items.map((item) => scope.nameOf(`${item}`))
      : null
  }

  const required = possessions(condition)
  if (Objects.isPresent(required)) {
    return Tiptap.fromMarkdown(`With ${list(required, 'and')}`)
  }

  const excluded = ExpressionBuilders.isType(condition, NotExpression) ? possessions(condition.value) : null
  return Tiptap.fromMarkdown(Objects.isPresent(excluded) ? `Without ${list(excluded, 'and')}` : `While ${formatExpression(condition, scope)}`)
}

export const describeProgressionLevel = (progression: Expression<number>, level: number, ruleset: Ruleset): RichText => {
  return Tiptap.fromMarkdown(`${formatExpression(progression, linkedScope(ruleset))} ${level}`)
}

export const describeCharacterEffect = (effect: CharacterEffect, ruleset: Ruleset): RichText | null => {
  if (effect.type === CharacterEffectTypeEnum.Descriptive) {
    return (effect as DescriptiveEffect).description
  }

  const text = characterEffectText(effect, linkedScope(ruleset))
  return Objects.isNil(text) ? null : Tiptap.fromMarkdown(text)
}

const characterEffectText = (effect: CharacterEffect, scope: Scope): string | null => {
  if (isPassive(effect)) {
    return describePassive(effect, scope)
  }

  switch (effect.type) {
    case CharacterEffectTypeEnum.ModifyActionEffect:
      return describeActionEffectModifier(effect as ModifyActionEffectCharacterEffect, scope)
    case CharacterEffectTypeEnum.GainAbility: {
      const { ability, loadout } = effect as GainAbilityEffect
      return Objects.isNil(loadout) ? `You have ${scope.linkReference(ability)}.` : null
    }
    case CharacterEffectTypeEnum.GainAbilities: {
      const { filter, loadout } = effect as GainAbilitiesEffect
      return Objects.isNil(loadout) && !Arrays.isEmpty(filter.specificOptions)
        ? `You have ${list(filter.specificOptions.map(scope.linkReference), 'and')}.`
        : null
    }
    case CharacterEffectTypeEnum.GainLoadoutSlot: {
      const { loadoutType, filter, count } = effect as GainLoadoutSlotEffect
      const only = [...filter.tags.map((group) => list(group.map(scope.nameOf))), list(filter.specificOptions.map(scope.nameOf))].filter(
        (it) => !Strings.isEmpty(it)
      )
      return `+${count} ${scope.nameOf(loadoutType)} ${count === 1 ? 'slot' : 'slots'}${only.length === 0 ? '' : ` (${only.join(', ')} only)`}.`
    }
    case CharacterEffectTypeEnum.ModifyResourcePool: {
      const { modifier, resourcePool } = effect as ModifyResourcePoolEffect
      const size = addedTo(modifier, 'size')
      return Objects.isNil(size) ? null : `${formatSigned(size, scope)} ${scope.nameOf(resourcePool)}${describeModifierCondition(modifier, scope)}`
    }
    default:
      return null
  }
}
