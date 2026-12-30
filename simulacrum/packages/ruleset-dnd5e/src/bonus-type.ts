import { Combinability, CombinabilityType } from '@bessemer/cornerstone/combinable'

// Only the best modifier of a class applies
export const ArmorBase: Combinability = { type: CombinabilityType.Singleton, class: 'armor' }

export const SpellcastingAbility: Combinability = { type: CombinabilityType.Singleton, class: 'spellcasting-ability' }
