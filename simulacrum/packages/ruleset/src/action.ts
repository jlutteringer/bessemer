import { NumberOrInfinity } from '@bessemer/cornerstone/math'
import { Characteristic, CharacteristicReference } from '@simulacrum/ruleset/characteristic'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Area, Range } from '@simulacrum/ruleset/targeting'
import { Ruleset } from '@simulacrum/ruleset/ruleset'
import * as Descriptions from '@simulacrum/ruleset/describe'
import { ActionTag, TestTag, ConditionTag, CreatureTag, TagFilterProps, ZoneTag } from '@simulacrum/ruleset/tag'
import { DamageType, Potency } from '@simulacrum/ruleset/damage'
import { AbilityEffect } from '@simulacrum/ruleset/character-effect'
import { ResourceCostProps, ResourcePool, ResourcePoolDefinition, ResourcePoolReference } from '@simulacrum/ruleset/resource-pool'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { Expression, ExpressionBuilders, ExpressionResult, Expressions, NumericExpressions } from '@bessemer/cornerstone/expression'
import * as ActionDurations from '@simulacrum/ruleset/action-duration'
import { ActionDuration, ActionDurationProps, DurationTag } from '@simulacrum/ruleset/action-duration'
import { Assertions, Eithers, Maths, Objects, Patches, Strings } from '@bessemer/cornerstone'
import * as Attributes from '@simulacrum/ruleset/attribute'
import * as CharacterEffects from '@simulacrum/ruleset/character-effect'
import * as Tags from '@simulacrum/ruleset/tag'
import { CreatureRecord } from '@simulacrum/ruleset/creature'
import { AbilityReference } from '@simulacrum/ruleset/ability'
import { AbilityTag, AbilityTagReference, ConditionTagReference, TagFilter } from '@simulacrum/ruleset/tag'
import { DamageTypeReference } from '@simulacrum/ruleset/damage'
import { Patch } from '@bessemer/cornerstone/patch'
import { RichTextJson } from '@bessemer/cornerstone/rich-text'
import * as Tiptap from '@bessemer/core/tiptap'
import { RequireAtLeastOne, ValueOf } from 'type-fest'

/*
 * Action model rules that the types don't show:
 *
 * - Builders take optional props and return complete data. Meaningful absences (count, from, range, area) stay null and are read where used.
 * - Targeting is select, zone or conjure, or an ordered list of them. Selections nest; one with neither range nor from takes the range of the
 *   action its effects use. from alone selects that creature; with a range or area the selection is measured from it.
 * - targets are relative to the selection's origin: the default [Ally, Enemy] is anyone but the origin; add Origin for "you or one creature".
 *   filter holds creature tags.
 * - count: none takes every creature in an area, or 1 with only a range; N is up to N; Maths.Infinity is any number. range: Maths.Infinity is
 *   any distance, TouchRange is reach.
 * - Tests are always from the actor's side; defenderRolls makes the target roll (a save). Rulesets add outcome keys (PF2e criticals).
 * - Effects resolve in order. Ending something early (end, expire) fires its endEffects just as running out does. An effect's triggers never
 *   respond to that effect's own effects.
 * - Zones: immediateEffects apply once when placed, ongoingEffects on the ruleset's ongoing timing (a condition with no duration lasts while a
 *   creature is inside), endEffects once when it ends.
 * - A condition is a tag, an inline condition, or a definition (defineCondition, which can reapply itself). Referring by tag matches every
 *   instance that gives it. There is no "ends" trigger event; use endEffects.
 * - damage names no pool; the ruleset decides what pays for it. gainResource and loseResource change a pool directly (healing).
 * - costs list everything an action spends, action economy included; an action's costs replace its ability's. class is only when it can be used.
 * - Characteristics in an ability are evaluated on its owner; numbers inside a used action come from whoever performs it.
 */

/** Who a selection can pick, relative to the creature it is measured from (its from, default you). */
export const ActionRelation = {
  /** The creature the selection is measured from. */
  Origin: 'Origin',
  /** Its allies, not counting itself. */
  Ally: 'Ally',
  /** Its enemies. */
  Enemy: 'Enemy',
} as const
export type ActionRelation = ValueOf<typeof ActionRelation>

/** What kind of thing a selection can pick. Relations only constrain creatures. */
export const TargetType = {
  Creature: 'Creature',
  Object: 'Object',
  Zone: 'Zone',
  Conjuration: 'Conjuration',
} as const
export type TargetType = ValueOf<typeof TargetType>

/** Within the user's reach: adjacent normally, farther with a reach weapon or a larger creature. Not a distance, so the engine resolves it against reach. */
export const TouchRange = 'TouchRange'

export type ActionRange = Expression<NumberOrInfinity> | typeof TouchRange

/** Gates an action or trigger: an Expression<boolean> to check, or text while it can't be modelled yet. */
export type ActionRequirement = Expression<boolean> | string

/** A creature (or place) by the role it plays where it is referenced. */
export const ActionRole = {
  /** The creature using the ability. */
  Self: 'Self',
  /** The creature the current effect applies to. Changes inside each nested select. */
  Target: 'Target',
  /** In a triggered action: the creature the trigger event is about (the attacker in "when a creature attacks you"). */
  Subject: 'Subject',
  /** In a triggered action: the other party to the event (the creature attacked). */
  Object: 'Object',
  /** Inside a condition, zone or conjuration: the creature the condition is on, or the zone or conjured creature itself. Fixed however deeply effects nest. */
  Bearer: 'Bearer',
  /** The creature that created the current zone or conjuration. */
  Creator: 'Creator',
} as const
export type ActionRole = ValueOf<typeof ActionRole>

