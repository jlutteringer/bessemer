import { ActionDurations } from '@simulacrum/ruleset'
import {
  placeholderConditionTag,
  placeholderCreatureTag,
  placeholderDamageType,
  placeholderResource,
  placeholderTag,
  placeholderTestTag,
  placeholderZoneTag,
  slug,
} from './fixture'

// Tags, conditions, damage types and resources the examples need that aren't copied from a ruleset

const placeholderDurationTag = (name: string, props: { test?: string } = {}) => ActionDurations.defineTag(`test/${slug(name)}`, { name, ...props })

export const Weapon = placeholderTag('Weapon')
export const LightBlade = placeholderTag('Light Blade')
export const Crossbow = placeholderTag('Crossbow')
export const Sling = placeholderTag('Sling')
export const Melee = placeholderTag('Melee')
export const Ranged = placeholderTag('Ranged')
export const Flourish = placeholderTag('Flourish')
export const Fortune = placeholderTag('Fortune')
export const Concentrate = placeholderTag('Concentrate')
export const Metamagic = placeholderTag('Metamagic')
export const Manipulate = placeholderTag('Manipulate')
export const Sanctified = placeholderTag('Sanctified')
export const SpiritTrait = placeholderTag('Spirit')
export const FireTrait = placeholderTag('Fire')
export const Healing = placeholderTag('Healing')
export const AttackTrait = placeholderTag('Attack')
export const Secret = placeholderTag('Secret')
export const Spellshape = placeholderTag('Spellshape')
export const Composition = placeholderTag('Composition')
export const Auditory = placeholderTag('Auditory')
export const Linguistic = placeholderTag('Linguistic')
export const Mental = placeholderTag('Mental')
export const Incapacitation = placeholderTag('Incapacitation')
export const Curse = placeholderTag('Curse')
export const Morph = placeholderTag('Morph')
export const Summon = placeholderTag('Summon')
export const Animal = placeholderCreatureTag('Animal')
export const VitalityTrait = placeholderTag('Vitality')
export const Cantrip = placeholderTag('Cantrip')
export const Spell = placeholderTag('Spell')
export const SkillCheck = placeholderTestTag('Skill Check')
export const SavingThrow = placeholderTestTag('Saving Throw')
export const HealSpell = placeholderTag('Heal Spell')
export const HarmSpell = placeholderTag('Harm Spell')
export const HitPoints = placeholderResource('Hit Points')
export const TemporaryHitPoints = placeholderResource('Temporary Hit Points')
export const Slowed = placeholderConditionTag('Slowed')
export const Grabbed = placeholderConditionTag('Grabbed')
export const Weakened = placeholderConditionTag('Weakened')
export const Dazed = placeholderConditionTag('Dazed')
export const PersistentBleed = placeholderConditionTag('Persistent Bleed')
export const Undead = placeholderCreatureTag('Undead')
export const Living = placeholderCreatureTag('Living')
export const HeavilyObscured = placeholderZoneTag('Heavily Obscured')
export const SaveEnds = placeholderDurationTag('Save Ends', { test: 'a saving throw' })
export const SustainMinor = placeholderDurationTag('Sustain Minor')
export const Cold = placeholderDamageType('Cold')
export const Radiant = placeholderDamageType('Radiant')
export const Psychic = placeholderDamageType('Psychic')
export const Vitality = placeholderDamageType('Vitality')
export const Bleed = placeholderDamageType('Bleed')
export const Bludgeoning = placeholderDamageType('Bludgeoning')
export const Piercing = placeholderDamageType('Piercing')
export const Slashing = placeholderDamageType('Slashing')
