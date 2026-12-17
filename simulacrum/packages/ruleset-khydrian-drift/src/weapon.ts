import { Abilities, Tags, Actions } from '@simulacrum/ruleset'
import { NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { Potency } from '@simulacrum/ruleset/damage'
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
    Actions.action({
      name: 'Attack with Handgun',
      class: ActionClass.Action,
      potency: AgilityPotency,
      targeting: Actions.select({
        range: RangeBand.Medium,
        effects: [
          Actions.test({
            offense: AgilityAttackRating,
            defense: ArmorClass,
            outcomes: { success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 4), Potency]), Ballistic)] },
          }),
        ],
      }),
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const Dagger = Abilities.defineAbility('weapon/dagger', {
  name: 'Dagger',
  tags: [Weapon, DualWield],
  loadout: WeaponLoadout,
  actions: [
    Actions.action({
      name: 'Attack with Dagger',
      class: ActionClass.Action,
      potency: BrawnPotency,
      targeting: Actions.select({
        range: RangeBand.Touch,
        effects: [
          Actions.test({
            offense: BrawnAttackRating,
            defense: ArmorClass,
            outcomes: { success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 6), Potency]), Physical)] },
          }),
        ],
      }),
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const SubmachineGun = Abilities.defineAbility('weapon/submachine-gun', {
  name: 'Submachine Gun',
  tags: [Weapon, OneHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.action({
      name: 'Attack with Submachine Gun',
      class: ActionClass.Action,
      potency: AgilityPotency,
      targeting: Actions.select({
        range: RangeBand.Medium,
        effects: [
          Actions.test({
            offense: AgilityAttackRating,
            defense: ArmorClass,
            outcomes: { success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 6), Potency]), Ballistic)] },
          }),
        ],
      }),
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const HandCannon = Abilities.defineAbility('weapon/hand-cannon', {
  name: 'Hand Cannon',
  tags: [Weapon, OneHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.action({
      name: 'Attack with Hand Cannon',
      class: ActionClass.Action,
      potency: AgilityPotency,
      targeting: Actions.select({
        range: RangeBand.Short,
        effects: [
          Actions.test({
            offense: AgilityAttackRating,
            defense: ArmorClass,
            outcomes: { success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 8), Potency]), Ballistic)] },
          }),
        ],
      }),
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const Carbine = Abilities.defineAbility('weapon/carbine', {
  name: 'Carbine',
  tags: [Weapon, TwoHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.action({
      name: 'Attack with Carbine',
      class: ActionClass.Action,
      potency: AgilityPotency,
      targeting: Actions.select({
        range: RangeBand.Long,
        effects: [
          Actions.test({
            offense: AgilityAttackRating,
            defense: ArmorClass,
            outcomes: { success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 10), Potency]), Ballistic)] },
          }),
        ],
      }),
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const Shotgun = Abilities.defineAbility('weapon/shotgun', {
  name: 'Shotgun',
  tags: [Weapon, TwoHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.action({
      name: 'Attack with Shotgun',
      class: ActionClass.Action,
      potency: AgilityPotency,
      targeting: Actions.select({
        range: RangeBand.Short,
        effects: [
          Actions.test({
            offense: AgilityAttackRating,
            defense: ArmorClass,
            outcomes: { success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(2, 6), Potency]), Ballistic)] },
          }),
        ],
      }),
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const SniperRifle = Abilities.defineAbility('weapon/sniper-rifle', {
  name: 'Sniper Rifle',
  tags: [Weapon, TwoHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.action({
      name: 'Attack with Sniper Rifle',
      description: 'You have disadvantage when attacking targets within Medium range.',
      class: ActionClass.Action,
      potency: AgilityPotency,
      targeting: Actions.select({
        range: RangeBand.Extreme,
        effects: [
          Actions.test({
            offense: AgilityAttackRating,
            defense: ArmorClass,
            outcomes: { success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 12), Potency]), Ballistic)] },
          }),
        ],
      }),
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const Bow = Abilities.defineAbility('weapon/bow', {
  name: 'Bow',
  tags: [Weapon, TwoHanded],
  loadout: WeaponLoadout,
  actions: [
    Actions.action({
      name: 'Attack with Bow',
      class: ActionClass.Action,
      potency: AgilityPotency,
      targeting: Actions.select({
        range: RangeBand.Long,
        effects: [
          Actions.test({
            offense: AgilityAttackRating,
            defense: ArmorClass,
            outcomes: { success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 8), Potency]), Physical)] },
          }),
        ],
      }),
    }),
  ],
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
})

export const WeaponTags = [Weapon, OneHanded, TwoHanded, DualWield]

export const Weapons = [Handgun, Dagger, SubmachineGun, HandCannon, Carbine, Shotgun, SniperRifle, Bow]
