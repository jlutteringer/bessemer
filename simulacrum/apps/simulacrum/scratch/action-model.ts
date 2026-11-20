import { Characteristic } from '@simulacrum/ruleset/characteristic'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Area, Range } from '@simulacrum/ruleset/targeting'
import { ActionTag, ConditionTag, CreatureTag, TagFilterProps, ZoneTag } from '@simulacrum/ruleset/tag'
import { DamageType, Potency } from '@simulacrum/ruleset/damage'
import { AbilityEffect } from '@simulacrum/ruleset/character-effect'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { Expression, ExpressionBuilders, ExpressionResult, Expressions, NumericExpressions } from '@bessemer/cornerstone/expression'
import { ActionDuration, ActionDurationProps } from './action-durations'
import * as ActionDurations from './action-durations'
import { Assertions, Objects, Patches, Strings, Eithers } from '@bessemer/cornerstone'
import { Attributes, CharacterEffects } from '@simulacrum/ruleset'

/** Who a selection can pick, relative to the creature it is measured from (its from, default you). */
export enum ActionRelation {
  /** The creature the selection is measured from. */
  Origin = 'Origin',
  /** Its allies, not counting itself. */
  Ally = 'Ally',
  /** Its enemies. */
  Enemy = 'Enemy',
}

export const AnyNumber = 'AnyNumber'

/** A creature (or place) by the role it plays where it is referenced. */
export enum ActionRole {
  /** The creature using the ability. */
  You = 'You',
  /** The creature the current effect applies to. Changes inside each nested select. */
  Target = 'Target',
  /** In a triggered action: the creature the trigger event is about (the attacker in "when a creature attacks you"). */
  Subject = 'Subject',
  /** In a triggered action: the other party to the event (the creature attacked). */
  Object = 'Object',
  /** Inside a condition or zone: the creature the condition is on, or the zone itself. Fixed however deeply effects nest. */
  Bearer = 'Bearer',
}

export type ActionTargetingBaseProps = {
  from?: ActionRole
  range?: Range
  area?: Area
}

export type ActionTargetingBase = {
  from: ActionRole | null
  range: Range | null
  area: Area | null
}

export type CreatureCriteriaProps = {
  range?: Range
  targets?: Array<ActionRelation>
  filter?: Array<CreatureTag | ConditionTag>
}

export type CreatureCriteria = {
  range: Range | null
  targets: Array<ActionRelation>
  filter: Array<CreatureTag | ConditionTag>
}

/** How a selection treats creatures this action already selected. */
export enum PreviousTargets {
  /** They can't be chosen again (Split Shot). */
  Exclude = 'Exclude',
  /** Only they can be chosen (Come and Get It). */
  Only = 'Only',
}

export type ActionSelectionProps = ActionTargetingBaseProps &
  CreatureCriteriaProps & {
    effects?: Array<ActionEffect>
    count?: Expression<number> | typeof AnyNumber
    previous?: PreviousTargets
    repeats?: boolean
  }

export type ActionSelection = ActionTargetingBase &
  CreatureCriteria & {
    type: ActionEffectType.Select
    effects: Array<ActionEffect>
    count: Expression<number> | typeof AnyNumber | null
    previous: PreviousTargets | null
    repeats: boolean
  }

export type AbilityBaseProps = {
  actions?: Array<Action>
  triggers?: Array<TriggeredAction>
}

export type AbilityBase = {
  actions: Array<Action>
  triggers: Array<TriggeredAction>
}

export type ActionZoneProps = ActionTargetingBaseProps & {
  name?: string
  duration: ActionDurationProps
  tags?: Array<ZoneTag>
  immediateEffects?: Array<ActionEffect>
  ongoingEffects?: Array<ActionEffect>
  endEffects?: Array<ActionEffect>
  actions?: Array<Action>
}

export type ActionZone = ActionTargetingBase & {
  type: ActionEffectType.Zone
  name: string | null
  duration: ActionDuration
  tags: Array<ZoneTag>
  immediateEffects: Array<ActionEffect>
  ongoingEffects: Array<ActionEffect>
  endEffects: Array<ActionEffect>
  actions: Array<Action>
}

export type ActionChoice = {
  type: ActionEffectType.Choose
  by: ActionRole | null
  optional: boolean
  options: Array<{ label: string | null; effects: Array<ActionEffect> }>
}

export type ActionTargeting = ActionSelection | ActionZone | ActionChoice

