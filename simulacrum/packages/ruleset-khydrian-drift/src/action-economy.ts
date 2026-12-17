import { ResourcePools } from '@simulacrum/ruleset'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'

const perTurn = [{ period: GameTimeUnit.Turn, amount: RelativeAmount.All }]

export const MajorActions = ResourcePools.defineResourcePool('major-action', {
  name: 'Major Actions',
  description: `Your major action is the main thing you do on your turn. You can take one major action on each of your turns.

When you take your major action, you can take one of the actions described in [Major Actions in Combat](content:combat/major-actions), such as a [Basic Attack](content:combat/basic-attack) or [Dash](content:combat/dash), use an ability that requires a major action, or improvise an action.

Instead of using your major action this way, you can use it to take an additional [minor action](resource-pool:minor-action). For example, if you want to interact with a second object on your turn, you can use your major action to do so.

Anything that deprives you of your ability to take actions also prevents you from taking a major action.`,
  size: 1,
  refresh: perTurn,
})

export const MinorActions = ResourcePools.defineResourcePool('minor-action', {
  name: 'Minor Actions',
  description: `Your minor action is a quick action you can take on your turn alongside your [major action](resource-pool:major-action). You can use it to interact with one object or feature of the environment, such as opening a door during your move as you stride toward a foe. Some abilities can also be used as a Minor Action, when the ability states that you can do so.

You can take only one Minor Action on your turn, unless you use your major action to take a second one. Some special items always require a major action to use, as stated in their descriptions. The GM might also require a major action for an activity that needs special care or presents an unusual obstacle, such as opening a stuck door or turning a crank to open a hangar door.

You choose when to take a Minor Action during your turn, unless the minor action’s timing is specified, and anything that deprives you of your ability to take actions also prevents you from taking a Minor Action.`,
  size: 1,
  refresh: perTurn,
})

export const Reactions = ResourcePools.defineResourcePool('reaction', {
  name: 'Reactions',
  description: 'Spent by a [reaction](content:combat/reaction). You regain it at the start of your turn.',
  size: 1,
  refresh: perTurn,
})

export const AllActionPools = [MajorActions, MinorActions, Reactions]
