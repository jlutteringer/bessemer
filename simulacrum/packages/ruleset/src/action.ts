import { Characteristic, CharacteristicReference } from '@simulacrum/ruleset/characteristic'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Area, Range } from '@simulacrum/ruleset/targeting'
import { Ruleset } from '@simulacrum/ruleset/ruleset'
import * as Descriptions from '@simulacrum/ruleset/describe'
import { ActionTag, TestTag, ConditionTag, CreatureTag, TagFilterProps, ZoneTag } from '@simulacrum/ruleset/tag'
import { DamageType, Potency } from '@simulacrum/ruleset/damage'
import { AbilityEffect } from '@simulacrum/ruleset/character-effect'
import { ResourceCostProps, ResourcePool, ResourcePoolDefinition } from '@simulacrum/ruleset/resource-pool'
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

export const AnyNumber = 'AnyNumber'
export const UnlimitedRange = 'UnlimitedRange'
/** Within the user's reach: adjacent normally, farther with a reach weapon or a larger creature. Not a distance, so the engine resolves it against reach. */
export const TouchRange = 'TouchRange'

export type ActionRange = Range | typeof UnlimitedRange | typeof TouchRange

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
    count?: Expression<number> | typeof AnyNumber
    previous?: PreviousTargets
    repeats?: boolean
  }

