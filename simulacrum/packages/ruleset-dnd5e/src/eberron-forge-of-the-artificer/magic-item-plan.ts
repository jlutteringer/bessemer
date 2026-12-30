import { Abilities, Actions, Attributes, CharacterEffects, CharacterOptions, Loadout, Tags, Traits } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Combinability, CombinabilityType } from '@bessemer/cornerstone/combinable'
import { RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRole, MovementType, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { Melee } from '@simulacrum/ruleset-dnd5e/action-tag'
import { IsWearingArmor, IsWieldingShield } from '@simulacrum/ruleset-dnd5e/armor'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { SpellSlots1, SpellSlots2, SpellSlots3 } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { BonusActions, Reactions } from '@simulacrum/ruleset-dnd5e/action-economy'

const { ArmorClass, SpellAttack } = PlayerCharacteristics

export const MagicItemPlan = Tags.defineTraitTag('artificer/magic-item-plan', { name: 'Magic Item Plan' })

export const ArmorPlan = Tags.defineTraitTag('artificer/magic-item-plan/armor', { name: 'Armor' })

export const Level2Plan = Tags.defineTraitTag('artificer/magic-item-plan/level-2', { name: 'Artificer Level 2+' })

export const Level6Plan = Tags.defineTraitTag('artificer/magic-item-plan/level-6', { name: 'Artificer Level 6+' })

export const Level10Plan = Tags.defineTraitTag('artificer/magic-item-plan/level-10', { name: 'Artificer Level 10+' })

export const Level14Plan = Tags.defineTraitTag('artificer/magic-item-plan/level-14', { name: 'Artificer Level 14+' })

export const ReplicatedItem = Tags.defineAbilityTag('artificer/replicated-item', { name: 'Replicated Magic Item' })

export const ReplicatedArmor = Tags.defineAbilityTag('artificer/replicated-item/armor', { name: 'Armor' })

export const RequiresAttunement = Tags.defineAbilityTag('artificer/replicated-item/attunement', { name: 'Requires Attunement' })

export const ReplicatedItemLoadout = Loadout.defineLoadoutType('artificer/replicated-item', { name: 'Replicated Magic Items' })

/** One option per group of plans, each also offering those of the lower levels. */
export const SelectLevel2Plan = CharacterOptions.selectTraitOption('artificer/select-magic-item-plan', {
  name: 'Plans Known',
  filter: {
    tags: [MagicItemPlan, [Level2Plan]],
  },
})

export const SelectLevel6Plan = CharacterOptions.selectTraitOption('artificer/select-magic-item-plan-level-6', {
  name: 'Plans Known',
  filter: {
    tags: [MagicItemPlan, [Level2Plan, Level6Plan]],
  },
})

export const SelectLevel10Plan = CharacterOptions.selectTraitOption('artificer/select-magic-item-plan-level-10', {
  name: 'Plans Known',
  filter: {
    tags: [MagicItemPlan, [Level2Plan, Level6Plan, Level10Plan]],
  },
})

export const SelectLevel14Plan = CharacterOptions.selectTraitOption('artificer/select-magic-item-plan-level-14', {
  name: 'Plans Known',
  filter: {
    tags: [MagicItemPlan, [Level2Plan, Level6Plan, Level10Plan, Level14Plan]],
  },
})

export const SelectArmorPlan = CharacterOptions.selectTraitOption('artificer/select-armor-plan', {
  name: 'Armor Plan',
  filter: {
    tags: [MagicItemPlan, [Level2Plan, Level6Plan], ArmorPlan],
  },
})

const MagicArmor: Combinability = { type: CombinabilityType.Singleton, class: 'magic-armor' }

const MagicShield: Combinability = { type: CombinabilityType.Singleton, class: 'magic-shield' }

// ---------------------------------------------------------------------------------------------------------------------
// Artificer level 2+

export const ItemAlchemyJug = Abilities.defineAbility('artificer/item/alchemy-jug', {
  name: 'Alchemy Jug',
  description:
    'As a Magic action, you command the jug to pour a liquid of your choice, such as fresh water, salt water, wine, oil, or acid. Each liquid can be produced only once until the next dawn.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanAlchemyJug = Traits.defineTrait('artificer/plan/alchemy-jug', {
  name: 'Alchemy Jug',
  description:
    'As a Magic action, you command the jug to pour a liquid of your choice, such as fresh water, salt water, wine, oil, or acid. Each liquid can be produced only once until the next dawn.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemAlchemyJug)],
})

export const ItemBagOfHolding = Abilities.defineAbility('artificer/item/bag-of-holding', {
  name: 'Bag of Holding',
  description: 'A bag whose interior is an extradimensional space that holds up to 500 pounds, while the bag itself always weighs 5 pounds.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanBagOfHolding = Traits.defineTrait('artificer/plan/bag-of-holding', {
  name: 'Bag of Holding',
  description: 'A bag whose interior is an extradimensional space that holds up to 500 pounds, while the bag itself always weighs 5 pounds.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemBagOfHolding)],
})

export const ItemCapOfWaterBreathing = Abilities.defineAbility('artificer/item/cap-of-water-breathing', {
  name: 'Cap of Water Breathing',
  description:
    'While wearing this cap underwater, you can take a Magic action to create a bubble of air around your head that lets you breathe normally.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanCapOfWaterBreathing = Traits.defineTrait('artificer/plan/cap-of-water-breathing', {
  name: 'Cap of Water Breathing',
  description:
    'While wearing this cap underwater, you can take a Magic action to create a bubble of air around your head that lets you breathe normally.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemCapOfWaterBreathing)],
})

export const ItemCommonMagicItem = Abilities.defineAbility('artificer/item/common-magic-item', {
  name: 'Common Magic Item',
  description:
    "A Common magic item of your choice that isn't a Potion, a Scroll, or cursed. It might require Attunement. You can learn this plan more than once, choosing a different item each time.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanCommonMagicItem = Traits.defineTrait('artificer/plan/common-magic-item', {
  name: 'Common Magic Item',
  description:
    "A Common magic item of your choice that isn't a Potion, a Scroll, or cursed. It might require Attunement. You can learn this plan more than once, choosing a different item each time.",
  repeatable: true,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemCommonMagicItem)],
})

