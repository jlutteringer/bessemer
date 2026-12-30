import { Abilities, Attributes, CharacterEffects, Tags, Traits } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions } from '@bessemer/cornerstone/expression'
import { ArmorBase } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { ArmorLoadout, ShieldLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'

export const Armor = Tags.defineAbilityTag('armor', { name: 'Armor' })

export const LightArmor = Tags.defineAbilityTag('armor/light', { name: 'Light', description: 'Takes 1 minute to don or doff.' })

export const MediumArmor = Tags.defineAbilityTag('armor/medium', { name: 'Medium', description: 'Takes 5 minutes to don and 1 minute to doff.' })

export const HeavyArmor = Tags.defineAbilityTag('armor/heavy', { name: 'Heavy', description: 'Takes 10 minutes to don and 5 minutes to doff.' })

const { ArmorClass, DexterityModifier, MovementSpeed, Strength } = PlayerCharacteristics

export const PaddedArmor = Abilities.defineAbility('armor/padded', {
  name: 'Padded Armor',
  description: 'You have Disadvantage on Dexterity (Stealth) checks.',
  tags: [Armor, LightArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.LightArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([11, DexterityModifier.variable])), {
        combinability: ArmorBase,
      })
    ),
  ],
})

export const LeatherArmor = Abilities.defineAbility('armor/leather', {
  name: 'Leather Armor',
  tags: [Armor, LightArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.LightArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([11, DexterityModifier.variable])), {
        combinability: ArmorBase,
      })
    ),
  ],
})

export const StuddedLeatherArmor = Abilities.defineAbility('armor/studded-leather', {
  name: 'Studded Leather Armor',
  tags: [Armor, LightArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.LightArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([12, DexterityModifier.variable])), {
        combinability: ArmorBase,
      })
    ),
  ],
})

export const HideArmor = Abilities.defineAbility('armor/hide', {
  name: 'Hide Armor',
  tags: [Armor, MediumArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MediumArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([12, NumericExpressions.min([2, DexterityModifier.variable])])), {
        combinability: ArmorBase,
      })
    ),
  ],
})

export const ChainShirt = Abilities.defineAbility('armor/chain-shirt', {
  name: 'Chain Shirt',
  tags: [Armor, MediumArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MediumArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([13, NumericExpressions.min([2, DexterityModifier.variable])])), {
        combinability: ArmorBase,
      })
    ),
  ],
})

export const ScaleMail = Abilities.defineAbility('armor/scale-mail', {
  name: 'Scale Mail',
  description: 'You have Disadvantage on Dexterity (Stealth) checks.',
  tags: [Armor, MediumArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MediumArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([14, NumericExpressions.min([2, DexterityModifier.variable])])), {
        combinability: ArmorBase,
      })
    ),
  ],
})

export const Breastplate = Abilities.defineAbility('armor/breastplate', {
  name: 'Breastplate',
  tags: [Armor, MediumArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MediumArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([14, NumericExpressions.min([2, DexterityModifier.variable])])), {
        combinability: ArmorBase,
      })
    ),
  ],
})

export const HalfPlateArmor = Abilities.defineAbility('armor/half-plate', {
  name: 'Half Plate Armor',
  description: 'You have Disadvantage on Dexterity (Stealth) checks.',
  tags: [Armor, MediumArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.MediumArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([15, NumericExpressions.min([2, DexterityModifier.variable])])), {
        combinability: ArmorBase,
      })
    ),
  ],
})

export const RingMail = Abilities.defineAbility('armor/ring-mail', {
  name: 'Ring Mail',
  description: 'You have Disadvantage on Dexterity (Stealth) checks.',
  tags: [Armor, HeavyArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.HeavyArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(14), {
        combinability: ArmorBase,
      })
    ),
  ],
})

export const ChainMail = Abilities.defineAbility('armor/chain-mail', {
  name: 'Chain Mail',
  description: 'You have Disadvantage on Dexterity (Stealth) checks.',
  tags: [Armor, HeavyArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.HeavyArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(16), {
        combinability: ArmorBase,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(-10), {
        condition: Expressions.lessThan(Strength.variable, 13),
      })
    ),
  ],
})