/** What fires a trigger. The subject is who the event is about; the object is the other party. */
export enum TriggerEvent {
  /** The subject starts its turn. */
  StartOfTurn = 'StartOfTurn',
  /** The subject ends its turn. */
  EndOfTurn = 'EndOfTurn',
  /** The subject fails a saving throw against the enclosing condition. */
  FailedSave = 'FailedSave',
  /** The subject attacks the object. */
  Attacks = 'Attacks',
  /** The subject hits with an attack. */
  Hits = 'Hits',
  /** The subject is hit by an attack. */
  Hit = 'Hit',
  /** An attack misses the subject. */
  Missed = 'Missed',
  /** The subject takes damage. */
  Damaged = 'Damaged',
  /** The subject fails a check. */
  FailsCheck = 'FailsCheck',
}

export enum ActionEffectType {
  Test = 'Test',
  UseAction = 'UseAction',
  Select = 'Select',
  Zone = 'Zone',
  Damage = 'Damage',
  Healing = 'Healing',
  Move = 'Move',
  Condition = 'Condition',
  Choose = 'Choose',
  When = 'When',
  Modify = 'Modify',
  Redirect = 'Redirect',
  Reroll = 'Reroll',
  Cancel = 'Cancel',
  End = 'End',
  Refund = 'Refund',
  Descriptive = 'Descriptive',
}

/** What modify(...) changes about the triggering event. */
export enum ModifyTarget {
  /** The triggering roll's result. */
  Roll = 'Roll',
  /** The triggering damage. */
  Damage = 'Damage',
  /** The triggering action's cost (Quickened Casting). */
  Cost = 'Cost',
}

/** How move(...) moves the current creature. */
export enum MovementType {
  /** A normal move at its speed. */
  Stride = 'Stride',
  /** A careful move that doesn't provoke. */
  Shift = 'Shift',
  /** You move it in any direction. */
  Slide = 'Slide',
  /** You move it directly away from you. */
  Push = 'Push',
  /** You move it directly toward you. */
  Pull = 'Pull',
  /** It moves without crossing the space in between. */
  Teleport = 'Teleport',
  /** It changes position, with no movement rules attached. */
  Move = 'Move',
}

type AtLeastOne<T> = { [K in keyof T]-?: Required<Pick<T, K>> & Partial<T> }[keyof T]

/** Criteria must narrow something: list the relations to mean any creature. */
export type TriggerPartyProps = ActionRole | AtLeastOne<CreatureCriteriaProps>

export type TriggerParty = ActionRole | CreatureCriteria

/** Matches actions by their tags. */
export type ActionFilterProps = {
  tags?: TagFilterProps<ActionTag>
}

export type ActionTriggerProps = {
  event: TriggerEvent
  subject?: TriggerPartyProps
  object?: TriggerPartyProps
  source?: ActionFilterProps
}

export type ActionTrigger = {
  event: TriggerEvent
  subject: TriggerParty | null
  object: TriggerParty | null
  source: ActionFilterProps | null
}

export type ResolutionProps = {
  potency?: Characteristic
  targeting: ActionTargeting | Array<ActionTargeting>
}

export type Resolution = {
  potency: Characteristic | null
  targeting: Array<ActionTargeting>
}

export type ActionBaseProps = {
  name?: string
  class: ActionClass
  tags?: Array<ActionTag>
}

export type ActionBase = {
  name: string | null
  class: ActionClass
  tags: Array<ActionTag>
}

export type FullActionProps = ActionBaseProps &
  ResolutionProps & {
    trigger?: ActionTriggerProps
    requirement?: string
  }

export enum ActionType {
  /** Built with action(...): any targeting and effects. */
  Full = 'Full',
  /** Built with basic(...): a stored single-target attack that deals dice + potency damage on a hit. */
  Basic = 'Basic',
}

export type FullAction = ActionBase &
  Resolution & {
    type: ActionType.Full
    trigger: ActionTrigger | null
    requirement: string | null
  }

export type BasicActionProps = ActionBaseProps &
  ActionOutcomesProps & {
    range: Range
    offense: Characteristic
    defense: Characteristic
    dice: Expression<number>
    damageType: DamageType
    potency: Characteristic
    effects?: Array<ActionEffect>
  }

export type BasicAction = ActionBase &
  ActionOutcomes & {
    type: ActionType.Basic
    range: Range
    offense: Characteristic
    defense: Characteristic
    dice: Expression<number>
    damageType: DamageType
    potency: Characteristic
    effects: Array<ActionEffect>
  }

export type Action = FullAction | BasicAction

export type TriggeredActionProps = ResolutionProps & ActionTriggerProps

export type TriggeredAction = Resolution & ActionTrigger

export type ActionAmountProps = {
  dice?: Expression<number>
  potencyMultiplier?: Expression<number>
  bonus?: Expression<number>
}