export const ItemGogglesOfNight = Abilities.defineAbility('artificer/item/goggles-of-night', {
  name: 'Goggles of Night',
  description: 'While wearing these goggles, you have Darkvision out to 60 feet, or your existing Darkvision extends by 60 feet.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanGogglesOfNight = Traits.defineTrait('artificer/plan/goggles-of-night', {
  name: 'Goggles of Night',
  description: 'While wearing these goggles, you have Darkvision out to 60 feet, or your existing Darkvision extends by 60 feet.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemGogglesOfNight)],
})

export const ItemManifoldTool = Abilities.defineAbility('artificer/item/manifold-tool', {
  name: 'Manifold Tool',
  description: '**Requires Attunement.** Common Wondrous Item. It takes the form of a basic tool, such as a wrench or a screwdriver.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [
    Actions.action({
      name: 'Transform the Tool',
      class: ActionClass.Action,
      effects: [Actions.descriptive("You touch the item and turn it into a type of Artisan's Tools of your choice.")],
    }),
  ],
  effects: [CharacterEffects.descriptive('You have proficiency with the tool in any form it takes.')],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
})

export const PlanManifoldTool = Traits.defineTrait('artificer/plan/manifold-tool', {
  name: 'Manifold Tool',
  description: '**Requires Attunement.** Common Wondrous Item. It takes the form of a basic tool, such as a wrench or a screwdriver.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemManifoldTool)],
})

export const ItemRepeatingShot = Abilities.defineAbility('artificer/item/repeating-shot', {
  name: 'Repeating Shot',
  description:
    '**Requires Attunement.** An Uncommon Simple or Martial weapon with the Ammunition property. You have a +1 bonus to attack rolls and damage rolls made with it when you use it for a ranged attack, and it ignores the Loading property.\n\nIf it has no ammunition, it creates one magic piece whenever you make a ranged attack roll with it, which vanishes right after it hits or misses.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRepeatingShot = Traits.defineTrait('artificer/plan/repeating-shot', {
  name: 'Repeating Shot',
  description:
    '**Requires Attunement.** An Uncommon Simple or Martial weapon with the Ammunition property. You have a +1 bonus to attack rolls and damage rolls made with it when you use it for a ranged attack, and it ignores the Loading property.\n\nIf it has no ammunition, it creates one magic piece whenever you make a ranged attack roll with it, which vanishes right after it hits or misses.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemRepeatingShot)],
})

export const ItemReturningWeapon = Abilities.defineAbility('artificer/item/returning-weapon', {
  name: 'Returning Weapon',
  description:
    'An Uncommon Simple or Martial weapon with the Thrown property. You have a +1 bonus to attack rolls and damage rolls made with it, and it returns to your hand immediately after you use it to make a ranged attack roll.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanReturningWeapon = Traits.defineTrait('artificer/plan/returning-weapon', {
  name: 'Returning Weapon',
  description:
    'An Uncommon Simple or Martial weapon with the Thrown property. You have a +1 bonus to attack rolls and damage rolls made with it, and it returns to your hand immediately after you use it to make a ranged attack roll.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemReturningWeapon)],
})

export const ItemRopeOfClimbing = Abilities.defineAbility('artificer/item/rope-of-climbing', {
  name: 'Rope of Climbing',
  description:
    'A 60-foot rope that, as a Magic action, you can command to move toward a destination, knot itself, fasten to an object, or unfasten and return to you.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRopeOfClimbing = Traits.defineTrait('artificer/plan/rope-of-climbing', {
  name: 'Rope of Climbing',
  description:
    'A 60-foot rope that, as a Magic action, you can command to move toward a destination, knot itself, fasten to an object, or unfasten and return to you.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemRopeOfClimbing)],
})

export const ItemSendingStones = Abilities.defineAbility('artificer/item/sending-stones', {
  name: 'Sending Stones',
  description:
    "A pair of stones. While holding one, you can cast **Sending** from it, targeting whoever carries the other. Once used, the pair can't be used again until the next dawn.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanSendingStones = Traits.defineTrait('artificer/plan/sending-stones', {
  name: 'Sending Stones',
  description:
    "A pair of stones. While holding one, you can cast **Sending** from it, targeting whoever carries the other. Once used, the pair can't be used again until the next dawn.",
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemSendingStones)],
})

export const ItemShield1 = Abilities.defineAbility('artificer/item/shield-1', {
  name: 'Shield, +1',
  description: 'You have a +1 bonus to Armor Class while holding this Shield, in addition to its normal bonus.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, ReplicatedArmor],
  actions: [],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.sum(1), {
        condition: IsWieldingShield,
        combinability: MagicShield,
      })
    ),
  ],
  costs: [],
})

export const PlanShield1 = Traits.defineTrait('artificer/plan/shield-1', {
  name: 'Shield, +1',
  description: 'You have a +1 bonus to Armor Class while holding this Shield, in addition to its normal bonus.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan, ArmorPlan],
  effects: [CharacterEffects.gainAbility(ItemShield1)],
})

export const ItemWandOfMagicDetection = Abilities.defineAbility('artificer/item/wand-of-magic-detection', {
  name: 'Wand of Magic Detection',
  description: 'The wand has 3 charges. While holding it, you can expend 1 charge to cast **Detect Magic**. It regains 1d3 charges daily at dawn.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanWandOfMagicDetection = Traits.defineTrait('artificer/plan/wand-of-magic-detection', {
  name: 'Wand of Magic Detection',
  description: 'The wand has 3 charges. While holding it, you can expend 1 charge to cast **Detect Magic**. It regains 1d3 charges daily at dawn.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemWandOfMagicDetection)],
})

