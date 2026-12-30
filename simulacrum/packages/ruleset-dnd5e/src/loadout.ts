import { Loadout } from '@simulacrum/ruleset'

export const CantripLoadout = Loadout.defineLoadoutType('cantrip', { name: 'Cantrips' })

export const PreparedSpellLoadout = Loadout.defineLoadoutType('prepared-spell', { name: 'Prepared Spells' })

export const WeaponMasteryLoadout = Loadout.defineLoadoutType('weapon-mastery', { name: 'Weapon Mastery' })

export const WeaponLoadout = Loadout.defineLoadoutType('weapon', { name: 'Weapons' })

export const ArmorLoadout = Loadout.defineLoadoutType('armor', { name: 'Armor' })

export const ShieldLoadout = Loadout.defineLoadoutType('shield', { name: 'Shield' })

export const AllLoadouts = [WeaponLoadout, ArmorLoadout, ShieldLoadout, CantripLoadout, PreparedSpellLoadout, WeaponMasteryLoadout]