export type ActionTargetingBaseProps = {
  from?: ActionRole
  range?: ActionRange
  area?: Area
}

export type ActionTargetingBase = {
  from: ActionRole | null
  range: ActionRange | null
  area: Area | null
}

export type CreatureCriteriaProps = {
  targets?: Array<ActionRelation>
  filter?: Array<CreatureTag | ConditionTag>
}

export type CreatureCriteria = {
  targets: Array<ActionRelation>
  filter: Array<CreatureTag | ConditionTag>
}

/** How a selection treats creatures this action already selected. */
export const PreviousTargets = {
  /** They can't be chosen again (Split Shot). */
  Exclude: 'Exclude',
  /** Only they can be chosen (Come and Get It). */
  Only: 'Only',
} as const
export type PreviousTargets = ValueOf<typeof PreviousTargets>

export type ActionSelectionProps = ActionTargetingBaseProps &
  CreatureCriteriaProps & {
    types?: Array<TargetType>
    effects?: Array<ActionEffect>
    count?: Expression<NumberOrInfinity>
    previous?: PreviousTargets
    repeats?: boolean
  }

export type ActionSelection = ActionTargetingBase &
  CreatureCriteria & {
    type: typeof ActionEffectType.Select
    types: Array<TargetType>
    effects: Array<ActionEffect>
    count: Expression<NumberOrInfinity> | null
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
  type: typeof ActionEffectType.Zone
  name: string | null
  duration: ActionDuration
  tags: Array<ZoneTag>
  immediateEffects: Array<ActionEffect>
  ongoingEffects: Array<ActionEffect>
  endEffects: Array<ActionEffect>
  actions: Array<Action>
}

export type ActionChoice = {
  type: typeof ActionEffectType.Choose
  by: ActionRole | null
  optional: boolean
  options: Array<ActionChoiceOption>
}

export type ActionChoiceOptionProps = { label?: string; effects: Array<ActionEffect> }

export type ActionChoiceOption = { label: string | null; effects: Array<ActionEffect> }

export type ActionConjureProps = ActionTargetingBaseProps & {
  creature: CreatureRecord
  duration: ActionDurationProps
  /** Effects that happen when it appears; inside them the current target and ActionRole.Bearer are the conjured creature. */
  onCreate?: Array<ActionEffect>
}

/** Places a conjured creature in an unoccupied space: targetable as TargetType.Conjuration, with Creator its conjurer. */
export type ActionConjure = ActionTargetingBase & {
  type: typeof ActionEffectType.Conjure
  creature: CreatureRecord
  duration: ActionDuration
  onCreate: Array<ActionEffect>
}

export type ActionTargeting = ActionSelection | ActionZone | ActionConjure | ActionChoice

/** What fires a trigger. The subject is who the event is about; the object is the other party. */
export const TurnBoundary = {
  /** The subject starts its turn. */
  TurnStart: 'TurnStart',
  /** The subject ends its turn. */
  TurnEnd: 'TurnEnd',
} as const
export type TurnBoundary = ValueOf<typeof TurnBoundary>

export const TriggerEvent = {
  ...TurnBoundary,
  /** The subject fails a saving throw against the enclosing condition. */
  FailsSave: 'FailsSave',
  /** The subject attacks the object. */
  Attacks: 'Attacks',
  /** The subject hits with an attack. */
  HitsWithAttack: 'HitsWithAttack',
  /** The subject is hit by an attack. */
  HitByAttack: 'HitByAttack',
  /** An attack misses the subject. */
  MissedByAttack: 'MissedByAttack',
  /** The subject takes damage. */
  TakesDamage: 'TakesDamage',
  /** The subject fails a test (a check, save or attack roll; narrow it with tests). */
  FailsTest: 'FailsTest',
  /** The subject uses an action (narrow it with source). Fires when the action is declared, before its cost is paid, so modify(ModifyTarget.Cost) changes what it costs. */
  UsesAction: 'UsesAction',
} as const
export type TriggerEvent = ValueOf<typeof TriggerEvent>

export const ActionEffectType = {
  Test: 'Test',
  UseAttack: 'UseAttack',
  WithAttack: 'WithAttack',
  Select: 'Select',
  Zone: 'Zone',
  Conjure: 'Conjure',
  Damage: 'Damage',
  GainResource: 'GainResource',
  LoseResource: 'LoseResource',
  Move: 'Move',
  Condition: 'Condition',
  ConditionReference: 'ConditionReference',
  Choose: 'Choose',
  When: 'When',
  Modify: 'Modify',
  SetCost: 'SetCost',
  Redirect: 'Redirect',
  Reroll: 'Reroll',
  Negate: 'Negate',
  End: 'End',
  Expire: 'Expire',
  Destroy: 'Destroy',
  Stacks: 'Stacks',
  TestDuration: 'TestDuration',
  Refund: 'Refund',
  Descriptive: 'Descriptive',
} as const
export type ActionEffectType = ValueOf<typeof ActionEffectType>

/** What modify(...) changes about the triggering event. */
export const ModifyTarget = {
  /** The triggering roll's result. */
  Roll: 'Roll',
  /** The triggering damage. */
  Damage: 'Damage',
} as const
export type ModifyTarget = ValueOf<typeof ModifyTarget>