export const ItemWandOfSecrets = Abilities.defineAbility('artificer/item/wand-of-secrets', {
  name: 'Wand of Secrets',
  description:
    'The wand has 3 charges. As a Magic action, you can expend 1 charge, and if a secret door or trap is within 60 feet of you, the wand points at the nearest one. It regains 1d3 charges daily at dawn.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanWandOfSecrets = Traits.defineTrait('artificer/plan/wand-of-secrets', {
  name: 'Wand of Secrets',
  description:
    'The wand has 3 charges. As a Magic action, you can expend 1 charge, and if a secret door or trap is within 60 feet of you, the wand points at the nearest one. It regains 1d3 charges daily at dawn.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemWandOfSecrets)],
})

export const ItemWandOfTheWarMage1 = Abilities.defineAbility('artificer/item/wand-of-the-war-mage-1', {
  name: 'Wand of the War Mage, +1',
  description: '**Requires Attunement by a Spellcaster.** You need to be holding this wand. You ignore Half Cover when you make a spell attack roll.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [Actions.bonus(SpellAttack, 1)],
  costs: [],
})

export const PlanWandOfTheWarMage1 = Traits.defineTrait('artificer/plan/wand-of-the-war-mage-1', {
  name: 'Wand of the War Mage, +1',
  description: '**Requires Attunement by a Spellcaster.** You need to be holding this wand. You ignore Half Cover when you make a spell attack roll.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemWandOfTheWarMage1)],
})

export const ItemWeapon1 = Abilities.defineAbility('artificer/item/weapon-1', {
  name: 'Weapon, +1',
  description: 'You have a +1 bonus to attack rolls and damage rolls made with this magic weapon.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanWeapon1 = Traits.defineTrait('artificer/plan/weapon-1', {
  name: 'Weapon, +1',
  description: 'You have a +1 bonus to attack rolls and damage rolls made with this magic weapon.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemWeapon1)],
})

export const ItemWrapsOfUnarmedPower1 = Abilities.defineAbility('artificer/item/wraps-of-unarmed-power-1', {
  name: 'Wraps of Unarmed Power, +1',
  description: 'While wearing these wraps, you have a +1 bonus to attack rolls and damage rolls made with your Unarmed Strikes.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanWrapsOfUnarmedPower1 = Traits.defineTrait('artificer/plan/wraps-of-unarmed-power-1', {
  name: 'Wraps of Unarmed Power, +1',
  description: 'While wearing these wraps, you have a +1 bonus to attack rolls and damage rolls made with your Unarmed Strikes.',
  repeatable: false,
  tags: [MagicItemPlan, Level2Plan],
  effects: [CharacterEffects.gainAbility(ItemWrapsOfUnarmedPower1)],
})

// ---------------------------------------------------------------------------------------------------------------------
// Artificer level 6+

export const ItemArmor1 = Abilities.defineAbility('artificer/item/armor-1', {
  name: 'Armor, +1',
  description: 'You have a +1 bonus to Armor Class while wearing this armor.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, ReplicatedArmor],
  actions: [],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.sum(1), {
        condition: IsWearingArmor,
        combinability: MagicArmor,
      })
    ),
  ],
  costs: [],
})

export const PlanArmor1 = Traits.defineTrait('artificer/plan/armor-1', {
  name: 'Armor, +1',
  description: 'You have a +1 bonus to Armor Class while wearing this armor.',
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan, ArmorPlan],
  effects: [CharacterEffects.gainAbility(ItemArmor1)],
})

export const ItemBootsOfElvenkind = Abilities.defineAbility('artificer/item/boots-of-elvenkind', {
  name: 'Boots of Elvenkind',
  description: "Boots that silence your steps, whatever you walk on. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanBootsOfElvenkind = Traits.defineTrait('artificer/plan/boots-of-elvenkind', {
  name: 'Boots of Elvenkind',
  description: "Boots that silence your steps, whatever you walk on. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemBootsOfElvenkind)],
})

export const ItemBootsOfTheWindingPath = Abilities.defineAbility('artificer/item/boots-of-the-winding-path', {
  name: 'Boots of the Winding Path',
  description: '**Requires Attunement.** Uncommon Wondrous Item. You need to be wearing these boots.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [
    Actions.action({
      name: 'Retrace Your Path',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.move(MovementType.Teleport, 15),
          Actions.descriptive('You must arrive in an unoccupied space you can see that you occupied at some point during the current turn.'),
        ]),
      ],
    }),
  ],
  effects: [],
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
  ],
})

export const PlanBootsOfTheWindingPath = Traits.defineTrait('artificer/plan/boots-of-the-winding-path', {
  name: 'Boots of the Winding Path',
  description: '**Requires Attunement.** Uncommon Wondrous Item. You need to be wearing these boots.',
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemBootsOfTheWindingPath)],
})

export const ItemCloakOfElvenkind = Abilities.defineAbility('artificer/item/cloak-of-elvenkind', {
  name: 'Cloak of Elvenkind',
  description:
    "**Requires Attunement.** A cloak that makes you harder to notice while you wear its hood up. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanCloakOfElvenkind = Traits.defineTrait('artificer/plan/cloak-of-elvenkind', {
  name: 'Cloak of Elvenkind',
  description:
    "**Requires Attunement.** A cloak that makes you harder to notice while you wear its hood up. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemCloakOfElvenkind)],
})

