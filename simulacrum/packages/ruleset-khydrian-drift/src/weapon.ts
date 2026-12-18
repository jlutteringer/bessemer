import { Abilities, Tags, Actions } from '@simulacrum/ruleset'
import { Expressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { TestDie } from '@simulacrum/ruleset/action'
import { Disadvantage } from '@simulacrum/ruleset-khydrian-drift/roll'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-khydrian-drift/action-economy'
import { WeaponLoadout } from '@simulacrum/ruleset-khydrian-drift/loadout'
import { Ballistic, Physical } from '@simulacrum/ruleset-khydrian-drift/damage-type'
import {
  AgilityAttackRating,
  AgilityPotency,
  ArmorClass,
  BrawnAttackRating,
  BrawnPotency,
  RangeBand,
} from '@simulacrum/ruleset-khydrian-drift/characteristic'

export const Weapon = Tags.defineAbilityTag('weapon', { name: 'Weapon' })

export const Melee = Tags.defineActionTag('melee', { name: 'Melee', description: 'An attack made against a creature within your reach.' })

export const Ranged = Tags.defineActionTag('ranged', { name: 'Ranged', description: 'An attack made against a creature at a distance.' })

export const OneHanded = Tags.defineAbilityTag('weapon/one-handed', {
  name: 'One-Handed',
  description: 'This weapon is wielded in one hand.',
})

export const TwoHanded = Tags.defineAbilityTag('weapon/two-handed', {
  name: 'Two-Handed',
  description: 'This weapon requires two hands to wield.',
})

export const DualWield = Tags.defineAbilityTag('weapon/dual-wield', {
  name: 'Dual Wield',
  description: 'This weapon can be wielded alongside another Dual Wield weapon for [two-weapon fighting](content:combat/two-weapon-fighting).',
})

export const Handgun = Abilities.defineAbility('weapon/handgun', {
  name: 'Handgun',
  tags: [Weapon, OneHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.attack({
      name: 'Attack with Handgun',
      tags: [Ranged],
      class: ActionClass.Action,
      range: RangeBand.Medium,
      offense: AgilityAttackRating,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Ballistic,
      potency: AgilityPotency,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const Dagger = Abilities.defineAbility('weapon/dagger', {
  name: 'Dagger',
  tags: [Weapon, DualWield],
  loadout: WeaponLoadout,
  actions: [
    Actions.attack({
      name: 'Attack with Dagger',
      tags: [Melee],
      class: ActionClass.Action,
      range: RangeBand.Touch,
      offense: BrawnAttackRating,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Physical,
      potency: BrawnPotency,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const SubmachineGun = Abilities.defineAbility('weapon/submachine-gun', {
  name: 'Submachine Gun',
  tags: [Weapon, OneHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.attack({
      name: 'Attack with Submachine Gun',
      tags: [Ranged],
      class: ActionClass.Action,
      range: RangeBand.Medium,
      offense: AgilityAttackRating,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Ballistic,
      potency: AgilityPotency,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const HandCannon = Abilities.defineAbility('weapon/hand-cannon', {
  name: 'Hand Cannon',
  tags: [Weapon, OneHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.attack({
      name: 'Attack with Hand Cannon',
      tags: [Ranged],
      class: ActionClass.Action,
      range: RangeBand.Short,
      offense: AgilityAttackRating,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Ballistic,
      potency: AgilityPotency,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const Carbine = Abilities.defineAbility('weapon/carbine', {
  name: 'Carbine',
  tags: [Weapon, TwoHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.attack({
      name: 'Attack with Carbine',
      tags: [Ranged],
      class: ActionClass.Action,
      range: RangeBand.Long,
      offense: AgilityAttackRating,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Ballistic,
      potency: AgilityPotency,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const Shotgun = Abilities.defineAbility('weapon/shotgun', {
  name: 'Shotgun',
  tags: [Weapon, TwoHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.attack({
      name: 'Attack with Shotgun',
      tags: [Ranged],
      class: ActionClass.Action,
      range: RangeBand.Short,
      offense: AgilityAttackRating,
      defense: ArmorClass,
      dice: RandomExpressions.dice(2, 6),
      damageType: Ballistic,
      potency: AgilityPotency,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const SniperRifle = Abilities.defineAbility('weapon/sniper-rifle', {
  name: 'Sniper Rifle',
  tags: [Weapon, TwoHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.attack({
      name: 'Attack with Sniper Rifle',
      tags: [Ranged],
      class: ActionClass.Action,
      range: RangeBand.Extreme,
      roll: Expressions.conditional(Expressions.lessThanOrEqual(Actions.distance(), RangeBand.Medium), Disadvantage, TestDie),
      offense: AgilityAttackRating,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 12),
      damageType: Ballistic,
      potency: AgilityPotency,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const Bow = Abilities.defineAbility('weapon/bow', {
  name: 'Bow',
  tags: [Weapon, TwoHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.attack({
      name: 'Attack with Bow',
      tags: [Ranged],
      class: ActionClass.Action,
      range: RangeBand.Long,
      offense: AgilityAttackRating,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Physical,
      potency: AgilityPotency,
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const WeaponTags = [Weapon, OneHanded, TwoHanded, DualWield, Melee, Ranged]

export const Weapons = [Handgun, Dagger, SubmachineGun, HandCannon, Carbine, Shotgun, SniperRifle, Bow]