/** How move(...) moves the current creature. */
export const MovementType = {
  /** A normal move at its speed. */
  Stride: 'Stride',
  /** A careful move that doesn't provoke. */
  Shift: 'Shift',
  /** You move it in any direction. */
  Slide: 'Slide',
  /** You move it directly away from you. */
  Push: 'Push',
  /** You move it directly toward you. */
  Pull: 'Pull',
  /** It moves without crossing the space in between. */
  Teleport: 'Teleport',
  /** It changes position, with no movement rules attached. */
  Move: 'Move',
} as const
export type MovementType = ValueOf<typeof MovementType>

/** Criteria must narrow something: list the relations to mean any creature. */
export type TriggerCriteriaProps = CreatureCriteriaProps & { range?: ActionRange }

export type TriggerCriteria = CreatureCriteria & { range: ActionRange | null }

export type TriggerPartyProps = ActionRole | RequireAtLeastOne<TriggerCriteriaProps>

export type TriggerParty = ActionRole | TriggerCriteria

/** Matches actions by their tags. */
export type ActionFilterProps = {
  tags?: TagFilterProps<ActionTag>
}

export type ActionTriggerProps = {
  event: TriggerEvent
  subject?: TriggerPartyProps
  object?: TriggerPartyProps
  source?: ActionFilterProps
  /** For test events: which kinds of test fire it. Empty means any. */
  tests?: Array<TestTag>
  /** For damage and attack events: which damage types fire it. Empty means any. */
  damageTypes?: Array<DamageType>
  requirement?: ActionRequirement
}

export type ActionTrigger = {
  event: TriggerEvent
  subject: TriggerParty | null
  object: TriggerParty | null
  source: ActionFilterProps | null
  tests: Array<TestTag>
  damageTypes: Array<DamageType>
  requirement: ActionRequirement | null
}

export type ResolutionProps = {
  potency?: Characteristic
  targeting?: ActionTargeting | Array<ActionTargeting>
}

export type Resolution = {
  potency: Characteristic | null
  targeting: Array<ActionTargeting>
}

export type ActionBaseProps = {
  name?: string
  /** Rules text shown with the action, for what isn't modelled. */
  description?: string
  /** A short note shown beside its class and costs. */
  annotation?: string
  class: ActionClass
  tags?: Array<ActionTag>
  costs?: Array<ResourceCostProps>
}

export type ActionBase = {
  name: string | null
  description: RichTextJson | null
  annotation: string | null
  class: ActionClass
  tags: Array<ActionTag>
  costs: Array<ResourceCostProps>
}

const actionBase = (props: ActionBaseProps): ActionBase => {
  return {
    name: props.name ?? null,
    description: Objects.isNil(props.description) ? null : Tiptap.markdownToJson(props.description),
    annotation: props.annotation ?? null,
    class: props.class,
    tags: props.tags ?? [],
    costs: props.costs ?? [],
  }
}

export type CompositeActionProps = ActionBaseProps &
  ResolutionProps & {
    trigger?: ActionTriggerProps
    requirement?: ActionRequirement
  }

export const ActionType = {
  /** Built with action(...): any targeting and effects. */
  Composite: 'Composite',
  /** Built with attack(...): a stored single-target test that deals dice + potency damage on a success. Not necessarily an attack in the ruleset's sense (a basic save spell is one). */
  Attack: 'Attack',
} as const
export type ActionType = ValueOf<typeof ActionType>

export type CompositeAction = ActionBase &
  Resolution & {
    type: typeof ActionType.Composite
    trigger: ActionTrigger | null
    requirement: ActionRequirement | null
  }

export type AttackActionProps = ActionBaseProps &
  ActionOutcomesProps & {
    range: ActionRange
    offense: Characteristic
    defense: Characteristic
    defenderRolls?: boolean
    roll?: Expression<number>
    dice: Expression<number>
    damageType: DamageType
    potency?: Characteristic
    effects?: Array<ActionEffect>
  }

export type AttackAction = ActionBase &
  TestBody &
  ActionOutcomes & {
    type: typeof ActionType.Attack
    range: ActionRange
    roll: Expression<number> | null
    dice: Expression<number>
    damageType: DamageType
    potency: Characteristic | null
    effects: Array<ActionEffect>
  }

export type Action = CompositeAction | AttackAction

export type TriggeredActionProps = ResolutionProps & ActionTriggerProps

export type TriggeredAction = Resolution & ActionTrigger

export type ActionAmountProps = {
  dice?: Expression<number>
  potencyMultiplier?: Expression<number>
  bonus?: Expression<number>
}