export type ConditionProps = AbilityBaseProps & {
  duration?: ActionDurationProps
  effects?: Array<AbilityEffect>
  ongoingEffects?: Array<ActionEffect>
  endEffects?: Array<ActionEffect>
}

/** A condition defined once and applied by reference, so other content (and the condition itself) can refer to it. */
export type ConditionDefinitionReference = { type: 'ConditionDefinition'; id: string }

export type ConditionDefinitionProps = ConditionProps & {
  name: string
  tags?: Array<ConditionTag>
}

export type ConditionDefinition = ConditionDefinitionReference &
  AbilityBase & {
    name: string
    tags: Array<ConditionTag>
    duration: ActionDuration | null
    effects: Array<AbilityEffect>
    ongoingEffects: Array<ActionEffect>
    endEffects: Array<ActionEffect>
  }

export type ConditionIdentity = ConditionTag | string | ConditionDefinitionReference

export type ActionOverrides = {
  offense?: Characteristic
  defense?: Characteristic
  potency?: Characteristic
  roll?: Expression<number>
  range?: Range
  dice?: Expression<number>
  factor?: Expression<number>
  attackBonus?: Expression<number>
  damageBonus?: Expression<number>
}

export type ActionOutcome = string

export type ActionOutcomeEffects = {
  success: Array<ActionEffect>
  failure: Array<ActionEffect>
  [outcome: ActionOutcome]: Array<ActionEffect> | undefined
}

export type ActionOutcomesProps = { outcomes?: Partial<ActionOutcomeEffects> }

export type ActionOutcomes = { outcomes: ActionOutcomeEffects }

export type ActionTest = {
  type: ActionEffectType.Test
  offense: Characteristic
  defense: Characteristic
  defenderRolls: boolean
  roll: Expression<number> | null
} & ActionOutcomes

export type ActionEffect =
  | ActionTest
  | ({
      type: ActionEffectType.UseAction
      filter: ActionFilterProps
      basic: boolean
      by: ActionRole | null
      overrides: ActionOverrides
    } & ActionOutcomes)
  | ActionSelection
  | ActionZone
  | { type: ActionEffectType.Damage; amount: Expression<number>; damageType: DamageType | null }
  | { type: ActionEffectType.Healing; amount: Expression<number>; temporary: boolean }
  | { type: ActionEffectType.Move; movement: MovementType; distance: Expression<number> | null; destination: MoveDestination | null }
  | (AbilityBase & {
      type: ActionEffectType.Condition
      condition: ConditionIdentity
      duration: ActionDuration | null
      effects: Array<AbilityEffect>
      ongoingEffects: Array<ActionEffect>
      endEffects: Array<ActionEffect>
    })
  | ActionChoice
  | { type: ActionEffectType.When; predicate: Expression<boolean>; effects: Array<ActionEffect>; otherwise: Array<ActionEffect> }
  | { type: ActionEffectType.Modify; what: ModifyTarget; amount: Expression<number> }
  | { type: ActionEffectType.Redirect | ActionEffectType.Reroll | ActionEffectType.Cancel | ActionEffectType.Refund }
  | { type: ActionEffectType.End; condition: ConditionTag | ConditionDefinitionReference | null }
  | { type: ActionEffectType.Descriptive; description: string }

const outcomes = (props: ActionOutcomesProps): ActionOutcomes => ({
  outcomes: { ...props.outcomes, success: props.outcomes?.success ?? [], failure: props.outcomes?.failure ?? [] },
})

const triggerParty = (props: TriggerPartyProps | undefined): TriggerParty | null => {
  if (Objects.isNil(props) || Strings.isString(props)) {
    return props ?? null
  }

  return creatureCriteria(props)
}

const creatureCriteria = (props: CreatureCriteriaProps): CreatureCriteria => ({
  range: props.range ?? null,
  targets: props.targets ?? [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy],
  filter: props.filter ?? [],
})

const resolution = (props: ResolutionProps): Resolution => ({
  potency: props.potency ?? null,
  targeting: Array.isArray(props.targeting) ? props.targeting : [props.targeting],
})

export const resolveTrigger = (props: ActionTriggerProps): ActionTrigger => ({
  event: props.event,
  subject: triggerParty(props.subject),
  object: triggerParty(props.object),
  source: props.source ?? null,
})

export const action = (props: FullActionProps): FullAction => ({
  type: ActionType.Full,
  ...resolution(props),
  name: props.name ?? null,
  class: props.class,
  tags: props.tags ?? [],
  trigger: Objects.isNil(props.trigger) ? null : resolveTrigger(props.trigger),
  requirement: props.requirement ?? null,
})

