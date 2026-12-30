import { Content } from '@simulacrum/ruleset'
import {
  Carbine,
  Claymore,
  Dagger,
  Glaive,
  GravityHammer,
  HandCannon,
  Handgun,
  Light,
  MeleeWeapon,
  OneHanded,
  RangedWeapon,
  Saber,
  Shotgun,
  SniperRifle,
  SubmachineGun,
  TwoHanded,
} from '@simulacrum/ruleset-khydrian-drift/weapon'

export const EquipmentSection = Content.defineSection('equipment', {
  content: {
    name: 'Equipment',
    description: `This section covers the gear your character carries into danger. What you have equipped is part of your [loadout](content:characters/loadout).`,
  },
})

export const WeaponsSection = Content.defineSection('equipment/weapons', {
  parent: EquipmentSection,
  content: {
    name: 'Weapons',
    description: `Each weapon you equip fills one of your weapon slots and gives you an attack. You have two weapon slots at 1st level, and some abilities grant more.`,
  },
})

export const WeaponCategoriesSection = Content.defineSection('equipment/weapon-categories', {
  parent: WeaponsSection,
  content: {
    name: 'Weapon Categories',
    description: `Every weapon is either Melee or Ranged, and either One-Handed or Two-Handed. Some abilities work only with one kind: [Blackjack](ability:combat/blackjack), for example, requires a melee attack.`,
  },
})

export const ChoosingWeaponsSection = Content.defineSection('equipment/choosing-weapons', {
  parent: WeaponsSection,
  content: {
    name: 'Choosing Weapons',
    description: `Start with the attribute you favor: Brawn for melee weapons, Agility for ranged weapons. Then look at what your abilities ask for, since many of them build on a weapon attack.

With more than one weapon slot, it pays to cover different situations. A ranged weapon is hard to use while an enemy is next to you, and a melee weapon does nothing against an enemy you can't reach.`,
  },
})

export const WeaponPropertiesSection = Content.defineSection('equipment/weapon-properties', {
  parent: WeaponsSection,
  content: {
    name: 'Weapon Properties',
    description: `Properties are special characteristics that some weapons share.`,
  },
})

export const ReadingAWeaponSection = Content.defineSection('equipment/reading-a-weapon', {
  parent: WeaponsSection,
  content: {
    name: 'Reading a Weapon',
    description: `Each weapon below is presented the same way:

- **Tags:** Whether the weapon is Melee or Ranged, One-Handed or Two-Handed, and any properties it has.
- **Cost:** What you spend to attack with it.
- **Target:** How far away the target can be.
- **Attack:** The attack rating you roll with, and the defense you roll against.
- **Success:** The damage you deal on a hit, including your [potency](content:characters/potency) and the type of damage.`,
  },
})

export const MeleeWeaponsSection = Content.defineSection('equipment/melee-weapons', {
  parent: WeaponsSection,
  content: {
    name: 'Melee Weapons',
  },
})

export const RangedWeaponsSection = Content.defineSection('equipment/ranged-weapons', {
  parent: WeaponsSection,
  content: {
    name: 'Ranged Weapons',
  },
})

export const EquipmentContent = [
  EquipmentSection,
  WeaponsSection,
  WeaponCategoriesSection,
  ...[MeleeWeapon, RangedWeapon, OneHanded, TwoHanded].map((it) => Content.linkEntity(WeaponCategoriesSection, it)),
  ChoosingWeaponsSection,
  WeaponPropertiesSection,
  Content.linkEntity(WeaponPropertiesSection, Light),
  ReadingAWeaponSection,
  MeleeWeaponsSection,
  ...[Dagger, Saber, Glaive, GravityHammer, Claymore].map((it) => Content.linkEntity(MeleeWeaponsSection, it)),
  RangedWeaponsSection,
  ...[Handgun, SubmachineGun, HandCannon, Carbine, Shotgun, SniperRifle].map((it) => Content.linkEntity(RangedWeaponsSection, it)),
]