export const ItemCloakOfTheMantaRay = Abilities.defineAbility('artificer/item/cloak-of-the-manta-ray', {
  name: 'Cloak of the Manta Ray',
  description:
    "**Requires Attunement.** A cloak that lets you breathe and swim well underwater while you wear its hood up. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanCloakOfTheMantaRay = Traits.defineTrait('artificer/plan/cloak-of-the-manta-ray', {
  name: 'Cloak of the Manta Ray',
  description:
    "**Requires Attunement.** A cloak that lets you breathe and swim well underwater while you wear its hood up. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemCloakOfTheMantaRay)],
})

export const ItemDazzlingWeapon = Abilities.defineAbility('artificer/item/dazzling-weapon', {
  name: 'Dazzling Weapon',
  description:
    '**Requires Attunement.** A Rare Simple or Martial weapon with 4 charges, which regains 1d4 expended charges daily at dawn. You have a +1 bonus to attack rolls and damage rolls made with it.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [
    Actions.action({
      name: 'Light or Extinguish',
      description:
        'While holding the weapon, you make it shed Bright Light in a 30-foot radius and Dim Light for an additional 30 feet, or put it out.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: BonusActions,
        },
      ],
    }),
    Actions.action({
      name: 'Dazzle',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: Reactions,
        },
        {
          cost: 1,
        },
      ],
      trigger: {
        event: TriggerEvent.HitByAttack,
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive(
            'It must succeed on a DC 15 Constitution saving throw or have the [Blinded](condition-tag:blinded) condition until the end of its next turn.'
          ),
        ]),
      ],
    }),
  ],
  effects: [],
  costs: [],
  resource: {
    size: 4,
    refresh: [
      {
        period: GameTimeUnit.Day,
        amount: RandomExpressions.dice(1, 4),
      },
    ],
  },
})

export const PlanDazzlingWeapon = Traits.defineTrait('artificer/plan/dazzling-weapon', {
  name: 'Dazzling Weapon',
  description:
    '**Requires Attunement.** A Rare Simple or Martial weapon with 4 charges, which regains 1d4 expended charges daily at dawn. You have a +1 bonus to attack rolls and damage rolls made with it.',
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemDazzlingWeapon)],
})

export const ItemEyesOfCharming = Abilities.defineAbility('artificer/item/eyes-of-charming', {
  name: 'Eyes of Charming',
  description: "**Requires Attunement.** Lenses with charges you can expend to charm someone. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanEyesOfCharming = Traits.defineTrait('artificer/plan/eyes-of-charming', {
  name: 'Eyes of Charming',
  description: "**Requires Attunement.** Lenses with charges you can expend to charm someone. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemEyesOfCharming)],
})

export const ItemEyesOfMinuteSeeing = Abilities.defineAbility('artificer/item/eyes-of-minute-seeing', {
  name: 'Eyes of Minute Seeing',
  description: "Lenses that give you a sharper view of what is right in front of you. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanEyesOfMinuteSeeing = Traits.defineTrait('artificer/plan/eyes-of-minute-seeing', {
  name: 'Eyes of Minute Seeing',
  description: "Lenses that give you a sharper view of what is right in front of you. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemEyesOfMinuteSeeing)],
})

export const ItemGlovesOfThievery = Abilities.defineAbility('artificer/item/gloves-of-thievery', {
  name: 'Gloves of Thievery',
  description:
    "Gloves that become invisible while worn and make your hands defter at picking pockets and locks. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanGlovesOfThievery = Traits.defineTrait('artificer/plan/gloves-of-thievery', {
  name: 'Gloves of Thievery',
  description:
    "Gloves that become invisible while worn and make your hands defter at picking pockets and locks. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemGlovesOfThievery)],
})

export const ItemHelmOfAwareness = Abilities.defineAbility('artificer/item/helm-of-awareness', {
  name: 'Helm of Awareness',
  description: 'Uncommon Wondrous Item.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [CharacterEffects.descriptive('While wearing this helmet, you have **Advantage** on Initiative rolls.')],
  costs: [],
})

export const PlanHelmOfAwareness = Traits.defineTrait('artificer/plan/helm-of-awareness', {
  name: 'Helm of Awareness',
  description: 'Uncommon Wondrous Item.',
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemHelmOfAwareness)],
})

export const ItemLanternOfRevealing = Abilities.defineAbility('artificer/item/lantern-of-revealing', {
  name: 'Lantern of Revealing',
  description: "A lantern whose light shows creatures and objects that are Invisible. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanLanternOfRevealing = Traits.defineTrait('artificer/plan/lantern-of-revealing', {
  name: 'Lantern of Revealing',
  description: "A lantern whose light shows creatures and objects that are Invisible. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemLanternOfRevealing)],
})

export const ItemMindSharpener = Abilities.defineAbility('artificer/item/mind-sharpener', {
  name: 'Mind Sharpener',
  description: '**Requires Attunement.** An Uncommon Ring with 4 charges, which regains 1d4 expended charges daily at dawn.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [
    Actions.action({
      name: 'Keep Your Focus',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [SavingThrow],
        requirement: 'It is a Constitution saving throw to maintain Concentration.',
      },
      effects: [Actions.descriptive('You succeed on the save instead.')],
    }),
  ],
  effects: [],
  costs: [
    {
      cost: 1,
      resource: Reactions,
    },
    {
      cost: 1,
    },
  ],
  resource: {
    size: 4,
    refresh: [
      {
        period: GameTimeUnit.Day,
        amount: RandomExpressions.dice(1, 4),
      },
    ],
  },
})

export const PlanMindSharpener = Traits.defineTrait('artificer/plan/mind-sharpener', {
  name: 'Mind Sharpener',
  description: '**Requires Attunement.** An Uncommon Ring with 4 charges, which regains 1d4 expended charges daily at dawn.',
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemMindSharpener)],
})

