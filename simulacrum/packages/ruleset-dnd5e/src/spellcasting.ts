import { CharacterEffects, CharacterValues, ResourcePools, Traits } from '@simulacrum/ruleset'
import { Expressions, NumericExpressions } from '@bessemer/cornerstone/expression'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'

const { SpellcasterLevel } = PlayerCharacteristics

export const SpellSlots1 = ResourcePools.defineResourcePool('spell-slots/level-1', {
  name: 'Spell Slots (Level 1)',
  description: 'Expend one to cast a prepared spell of level 1 or lower.',
  size: NumericExpressions.sum([
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, 0])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, 0])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -1])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -2])])]),
  ]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const SpellSlots2 = ResourcePools.defineResourcePool('spell-slots/level-2', {
  name: 'Spell Slots (Level 2)',
  description: 'Expend one to cast a prepared spell of level 2 or lower.',
  size: NumericExpressions.sum([
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -2])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -2])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -3])])]),
  ]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const SpellSlots3 = ResourcePools.defineResourcePool('spell-slots/level-3', {
  name: 'Spell Slots (Level 3)',
  description: 'Expend one to cast a prepared spell of level 3 or lower.',
  size: NumericExpressions.sum([
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -4])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -4])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -5])])]),
  ]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const SpellSlots4 = ResourcePools.defineResourcePool('spell-slots/level-4', {
  name: 'Spell Slots (Level 4)',
  description: 'Expend one to cast a prepared spell of level 4 or lower.',
  size: NumericExpressions.sum([
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -6])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -7])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -8])])]),
  ]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const SpellSlots5 = ResourcePools.defineResourcePool('spell-slots/level-5', {
  name: 'Spell Slots (Level 5)',
  description: 'Expend one to cast a prepared spell of level 5 or lower.',
  size: NumericExpressions.sum([
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -8])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -9])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -17])])]),
  ]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const SpellSlots6 = ResourcePools.defineResourcePool('spell-slots/level-6', {
  name: 'Spell Slots (Level 6)',
  description: 'Expend one to cast a prepared spell of level 6 or lower.',
  size: NumericExpressions.sum([
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -10])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -18])])]),
  ]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const SpellSlots7 = ResourcePools.defineResourcePool('spell-slots/level-7', {
  name: 'Spell Slots (Level 7)',
  description: 'Expend one to cast a prepared spell of level 7 or lower.',
  size: NumericExpressions.sum([
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -12])])]),
    NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -19])])]),
  ]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const SpellSlots8 = ResourcePools.defineResourcePool('spell-slots/level-8', {
  name: 'Spell Slots (Level 8)',
  description: 'Expend one to cast a prepared spell of level 8 or lower.',
  size: NumericExpressions.sum([NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -14])])])]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const SpellSlots9 = ResourcePools.defineResourcePool('spell-slots/level-9', {
  name: 'Spell Slots (Level 9)',
  description: 'Expend one to cast a prepared spell of level 9 or lower.',
  size: NumericExpressions.sum([NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([SpellcasterLevel.variable, -16])])])]),
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

const AllSpellSlots = [SpellSlots1, SpellSlots2, SpellSlots3, SpellSlots4, SpellSlots5, SpellSlots6, SpellSlots7, SpellSlots8, SpellSlots9]

export const FullCasterSlots = Traits.defineTrait('spellcasting/full-caster-slots', {
  name: 'Spell Slots',
  universal: false,
  description:
    "You expend a spell slot of a spell's level or higher to cast it, and regain all expended slots when you finish a Long Rest. Your slots depend on your combined levels in every class that gives you Spellcasting.",
  effects: [
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 1), [CharacterEffects.gainResourcePool(SpellSlots1)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [CharacterEffects.gainResourcePool(SpellSlots2)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 5), [CharacterEffects.gainResourcePool(SpellSlots3)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 7), [CharacterEffects.gainResourcePool(SpellSlots4)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 9), [CharacterEffects.gainResourcePool(SpellSlots5)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 11), [CharacterEffects.gainResourcePool(SpellSlots6)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 13), [CharacterEffects.gainResourcePool(SpellSlots7)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 15), [CharacterEffects.gainResourcePool(SpellSlots8)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 17), [CharacterEffects.gainResourcePool(SpellSlots9)]),
  ],
})

export const HalfCasterSlots = Traits.defineTrait('spellcasting/half-caster-slots', {
  name: 'Spell Slots',
  universal: false,
  description:
    "You expend a spell slot of a spell's level or higher to cast it, and regain all expended slots when you finish a Long Rest. Your slots depend on your combined levels in every class that gives you Spellcasting.",
  effects: [
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 1), [CharacterEffects.gainResourcePool(SpellSlots1)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 5), [CharacterEffects.gainResourcePool(SpellSlots2)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 9), [CharacterEffects.gainResourcePool(SpellSlots3)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 13), [CharacterEffects.gainResourcePool(SpellSlots4)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 17), [CharacterEffects.gainResourcePool(SpellSlots5)]),
  ],
})

export const ThirdCasterSlots = Traits.defineTrait('spellcasting/third-caster-slots', {
  name: 'Spell Slots',
  universal: false,
  description:
    "You expend a spell slot of a spell's level or higher to cast it, and regain all expended slots when you finish a Long Rest. Your slots depend on your combined levels in every class that gives you Spellcasting.",
  effects: [
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [CharacterEffects.gainResourcePool(SpellSlots1)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 7), [CharacterEffects.gainResourcePool(SpellSlots2)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 13), [CharacterEffects.gainResourcePool(SpellSlots3)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 19), [CharacterEffects.gainResourcePool(SpellSlots4)]),
  ],
})

export const AllSpellcastingEntities = [...AllSpellSlots, FullCasterSlots, HalfCasterSlots, ThirdCasterSlots]