export const trigger = (props: TriggeredActionProps): TriggeredAction => ({ ...resolution(props), ...resolveTrigger(props) })

export const test = (props: {
  offense: Characteristic
  defense: Characteristic
  defenderRolls?: boolean
  roll?: Expression<number>
  outcomes: Partial<ActionOutcomeEffects>
}): ActionTest => {
  Assertions.assert(
    Object.values(props.outcomes).some((it) => (it ?? []).length > 0),
    () => 'A test needs at least one outcome'
  )
  return {
    type: ActionEffectType.Test,
    offense: props.offense,
    defense: props.defense,
    defenderRolls: props.defenderRolls ?? false,
    roll: props.roll ?? null,
    ...outcomes(props),
  }
}

export const basic = (props: BasicActionProps): BasicAction => ({
  type: ActionType.Basic,
  ...props,
  name: props.name ?? null,
  tags: props.tags ?? [],
  ...outcomes(props),
  effects: props.effects ?? [],
})

export const useAction = (filter: ActionFilterProps, props: { by?: ActionRole } & ActionOutcomesProps = {}): ActionEffect => ({
  type: ActionEffectType.UseAction,
  filter,
  basic: false,
  by: props.by ?? null,
  overrides: {},
  ...outcomes(props),
})

export const useBasic = (filter: ActionFilterProps, props: { by?: ActionRole } & ActionOverrides & ActionOutcomesProps = {}): ActionEffect => {
  const { by, outcomes: outcomeProps, ...overrides } = props
  return { type: ActionEffectType.UseAction, filter, basic: true, by: by ?? null, overrides, ...outcomes({ outcomes: outcomeProps }) }
}

const abilityBase = (props: AbilityBaseProps): AbilityBase => ({
  actions: props.actions ?? [],
  triggers: props.triggers ?? [],
})

const targetingBase = (props: ActionTargetingBaseProps): ActionTargetingBase => ({
  from: props.from ?? null,
  range: props.range ?? null,
  area: props.area ?? null,
})

export const select = (props: ActionSelectionProps): ActionSelection => ({
  type: ActionEffectType.Select,
  ...targetingBase(props),
  ...creatureCriteria(props),
  effects: props.effects ?? [],
  count: props.count ?? null,
  previous: props.previous ?? null,
  repeats: props.repeats ?? false,
})

export const zone = (props: ActionZoneProps): ActionZone => ({
  type: ActionEffectType.Zone,
  ...targetingBase(props),
  name: props.name ?? null,
  duration: ActionDurations.toDuration(props.duration),
  tags: props.tags ?? [],
  immediateEffects: props.immediateEffects ?? [],
  ongoingEffects: props.ongoingEffects ?? [],
  endEffects: props.endEffects ?? [],
  actions: props.actions ?? [],
})

export const damage = (amount: Expression<number>, damageType?: DamageType): ActionEffect => ({
  type: ActionEffectType.Damage,
  amount,
  damageType: damageType ?? null,
})

export const healing = (amount: Expression<number>, props: { temporary?: boolean } = {}): ActionEffect => ({
  type: ActionEffectType.Healing,
  amount,
  temporary: props.temporary ?? false,
})

/** Where a move must end; if no reachable space qualifies, it doesn't move. */
export type MoveDestination = { within: Expression<number>; of: ActionRole }

/** distance is how far it can move (null for no limit); destination is where it must end up. */
export const move = (movement: MovementType, distance: Expression<number> | null, props: { destination?: MoveDestination } = {}): ActionEffect => ({
  type: ActionEffectType.Move,
  movement,
  distance,
  destination: props.destination ?? null,
})

const ConditionDefinitions = new Map<string, ConditionDefinition>()

export const isConditionDefinition = (value: unknown): value is ConditionDefinitionReference =>
  Objects.isObject(value) && value['type'] === 'ConditionDefinition'

export const toReference = ({ type, id }: ConditionDefinitionReference): ConditionDefinitionReference => ({ type, id })

export const defineCondition = (reference: string, props: (self: ConditionDefinitionReference) => ConditionDefinitionProps): ConditionDefinition => {
  const self: ConditionDefinitionReference = { type: 'ConditionDefinition', id: `condition-definition:${reference}` }
  const resolved = props(self)
  const definition: ConditionDefinition = {
    ...self,
    ...abilityBase(resolved),
    name: resolved.name,
    tags: resolved.tags ?? [],
    duration: Objects.isNil(resolved.duration) ? null : ActionDurations.toDuration(resolved.duration),
    effects: resolved.effects ?? [],
    ongoingEffects: resolved.ongoingEffects ?? [],
    endEffects: resolved.endEffects ?? [],
  }
  ConditionDefinitions.set(definition.id, definition)
  return definition
}