export type ConditionProps = AbilityBaseProps & {
  duration?: ActionDurationProps
  /** A count the condition starts with. It ends when the count reaches 0. */
  stacks?: Expression<number>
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

export type ConditionBody = AbilityBase & {
  duration: ActionDuration | null
  stacks: Expression<number> | null
  effects: Array<AbilityEffect>
  ongoingEffects: Array<ActionEffect>
  endEffects: Array<ActionEffect>
}

export type ConditionDefinition = ConditionDefinitionReference &
  ConditionBody & {
    name: string
    tags: Array<ConditionTag>
  }

/** Condition definitions by id, as evaluated for one creature (its modifiers applied). */
export type ConditionDefinitions = Record<string, ConditionDefinition>

export type ConditionIdentity = ConditionTag | string | ConditionDefinitionReference

/** A condition that can be referred to after it's applied: a tag, or a definition. Inline conditions can't be. */
export type ConditionMatch = ConditionTag | ConditionDefinitionReference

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

/** A test result beyond success and failure that a ruleset adds (PF2e's critical success): its label, and the result it is from the defender's side. */
export type ActionOutcomeDefinition = { outcome: ActionOutcome; label: string; opposite: ActionOutcome }

/** The action as text, from its header down. */
export const describe = (action: Action, ruleset: Ruleset, conditions: ConditionDefinitions = {}): string => {
  return Descriptions.describeAction(action, ruleset.vocabulary, conditions)
}

/** The action as text below its header: its requirement, then its trigger, targets and effects. */
export const describeBody = (action: Action, ruleset: Ruleset, conditions: ConditionDefinitions = {}): string => {
  return Descriptions.describeActionBody(action, ruleset.vocabulary, conditions)
}

export type ActionOutcomeEffects = {
  success: Array<ActionEffect>
  failure: Array<ActionEffect>
  [outcome: ActionOutcome]: Array<ActionEffect> | undefined
}

export type ActionOutcomesProps = { outcomes?: Partial<ActionOutcomeEffects> }

export type ActionOutcomes = { outcomes: ActionOutcomeEffects }

/** Your offense against a defense. With defenderRolls, the defender rolls its defense against your offense (a saving throw). */
export type TestBody = {
  offense: Characteristic
  defense: Characteristic
  defenderRolls: boolean
}

export type ActionTest = TestBody &
  ActionOutcomes & {
    type: typeof ActionEffectType.Test
    roll: Expression<number> | null
    against: ActionRole | null
  }

export type ActionUseAttack = ActionOutcomes & {
  type: typeof ActionEffectType.UseAttack
  filter: ActionFilterProps
  by: ActionRole | null
  overrides: ActionOverrides
}

export type ActionWithAttack = {
  type: typeof ActionEffectType.WithAttack
  filter: ActionFilterProps
  effects: Array<ActionEffect>
  /** The chosen attack is used up, as if it had been performed (Channel Smite expending its spell). */
  expend: boolean
}

export type ActionDamage = {
  type: typeof ActionEffectType.Damage
  amount: Expression<number>
  damageType: Expression<DamageType> | null
  /** Added to the potency this damage is rolled with; set by character effects (KD's +1 potency for fire). */
  potency: Expression<number>
}

export type ActionGainResource = {
  type: typeof ActionEffectType.GainResource
  resource: ResourcePoolDefinition
  amount: Expression<number>
}

export type ActionLoseResource = {
  type: typeof ActionEffectType.LoseResource
  resource: ResourcePoolDefinition
  amount: Expression<number>
}

export type ActionMove = {
  type: typeof ActionEffectType.Move
  movement: MovementType
  distance: Expression<number> | null
  destination: MoveDestination | null
}

/** A condition tag or an inline condition, carrying its own body. */
export type ActionCondition = ConditionBody & {
  type: typeof ActionEffectType.Condition
  condition: ConditionTag | string
  /** Rounds added to its duration; set by character effects (KD's Burning lasting longer). */
  extension: Expression<number>
}

/** A defined condition applied by reference: the body lives in the definition, the use site only sets its duration. */
export type ActionConditionReference = {
  type: typeof ActionEffectType.ConditionReference
  condition: ConditionDefinitionReference
  duration: ActionDuration | null
  /** Rounds added to the duration; set by character effects. */
  extension: Expression<number>
}

export type ActionWhen = {
  type: typeof ActionEffectType.When
  predicate: Expression<boolean>
  effects: Array<ActionEffect>
  otherwise: Array<ActionEffect>
}

export type ActionModify = {
  type: typeof ActionEffectType.Modify
  what: ModifyTarget
  amount: Expression<number>
}

/** Sets what the triggering action spends from one resource pool. */
export type ActionSetCost = {
  type: typeof ActionEffectType.SetCost
  resource: ResourcePoolDefinition
  amount: Expression<number>
}

export type ActionRedirect = { type: typeof ActionEffectType.Redirect }

export type ActionReroll = { type: typeof ActionEffectType.Reroll }

/** The triggering action has no effect on the target; anyone else it affects is still affected. */
export type ActionNegate = { type: typeof ActionEffectType.Negate }

export type ActionRefund = { type: typeof ActionEffectType.Refund }

export type ActionEndProps = {
  filter?: Array<ConditionMatch>
  count?: Expression<NumberOrInfinity>
  optional?: boolean
  by?: ActionRole
}

export type ActionEnd = {
  type: typeof ActionEffectType.End
  /** Which of the subject's conditions end; empty for any condition. */
  filter: Array<ConditionMatch>
  /** How many matches the subject chooses to end; null (or a required Infinity) ends every match. */
  count: Expression<NumberOrInfinity> | null
  /** The chooser can choose fewer, down to none. */
  optional: boolean
  /** Who chooses which conditions end; null is you. */
  by: ActionRole | null
}

/** The enclosing condition or zone ends. */
export type ActionExpire = { type: typeof ActionEffectType.Expire }

export type ActionDestroy = { type: typeof ActionEffectType.Destroy }

export type ActionStacks = {
  type: typeof ActionEffectType.Stacks
  amount: Expression<number>
}

export type ActionTestDuration = {
  type: typeof ActionEffectType.TestDuration
  tag: DurationTag
}

export type ActionDescriptive = {
  type: typeof ActionEffectType.Descriptive
  description: string
}

export type ActionEffect =
  | ActionTest
  | ActionUseAttack
  | ActionWithAttack
  | ActionSelection
  | ActionZone
  | ActionConjure
  | ActionDamage
  | ActionGainResource
  | ActionLoseResource
  | ActionMove
  | ActionCondition
  | ActionConditionReference
  | ActionChoice
  | ActionWhen
  | ActionModify
  | ActionSetCost
  | ActionRedirect
  | ActionReroll
  | ActionNegate
  | ActionRefund
  | ActionEnd
  | ActionExpire
  | ActionDestroy
  | ActionStacks
  | ActionTestDuration
  | ActionDescriptive

const outcomes = (props: ActionOutcomesProps): ActionOutcomes => {
  return {
    outcomes: { ...props.outcomes, success: props.outcomes?.success ?? [], failure: props.outcomes?.failure ?? [] },
  }
}

const triggerParty = (props: TriggerPartyProps | undefined): TriggerParty | null => {
  if (Objects.isNil(props) || Strings.isString(props)) {
    return props ?? null
  }

  return { range: props.range ?? null, ...creatureCriteria(props) }
}

const creatureCriteria = (props: CreatureCriteriaProps): CreatureCriteria => {
  return {
    targets: props.targets ?? [ActionRelation.Ally, ActionRelation.Enemy],
    filter: props.filter ?? [],
  }
}

const resolution = (props: ResolutionProps): Resolution => {
  return {
    potency: props.potency ?? null,
    targeting: Objects.isNil(props.targeting) ? [] : Array.isArray(props.targeting) ? props.targeting : [props.targeting],
  }
}

export const resolveTrigger = (props: ActionTriggerProps): ActionTrigger => {
  return {
    event: props.event,
    subject: triggerParty(props.subject),
    object: triggerParty(props.object),
    source: props.source ?? null,
    tests: props.tests ?? [],
    damageTypes: props.damageTypes ?? [],
    requirement: props.requirement ?? null,
  }
}

export const action = (props: CompositeActionProps): CompositeAction => {
  return {
    type: ActionType.Composite,
    ...resolution(props),
    ...actionBase(props),
    trigger: Objects.isNil(props.trigger) ? null : resolveTrigger(props.trigger),
    requirement: props.requirement ?? null,
  }
}

export const trigger = (props: TriggeredActionProps): TriggeredAction => {
  return { ...resolution(props), ...resolveTrigger(props) }
}

export const test = (props: {
  offense: Characteristic
  defense: Characteristic
  defenderRolls?: boolean
  roll?: Expression<number>
  against?: ActionRole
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
    against: props.against ?? null,
    ...outcomes(props),
  }
}

export const attack = (props: AttackActionProps): AttackAction => {
  return {
    ...props,
    ...actionBase(props),
    type: ActionType.Attack,
    defenderRolls: props.defenderRolls ?? false,
    roll: props.roll ?? null,
    potency: props.potency ?? null,
    ...outcomes(props),
    effects: props.effects ?? [],
  }
}

/** Picks one of your attack actions without performing it, binding AttackDamage, AttackDamageDice and AttackDamageType for the effects. */
export const withAttack = (filter: ActionFilterProps, effects: Array<ActionEffect>, props: { expend?: boolean } = {}): ActionWithAttack => {
  return { type: ActionEffectType.WithAttack, filter, effects, expend: props.expend ?? false }
}

export const useAttack = (filter: ActionFilterProps, props: { by?: ActionRole } & ActionOverrides & ActionOutcomesProps = {}): ActionUseAttack => {
  const { by, outcomes: outcomeProps, ...overrides } = props
  return { type: ActionEffectType.UseAttack, filter, by: by ?? null, overrides, ...outcomes({ outcomes: outcomeProps }) }
}

const abilityBase = (props: AbilityBaseProps): AbilityBase => {
  return {
    actions: props.actions ?? [],
    triggers: props.triggers ?? [],
  }
}

const targetingBase = (props: ActionTargetingBaseProps): ActionTargetingBase => {
  return {
    from: props.from ?? null,
    range: props.range ?? null,
    area: props.area ?? null,
  }
}

export const select = (props: ActionSelectionProps): ActionSelection => {
  return {
    type: ActionEffectType.Select,
    ...targetingBase(props),
    ...creatureCriteria(props),
    types: props.types ?? [TargetType.Creature],
    effects: props.effects ?? [],
    count: props.count ?? null,
    previous: props.previous ?? null,
    repeats: props.repeats ?? false,
  }
}

export const zone = (props: ActionZoneProps): ActionZone => {
  return {
    type: ActionEffectType.Zone,
    ...targetingBase(props),
    name: props.name ?? null,
    duration: ActionDurations.toDuration(props.duration),
    tags: props.tags ?? [],
    immediateEffects: props.immediateEffects ?? [],
    ongoingEffects: props.ongoingEffects ?? [],
    endEffects: props.endEffects ?? [],
    actions: props.actions ?? [],
  }
}

export const conjure = (props: ActionConjureProps): ActionConjure => {
  return {
    type: ActionEffectType.Conjure,
    ...targetingBase(props),
    creature: props.creature,
    duration: ActionDurations.toDuration(props.duration),
    onCreate: props.onCreate ?? [],
  }
}

export const damage = (amount: Expression<number>, damageType?: Expression<DamageType>): ActionDamage => {
  return {
    type: ActionEffectType.Damage,
    amount,
    damageType: damageType ?? null,
    potency: 0,
  }
}

/** The current creature gains an amount of a resource pool: hit points (healing), temporary hit points, stamina. */
export const gainResource = (resource: ResourcePoolDefinition, amount: Expression<number>): ActionGainResource => {
  return { type: ActionEffectType.GainResource, resource, amount }
}

/** The current creature loses an amount of a resource pool directly. Not damage: no damage type, resistance or damage routing applies. */
export const loseResource = (resource: ResourcePoolDefinition, amount: Expression<number>): ActionLoseResource => {
  return { type: ActionEffectType.LoseResource, resource, amount }
}

/** Where a move must end; if no reachable space qualifies, it doesn't move. */
export type MoveDestination = { within: Expression<number>; of: ActionRole }

/** distance is how far it can move (null for no limit); destination is where it must end up. */
export const move = (movement: MovementType, distance: Expression<number> | null, props: { destination?: MoveDestination } = {}): ActionMove => {
  return {
    type: ActionEffectType.Move,
    movement,
    distance,
    destination: props.destination ?? null,
  }
}

const ConditionDefinitions = new Map<string, ConditionDefinition>()

export const isConditionDefinition = (value: unknown): value is ConditionDefinitionReference => {
  return Objects.isObject(value) && value['type'] === 'ConditionDefinition'
}

export const toReference = ({ type, id }: ConditionDefinitionReference): ConditionDefinitionReference => {
  return { type, id }
}

export const defineCondition = (reference: string, props: (self: ConditionDefinitionReference) => ConditionDefinitionProps): ConditionDefinition => {
  const self: ConditionDefinitionReference = { type: 'ConditionDefinition', id: `condition-definition:${reference}` }
  const resolved = props(self)
  const definition: ConditionDefinition = {
    ...self,
    ...abilityBase(resolved),
    name: resolved.name,
    tags: resolved.tags ?? [],
    duration: Objects.isNil(resolved.duration) ? null : ActionDurations.toDuration(resolved.duration),
    stacks: resolved.stacks ?? null,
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
): T extends ConditionDefinitionReference ? ActionConditionReference : ActionCondition => {
  const duration = Objects.isNil(props.duration) ? null : ActionDurations.toDuration(props.duration)
  if (isConditionDefinition(condition)) {
    const reference: ActionConditionReference = {
      type: ActionEffectType.ConditionReference,
      condition: toReference(condition),
      duration,
      extension: 0,
    }
    return reference as T extends ConditionDefinitionReference ? ActionConditionReference : ActionCondition
  }

  const { stacks, effects, ongoingEffects, endEffects, actions, triggers } = props as ConditionProps
  const inline: ActionCondition = {
    type: ActionEffectType.Condition,
    condition: condition as ConditionTag | string,
    actions: actions ?? [],
    triggers: triggers ?? [],
    duration,
    stacks: stacks ?? null,
    effects: effects ?? [],
    ongoingEffects: ongoingEffects ?? [],
    endEffects: endEffects ?? [],
    extension: 0,
  }
  return inline as T extends ConditionDefinitionReference ? ActionConditionReference : ActionCondition
}

export const choose = (options: Array<ActionChoiceOptionProps>, props: { by?: ActionRole; optional?: boolean } = {}): ActionChoice => {
  return {
    type: ActionEffectType.Choose,
    by: props.by ?? null,
    optional: props.optional ?? false,
    options: options.map((it) => ({ label: it.label ?? null, effects: it.effects })),
  }
}

export const when = (predicate: Expression<boolean>, effects: Array<ActionEffect>, props: { otherwise?: Array<ActionEffect> } = {}): ActionWhen => {
  return {
    type: ActionEffectType.When,
    predicate,
    effects,
    otherwise: props.otherwise ?? [],
  }
}

export const modify = (what: ModifyTarget, amount: Expression<number>): ActionModify => {
  return { type: ActionEffectType.Modify, what, amount }
}

/** Sets what the triggering action spends from a resource pool. amount can use ActionCost, its current cost there (Quickened Casting: max([1, sum([ActionCost, -1])])). */
export const setCost = (resource: ResourcePoolDefinition, amount: Expression<number>): ActionSetCost => {
  return { type: ActionEffectType.SetCost, resource, amount }
}

export const redirect = (): ActionRedirect => {
  return { type: ActionEffectType.Redirect }
}

export const reroll = (): ActionReroll => {
  return { type: ActionEffectType.Reroll }
}

export const negate = (): ActionNegate => {
  return { type: ActionEffectType.Negate }
}

export const end = (props: ActionEndProps = {}): ActionEnd => {
  return {
    type: ActionEffectType.End,
    filter: (props.filter ?? []).map((it) => (isConditionDefinition(it) ? toReference(it) : it)),
    count: props.count ?? null,
    optional: props.optional ?? false,
    by: props.by ?? null,
  }
}

export const expire = (): ActionExpire => {
  return { type: ActionEffectType.Expire }
}
/** Destroys the current target, a zone or conjuration, ending all of its effects. */
export const destroy = (): ActionDestroy => {
  return { type: ActionEffectType.Destroy }
}

/** Changes the enclosing condition's stacks. */
export const addStacks = (amount: Expression<number>): ActionStacks => {
  return { type: ActionEffectType.Stacks, amount }
}

/** The current creature makes the test that can end one of its effects with this duration tag (4e "make a saving throw"). */
export const testDuration = (tag: DurationTag): ActionTestDuration => {
  return { type: ActionEffectType.TestDuration, tag }
}

export const removeStacks = (amount: Expression<number>): ActionStacks => {
  return addStacks(Maths.isNumber(amount) ? -amount : negative(amount))
}

export const refund = (): ActionRefund => {
  return { type: ActionEffectType.Refund }
}

export type ConditionInstance = { condition: ConditionIdentity; tags: Array<string>; ongoingEffects: Array<ActionEffect> }

const matchesCondition = (instance: ConditionInstance, id: string): boolean => {
  return instance.tags.includes(id) || (isConditionDefinition(instance.condition) && instance.condition.id === id)
}

export const ConditionsExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.Conditions',
  builder: (creature: ActionRole) => {
    return { creature }
  },
  resolver: (): ExpressionResult<Array<ConditionInstance>> => {
    throw new Error("Needs the creature's current conditions")
  },
})