export const SplintArmor = Abilities.defineAbility('armor/splint', {
  name: 'Splint Armor',
  description: 'You have Disadvantage on Dexterity (Stealth) checks.',
  tags: [Armor, HeavyArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.HeavyArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(17), {
        combinability: ArmorBase,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(-10), {
        condition: Expressions.lessThan(Strength.variable, 15),
      })
    ),
  ],
})

export const PlateArmor = Abilities.defineAbility('armor/plate', {
  name: 'Plate Armor',
  description: 'You have Disadvantage on Dexterity (Stealth) checks.',
  tags: [Armor, HeavyArmor],
  loadout: ArmorLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.HeavyArmor)])],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(18), {
        combinability: ArmorBase,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      MovementSpeed,
      Attributes.modifier(Patches.sum(-10), {
        condition: Expressions.lessThan(Strength.variable, 15),
      })
    ),
  ],
})

export const Shield = Abilities.defineAbility('armor/shield', {
  name: 'Shield',
  description: 'A Shield takes the Utilize action to don or doff, and you can wield only one.',
  loadout: ShieldLoadout,
  prerequisites: [Expressions.or([Traits.traitPrerequisite(Proficiencies.Shields)])],
  effects: [CharacterEffects.modifyCharacteristic(ArmorClass, Attributes.modifier(Patches.sum(2)))],
})

export const AllLightArmor = [PaddedArmor, LeatherArmor, StuddedLeatherArmor]

export const AllMediumArmor = [HideArmor, ChainShirt, ScaleMail, Breastplate, HalfPlateArmor]

export const AllHeavyArmor = [RingMail, ChainMail, SplintArmor, PlateArmor]

export const AllArmor = [...AllLightArmor, ...AllMediumArmor, ...AllHeavyArmor]

export const IsWearingArmor = Expressions.descriptive(
  "you're wearing armor",
  Expressions.or([
    Abilities.abilityPrerequisite(PaddedArmor),
    Abilities.abilityPrerequisite(LeatherArmor),
    Abilities.abilityPrerequisite(StuddedLeatherArmor),
    Abilities.abilityPrerequisite(HideArmor),
    Abilities.abilityPrerequisite(ChainShirt),
    Abilities.abilityPrerequisite(ScaleMail),
    Abilities.abilityPrerequisite(Breastplate),
    Abilities.abilityPrerequisite(HalfPlateArmor),
    Abilities.abilityPrerequisite(RingMail),
    Abilities.abilityPrerequisite(ChainMail),
    Abilities.abilityPrerequisite(SplintArmor),
    Abilities.abilityPrerequisite(PlateArmor),
  ])
) as Expression<boolean>

export const IsWearingHeavyArmor = Expressions.descriptive(
  "you're wearing Heavy armor",
  Expressions.or([
    Abilities.abilityPrerequisite(RingMail),
    Abilities.abilityPrerequisite(ChainMail),
    Abilities.abilityPrerequisite(SplintArmor),
    Abilities.abilityPrerequisite(PlateArmor),
  ])
) as Expression<boolean>

export const IsUnarmored = Expressions.descriptive(
  "you aren't wearing armor",
  Expressions.not(
    Expressions.or([
      Abilities.abilityPrerequisite(PaddedArmor),
      Abilities.abilityPrerequisite(LeatherArmor),
      Abilities.abilityPrerequisite(StuddedLeatherArmor),
      Abilities.abilityPrerequisite(HideArmor),
      Abilities.abilityPrerequisite(ChainShirt),
      Abilities.abilityPrerequisite(ScaleMail),
      Abilities.abilityPrerequisite(Breastplate),
      Abilities.abilityPrerequisite(HalfPlateArmor),
      Abilities.abilityPrerequisite(RingMail),
      Abilities.abilityPrerequisite(ChainMail),
      Abilities.abilityPrerequisite(SplintArmor),
      Abilities.abilityPrerequisite(PlateArmor),
    ])
  )
) as Expression<boolean>

export const IsWieldingShield = Expressions.descriptive('you wield a Shield', Abilities.abilityPrerequisite(Shield)) as Expression<boolean>

export const AllArmorEntities = [Armor, LightArmor, MediumArmor, HeavyArmor, ...AllArmor, Shield]