export const getConditionDefinition = (reference: ConditionDefinitionReference): ConditionDefinition => {
  const definition = ConditionDefinitions.get(reference.id)
  Assertions.assertPresent(definition, () => `Unknown condition definition: ${reference.id}`)
  return definition
}

export const condition = <T extends ConditionIdentity>(
  condition: T,
  props: T extends ConditionDefinitionReference ? { duration?: ActionDurationProps } : ConditionProps = {}
): ActionEffect => {
  const { duration, effects, ongoingEffects, endEffects, actions, triggers } = props as ConditionProps
  return {
    type: ActionEffectType.Condition,
    condition: isConditionDefinition(condition) ? toReference(condition) : condition,
    actions: actions ?? [],
    triggers: triggers ?? [],
    duration: Objects.isNil(duration) ? null : ActionDurations.toDuration(duration),
    effects: effects ?? [],
    ongoingEffects: ongoingEffects ?? [],
    endEffects: endEffects ?? [],
  }
}

export const choose = (
  options: Array<{ label?: string; effects: Array<ActionEffect> }>,
  props: { by?: ActionRole; optional?: boolean } = {}
): ActionChoice => ({
  type: ActionEffectType.Choose,
  by: props.by ?? null,
  optional: props.optional ?? false,
  options: options.map((it) => ({ label: it.label ?? null, effects: it.effects })),
})

export const when = (
  predicate: Expression<boolean>,
  effects: Array<ActionEffect>,
  props: { otherwise?: Array<ActionEffect> } = {}
): ActionEffect => ({
  type: ActionEffectType.When,
  predicate,
  effects,
  otherwise: props.otherwise ?? [],
})

export const modify = (what: ModifyTarget, amount: Expression<number>): ActionEffect => ({ type: ActionEffectType.Modify, what, amount })

export const redirect = (): ActionEffect => ({ type: ActionEffectType.Redirect })
export const reroll = (): ActionEffect => ({ type: ActionEffectType.Reroll })
export const cancel = (): ActionEffect => ({ type: ActionEffectType.Cancel })
export const end = (condition?: ConditionTag | ConditionDefinitionReference): ActionEffect => ({
  type: ActionEffectType.End,
  condition: Objects.isNil(condition) ? null : isConditionDefinition(condition) ? toReference(condition) : condition,
})
export const refund = (): ActionEffect => ({ type: ActionEffectType.Refund })

export type ConditionInstance = { condition: ConditionIdentity; tags: Array<string>; ongoingEffects: Array<ActionEffect> }

const matchesCondition = (instance: ConditionInstance, id: string): boolean =>
  instance.tags.includes(id) || (isConditionDefinition(instance.condition) && instance.condition.id === id)

const ConditionsExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.Conditions',
  builder: (creature: ActionRole) => ({ creature }),
  resolver: (): ExpressionResult<Array<ConditionInstance>> => {
    throw new Error("Needs the creature's current conditions")
  },
})

export const conditions = ConditionsExpression.builder

export type CreatureInstance = { id: string }

const CreaturesWithinExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.Within',
  builder: (creature: ActionRole, range: Range) => ({ creature, range }),
  resolver: (): ExpressionResult<Array<CreatureInstance>> => {
    throw new Error('Needs creature positions')
  },
})

export const creaturesWithin = CreaturesWithinExpression.builder

const IsRelationExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.IsRelation',
  builder: (creature: Expression<CreatureInstance>, relation: ActionRelation) => ({ creature, relation }),
  resolver: (): ExpressionResult<boolean> => {
    throw new Error('Needs creature sides')
  },
})

export const isRelation = IsRelationExpression.builder

const HasTagExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.HasTag',
  builder: (tag: CreatureTag, creature: ActionRole = ActionRole.Target) => ({ creature, tag: tag.id }),
  resolver: (): ExpressionResult<boolean> => {
    throw new Error("Needs the creature's tags")
  },
})

export const hasTag = HasTagExpression.builder

const HasConditionExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.HasCondition',
  builder: (condition: ConditionTag | ConditionDefinitionReference, creature: ActionRole = ActionRole.Target) => ({
    creature,
    condition: condition.id,
  }),
  resolver: (expression, resolve): ExpressionResult<boolean> =>
    ExpressionBuilders.combine(
      [resolve(conditions(expression.creature))],
      ([instances]) => instances!.some((it) => matchesCondition(it, expression.condition)),
      () => expression
    ),
})

export const hasCondition = HasConditionExpression.builder

