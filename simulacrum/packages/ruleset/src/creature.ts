import { Action } from '@simulacrum/ruleset/action'
import { CharacterEffect } from '@simulacrum/ruleset/character-effect'
import { CharacteristicReference } from '@simulacrum/ruleset/characteristic'
import { CreatureTag, CreatureTagReference } from '@simulacrum/ruleset/tag'
import { Expression } from '@bessemer/cornerstone/expression'

/** A creature given by its stats rather than by choices: a conjuration, companion or monster. */
export type CreatureRecord = {
  name: string
  tags: Array<CreatureTagReference>
  /** Values that replace a characteristic's own base value (Hit Points, level). Unset characteristics keep the ruleset's. */
  characteristics: Record<CharacteristicReference, Expression<number>>
  actions: Array<Action>
  effects: Array<CharacterEffect>
}

export type CreatureRecordProps = {
  name: string
  tags?: Array<CreatureTag>
  characteristics?: Record<CharacteristicReference, Expression<number>>
  actions?: Array<Action>
  effects?: Array<CharacterEffect>
}

export const buildCreatureRecord = (props: CreatureRecordProps): CreatureRecord => {
  return {
    name: props.name,
    tags: (props.tags ?? []).map((it) => it.id),
    characteristics: props.characteristics ?? {},
    actions: props.actions ?? [],
    effects: props.effects ?? [],
  }
}
