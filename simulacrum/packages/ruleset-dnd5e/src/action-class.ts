import { ActionClasses } from '@simulacrum/ruleset'

export const Action = ActionClasses.defineActionClass('action', { name: 'Action' })

export const BonusAction = ActionClasses.defineActionClass('bonus-action', { name: 'Bonus Action' })

export const Reaction = ActionClasses.defineActionClass('reaction', { name: 'Reaction' })

export const Free = ActionClasses.defineActionClass('free', { name: 'Free' })

export const AllActionClasses = [Action, BonusAction, Reaction, Free]