const IsConditionExpression = ExpressionBuilders.expression({
  expressionKey: 'Condition.Is',
  builder: (instance: Expression<ConditionInstance>, condition: ConditionTag | ConditionDefinitionReference) => ({
    instance,
    condition: condition.id,
  }),
  evaluate: ({ instance, condition }) => matchesCondition(instance, condition),
})

export const isCondition = IsConditionExpression.builder

const ConditionDamageExpression = ExpressionBuilders.expression({
  expressionKey: 'Condition.Damage',
  builder: (instance: Expression<ConditionInstance>) => ({ instance }),
  resolver: (expression, resolve): ExpressionResult<number> => {
    const instance = resolve(expression.instance)
    return Eithers.isLeft(instance)
      ? resolve(NumericExpressions.sum(instance.ongoingEffects.flatMap((it) => (it.type === ActionEffectType.Damage ? [it.amount] : []))))
      : Eithers.right(ExpressionBuilders.copy(expression, { instance: ExpressionBuilders.toExpression(instance) }))
  },
})

export const conditionDamage = ConditionDamageExpression.builder

const TotalExpression = ExpressionBuilders.expression({
  expressionKey: 'Roll.Total',
  builder: (rolls: Expression<Array<number>>) => ({ rolls }),
  resolver: (expression, resolve): ExpressionResult<number> => {
    const rolls = resolve(expression.rolls)
    return Eithers.isLeft(rolls)
      ? resolve(NumericExpressions.sum(rolls))
      : Eithers.right(ExpressionBuilders.copy(expression, { rolls: ExpressionBuilders.toExpression(rolls) }))
  },
})

export const total = TotalExpression.builder

const OngoingDamageExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.OngoingDamage',
  builder: (condition: ConditionTag | ConditionDefinitionReference, creature: ActionRole = ActionRole.Target) => ({
    creature,
    condition: condition.id,
  }),
  resolver: (expression, resolve): ExpressionResult<number> => {
    const instances = resolve(conditions(expression.creature))
    return Eithers.isLeft(instances)
      ? resolve(NumericExpressions.sum(instances.filter((it) => matchesCondition(it, expression.condition)).map((it) => conditionDamage(it))))
      : Eithers.right(expression)
  },
})

export const ongoingDamage = OngoingDamageExpression.builder

export const descriptive = (description: string): ActionEffect => ({ type: ActionEffectType.Descriptive, description })

// Helpers

const AmountExpression = ExpressionBuilders.expression({
  expressionKey: 'Roll.Amount',
  builder: (amount: ActionAmountProps) => ({
    dice: amount.dice ?? null,
    potencyMultiplier: amount.potencyMultiplier ?? 0,
    bonus: amount.bonus ?? null,
  }),
  resolver: ({ dice, potencyMultiplier, bonus }, resolve): ExpressionResult<number> =>
    resolve(NumericExpressions.sum([dice ?? 0, NumericExpressions.multiply([potencyMultiplier ?? 0, Potency]), bonus ?? 0])),
})

export const amount = (props: ActionAmountProps): Expression<number> => AmountExpression.builder(props)

/** The damage the enclosing test or basic attack deals on success. */
export const AttackDamage: Expression<number> = Expressions.variable('attack-damage')

/** The ruleset's die for the enclosing test (a d20 in the d20 systems). */
export const TestDie: Expression<number> = Expressions.variable('test-die')

export const half = (amount: Expression<number>): Expression<number> => NumericExpressions.multiply([amount, 0.5])
export const double = (amount: Expression<number>): Expression<number> => NumericExpressions.multiply([amount, 2])
export const negative = (amount: Expression<number>): Expression<number> => NumericExpressions.multiply([amount, -1])
export const bonus = (characteristic: Characteristic, amount: number): AbilityEffect =>
  CharacterEffects.modifyCharacteristic(characteristic, Attributes.modifier(Patches.sum(amount)))

export const PerDay: ResourcePool = { size: 1, refresh: [{ period: GameTimeUnit.Day, amount: RelativeAmount.All }] }
export const PerEncounter: ResourcePool = { size: 1, refresh: [{ period: GameTimeUnit.Encounter, amount: RelativeAmount.All }] }