export const ItemNecklaceOfAdaptation = Abilities.defineAbility('artificer/item/necklace-of-adaptation', {
  name: 'Necklace of Adaptation',
  description:
    "**Requires Attunement.** A necklace that lets you breathe in any environment and helps you withstand harmful gases. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanNecklaceOfAdaptation = Traits.defineTrait('artificer/plan/necklace-of-adaptation', {
  name: 'Necklace of Adaptation',
  description:
    "**Requires Attunement.** A necklace that lets you breathe in any environment and helps you withstand harmful gases. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemNecklaceOfAdaptation)],
})

export const ItemPipesOfHaunting = Abilities.defineAbility('artificer/item/pipes-of-haunting', {
  name: 'Pipes of Haunting',
  description: "Pipes with charges you can expend to play a tune that frightens those who hear it. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanPipesOfHaunting = Traits.defineTrait('artificer/plan/pipes-of-haunting', {
  name: 'Pipes of Haunting',
  description: "Pipes with charges you can expend to play a tune that frightens those who hear it. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemPipesOfHaunting)],
})

export const ItemRepulsionShield = Abilities.defineAbility('artificer/item/repulsion-shield', {
  name: 'Repulsion Shield',
  description:
    'An Uncommon Shield with 4 charges, which regains 1d4 expended charges daily at dawn. You have a +1 bonus to Armor Class while wielding it.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, ReplicatedArmor],
  actions: [
    Actions.action({
      name: 'Repel',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
        source: {
          tags: [Melee],
        },
        requirement: 'You are holding the shield, and the attacker is Large or smaller and within 5 feet of you.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.move(MovementType.Push, 15)])],
    }),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.sum(1), {
        condition: IsWieldingShield,
        combinability: MagicShield,
      })
    ),
  ],
  costs: [
    {
      cost: 1,
      resource: Reactions,
    },
    {
      cost: 1,
    },
  ],
  resource: {
    size: 4,
    refresh: [
      {
        period: GameTimeUnit.Day,
        amount: RandomExpressions.dice(1, 4),
      },
    ],
  },
})

export const PlanRepulsionShield = Traits.defineTrait('artificer/plan/repulsion-shield', {
  name: 'Repulsion Shield',
  description:
    'An Uncommon Shield with 4 charges, which regains 1d4 expended charges daily at dawn. You have a +1 bonus to Armor Class while wielding it.',
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan, ArmorPlan],
  effects: [CharacterEffects.gainAbility(ItemRepulsionShield)],
})

export const ItemRingOfSwimming = Abilities.defineAbility('artificer/item/ring-of-swimming', {
  name: 'Ring of Swimming',
  description: "A ring that gives you a Swim Speed. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRingOfSwimming = Traits.defineTrait('artificer/plan/ring-of-swimming', {
  name: 'Ring of Swimming',
  description: "A ring that gives you a Swim Speed. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemRingOfSwimming)],
})

export const ItemRingOfWaterWalking = Abilities.defineAbility('artificer/item/ring-of-water-walking', {
  name: 'Ring of Water Walking',
  description: "A ring that lets you walk on water and other liquids. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRingOfWaterWalking = Traits.defineTrait('artificer/plan/ring-of-water-walking', {
  name: 'Ring of Water Walking',
  description: "A ring that lets you walk on water and other liquids. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemRingOfWaterWalking)],
})

export const ItemSentinelShield = Abilities.defineAbility('artificer/item/sentinel-shield', {
  name: 'Sentinel Shield',
  description: "A Shield that makes you more alert to danger while you hold it. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, ReplicatedArmor],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanSentinelShield = Traits.defineTrait('artificer/plan/sentinel-shield', {
  name: 'Sentinel Shield',
  description: "A Shield that makes you more alert to danger while you hold it. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan, ArmorPlan],
  effects: [CharacterEffects.gainAbility(ItemSentinelShield)],
})

export const ItemSpellRefuelingRing = Abilities.defineAbility('artificer/item/spell-refueling-ring', {
  name: 'Spell-Refueling Ring',
  description: '**Requires Attunement by a Spellcaster.** An Uncommon Ring. You need to be wearing it, and can use it once until the next dawn.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [
    Actions.action({
      name: 'Recover a Spell Slot',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.choose([
            {
              effects: [Actions.gainResource(SpellSlots1, 1)],
            },
            {
              effects: [Actions.gainResource(SpellSlots2, 1)],
            },
            {
              effects: [Actions.gainResource(SpellSlots3, 1)],
            },
          ]),
        ]),
      ],
    }),
  ],
  effects: [],
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
    {
      cost: 1,
    },
  ],
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.Day,
        amount: RelativeAmount.All,
      },
    ],
  },
})

export const PlanSpellRefuelingRing = Traits.defineTrait('artificer/plan/spell-refueling-ring', {
  name: 'Spell-Refueling Ring',
  description: '**Requires Attunement by a Spellcaster.** An Uncommon Ring. You need to be wearing it, and can use it once until the next dawn.',
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemSpellRefuelingRing)],
})

export const ItemWandOfMagicMissiles = Abilities.defineAbility('artificer/item/wand-of-magic-missiles', {
  name: 'Wand of Magic Missiles',
  description: "A wand with charges you can expend to cast **Magic Missile**. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanWandOfMagicMissiles = Traits.defineTrait('artificer/plan/wand-of-magic-missiles', {
  name: 'Wand of Magic Missiles',
  description: "A wand with charges you can expend to cast **Magic Missile**. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemWandOfMagicMissiles)],
})

export const ItemWandOfWeb = Abilities.defineAbility('artificer/item/wand-of-web', {
  name: 'Wand of Web',
  description: "**Requires Attunement.** A wand with charges you can expend to cast **Web**. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanWandOfWeb = Traits.defineTrait('artificer/plan/wand-of-web', {
  name: 'Wand of Web',
  description: "**Requires Attunement.** A wand with charges you can expend to cast **Web**. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemWandOfWeb)],
})

