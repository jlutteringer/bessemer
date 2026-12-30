import { Abilities, Actions, Tags, Traits } from '@simulacrum/ruleset'
import { RandomExpressions, Expressions } from '@bessemer/cornerstone/expression'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, Ranged, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Bludgeoning, Piercing, Slashing } from '@simulacrum/ruleset-dnd5e/damage-type'
import { WeaponLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'

export const Weapon = Tags.defineAbilityTag('weapon', { name: 'Weapon' })

export const SimpleWeapon = Tags.defineAbilityTag('weapon/simple', { name: 'Simple' })

export const MartialWeapon = Tags.defineAbilityTag('weapon/martial', { name: 'Martial' })

export const MeleeWeapon = Tags.defineAbilityTag('weapon/melee', { name: 'Melee', description: 'Used to attack a target within 5 feet.' })

export const RangedWeapon = Tags.defineAbilityTag('weapon/ranged', { name: 'Ranged', description: 'Used to attack at a distance.' })

export const Ammunition = Tags.defineAbilityTag('weapon/ammunition', {
  name: 'Ammunition',
  description:
    'Each attack uses up one piece of ammunition, which you draw as part of the attack; loading a one-handed weapon takes a free hand. After a fight, you can spend 1 minute to recover half of what you used.',
})

export const Finesse = Tags.defineAbilityTag('weapon/finesse', {
  name: 'Finesse',
  description: 'Use your choice of Strength or Dexterity for both the attack and damage rolls.',
})

export const Heavy = Tags.defineAbilityTag('weapon/heavy', {
  name: 'Heavy',
  description:
    'You have Disadvantage on attack rolls with it unless you have 13 Strength (for a Melee weapon) or 13 Dexterity (for a Ranged weapon).',
})

export const Light = Tags.defineAbilityTag('weapon/light', {
  name: 'Light',
  description:
    "After attacking with it using the Attack action on your turn, you can make one extra attack with a different Light weapon as a Bonus Action later that turn. You don't add your ability modifier to the extra attack's damage unless it is negative.",
})

export const Loading = Tags.defineAbilityTag('weapon/loading', {
  name: 'Loading',
  description: 'You can fire it only once per action, Bonus Action, or Reaction, however many attacks you can make.',
})

export const Reach = Tags.defineAbilityTag('weapon/reach', {
  name: 'Reach',
  description: 'It adds 5 feet to your reach when you attack with it, including for Opportunity Attacks.',
})

export const Thrown = Tags.defineAbilityTag('weapon/thrown', {
  name: 'Thrown',
  description: 'You can throw it to make a ranged attack, drawing it as part of the attack. A thrown Melee weapon uses the same ability as in melee.',
})

export const TwoHanded = Tags.defineAbilityTag('weapon/two-handed', { name: 'Two-Handed', description: 'It takes two hands to attack with.' })

export const Versatile = Tags.defineAbilityTag('weapon/versatile', {
  name: 'Versatile',
  description: 'It can be used in one or two hands, and deals more damage in melee with two.',
})

const AllWeaponTags = [
  Weapon,
  SimpleWeapon,
  MartialWeapon,
  MeleeWeapon,
  RangedWeapon,
  Ammunition,
  Finesse,
  Heavy,
  Light,
  Loading,
  Reach,
  Thrown,
  TwoHanded,
  Versatile,
]

export const Club = Abilities.defineAbility('weapon/club', {
  name: 'Club',
  tags: [Weapon, SimpleWeapon, MeleeWeapon, Light],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Club',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Dagger = Abilities.defineAbility('weapon/dagger', {
  name: 'Dagger',
  tags: [Weapon, SimpleWeapon, MeleeWeapon, Finesse, Light, Thrown],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Dagger',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.FinesseAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Piercing,
      potency: PlayerCharacteristics.FinesseModifier,
    }),
    Actions.attack({
      name: 'Throw Dagger',
      description: 'Attacks beyond 20 feet, up to 60 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 20,
      offense: PlayerCharacteristics.FinesseAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Piercing,
      potency: PlayerCharacteristics.FinesseModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Greatclub = Abilities.defineAbility('weapon/greatclub', {
  name: 'Greatclub',
  tags: [Weapon, SimpleWeapon, MeleeWeapon, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Greatclub',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Handaxe = Abilities.defineAbility('weapon/handaxe', {
  name: 'Handaxe',
  tags: [Weapon, SimpleWeapon, MeleeWeapon, Light, Thrown],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Handaxe',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Throw Handaxe',
      description: 'Attacks beyond 20 feet, up to 60 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 20,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Javelin = Abilities.defineAbility('weapon/javelin', {
  name: 'Javelin',
  tags: [Weapon, SimpleWeapon, MeleeWeapon, Thrown],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Javelin',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Throw Javelin',
      description: 'Attacks beyond 30 feet, up to 120 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 30,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const LightHammer = Abilities.defineAbility('weapon/light-hammer', {
  name: 'Light Hammer',
  tags: [Weapon, SimpleWeapon, MeleeWeapon, Light, Thrown],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Light Hammer',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Throw Light Hammer',
      description: 'Attacks beyond 20 feet, up to 60 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 20,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Mace = Abilities.defineAbility('weapon/mace', {
  name: 'Mace',
  tags: [Weapon, SimpleWeapon, MeleeWeapon],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Mace',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Quarterstaff = Abilities.defineAbility('weapon/quarterstaff', {
  name: 'Quarterstaff',
  tags: [Weapon, SimpleWeapon, MeleeWeapon, Versatile],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Quarterstaff',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Attack with Quarterstaff (Two-Handed)',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Sickle = Abilities.defineAbility('weapon/sickle', {
  name: 'Sickle',
  tags: [Weapon, SimpleWeapon, MeleeWeapon, Light],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Sickle',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Spear = Abilities.defineAbility('weapon/spear', {
  name: 'Spear',
  tags: [Weapon, SimpleWeapon, MeleeWeapon, Thrown, Versatile],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Spear',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Attack with Spear (Two-Handed)',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Throw Spear',
      description: 'Attacks beyond 20 feet, up to 60 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 20,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Dart = Abilities.defineAbility('weapon/dart', {
  name: 'Dart',
  tags: [Weapon, SimpleWeapon, RangedWeapon, Finesse, Thrown],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Throw Dart',
      description: 'Attacks beyond 20 feet, up to 60 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 20,
      offense: PlayerCharacteristics.FinesseAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Piercing,
      potency: PlayerCharacteristics.FinesseModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const LightCrossbow = Abilities.defineAbility('weapon/light-crossbow', {
  name: 'Light Crossbow',
  tags: [Weapon, SimpleWeapon, RangedWeapon, Ammunition, Loading, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Light Crossbow',
      description: 'Attacks beyond 80 feet, up to 320 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 80,
      offense: PlayerCharacteristics.RangedAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Piercing,
      potency: PlayerCharacteristics.DexterityModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Shortbow = Abilities.defineAbility('weapon/shortbow', {
  name: 'Shortbow',
  tags: [Weapon, SimpleWeapon, RangedWeapon, Ammunition, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Shortbow',
      description: 'Attacks beyond 80 feet, up to 320 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 80,
      offense: PlayerCharacteristics.RangedAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Piercing,
      potency: PlayerCharacteristics.DexterityModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Sling = Abilities.defineAbility('weapon/sling', {
  name: 'Sling',
  tags: [Weapon, SimpleWeapon, RangedWeapon, Ammunition],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.SimpleWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Sling',
      description: 'Attacks beyond 30 feet, up to 120 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 30,
      offense: PlayerCharacteristics.RangedAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.DexterityModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Battleaxe = Abilities.defineAbility('weapon/battleaxe', {
  name: 'Battleaxe',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Versatile],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Battleaxe',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Attack with Battleaxe (Two-Handed)',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Flail = Abilities.defineAbility('weapon/flail', {
  name: 'Flail',
  tags: [Weapon, MartialWeapon, MeleeWeapon],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Flail',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Glaive = Abilities.defineAbility('weapon/glaive', {
  name: 'Glaive',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Heavy, Reach, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Glaive',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 10,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Greataxe = Abilities.defineAbility('weapon/greataxe', {
  name: 'Greataxe',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Heavy, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Greataxe',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 12),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Greatsword = Abilities.defineAbility('weapon/greatsword', {
  name: 'Greatsword',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Heavy, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Greatsword',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(2, 6),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Halberd = Abilities.defineAbility('weapon/halberd', {
  name: 'Halberd',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Heavy, Reach, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Halberd',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 10,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Lance = Abilities.defineAbility('weapon/lance', {
  name: 'Lance',
  description: 'It needs only one hand while you are mounted.',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Heavy, Reach, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Lance',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 10,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Longsword = Abilities.defineAbility('weapon/longsword', {
  name: 'Longsword',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Versatile],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Longsword',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Attack with Longsword (Two-Handed)',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Slashing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Maul = Abilities.defineAbility('weapon/maul', {
  name: 'Maul',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Heavy, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Maul',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(2, 6),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Morningstar = Abilities.defineAbility('weapon/morningstar', {
  name: 'Morningstar',
  tags: [Weapon, MartialWeapon, MeleeWeapon],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Morningstar',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Pike = Abilities.defineAbility('weapon/pike', {
  name: 'Pike',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Heavy, Reach, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons)])],
  actions: [
    Actions.attack({
      name: 'Attack with Pike',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 10,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Rapier = Abilities.defineAbility('weapon/rapier', {
  name: 'Rapier',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Finesse],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([
      Traits.traitPrerequisite(Proficiencies.MartialWeapons),
      Traits.traitPrerequisite(Proficiencies.FinesseMartialWeapons),
      Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons),
    ]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Rapier',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.FinesseAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Piercing,
      potency: PlayerCharacteristics.FinesseModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Scimitar = Abilities.defineAbility('weapon/scimitar', {
  name: 'Scimitar',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Finesse, Light],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([
      Traits.traitPrerequisite(Proficiencies.MartialWeapons),
      Traits.traitPrerequisite(Proficiencies.LightMartialWeapons),
      Traits.traitPrerequisite(Proficiencies.FinesseMartialWeapons),
      Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons),
    ]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Scimitar',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.FinesseAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Slashing,
      potency: PlayerCharacteristics.FinesseModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Shortsword = Abilities.defineAbility('weapon/shortsword', {
  name: 'Shortsword',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Finesse, Light],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([
      Traits.traitPrerequisite(Proficiencies.MartialWeapons),
      Traits.traitPrerequisite(Proficiencies.LightMartialWeapons),
      Traits.traitPrerequisite(Proficiencies.FinesseMartialWeapons),
      Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons),
    ]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Shortsword',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.FinesseAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Piercing,
      potency: PlayerCharacteristics.FinesseModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Trident = Abilities.defineAbility('weapon/trident', {
  name: 'Trident',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Thrown, Versatile],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Trident',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Attack with Trident (Two-Handed)',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Throw Trident',
      description: 'Attacks beyond 20 feet, up to 60 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 20,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Warhammer = Abilities.defineAbility('weapon/warhammer', {
  name: 'Warhammer',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Versatile],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Warhammer',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Attack with Warhammer (Two-Handed)',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Bludgeoning,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const WarPick = Abilities.defineAbility('weapon/war-pick', {
  name: 'War Pick',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Versatile],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with War Pick',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
    Actions.attack({
      name: 'Attack with War Pick (Two-Handed)',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 5,
      offense: PlayerCharacteristics.MeleeAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Piercing,
      potency: PlayerCharacteristics.StrengthModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Whip = Abilities.defineAbility('weapon/whip', {
  name: 'Whip',
  tags: [Weapon, MartialWeapon, MeleeWeapon, Finesse, Reach],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([
      Traits.traitPrerequisite(Proficiencies.MartialWeapons),
      Traits.traitPrerequisite(Proficiencies.FinesseMartialWeapons),
      Traits.traitPrerequisite(Proficiencies.OneHandedMartialMeleeWeapons),
    ]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Whip',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: 10,
      offense: PlayerCharacteristics.FinesseAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Slashing,
      potency: PlayerCharacteristics.FinesseModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Blowgun = Abilities.defineAbility('weapon/blowgun', {
  name: 'Blowgun',
  tags: [Weapon, MartialWeapon, RangedWeapon, Ammunition, Loading],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.MartialRangedWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Blowgun',
      description: 'Attacks beyond 25 feet, up to 100 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 25,
      offense: PlayerCharacteristics.RangedAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: 1,
      damageType: Piercing,
      potency: PlayerCharacteristics.DexterityModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const HandCrossbow = Abilities.defineAbility('weapon/hand-crossbow', {
  name: 'Hand Crossbow',
  tags: [Weapon, MartialWeapon, RangedWeapon, Ammunition, Light, Loading],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([
      Traits.traitPrerequisite(Proficiencies.MartialWeapons),
      Traits.traitPrerequisite(Proficiencies.LightMartialWeapons),
      Traits.traitPrerequisite(Proficiencies.MartialRangedWeapons),
    ]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Hand Crossbow',
      description: 'Attacks beyond 30 feet, up to 120 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 30,
      offense: PlayerCharacteristics.RangedAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 6),
      damageType: Piercing,
      potency: PlayerCharacteristics.DexterityModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const HeavyCrossbow = Abilities.defineAbility('weapon/heavy-crossbow', {
  name: 'Heavy Crossbow',
  tags: [Weapon, MartialWeapon, RangedWeapon, Ammunition, Heavy, Loading, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.MartialRangedWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Heavy Crossbow',
      description: 'Attacks beyond 100 feet, up to 400 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 100,
      offense: PlayerCharacteristics.RangedAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Piercing,
      potency: PlayerCharacteristics.DexterityModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Longbow = Abilities.defineAbility('weapon/longbow', {
  name: 'Longbow',
  tags: [Weapon, MartialWeapon, RangedWeapon, Ammunition, Heavy, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.MartialRangedWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Longbow',
      description: 'Attacks beyond 150 feet, up to 600 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 150,
      offense: PlayerCharacteristics.RangedAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 8),
      damageType: Piercing,
      potency: PlayerCharacteristics.DexterityModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Musket = Abilities.defineAbility('weapon/musket', {
  name: 'Musket',
  tags: [Weapon, MartialWeapon, RangedWeapon, Ammunition, Loading, TwoHanded],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.MartialRangedWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Musket',
      description: 'Attacks beyond 40 feet, up to 120 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 40,
      offense: PlayerCharacteristics.RangedAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 12),
      damageType: Piercing,
      potency: PlayerCharacteristics.DexterityModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const Pistol = Abilities.defineAbility('weapon/pistol', {
  name: 'Pistol',
  tags: [Weapon, MartialWeapon, RangedWeapon, Ammunition, Loading],
  loadout: WeaponLoadout,
  prerequisites: [
    Expressions.or([Traits.traitPrerequisite(Proficiencies.MartialWeapons), Traits.traitPrerequisite(Proficiencies.MartialRangedWeapons)]),
  ],
  actions: [
    Actions.attack({
      name: 'Attack with Pistol',
      description: 'Attacks beyond 30 feet, up to 90 feet, have Disadvantage.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Ranged],
      range: 30,
      offense: PlayerCharacteristics.RangedAttack,
      defense: PlayerCharacteristics.ArmorClass,
      dice: RandomExpressions.dice(1, 10),
      damageType: Piercing,
      potency: PlayerCharacteristics.DexterityModifier,
    }),
  ],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const AllWeapons = [
  Club,
  Dagger,
  Greatclub,
  Handaxe,
  Javelin,
  LightHammer,
  Mace,
  Quarterstaff,
  Sickle,
  Spear,
  Dart,
  LightCrossbow,
  Shortbow,
  Sling,
  Battleaxe,
  Flail,
  Glaive,
  Greataxe,
  Greatsword,
  Halberd,
  Lance,
  Longsword,
  Maul,
  Morningstar,
  Pike,
  Rapier,
  Scimitar,
  Shortsword,
  Trident,
  Warhammer,
  WarPick,
  Whip,
  Blowgun,
  HandCrossbow,
  HeavyCrossbow,
  Longbow,
  Musket,
  Pistol,
]

export const AllWeaponEntities = [...AllWeaponTags, ...AllWeapons]