export const conditions = ConditionsExpression.builder

export type CreatureInstance = { id: string }

export const CreaturesWithinExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.Within',
  builder: (creature: ActionRole, range: Range) => {
    return { creature, range }
  },
  resolver: (): ExpressionResult<Array<CreatureInstance>> => {
    throw new Error('Needs creature positions')
  },
})

export const creaturesWithin = CreaturesWithinExpression.builder

export const IsRelationExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.IsRelation',
  builder: (creature: Expression<CreatureInstance>, relation: ActionRelation) => {
    return { creature, relation }
  },
  resolver: (): ExpressionResult<boolean> => {
    throw new Error('Needs creature sides')
  },
})

export const isRelation = IsRelationExpression.builder

export const HasTagExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.HasTag',
  builder: (tag: CreatureTag, creature: ActionRole = ActionRole.Target) => {
    return { creature, tag: tag.id }
  },
  resolver: (): ExpressionResult<boolean> => {
    throw new Error("Needs the creature's tags")
  },
})

export const hasTag = HasTagExpression.builder

export const DistanceExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.Distance',
  builder: (creature: ActionRole = ActionRole.Target) => {
    return { creature }
  },
  resolver: (): ExpressionResult<number> => {
    throw new Error('Needs positions')
  },
})