export const ItemWeaponOfWarning = Abilities.defineAbility('artificer/item/weapon-of-warning', {
  name: 'Weapon of Warning',
  description: "**Requires Attunement.** A weapon that warns you and your companions of danger. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanWeaponOfWarning = Traits.defineTrait('artificer/plan/weapon-of-warning', {
  name: 'Weapon of Warning',
  description: "**Requires Attunement.** A weapon that warns you and your companions of danger. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level6Plan],
  effects: [CharacterEffects.gainAbility(ItemWeaponOfWarning)],
})

// ---------------------------------------------------------------------------------------------------------------------
// Artificer level 10+

export const ItemArmorOfResistance = Abilities.defineAbility('artificer/item/armor-of-resistance', {
  name: 'Armor of Resistance',
  description:
    "**Requires Attunement.** Armor that gives you Resistance to one type of damage while you wear it. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, ReplicatedArmor, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanArmorOfResistance = Traits.defineTrait('artificer/plan/armor-of-resistance', {
  name: 'Armor of Resistance',
  description:
    "**Requires Attunement.** Armor that gives you Resistance to one type of damage while you wear it. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan, ArmorPlan],
  effects: [CharacterEffects.gainAbility(ItemArmorOfResistance)],
})

export const ItemDaggerOfVenom = Abilities.defineAbility('artificer/item/dagger-of-venom', {
  name: 'Dagger of Venom',
  description: "A magic Dagger you can coat with poison. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanDaggerOfVenom = Traits.defineTrait('artificer/plan/dagger-of-venom', {
  name: 'Dagger of Venom',
  description: "A magic Dagger you can coat with poison. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan],
  effects: [CharacterEffects.gainAbility(ItemDaggerOfVenom)],
})

export const ItemElvenChain = Abilities.defineAbility('artificer/item/elven-chain', {
  name: 'Elven Chain',
  description: "Fine magic chain armor that you can wear even without training in its kind. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, ReplicatedArmor],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanElvenChain = Traits.defineTrait('artificer/plan/elven-chain', {
  name: 'Elven Chain',
  description: "Fine magic chain armor that you can wear even without training in its kind. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan, ArmorPlan],
  effects: [CharacterEffects.gainAbility(ItemElvenChain)],
})

export const ItemRingOfFeatherFalling = Abilities.defineAbility('artificer/item/ring-of-feather-falling', {
  name: 'Ring of Feather Falling',
  description:
    "**Requires Attunement.** A ring that slows your fall and keeps it from hurting you. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRingOfFeatherFalling = Traits.defineTrait('artificer/plan/ring-of-feather-falling', {
  name: 'Ring of Feather Falling',
  description:
    "**Requires Attunement.** A ring that slows your fall and keeps it from hurting you. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan],
  effects: [CharacterEffects.gainAbility(ItemRingOfFeatherFalling)],
})

export const ItemRingOfJumping = Abilities.defineAbility('artificer/item/ring-of-jumping', {
  name: 'Ring of Jumping',
  description: "**Requires Attunement.** A ring that lets you cast **Jump** on yourself. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRingOfJumping = Traits.defineTrait('artificer/plan/ring-of-jumping', {
  name: 'Ring of Jumping',
  description: "**Requires Attunement.** A ring that lets you cast **Jump** on yourself. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan],
  effects: [CharacterEffects.gainAbility(ItemRingOfJumping)],
})

export const ItemRingOfMindShielding = Abilities.defineAbility('artificer/item/ring-of-mind-shielding', {
  name: 'Ring of Mind Shielding',
  description:
    "**Requires Attunement.** A ring that guards your thoughts against magic that would read them or tell whether you are lying. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRingOfMindShielding = Traits.defineTrait('artificer/plan/ring-of-mind-shielding', {
  name: 'Ring of Mind Shielding',
  description:
    "**Requires Attunement.** A ring that guards your thoughts against magic that would read them or tell whether you are lying. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan],
  effects: [CharacterEffects.gainAbility(ItemRingOfMindShielding)],
})

export const ItemShield2 = Abilities.defineAbility('artificer/item/shield-2', {
  name: 'Shield, +2',
  description: 'You have a +2 bonus to Armor Class while holding this Shield, in addition to its normal bonus.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, ReplicatedArmor],
  actions: [],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.sum(2), {
        condition: IsWieldingShield,
        combinability: MagicShield,
      })
    ),
  ],
  costs: [],
})

export const PlanShield2 = Traits.defineTrait('artificer/plan/shield-2', {
  name: 'Shield, +2',
  description: 'You have a +2 bonus to Armor Class while holding this Shield, in addition to its normal bonus.',
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan, ArmorPlan],
  effects: [CharacterEffects.gainAbility(ItemShield2)],
})

export const ItemUncommonWondrousItem = Abilities.defineAbility('artificer/item/uncommon-wondrous-item', {
  name: 'Uncommon Wondrous Item',
  description:
    "An Uncommon Wondrous Item of your choice that isn't cursed. It might require Attunement. You can learn this plan more than once, choosing a different item each time.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanUncommonWondrousItem = Traits.defineTrait('artificer/plan/uncommon-wondrous-item', {
  name: 'Uncommon Wondrous Item',
  description:
    "An Uncommon Wondrous Item of your choice that isn't cursed. It might require Attunement. You can learn this plan more than once, choosing a different item each time.",
  repeatable: true,
  tags: [MagicItemPlan, Level10Plan],
  effects: [CharacterEffects.gainAbility(ItemUncommonWondrousItem)],
})

