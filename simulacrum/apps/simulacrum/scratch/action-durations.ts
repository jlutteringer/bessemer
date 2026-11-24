import { Characteristic } from '@simulacrum/ruleset/characteristic'
import { ConditionTag } from '@simulacrum/ruleset/tag'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { Expression } from '@bessemer/cornerstone/expression'
import { Objects } from '@bessemer/cornerstone'
import {
  Action,
  ActionRole,
  ActionTrigger,
  ActionTriggerProps,
  TurnBoundary,
  ConditionDefinitionReference,
  isConditionDefinition,
  resolveTrigger,
  toReference,
} from './action-model'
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

export type DurationTest = { offense: Characteristic; defense: Characteristic; defenderRolls: boolean }

/** test is how the ruleset phrases the check that can end it ("a saving throw"). */
export type DurationTag = { type: 'DurationTag'; id: string; name: string; test: string | null }

export type ActionDurationPart =
  | { type: typeof ActionDurationType.Rounds; amount: Expression<number>; anchor: RoundAnchor | null }
  | { type: typeof ActionDurationType.Time; amount: Expression<number>; unit: TimeUnit }
  | { type: typeof ActionDurationType.Until; unit: GameTimeUnit }
  | { type: typeof ActionDurationType.Unlimited }
  | { type: typeof ActionDurationType.While; condition: ConditionTag | ConditionDefinitionReference }
  | { type: typeof ActionDurationType.Ends; trigger: ActionTrigger; test: DurationTest | null }
  | { type: typeof ActionDurationType.Upkeep; action: Action }
  | { type: typeof ActionDurationType.Tagged; tag: DurationTag }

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
): ActionDurationPart => {
  return {
    type: ActionDurationType.Rounds,
    amount,
    anchor: Objects.isNil(anchor) ? null : { boundary: anchor.boundary, of: anchor.of ?? ActionRole.Self },
  }
}

const time = (unit: TimeUnit) => {
  return (amount: Expression<number>): ActionDurationPart => {
    return { type: ActionDurationType.Time, amount, unit }
  }
}

export const minutes = time(TimeUnit.Minute)
export const hours = time(TimeUnit.Hour)
export const days = time(TimeUnit.Day)

export const until = (unit: GameTimeUnit): ActionDurationPart => {
  return { type: ActionDurationType.Until, unit }
}

export const unlimited = (): ActionDurationPart => {
  return { type: ActionDurationType.Unlimited }
}

const whileLasting = (condition: ConditionTag | ConditionDefinitionReference): ActionDurationPart => {
  return {
    type: ActionDurationType.While,
    condition: isConditionDefinition(condition) ? toReference(condition) : condition,
  }
}

export { whileLasting as while }

export const endsOn = (
  trigger: ActionTriggerProps,
  test?: { offense: Characteristic; defense: Characteristic; defenderRolls?: boolean }
): ActionDurationPart => {
  return {
    type: ActionDurationType.Ends,
    trigger: resolveTrigger(trigger),
    test: Objects.isNil(test) ? null : { offense: test.offense, defense: test.defense, defenderRolls: test.defenderRolls ?? false },
  }
}

export const upkeep = (action: Action): ActionDurationPart => {
  return { type: ActionDurationType.Upkeep, action }
}
