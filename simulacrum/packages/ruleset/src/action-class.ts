import { ValueOf } from 'type-fest'

/** When and how an action can be used. What it spends is its costs. */
export const ActionClass = {
  /** On your turn. */
  Action: 'Action',
  /** Costs no action; usable whenever the ruleset allows. */
  Free: 'Free',
  /** In response to a trigger, before the trigger resolves. */
  Interrupt: 'Interrupt',
  /** In response to a trigger, after it resolves (or as its trigger says). */
  Reaction: 'Reaction',
  /** Takes longer than a turn, such as 1 or 10 minutes. */
  Activity: 'Activity',
} as const

export type ActionClass = ValueOf<typeof ActionClass>
