import { ActionClasses } from '@simulacrum/ruleset'

export const SingleAction = ActionClasses.defineActionClass('single-action', {
  name: 'Single Action ◆',
  description: 'An action that takes one of the three actions you get on your turn.',
})

export const TwoActions = ActionClasses.defineActionClass('two-actions', {
  name: 'Two Actions ◆◆',
  description: 'An activity that takes two of the three actions you get on your turn.',
})

export const ThreeActions = ActionClasses.defineActionClass('three-actions', {
  name: 'Three Actions ◆◆◆',
  description: 'An activity that takes all three of the actions you get on your turn.',
})

export const VariableActions = ActionClasses.defineActionClass('variable-actions', {
  name: 'Variable Actions',
  description: 'An activity that takes a varying number of actions, with greater effects the more actions you spend.',
})

export const FreeAction = ActionClasses.defineActionClass('free-action', {
  name: 'Free Action ◇',
  description: 'An action that doesn’t cost any of your actions. A free action with a trigger can be used any time its trigger occurs.',
})

export const Reaction = ActionClasses.defineActionClass('reaction', {
  name: 'Reaction ⟲',
  description: 'An action you can use even when it’s not your turn, in response to its trigger. You get one reaction each round.',
})

export const Activity = ActionClasses.defineActionClass('activity', {
  name: 'Activity',
  description: 'An activity that takes longer than a single turn, such as 1 minute or 10 minutes, usually used outside of encounters.',
})

export const AllActionClasses = [SingleAction, TwoActions, ThreeActions, VariableActions, FreeAction, Reaction, Activity]
