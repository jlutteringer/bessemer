import { Ruleset, RulesetReference } from '@simulacrum/ruleset/ruleset'
import { CharacterValues } from '@simulacrum/ruleset'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { NumericExpressions } from '@bessemer/cornerstone/expression'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { characteristic, economyPool } from './fixture'

// Copies of the D&D 4e pieces the examples use, with the ruleset's references and names

export const HalfLevel = NumericExpressions.round(NumericExpressions.multiply([CharacterValues.Level, 0.5]), 0, RoundingMode.Floor)

export const ArmorClass = characteristic('armor-class', 'Armor Class', 'armorClass')
export const CharismaModifier = characteristic('charisma-modifier', 'Charisma Modifier', 'charismaModifier')
export const ConstitutionModifier = characteristic('constitution-modifier', 'Constitution Modifier', 'constitutionModifier')
export const DexterityModifier = characteristic('dexterity-modifier', 'Dexterity Modifier', 'dexterityModifier')
export const Fortitude = characteristic('fortitude', 'Fortitude', 'fortitude')
export const IntelligenceModifier = characteristic('intelligence-modifier', 'Intelligence Modifier', 'intelligenceModifier')
export const Reflex = characteristic('reflex', 'Reflex', 'reflex')
export const Speed = characteristic('speed', 'Speed', 'speed')
export const StrengthModifier = characteristic('strength-modifier', 'Strength Modifier', 'strengthModifier')
export const Will = characteristic('will', 'Will', 'will')
export const WisdomModifier = characteristic('wisdom-modifier', 'Wisdom Modifier', 'wisdomModifier')

export const StandardActions = economyPool('standard-action', 'Standard Actions')
export const MoveActions = economyPool('move-action', 'Move Actions')
export const MinorActions = economyPool('minor-action', 'Minor Actions')
export const ImmediateActions = economyPool('immediate-action', 'Immediate Actions', 1, GameTimeUnit.Round)

/** A ruleset with only what describing needs: its vocabulary. */
export const TestRuleset: Ruleset = {
  id: 'test-dnd-4e' as RulesetReference,
  name: 'Dungeons and Dragons 4e',
  vocabulary: { distanceUnit: { singular: 'square', plural: 'squares' }, outcomes: [] },
  entities: [],
  progressionTable: {},
  content: [],
}