/** How far the creature is from you. */
export const distance = (creature: ActionRole = ActionRole.Target): Expression<number> => {
  return DistanceExpression.builder(creature) as Expression<number>
}

export const ResourceAmountExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.ResourceAmount',
  builder: (resource: ResourcePoolReference, creature: ActionRole = ActionRole.Target) => {
    return { creature, resource }
  },
  resolver: (): ExpressionResult<number> => {
    throw new Error("Needs the creature's resource pools")
  },
})

/** What the creature has left in a resource pool. */
export const resourceAmount = (resource: ResourcePoolDefinition, creature: ActionRole = ActionRole.Target): Expression<number> => {
  return ResourceAmountExpression.builder(resource.id, creature) as Expression<number>
}

export const HasConditionExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.HasCondition',
  builder: (condition: ConditionMatch, creature: ActionRole = ActionRole.Target) => {
    return {
      creature,
      condition: condition.id,
    }
  },
  resolver: (expression, resolve): ExpressionResult<boolean> =>
    ExpressionBuilders.combine(
      [resolve(conditions(expression.creature))],
      ([instances]) => instances!.some((it) => matchesCondition(it, expression.condition)),
      () => expression
    ),
})

export const hasCondition = HasConditionExpression.builder

export const IsConditionExpression = ExpressionBuilders.expression({
  expressionKey: 'Condition.Is',
  builder: (instance: Expression<ConditionInstance>, condition: ConditionMatch) => {
    return {
      instance,
      condition: condition.id,
    }
  },
  evaluate: ({ instance, condition }) => matchesCondition(instance, condition),
})