export const ItemWandOfTheWarMage2 = Abilities.defineAbility('artificer/item/wand-of-the-war-mage-2', {
  name: 'Wand of the War Mage, +2',
  description: '**Requires Attunement by a Spellcaster.** You need to be holding this wand. You ignore Half Cover when you make a spell attack roll.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [Actions.bonus(SpellAttack, 2)],
  costs: [],
})

export const PlanWandOfTheWarMage2 = Traits.defineTrait('artificer/plan/wand-of-the-war-mage-2', {
  name: 'Wand of the War Mage, +2',
  description: '**Requires Attunement by a Spellcaster.** You need to be holding this wand. You ignore Half Cover when you make a spell attack roll.',
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan],
  effects: [CharacterEffects.gainAbility(ItemWandOfTheWarMage2)],
})

export const ItemWeapon2 = Abilities.defineAbility('artificer/item/weapon-2', {
  name: 'Weapon, +2',
  description: 'You have a +2 bonus to attack rolls and damage rolls made with this magic weapon.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanWeapon2 = Traits.defineTrait('artificer/plan/weapon-2', {
  name: 'Weapon, +2',
  description: 'You have a +2 bonus to attack rolls and damage rolls made with this magic weapon.',
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan],
  effects: [CharacterEffects.gainAbility(ItemWeapon2)],
})

export const ItemWrapsOfUnarmedPower2 = Abilities.defineAbility('artificer/item/wraps-of-unarmed-power-2', {
  name: 'Wraps of Unarmed Power, +2',
  description: 'While wearing these wraps, you have a +2 bonus to attack rolls and damage rolls made with your Unarmed Strikes.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanWrapsOfUnarmedPower2 = Traits.defineTrait('artificer/plan/wraps-of-unarmed-power-2', {
  name: 'Wraps of Unarmed Power, +2',
  description: 'While wearing these wraps, you have a +2 bonus to attack rolls and damage rolls made with your Unarmed Strikes.',
  repeatable: false,
  tags: [MagicItemPlan, Level10Plan],
  effects: [CharacterEffects.gainAbility(ItemWrapsOfUnarmedPower2)],
})

// ---------------------------------------------------------------------------------------------------------------------
// Artificer level 14+

export const ItemArmor2 = Abilities.defineAbility('artificer/item/armor-2', {
  name: 'Armor, +2',
  description: 'You have a +2 bonus to Armor Class while wearing this armor.',
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, ReplicatedArmor],
  actions: [],
  effects: [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.sum(2), {
        condition: IsWearingArmor,
        combinability: MagicArmor,
      })
    ),
  ],
  costs: [],
})

export const PlanArmor2 = Traits.defineTrait('artificer/plan/armor-2', {
  name: 'Armor, +2',
  description: 'You have a +2 bonus to Armor Class while wearing this armor.',
  repeatable: false,
  tags: [MagicItemPlan, Level14Plan, ArmorPlan],
  effects: [CharacterEffects.gainAbility(ItemArmor2)],
})

export const ItemArrowCatchingShield = Abilities.defineAbility('artificer/item/arrow-catching-shield', {
  name: 'Arrow-Catching Shield',
  description:
    "**Requires Attunement.** A Shield that protects you from ranged attacks and can draw those aimed at others to you. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, ReplicatedArmor, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanArrowCatchingShield = Traits.defineTrait('artificer/plan/arrow-catching-shield', {
  name: 'Arrow-Catching Shield',
  description:
    "**Requires Attunement.** A Shield that protects you from ranged attacks and can draw those aimed at others to you. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level14Plan, ArmorPlan],
  effects: [CharacterEffects.gainAbility(ItemArrowCatchingShield)],
})

export const ItemFlameTongue = Abilities.defineAbility('artificer/item/flame-tongue', {
  name: 'Flame Tongue',
  description:
    "**Requires Attunement.** A magic weapon you can set ablaze, adding Fire damage to its hits. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanFlameTongue = Traits.defineTrait('artificer/plan/flame-tongue', {
  name: 'Flame Tongue',
  description:
    "**Requires Attunement.** A magic weapon you can set ablaze, adding Fire damage to its hits. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level14Plan],
  effects: [CharacterEffects.gainAbility(ItemFlameTongue)],
})

export const ItemRareWondrousItem = Abilities.defineAbility('artificer/item/rare-wondrous-item', {
  name: 'Rare Wondrous Item',
  description:
    "A Rare Wondrous Item of your choice that isn't cursed. It might require Attunement. You can learn this plan more than once, choosing a different item each time.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRareWondrousItem = Traits.defineTrait('artificer/plan/rare-wondrous-item', {
  name: 'Rare Wondrous Item',
  description:
    "A Rare Wondrous Item of your choice that isn't cursed. It might require Attunement. You can learn this plan more than once, choosing a different item each time.",
  repeatable: true,
  tags: [MagicItemPlan, Level14Plan],
  effects: [CharacterEffects.gainAbility(ItemRareWondrousItem)],
})

export const ItemRingOfFreeAction = Abilities.defineAbility('artificer/item/ring-of-free-action', {
  name: 'Ring of Free Action',
  description:
    "**Requires Attunement.** A ring that keeps Difficult Terrain and magic from hampering your movement. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRingOfFreeAction = Traits.defineTrait('artificer/plan/ring-of-free-action', {
  name: 'Ring of Free Action',
  description:
    "**Requires Attunement.** A ring that keeps Difficult Terrain and magic from hampering your movement. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level14Plan],
  effects: [CharacterEffects.gainAbility(ItemRingOfFreeAction)],
})

export const ItemRingOfProtection = Abilities.defineAbility('artificer/item/ring-of-protection', {
  name: 'Ring of Protection',
  description: "**Requires Attunement.** A ring that improves your Armor Class and saving throws. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRingOfProtection = Traits.defineTrait('artificer/plan/ring-of-protection', {
  name: 'Ring of Protection',
  description: "**Requires Attunement.** A ring that improves your Armor Class and saving throws. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level14Plan],
  effects: [CharacterEffects.gainAbility(ItemRingOfProtection)],
})

