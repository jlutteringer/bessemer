import { Characteristic } from '@simulacrum/ruleset/characteristic'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { Expression } from '@bessemer/cornerstone/expression'
import { Objects } from '@bessemer/cornerstone'
import {
  Action,
  ActionRole,
  ActionTrigger,
  ConditionMatch,
  TestBody,
  ActionTriggerProps,
  TurnBoundary,
  isConditionDefinition,
  resolveTrigger,
  toReference,
} from '@simulacrum/ruleset/action'
import { ValueOf } from 'type-fest'

export const ActionDurationType = {
  /** A number of rounds; where they tick is the ruleset's, unless anchored to a turn. */
  Rounds: 'Rounds',
  /** Clock time. */
  Time: 'Time',
  /** Until the end of a scope (the encounter, a rest). */
  Until: 'Until',
  Unlimited: 'Unlimited',
  /** For as long as the bearer has a condition. */
  While: 'While',
  /** Until a trigger fires, or until the bearer wins a test made when it fires. */
  Ends: 'Ends',
  /** Until the end of your next turn, extended each time you use its action. */
  Upkeep: 'Upkeep',
  /** A ruleset mechanic (sustain, concentration, save ends). */
  Tagged: 'Tagged',
} as const
export type ActionDurationType = ValueOf<typeof ActionDurationType>

export const TimeUnit = {
  Minute: 'Minute',
  Hour: 'Hour',
  Day: 'Day',
} as const
export type TimeUnit = ValueOf<typeof TimeUnit>

export type RoundAnchor = { boundary: TurnBoundary; of: typeof ActionRole.Self | typeof ActionRole.Bearer }

/** test is how the ruleset phrases the check that can end it ("a saving throw"). */
export type DurationTag = { type: 'DurationTag'; id: string; name: string; test: string | null }

export type ActionDurationRounds = {
  type: typeof ActionDurationType.Rounds
  amount: Expression<number>
  anchor: RoundAnchor | null
}

export type ActionDurationTime = {
  type: typeof ActionDurationType.Time
  amount: Expression<number>
  unit: TimeUnit
}

export type ActionDurationUntil = {
  type: typeof ActionDurationType.Until
  unit: GameTimeUnit
}

export type ActionDurationUnlimited = { type: typeof ActionDurationType.Unlimited }

export type ActionDurationWhile = {
  type: typeof ActionDurationType.While
  condition: ConditionMatch
}

export type ActionDurationEnds = {
  type: typeof ActionDurationType.Ends
  trigger: ActionTrigger
  test: TestBody | null
}

export type ActionDurationUpkeep = {
  type: typeof ActionDurationType.Upkeep
  action: Action
}

export type ActionDurationTagged = {
  type: typeof ActionDurationType.Tagged
  tag: DurationTag
}

export type ActionDurationPart =
  | ActionDurationRounds
  | ActionDurationTime
  | ActionDurationUntil
  | ActionDurationUnlimited
  | ActionDurationWhile
  | ActionDurationEnds
  | ActionDurationUpkeep
  | ActionDurationTagged

/** Ends when the first of its parts ends. */
export type ActionDuration = Array<ActionDurationPart>

export type ActionDurationProps = ActionDurationPart | DurationTag | Array<ActionDurationPart | DurationTag>

const isDurationTag = (value: ActionDurationPart | DurationTag): value is DurationTag => {
  return value.type === 'DurationTag'
}

export const toDuration = (props: ActionDurationProps): ActionDuration => {
  return (Array.isArray(props) ? props : [props]).map((it) => (isDurationTag(it) ? { type: ActionDurationType.Tagged, tag: it } : it))
}

export const defineTag = (reference: string, props: { name: string; test?: string }): DurationTag => {
  return {
    type: 'DurationTag',
    id: `duration-tag:${reference}`,
    name: props.name,
    test: props.test ?? null,
  }
}

export const rounds = (
  amount: Expression<number>,
  anchor?: { boundary: TurnBoundary; of?: typeof ActionRole.Self | typeof ActionRole.Bearer }
): ActionDurationRounds => {
  return {
    type: ActionDurationType.Rounds,
    amount,
    anchor: Objects.isNil(anchor) ? null : { boundary: anchor.boundary, of: anchor.of ?? ActionRole.Self },
  }
}

const time = (unit: TimeUnit) => {
  return (amount: Expression<number>): ActionDurationTime => {
    return { type: ActionDurationType.Time, amount, unit }
  }
}

export const minutes = time(TimeUnit.Minute)
export const hours = time(TimeUnit.Hour)
export const days = time(TimeUnit.Day)

export const until = (unit: GameTimeUnit): ActionDurationUntil => {
  return { type: ActionDurationType.Until, unit }
}

export const unlimited = (): ActionDurationUnlimited => {
  return { type: ActionDurationType.Unlimited }
}

const whileLasting = (condition: ConditionMatch): ActionDurationWhile => {
  return {
    type: ActionDurationType.While,
    condition: isConditionDefinition(condition) ? toReference(condition) : condition,
  }
}

export { whileLasting as while }

export const endsOn = (
  trigger: ActionTriggerProps,
  test?: { offense: Characteristic; defense: Characteristic; defenderRolls?: boolean }
): ActionDurationEnds => {
  return {
    type: ActionDurationType.Ends,
    trigger: resolveTrigger(trigger),
    test: Objects.isNil(test) ? null : { offense: test.offense, defense: test.defense, defenderRolls: test.defenderRolls ?? false },
  }
}

export const upkeep = (action: Action): ActionDurationUpkeep => {
  return { type: ActionDurationType.Upkeep, action }
}