export const isCondition = IsConditionExpression.builder

export const ConditionDamageExpression = ExpressionBuilders.expression({
  expressionKey: 'Condition.Damage',
  builder: (instance: Expression<ConditionInstance>) => {
    return { instance }
  },
  resolver: (expression, resolve): ExpressionResult<number> => {
    const instance = resolve(expression.instance)
    return Eithers.isLeft(instance)
      ? resolve(NumericExpressions.sum(instance.ongoingEffects.flatMap((it) => (it.type === ActionEffectType.Damage ? [it.amount] : []))))
      : Eithers.right(ExpressionBuilders.copy(expression, { instance: ExpressionBuilders.toExpression(instance) }))
  },
})

export const conditionDamage = ConditionDamageExpression.builder

export const TotalExpression = ExpressionBuilders.expression({
  expressionKey: 'Roll.Total',
  builder: (rolls: Expression<Array<number>>) => {
    return { rolls }
  },
  resolver: (expression, resolve): ExpressionResult<number> => {
    const rolls = resolve(expression.rolls)
    return Eithers.isLeft(rolls)
      ? resolve(NumericExpressions.sum(rolls))
      : Eithers.right(ExpressionBuilders.copy(expression, { rolls: ExpressionBuilders.toExpression(rolls) }))
  },
})

export const total = TotalExpression.builder