export const ItemRingOfTheRam = Abilities.defineAbility('artificer/item/ring-of-the-ram', {
  name: 'Ring of the Ram',
  description:
    "**Requires Attunement.** A ring with charges you can expend to strike with a spectral ram's head. Its full rules are in the Dungeon Master's Guide.",
  universal: false,
  loadout: ReplicatedItemLoadout,
  tags: [ReplicatedItem, RequiresAttunement],
  actions: [],
  effects: [],
  costs: [],
})

export const PlanRingOfTheRam = Traits.defineTrait('artificer/plan/ring-of-the-ram', {
  name: 'Ring of the Ram',
  description:
    "**Requires Attunement.** A ring with charges you can expend to strike with a spectral ram's head. Its full rules are in the Dungeon Master's Guide.",
  repeatable: false,
  tags: [MagicItemPlan, Level14Plan],
  effects: [CharacterEffects.gainAbility(ItemRingOfTheRam)],
})

export const Level2Plans = [
  PlanAlchemyJug,
  PlanBagOfHolding,
  PlanCapOfWaterBreathing,
  PlanCommonMagicItem,
  PlanGogglesOfNight,
  PlanManifoldTool,
  PlanRepeatingShot,
  PlanReturningWeapon,
  PlanRopeOfClimbing,
  PlanSendingStones,
  PlanShield1,
  PlanWandOfMagicDetection,
  PlanWandOfSecrets,
  PlanWandOfTheWarMage1,
  PlanWeapon1,
  PlanWrapsOfUnarmedPower1,
]

export const Level6Plans = [
  PlanArmor1,
  PlanBootsOfElvenkind,
  PlanBootsOfTheWindingPath,
  PlanCloakOfElvenkind,
  PlanCloakOfTheMantaRay,
  PlanDazzlingWeapon,
  PlanEyesOfCharming,
  PlanEyesOfMinuteSeeing,
  PlanGlovesOfThievery,
  PlanHelmOfAwareness,
  PlanLanternOfRevealing,
  PlanMindSharpener,
  PlanNecklaceOfAdaptation,
  PlanPipesOfHaunting,
  PlanRepulsionShield,
  PlanRingOfSwimming,
  PlanRingOfWaterWalking,
  PlanSentinelShield,
  PlanSpellRefuelingRing,
  PlanWandOfMagicMissiles,
  PlanWandOfWeb,
  PlanWeaponOfWarning,
]

export const Level10Plans = [
  PlanArmorOfResistance,
  PlanDaggerOfVenom,
  PlanElvenChain,
  PlanRingOfFeatherFalling,
  PlanRingOfJumping,
  PlanRingOfMindShielding,
  PlanShield2,
  PlanUncommonWondrousItem,
  PlanWandOfTheWarMage2,
  PlanWeapon2,
  PlanWrapsOfUnarmedPower2,
]

export const Level14Plans = [
  PlanArmor2,
  PlanArrowCatchingShield,
  PlanFlameTongue,
  PlanRareWondrousItem,
  PlanRingOfFreeAction,
  PlanRingOfProtection,
  PlanRingOfTheRam,
]

export const ReplicatedItems = [
  ItemAlchemyJug,
  ItemBagOfHolding,
  ItemCapOfWaterBreathing,
  ItemCommonMagicItem,
  ItemGogglesOfNight,
  ItemManifoldTool,
  ItemRepeatingShot,
  ItemReturningWeapon,
  ItemRopeOfClimbing,
  ItemSendingStones,
  ItemShield1,
  ItemWandOfMagicDetection,
  ItemWandOfSecrets,
  ItemWandOfTheWarMage1,
  ItemWeapon1,
  ItemWrapsOfUnarmedPower1,
  ItemArmor1,
  ItemBootsOfElvenkind,
  ItemBootsOfTheWindingPath,
  ItemCloakOfElvenkind,
  ItemCloakOfTheMantaRay,
  ItemDazzlingWeapon,
  ItemEyesOfCharming,
  ItemEyesOfMinuteSeeing,
  ItemGlovesOfThievery,
  ItemHelmOfAwareness,
  ItemLanternOfRevealing,
  ItemMindSharpener,
  ItemNecklaceOfAdaptation,
  ItemPipesOfHaunting,
  ItemRepulsionShield,
  ItemRingOfSwimming,
  ItemRingOfWaterWalking,
  ItemSentinelShield,
  ItemSpellRefuelingRing,
  ItemWandOfMagicMissiles,
  ItemWandOfWeb,
  ItemWeaponOfWarning,
  ItemArmorOfResistance,
  ItemDaggerOfVenom,
  ItemElvenChain,
  ItemRingOfFeatherFalling,
  ItemRingOfJumping,
  ItemRingOfMindShielding,
  ItemShield2,
  ItemUncommonWondrousItem,
  ItemWandOfTheWarMage2,
  ItemWeapon2,
  ItemWrapsOfUnarmedPower2,
  ItemArmor2,
  ItemArrowCatchingShield,
  ItemFlameTongue,
  ItemRareWondrousItem,
  ItemRingOfFreeAction,
  ItemRingOfProtection,
  ItemRingOfTheRam,
]

export const AllMagicItemPlanEntities = [
  MagicItemPlan,
  ArmorPlan,
  Level2Plan,
  Level6Plan,
  Level10Plan,
  Level14Plan,
  ReplicatedItem,
  ReplicatedArmor,
  RequiresAttunement,
  ReplicatedItemLoadout,
  ...Level2Plans,
  ...Level6Plans,
  ...Level10Plans,
  ...Level14Plans,
  ...ReplicatedItems,
]