export const Decisions = [
  'Builders apply defaults: each takes props with optional fields and returns complete data, with absent values as null, false or []. Meaningful absences stay null (count, from, range, area) and are interpreted where they are used, not filled in. Actions are built with action(...); a condition resolves its own actions.',
  "Actions and triggers share a Resolution (potency plus targeting). An action is something you choose to do: it always has an action type, and can have a trigger (a reaction), a requirement and a name. A trigger is something that happens on its own: it has a trigger event and no action type. Uses per day or encounter come from the ability's resource pool.",
  "Targeting is select(...) or zone(...), or an ordered list of them resolved in order. select picks creatures (from, range, area, count, targets, filter) and applies its effects to each, once. zone places a lasting area (name, from, range, area, required duration) whose effects concern the creatures inside it: immediateEffects apply once to each of them when it is placed, ongoingEffects apply while it lasts, and endEffects apply once to each of them when it ends. In ongoingEffects, a condition with no duration lasts while a creature is inside (it applies on entering and ends on leaving); every other effect recurs against each creature inside, and the ruleset decides when (in KD, during the Sustain Phase of whoever created the zone; in PF2e, at the start of each affected creature's turn). A zone's actions (Sustain) are available while it lasts. A select nested in a zone's effects is measured from the zone instead (Bigby's hand attacking an adjacent creature).",
  "targets: [ActionRelation.Origin | Ally | Enemy] says who a selection can be, relative to the creature it is measured from (its from, default you), so Origin is that creature and [Ally, Enemy] means everyone but it. A selection measured from a place is relative to the place's owner; trigger parties are relative to you. Default: all three. filter is for tags that are true of a creature on its own (Undead, Primed). There are no ally or enemy tags.",
  'count says how many creatures you choose. With no count, a select with a area takes every qualifying creature in it, and one with only a range takes 1. count: N means you choose up to N of the candidates (with or without a area). count: AnyNumber means you choose any number of them.',
  'A selection picks distinct creatures unless repeats: true. previous: Exclude skips creatures this action already selected (Split Shot); previous: Only picks among them (Come and Get It).',
  "Effects resolve in order. Ending something early with end() is the same as it running out: a condition's or zone's endEffects apply either way, so ending Burning on a Living Bomb target while it is still Primed sets off the detonation (Combustion relies on this).",
  "Selections nest: select(selection) is an effect, measured from the current creature by default. There are no user-defined names, only built-ins in the ActionRole enum: You, Target (the current creature), Subject/Object in triggered actions, and Bearer (the creature or place a condition is on) in a condition's actions and triggers.",
  'from: ActionRole.X on its own selects that creature; with a range or area it is measured from that creature. A selection with neither range nor from takes the range of the action its effects use.',
  "Tests have offense, defense and outcomes keyed by result, always from the actor's side. Every test has success and failure (KD and 4e call them hit and miss); a system can add its own keys (PF2e adds criticalSuccess and criticalFailure). The model has no built-in notion of criticals. defenderRolls: true means the target rolls its defense against your offense (a saving throw); the outcomes are still from your side.",
  "A basic action (basic({...})) is a simple stored attack: name, action type, range, offense, defense, dice, damage type, potency. It targets one creature within range, makes its test, and on success (a hit) deals dice + potency damage. The test's own outcomes add to the result and effects always apply. Anything that targets differently, makes more than one test, or doesn't deal standard damage is a full action. Weapons are abilities with a basic action.",
  'Tags live on actions (ActionTag), not abilities: one ability can hold actions that match differently (a melee strike and a thrown attack). Action filters (useBasic, useAction, trigger source) match action tags only, never a specific ability (each weapon is its own ability). Actions do not inherit ability tags.',
  "useBasic(filter, { by?, ...overrides, outcomes? }) performs a basic action and can override its offense, defense, potency, range, dice (N rolls its dice N times), factor, attackBonus or damageBonus (added to its damage, as part of the same damage). useAction(filter, { by?, outcomes? }) performs any action, with no overrides. Both act against the current creature; with by: ActionRole.Target the current creature performs it and picks its own targets. ActionOutcomes add to the used action's own and apply to whoever it targeted.",
  'Amounts are structured: amount({ dice, potencyMultiplier, bonus }) is an Expression<number> that may contain dice, so half and double damage are just NumericExpressions.multiply around it. potencyMultiplier is how many times the action\'s potency is added (the N in 2d6 + NP) (KD bands, 4e "+ ability modifier"). dice: N in overrides rolls the dice N times ([W] counting).',
  'Damage, healing (temporary: true for temporary hit points) and move are the only amount effects.',
  "A condition takes one of three forms: a condition tag (condition(Burning), defined by the ruleset), an inline condition (condition(Burning | 'Corroded', { duration, effects, ongoingEffects, endEffects, actions, triggers }), defined where it is used), or a definition (condition(LivingBomb), from defineCondition, referenced by id). Condition tags are their own entity type (ConditionTag), separate from creature tags (Undead), and only conditions give them. A definition has a name, the condition tags it gives, and its own behaviour; the use site can only set its duration. A definition can apply itself, which is how Living Bomb chains.",
  'Referring to a condition: by condition tag matches every instance that gives it (end(Burning) also ends Living Bomb, firing its endEffects); by definition matches only that definition (end(LivingBomb), hasCondition(LivingBomb)). hasCondition checks condition tags and definitions; hasTag checks creature tags. ongoingDamage takes either. An inline condition with only a name cannot be referred to elsewhere; if something needs to, make it a definition. Stacking, and what ending one tag of a multi-tag definition does, are ruleset rules.',
  "A condition's effects are passive character effects; ongoingEffects recur on the bearer on the ruleset's ongoing timing, as in a zone; endEffects apply to the bearer once when it ends (or is ended). There is no trigger event for a condition or zone ending: what happens when something ends goes in its endEffects. Damage over time is always ongoingEffects: [damage(...)]; the ruleset reads those damage effects for its stacking rules (4e and PF2e take the highest of each type, KD stacks each Burning), and ongoingDamage(tag) totals them across every instance of that condition on a creature (Combustion). When a stronger instance replaces a weaker one, the replaced instance's endEffects do not apply.",
  "Abilities and conditions have both actions and triggers. A condition's actions (Sustain, Riposte's interrupt) are available while it lasts; its triggers (Sleep's failed save) fire on their own while it lasts. A passive aura is a trigger on the ability itself. Abilities and conditions share AbilityBase (actions and triggers); conditions add a duration. Zones have actions but no triggers: what recurs in a zone goes in its ongoingEffects.",
  "A trigger is { event, subject?, object?, source? }. subject is who the event is about; object is the other party. subject defaults to the condition's creature on a condition, and to you otherwise.",
  'A duration (ActionDurations) is one or more parts and ends when the first part ends; null is instantaneous. Parts: rounds(N, anchor?) (unanchored, the ruleset decides where rounds tick; an anchor { point: Start | End, of: You | Bearer } pins it to a turn boundary, so rounds(1, { point: End }) is "until the end of your next turn" and rounds(0, ...) is "this turn"), minutes/hours/days (clock time), until(GameTimeUnit) (the end of the encounter or a rest), unlimited(), while(condition) (as long as the bearer has it), endsOn(trigger, test?) (when the trigger fires, or when the bearer wins the test made then: "until it attacks", 5e repeated saves), and duration tags.',
  'The engine knows only time and structure. Ruleset mechanics (sustain, concentration, 4e save ends) are DurationTags, names only for now, used directly as a part ([Concentration, ActionDurations.minutes(1)]); variants are separate tags (Sustain Minor). Endings caused by the event itself go in endsOn (Sanctuary); endings caused by an effect use end() (Riposte after its riposte, Combustion).',
  'A zone has tags (ZoneTag) for properties of the place itself, as opposed to its effects on creatures in it: Heavily Obscured, Difficult Terrain. They can affect creatures outside the zone (seeing through smoke). For now a zone tag is only a name; what it does (movement cost, sight) is still to be defined.',
  'A select measured from a zone (nested in its effects, or ActionRole.Bearer in its actions) with no range or area selects every creature inside it. Conditions only ever go on creatures.',
  'Event verbs change the triggering event or the enclosing condition: modify(ModifyTarget.Roll | Damage | Cost, amount), redirect, reroll, cancel, end, refund.',
  'choose(options, { by, optional }) lets someone pick a branch; optional: true lets them pick none, which is how "can" is modelled (a single unlabeled option reads "X can: ..."). A choose can also be a targeting, so the decision comes before any targets are picked (White Raven Onslaught\'s optional slide). when(predicate, effects, { otherwise }) branches on an Expression<boolean>, usually hasTag(tag), which checks the current creature (Living Bomb\'s Primed check, Heal against undead); hasTag(tag, role) checks someone else. Anything else stays descriptive text.',
  'Whose sheet: characteristics written in an ability are evaluated on the character who has the ability. Numbers inside a used action come from whoever performs it.',
]

export const Gaps = [
  'Heightening tables (Summon Animal, Untamed Shift) stay as text.',
  'Durations: whether rests and daily preparations move from GameTimeUnit into ruleset tags, 4e aftereffects (on a successful save only), and test modifiers (advantage on a duration test) are open.',
  "Targets that are not creatures (Dispel Magic's zone, Grease's object) have no selection filter.",
  'TODO: perception filters on targets ("each enemy in burst you can see", Come and Get It) are not modelled.',
  'Text costs (expend a heal spell, a Focus Point, a material component) and DCs from tables (Battle Medicine, Recognize Spell) are stand-ins.',
  "Placeholders: 4e and PF2e examples borrow KD's Weapon, conditions and damage types, plus scratch-local tags and damage types.",
]