export const OngoingDamageExpression = ExpressionBuilders.expression({
  expressionKey: 'Creature.OngoingDamage',
  builder: (condition: ConditionMatch, creature: ActionRole = ActionRole.Target) => {
    return {
      creature,
      condition: condition.id,
    }
  },
  resolver: (expression, resolve): ExpressionResult<number> => {
    const instances = resolve(conditions(expression.creature))
    return Eithers.isLeft(instances)
      ? resolve(NumericExpressions.sum(instances.filter((it) => matchesCondition(it, expression.condition)).map((it) => conditionDamage(it))))
      : Eithers.right(expression)
  },
})

export const ongoingDamage = OngoingDamageExpression.builder

export const descriptive = (description: string): ActionDescriptive => {
  return { type: ActionEffectType.Descriptive, description }
}

// Helpers

export const AmountExpression = ExpressionBuilders.expression({
  expressionKey: 'Roll.Amount',
  builder: (amount: ActionAmountProps) => {
    return {
      dice: amount.dice ?? null,
      potencyMultiplier: amount.potencyMultiplier ?? 0,
      bonus: amount.bonus ?? null,
    }
  },
  resolver: ({ dice, potencyMultiplier, bonus }, resolve): ExpressionResult<number> =>
    resolve(NumericExpressions.sum([dice ?? 0, NumericExpressions.multiply([potencyMultiplier ?? 0, Potency]), bonus ?? 0])),
})

export const amount = (props: ActionAmountProps): Expression<number> => {
  return AmountExpression.builder(props)
}

/** The damage the enclosing test or performed attack action deals on success: the rolled result, so half(TestDamage) halves the same roll. */
export const TestDamage: Expression<number> = Expressions.variable('test-damage')

/** Inside withAttack: the chosen attack action's damage dice (4e's 1[W]). */
export const AttackDamageDice: Expression<number> = Expressions.variable('attack-damage-dice')

/** Inside withAttack: the chosen attack action's damage, its dice plus its potency. */
export const AttackDamage: Expression<number> = Expressions.variable('attack-damage')

/** Inside withAttack: the chosen attack action's damage type. */
export const AttackDamageType: Expression<DamageType> = Expressions.variable('attack-damage-type')

/** Inside setCost: the triggering action's current cost in that resource pool. */
export const ActionCost: Expression<number> = Expressions.variable('action-cost')

/** The damage a TakesDamage or HitByAttack trigger fired on. modify(Damage, negative(TriggeringDamage)) prevents it. */
export const TriggeringDamage: Expression<number> = Expressions.variable('triggering-damage')

/** The ruleset's die for the enclosing test (a d20 in the d20 systems). */
export const TestDie: Expression<number> = Expressions.variable('test-die')

/** The enclosing condition's current stacks. */
export const ConditionStacks: Expression<number> = Expressions.variable('condition-stacks')

export const half = (amount: Expression<number>): Expression<number> => {
  return NumericExpressions.multiply([amount, 0.5])
}

export const double = (amount: Expression<number>): Expression<number> => {
  return NumericExpressions.multiply([amount, 2])
}

export const negative = (amount: Expression<number>): Expression<number> => {
  return NumericExpressions.multiply([amount, -1])
}

export const bonus = (characteristic: Characteristic, amount: Expression<number>): AbilityEffect => {
  return CharacterEffects.modifyCharacteristic(characteristic, Attributes.modifier(Patches.sum(amount)))
}

/** Which effects a character effect modifies: by effect type, the ability they belong to, damage type or condition. */
export type ActionEffectFilter = {
  effectTypes: Array<ActionEffectType>
  abilities: Array<AbilityReference>
  abilityTags: TagFilter<AbilityTagReference>
  damageTypes: Array<DamageTypeReference>
  conditions: Array<ConditionTagReference>
}

export type ActionEffectFilterProps = {
  abilities?: Array<{ id: AbilityReference }>
  abilityTags?: TagFilterProps<AbilityTag>
}

const effectFilter = (
  effectTypes: Array<ActionEffectType>,
  props: ActionEffectFilterProps & { damageTypes?: Array<DamageType>; conditions?: Array<ConditionTag> }
): ActionEffectFilter => {
  return {
    effectTypes,
    abilities: (props.abilities ?? []).map((it) => it.id),
    abilityTags: Tags.filter(props.abilityTags ?? []),
    damageTypes: (props.damageTypes ?? []).map((it) => it.id),
    conditions: (props.conditions ?? []).map((it) => it.id),
  }
}

export const damageFilter = (props: ActionEffectFilterProps & { damageTypes?: Array<DamageType> }): ActionEffectFilter => {
  return effectFilter([ActionEffectType.Damage], props)
}

export const conditionFilter = (props: ActionEffectFilterProps & { conditions?: Array<ConditionTag> }): ActionEffectFilter => {
  return effectFilter([ActionEffectType.Condition, ActionEffectType.ConditionReference], props)
}

export const addDamage = (bonus: Expression<number>): Patch<ActionDamage> => {
  return Patches.patch<ActionDamage>({ amount: Patches.sum(bonus) })
}

export const increasePotency = (amount: Expression<number>): Patch<ActionDamage> => {
  return Patches.patch<ActionDamage>({ potency: Patches.sum(amount) })
}

export const extendDuration = (rounds: Expression<number>): Patch<ActionCondition> => {
  return Patches.patch<ActionCondition>({ extension: Patches.sum(rounds) })
}

export const PerDay: ResourcePool = { size: 1, refresh: [{ period: GameTimeUnit.Day, amount: RelativeAmount.All }] }
export const PerEncounter: ResourcePool = { size: 1, refresh: [{ period: GameTimeUnit.ShortRest, amount: RelativeAmount.All }] }
