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
  ConditionDefinitionReference,
  isConditionDefinition,
  resolveTrigger,
  toReference,
} from './action-model'

export enum ActionDurationType {
  /** A number of rounds; where they tick is the ruleset's, unless anchored to a turn. */
  Rounds = 'Rounds',
  /** Clock time. */
  Time = 'Time',
  /** Until the end of a scope (the encounter, a rest). */
  Until = 'Until',
  Unlimited = 'Unlimited',
  /** For as long as the bearer has a condition. */
  While = 'While',
  /** Until a trigger fires, or until the bearer wins a test made when it fires. */
  Ends = 'Ends',
  /** Until the end of your next turn, extended each time you use its action. */
  Upkeep = 'Upkeep',
  /** A ruleset mechanic (sustain, concentration, save ends). */
  Tagged = 'Tagged',
}

export enum TurnPoint {
  Start = 'Start',
  End = 'End',
}

export enum TimeUnit {
  Minute = 'Minute',
  Hour = 'Hour',
  Day = 'Day',
}

export type RoundAnchor = { point: TurnPoint; of: ActionRole.You | ActionRole.Bearer }

export type DurationTest = { offense: Characteristic; defense: Characteristic; defenderRolls: boolean }

export type DurationTag = { type: 'DurationTag'; id: string; name: string }

export type ActionDurationPart =
  | { type: ActionDurationType.Rounds; amount: Expression<number>; anchor: RoundAnchor | null }
  | { type: ActionDurationType.Time; amount: Expression<number>; unit: TimeUnit }
  | { type: ActionDurationType.Until; unit: GameTimeUnit }
  | { type: ActionDurationType.Unlimited }
  | { type: ActionDurationType.While; condition: ConditionTag | ConditionDefinitionReference }
  | { type: ActionDurationType.Ends; trigger: ActionTrigger; test: DurationTest | null }
  | { type: ActionDurationType.Upkeep; action: Action }
  | { type: ActionDurationType.Tagged; tag: DurationTag }

/** Ends when the first of its parts ends. */
export type ActionDuration = Array<ActionDurationPart>

export type ActionDurationProps = ActionDurationPart | DurationTag | Array<ActionDurationPart | DurationTag>

const isDurationTag = (value: ActionDurationPart | DurationTag): value is DurationTag => value.type === 'DurationTag'

export const toDuration = (props: ActionDurationProps): ActionDuration =>
  (Array.isArray(props) ? props : [props]).map((it) => (isDurationTag(it) ? { type: ActionDurationType.Tagged, tag: it } : it))

export const defineTag = (reference: string, props: { name: string }): DurationTag => ({
  type: 'DurationTag',
  id: `duration-tag:${reference}`,
  name: props.name,
})

export const rounds = (amount: Expression<number>, anchor?: { point: TurnPoint; of?: ActionRole.You | ActionRole.Bearer }): ActionDurationPart => ({
  type: ActionDurationType.Rounds,
  amount,
  anchor: Objects.isNil(anchor) ? null : { point: anchor.point, of: anchor.of ?? ActionRole.You },
})

const time =
  (unit: TimeUnit) =>
  (amount: Expression<number>): ActionDurationPart => ({ type: ActionDurationType.Time, amount, unit })

export const minutes = time(TimeUnit.Minute)
export const hours = time(TimeUnit.Hour)
export const days = time(TimeUnit.Day)

export const until = (unit: GameTimeUnit): ActionDurationPart => ({ type: ActionDurationType.Until, unit })

export const unlimited = (): ActionDurationPart => ({ type: ActionDurationType.Unlimited })

const whileLasting = (condition: ConditionTag | ConditionDefinitionReference): ActionDurationPart => ({
  type: ActionDurationType.While,
  condition: isConditionDefinition(condition) ? toReference(condition) : condition,
})

export { whileLasting as while }

export const endsOn = (
  trigger: ActionTriggerProps,
  test?: { offense: Characteristic; defense: Characteristic; defenderRolls?: boolean }
): ActionDurationPart => ({
  type: ActionDurationType.Ends,
  trigger: resolveTrigger(trigger),
  test: Objects.isNil(test) ? null : { offense: test.offense, defense: test.defense, defenderRolls: test.defenderRolls ?? false },
})

export const upkeep = (action: Action): ActionDurationPart => ({ type: ActionDurationType.Upkeep, action })