export type ActionSelection = ActionTargetingBase &
  CreatureCriteria & {
    type: typeof ActionEffectType.Select
    types: Array<TargetType>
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
  Cancel: 'Cancel',
  End: 'End',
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
export const describe = (action: Action, ruleset: Ruleset): string => {
  return Descriptions.describeAction(action, ruleset.vocabulary)
}

/** The action as text below its header: its requirement, then its trigger, targets and effects. */
export const describeBody = (action: Action, ruleset: Ruleset): string => {
  return Descriptions.describeActionBody(action, ruleset.vocabulary)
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

export type ActionCancel = { type: typeof ActionEffectType.Cancel }

export type ActionRefund = { type: typeof ActionEffectType.Refund }

export type ActionEnd = {
  type: typeof ActionEffectType.End
  condition: ConditionMatch | null
}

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
  | ActionCancel
  | ActionRefund
  | ActionEnd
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
    const reference: ActionConditionReference = { type: ActionEffectType.ConditionReference, condition: toReference(condition), duration }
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

export const cancel = (): ActionCancel => {
  return { type: ActionEffectType.Cancel }
}

export const end = (condition?: ConditionMatch): ActionEnd => {
  return {
    type: ActionEffectType.End,
    condition: Objects.isNil(condition) ? null : isConditionDefinition(condition) ? toReference(condition) : condition,
  }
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
  return effectFilter([ActionEffectType.Condition], props)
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

export const Decisions = [
  'Builders apply defaults: each takes props with optional fields and returns complete data, with absent values as null, false or []. Meaningful absences stay null (count, from, range, area) and are interpreted where they are used, not filled in. Actions are built with action(...); a condition resolves its own actions.',
  "Actions and triggers share a Resolution (potency plus targeting). An action is something you choose to do: it always has an action type, and can have a trigger (a reaction), a requirement and a name. A trigger is something that happens on its own: it has a trigger event and no action type. Any trigger can carry its own requirement, checked when the event fires. Uses per day or encounter come from the ability's resource pool.",
  "Targeting is select(...), zone(...) or conjure(...), or an ordered list of them resolved in order. select picks creatures (from, range, area, count, targets, filter) and applies its effects to each, once. zone places a lasting area (name, from, range, area, required duration) whose effects concern the creatures inside it: immediateEffects apply once to each of them when it is placed, ongoingEffects apply while it lasts, and endEffects apply once to each of them when it ends. In ongoingEffects, a condition with no duration lasts while a creature is inside (it applies on entering and ends on leaving); every other effect recurs against each creature inside, and the ruleset decides when (in KD, during the Sustain Phase of whoever created the zone; in PF2e, at the start of each affected creature's turn). A zone's actions (Sustain) are available while it lasts. A select nested in a zone's effects is measured from the zone instead (Bigby's hand attacking an adjacent creature). conjure places a creature (creature({ name, characteristics: { [HitPoints.id]: 50 }, actions, effects }), a CreatureRecord) in an unoccupied space for a required duration; onCreate effects happen as it appears, with the conjured creature as the current target and ActionRole.Bearer, and its duration's actions (Sustain) can command it. It can be targeted later as TargetType.Conjuration (Dispel Magic).",
  "targets: [ActionRelation.Origin | Ally | Enemy] says who a selection can be, relative to the creature it is measured from (its from, default you), so Origin is that creature and [Ally, Enemy] means everyone but it. A selection measured from a place is relative to the place's owner; trigger parties are relative to you. Default: [Ally, Enemy], anyone but the origin, which is how rules text reads 'one creature'; include Origin explicitly for 'you or one creature' (Sanctuary). filter is for tags that are true of a creature on its own (Undead, Primed). There are no ally or enemy tags. types: [TargetType.Creature | Object | Zone | Conjuration] says what kinds of thing a selection can pick (default [Creature]); targets only constrain the creatures, so [Creature, Object] with [Enemy] is 'one enemy or object'. A zone or conjuration selection picks existing ones (Dispel Magic); inside, the current target is the zone or conjuration, ActionRole.Creator is its creator, and destroy() destroys it and ends all its effects.",
  'count says how many creatures you choose. With no count, a select with a area takes every qualifying creature in it, and one with only a range takes 1. count: N means you choose up to N of the candidates (with or without a area). count: AnyNumber means you choose any number of them. range: UnlimitedRange means any distance ("one ally you can see"); range: TouchRange means within reach (touch spells, which are not a fixed distance); a missing range is not unlimited, see from.',
  'A selection picks distinct creatures unless repeats: true. previous: Exclude skips creatures this action already selected (Split Shot); previous: Only picks among them (Come and Get It).',
  "Effects resolve in order. Ending something early with end() is the same as it running out: a condition's or zone's endEffects apply either way, so ending Burning on a Living Bomb target while it is still Primed sets off the detonation (Combustion relies on this).",
  "Selections nest: select(selection) is an effect, measured from the current creature by default. There are no user-defined names, only built-ins in ActionRole: Self, Target (the current creature), Subject/Object in triggered actions, Bearer (the creature or place a condition is on) in a condition's actions and triggers, and Creator (the creator of the current zone).",
  'from: ActionRole.X on its own selects that creature; with a range or area it is measured from that creature. A selection with neither range nor from takes the range of the action its effects use.',
  "Tests have offense, defense and outcomes keyed by result, always from the actor's side. Every test has success and failure (KD and 4e call them hit and miss); a system can add its own keys (PF2e adds criticalSuccess and criticalFailure). The model has no built-in notion of criticals. defenderRolls: true means the target rolls its defense against your offense (a saving throw); the outcomes are still from your side. against: ActionRole tests someone other than the current target (Dispel Magic's attack against the zone's creator).",
  "An attack action (attack({...})) is a simple stored attack: name, action type, range, offense, defense, dice, damage type, potency. It targets one creature within range, makes its test, and on success (a hit) deals dice + potency damage. The test's own outcomes add to the result and effects always apply. Anything that targets differently, makes more than one test, or doesn't deal standard damage is a composite action (action({...})). Weapons are abilities with an attack action.",
  'Tags live on actions (ActionTag), not abilities: one ability can hold actions that match differently (a melee strike and a thrown attack). Action filters (useAttack, withAttack, trigger source) match action tags only, never a specific ability (each weapon is its own ability). Actions do not inherit ability tags.',
  "useAttack(filter, { by?, ...overrides, outcomes? }) performs an attack action and can override its offense, defense, potency, range, dice (N rolls its dice N times), factor, attackBonus or damageBonus (added to its damage, as part of the same damage). It acts against the current creature; with by: ActionRole.Target the current creature performs it and picks its own targets. ActionOutcomes add to the used action's own and apply to whoever it targeted. withAttack(filter, effects) picks one of your attack actions without performing it and binds AttackDamage (its dice plus potency), AttackDamageDice (its dice) and AttackDamageType for the effects (Rain of Steel's 1[W], Channel Smite adding the expended spell's damage). With expend: true the chosen attack is used up, as if performed. damage's type can be any Expression<DamageType>. An attack action can be a basic save (defenderRolls: true, Heal against undead) and needs no potency. Which creatures a damage type can harm (vitality only harms undead) is the ruleset's concern.",
  'Amounts are structured: amount({ dice, potencyMultiplier, bonus }) is an Expression<number> that may contain dice, so half and double damage are just NumericExpressions.multiply around it. potencyMultiplier is how many times the action\'s potency is added (the N in 2d6 + NP) (KD bands, 4e "+ ability modifier"). dice: N in overrides rolls the dice N times ([W] counting).',
  'Damage, gainResource, loseResource and move are the only amount effects. damage(amount, type) names no pool: the ruleset decides which pools pay for it (temporary hit points first, then hit points) after resistances. gainResource(pool, amount) and loseResource(pool, amount) change a pool directly: healing is gainResource(HitPoints), temporary hit points are their own pool whose rules (no stacking) belong to the ruleset, and losing hit points is not damage.',
  "A condition takes one of three forms: a condition tag (condition(Burning), defined by the ruleset), an inline condition (condition(Burning | 'Corroded', { duration, effects, ongoingEffects, endEffects, actions, triggers }), defined where it is used), or a definition (condition(LivingBomb), from defineCondition, referenced by id). Condition tags are their own entity type (ConditionTag), separate from creature tags (Undead), and only conditions give them. A definition has a name, the condition tags it gives, and its own behaviour; the use site can only set its duration. A definition can apply itself, which is how Living Bomb chains.",
  'Referring to a condition: by condition tag matches every instance that gives it (end(Burning) also ends Living Bomb, firing its endEffects); by definition matches only that definition (end(LivingBomb), hasCondition(LivingBomb)). hasCondition checks condition tags and definitions; hasTag checks creature tags. ongoingDamage takes either. An inline condition with only a name cannot be referred to elsewhere; if something needs to, make it a definition. Stacking, and what ending one tag of a multi-tag definition does, are ruleset rules.',
  "A condition's effects are passive character effects; ongoingEffects recur on the bearer on the ruleset's ongoing timing, as in a zone; endEffects apply to the bearer once when it ends (or is ended). There is no trigger event for a condition or zone ending: what happens when something ends goes in its endEffects. Damage over time is always ongoingEffects: [damage(...)]; the ruleset reads those damage effects for its stacking rules (4e and PF2e take the highest of each type, KD stacks each Burning), and ongoingDamage(tag) totals them across every instance of that condition on a creature (Combustion). When a stronger instance replaces a weaker one, the replaced instance's endEffects do not apply.",
  "Abilities and conditions have both actions and triggers. A condition's actions (Sustain, Riposte's interrupt) are available while it lasts; its triggers (Sleep's failed save) fire on their own while it lasts. A passive aura is a trigger on the ability itself. Abilities and conditions share AbilityBase (actions and triggers); conditions add a duration. Zones have actions but no triggers: what recurs in a zone goes in its ongoingEffects.",
  "A trigger is { event, subject?, object?, source? }. subject is who the event is about; object is the other party. subject defaults to the condition's creature on a condition, and to you otherwise.",
  'A duration (ActionDurations) is one or more parts and ends when the first part ends; null is instantaneous. Parts: rounds(N, anchor?) (unanchored, the ruleset decides where rounds tick; an anchor { boundary: TurnStart | TurnEnd, of: Self | Bearer } pins it to a turn boundary, so rounds(1, { boundary: TurnEnd }) is "until the end of your next turn" and rounds(0, ...) is "this turn"), minutes/hours/days (clock time), until(GameTimeUnit) (the end of the encounter or a rest), unlimited(), while(condition) (as long as the bearer has it), endsOn(trigger, test?) (when the trigger fires, or when the bearer wins the test made then: "until it attacks", 5e repeated saves), and duration tags. When a trigger and the endsOn of a duration fire on the same event, the trigger resolves first (Quickened Casting reduces the cost of your next action, then ends).',
  "The engine knows only time and structure. Ruleset mechanics (sustain, concentration, 4e save ends) are DurationTags, names only for now, used directly as a part ([Concentration, ActionDurations.minutes(1)]); variants are separate tags (Sustain Minor). Endings caused by the event itself go in endsOn (Sanctuary); endings caused by an effect use end() (Riposte after its riposte, Combustion). testDuration(tag) has the current creature make the tag's test early against one of its effects with that tag (Sacred Flame's saving throw).",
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
  "costs: [{ cost, resource }] are everything using an action spends: its action economy (2 Actions, 1 Bonus Action, 1 Standard Action, all resource pools defined by the ruleset) as well as resources like a Focus Point; a cost with no resource spends the ability's own pool. class is only when and how the action can be used (on your turn, free, reaction, immediate interrupt, activity), never what it spends. An ability's costs are the default for its actions and an action's own costs replace them, so lists are explicit: a per-encounter standard-action power is resource: PerEncounter plus costs: [{ cost: 1, resource: StandardActions }, { cost: 1 }]; a resource alone is never spent. setCost(resource, amount) sets what the triggering action spends from one pool; amount can use ActionCost, its current cost there, so a reduction with a floor is max([1, sum([ActionCost, -1])]) (Quickened Casting). Text costs (expend a heal spell, a material component) and DCs from tables (Battle Medicine, Recognize Spell) are stand-ins.",
  "Placeholders: 4e and PF2e examples borrow KD's Weapon, conditions and damage types, plus test-local placeholder tags and damage types (packages/ruleset/test/fixtures).",
]
