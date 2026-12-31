import { Abilities, Actions, Attributes, CharacterEffects, CharacterOptions, Tags, Traits } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ActionRelation, ModifyTarget, TriggerEvent } from '@simulacrum/ruleset/action'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { IsWearingArmor, IsWieldingShield } from '@simulacrum/ruleset-dnd5e/armor'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'

export const FightingStyle = Tags.defineTraitTag('fighting-style', { name: 'Fighting Style' })

// Every class with the Fighting Style feature gives this, which the feats need
export const FightingStyleFeature = Traits.defineTrait('fighting-style/feature', {
  name: 'Fighting Style',
  description:
    'You have honed your martial prowess and can take Fighting Style feats. Whenever you gain a Fighter level, you can replace the feat you chose as a Fighter with another.',
  universal: false,
  effects: [],
})

const prerequisites = [Traits.traitPrerequisite(FightingStyleFeature)]

export const SelectFightingStyle = CharacterOptions.selectTraitOption('fighting-style/select', {
  name: 'Fighting Style',
  filter: { tags: [FightingStyle] },
})

export const ReplaceFightingStyle = CharacterOptions.replaceOption('fighting-style/replace', {
  name: 'Replace a Fighting Style',
  option: SelectFightingStyle,
})

export const Archery = Traits.defineTrait('fighting-style/archery', {
  name: 'Archery',
  tags: [FightingStyle],
  prerequisites,
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.RangedAttack, Attributes.modifier(Patches.sum(2)))],
})

export const BlindFighting = Traits.defineTrait('fighting-style/blind-fighting', {
  name: 'Blind Fighting',
  tags: [FightingStyle],
  prerequisites,
  effects: [CharacterEffects.descriptive('You have **Blindsight** with a range of 10 feet.')],
})

export const Defense = Traits.defineTrait('fighting-style/defense', {
  name: 'Defense',
  tags: [FightingStyle],
  prerequisites,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.ArmorClass, Attributes.modifier(Patches.sum(1), { condition: IsWearingArmor })),
  ],
})

export const Dueling = Traits.defineTrait('fighting-style/dueling', {
  name: 'Dueling',
  tags: [FightingStyle],
  prerequisites,
  effects: [
    CharacterEffects.descriptive(
      "When you're holding a Melee weapon in one hand and no other weapons, you gain a **+2 bonus** to damage rolls with that weapon."
    ),
  ],
})

export const GreatWeaponFighting = Traits.defineTrait('fighting-style/great-weapon-fighting', {
  name: 'Great Weapon Fighting',
  tags: [FightingStyle],
  prerequisites,
  effects: [
    CharacterEffects.descriptive(
      "When you roll damage for an attack with a Melee weapon you're holding in two hands, you can treat any **1 or 2** on a damage die as a **3**. The weapon must have the Two-Handed or Versatile property."
    ),
  ],
})

export const InterceptionReaction = Abilities.defineAbility('fighting-style/interception', {
  name: 'Interception',
  universal: false,
  actions: [
    Actions.action({
      description: 'You must be holding a Shield or a Simple or Martial weapon.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
        subject: { targets: [ActionRelation.Ally, ActionRelation.Enemy], range: 5 },
        requirement: 'You can see the attacker.',
      },
      effects: [
        Actions.modify(
          ModifyTarget.Damage,
          Actions.negative(NumericExpressions.sum([RandomExpressions.dice(1, 10), PlayerCharacteristics.ProficiencyBonus.variable]))
        ),
      ],
    }),
  ],
  costs: [ActionEconomy.Reactions],
})

export const Interception = Traits.defineTrait('fighting-style/interception', {
  name: 'Interception',
  tags: [FightingStyle],
  prerequisites,
  effects: [CharacterEffects.gainAbility(InterceptionReaction)],
})

export const ProtectionReaction = Abilities.defineAbility('fighting-style/protection', {
  name: 'Protection',
  universal: false,
  prerequisites: [IsWieldingShield],
  actions: [
    Actions.action({
      description:
        'You interpose your Shield. The triggering attack roll has Disadvantage, as do all other attack rolls against the target until the start of your next turn while you stay within 5 feet of it.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.Attacks,
        subject: { targets: [ActionRelation.Ally, ActionRelation.Enemy] },
        object: { targets: [ActionRelation.Ally, ActionRelation.Enemy], range: 5 },
        requirement: 'You can see the attacker.',
      },
    }),
  ],
  costs: [ActionEconomy.Reactions],
})

export const Protection = Traits.defineTrait('fighting-style/protection', {
  name: 'Protection',
  tags: [FightingStyle],
  prerequisites,
  effects: [CharacterEffects.gainAbility(ProtectionReaction)],
})

export const ThrownWeaponFighting = Traits.defineTrait('fighting-style/thrown-weapon-fighting', {
  name: 'Thrown Weapon Fighting',
  tags: [FightingStyle],
  prerequisites,
  effects: [
    CharacterEffects.descriptive(
      'When you hit with a ranged attack using a weapon that has the Thrown property, you gain a **+2 bonus** to the damage roll.'
    ),
  ],
})

export const TwoWeaponFighting = Traits.defineTrait('fighting-style/two-weapon-fighting', {
  name: 'Two-Weapon Fighting',
  tags: [FightingStyle],
  prerequisites,
  effects: [
    CharacterEffects.descriptive(
      "When you make the extra attack of the Light property, you can add your **ability modifier** to its damage if you aren't already adding it."
    ),
  ],
})

export const UnarmedFighting = Traits.defineTrait('fighting-style/unarmed-fighting', {
  name: 'Unarmed Fighting',
  tags: [FightingStyle],
  prerequisites,
  effects: [
    CharacterEffects.descriptive(
      "Your Unarmed Strikes can deal Bludgeoning damage equal to **1d6 + your Strength modifier**, or **1d8** instead of the d6 if you aren't holding any weapons or a Shield."
    ),
    CharacterEffects.descriptive('At the start of each of your turns, you can deal **1d4** Bludgeoning damage to one creature Grappled by you.'),
  ],
})

export const AllFightingStyles = [
  Archery,
  BlindFighting,
  Defense,
  Dueling,
  GreatWeaponFighting,
  Interception,
  Protection,
  ThrownWeaponFighting,
  TwoWeaponFighting,
  UnarmedFighting,
]

export const AllFightingStyleEntities = [FightingStyle, FightingStyleFeature, ...AllFightingStyles, InterceptionReaction, ProtectionReaction]
