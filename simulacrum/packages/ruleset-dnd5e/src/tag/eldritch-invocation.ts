import { Abilities, ActionDurations, Actions, Attributes, CharacterEffects, CharacterOptions, ResourcePools, Tags, Traits } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRole, TouchRange, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { TraitReference } from '@simulacrum/ruleset/trait'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { HitPointDice } from '@simulacrum/ruleset-dnd5e/common'
import { Prone } from '@simulacrum/ruleset-dnd5e/condition'
import { Force, Necrotic, Psychic, Radiant } from '@simulacrum/ruleset-dnd5e/damage-type'
import { TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { SelectOriginFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import { BonusActions, Reactions } from '@simulacrum/ruleset-dnd5e/action-economy'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'

const { WarlockLevel } = PlayerCharacteristics

export const EldritchInvocation = Tags.defineTraitTag('eldritch-invocation', { name: 'Eldritch Invocation' })

export const SelectEldritchInvocation = CharacterOptions.selectTraitOption('eldritch-invocation/select', {
  name: 'Eldritch Invocations',
  filter: { tags: [EldritchInvocation] },
})

export const PactMagicSlotCount = NumericExpressions.sum([
  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([WarlockLevel.variable, 0])])]),
  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([WarlockLevel.variable, -1])])]),
  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([WarlockLevel.variable, -10])])]),
  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([WarlockLevel.variable, -16])])]),
])

export const PactMagicSlotLevel = NumericExpressions.sum([
  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([WarlockLevel.variable, 0])])]),
  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([WarlockLevel.variable, -2])])]),
  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([WarlockLevel.variable, -4])])]),
  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([WarlockLevel.variable, -6])])]),
  NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([WarlockLevel.variable, -8])])]),
])

export const PactMagicSlots = ResourcePools.defineResourcePool('warlock/pact-magic-slots', {
  name: 'Pact Magic Slots',
  description: 'These slots are level 1, level 2 from Warlock level 3, level 3 from level 5, level 4 from level 7, and level 5 from level 9.',
  size: PactMagicSlotCount,
  refresh: [
    { period: GameTimeUnit.ShortRest, amount: RelativeAmount.All },
    { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Shared

const CelestialSpells = 'trait:warlock/celestial-spells' as TraitReference

const oncePerLongRest = { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] }

// ---------------------------------------------------------------------------------------------------------------------
// Pacts

export const ConjurePactWeapon = Abilities.defineAbility('eldritch-invocation/pact-of-the-blade', {
  name: 'Pact of the Blade',
  universal: false,
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
  ],
  actions: [
    Actions.action({
      name: 'Bond with a Pact Weapon',
      description:
        "You conjure a Simple or Martial Melee weapon of your choice in your hand and bond with it, or bond with a magic weapon you touch. You can't bond with a magic weapon that someone else is attuned to or another Warlock is bonded with.\n\nThe bond ends if you use this Bonus Action again, if the weapon is more than 5 feet away from you for 1 minute or more, or if you die. A conjured weapon disappears when the bond ends.",
      class: ActionClass.Action,
    }),
  ],
  effects: [
    CharacterEffects.descriptive('You have **proficiency** with your pact weapon, and can use it as a Spellcasting Focus.'),
    CharacterEffects.descriptive(
      'When you attack with it, you can use your **Charisma** modifier for the attack and damage rolls instead of Strength or Dexterity.'
    ),
    CharacterEffects.descriptive('You can cause it to deal **Necrotic**, **Psychic**, or **Radiant** damage, or its normal damage type.'),
  ],
})

export const PactOfTheBlade = Traits.defineTrait('eldritch-invocation/pact-of-the-blade', {
  effects: [CharacterEffects.gainAbility(ConjurePactWeapon)],
  name: 'Pact of the Blade',
  tags: [EldritchInvocation],
  prerequisites: [],
})

export const PactFamiliar = Abilities.defineAbility('eldritch-invocation/pact-of-the-chain', {
  name: 'Pact of the Chain',
  universal: false,
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
  actions: [
    Actions.action({
      name: `Cast ${Spells.FindFamiliar.name}`,
      description: 'You cast [Find Familiar](ability:spell/find-familiar) as a Magic action without expending a spell slot.',
      class: ActionClass.Action,
    }),
  ],
  effects: [
    CharacterEffects.descriptive(
      'When you cast Find Familiar, your familiar can take one of its normal forms or a special one: **Imp**, **Pseudodragon**, **Quasit**, **Skeleton**, **Slaad Tadpole**, **Sphinx of Wonder**, **Sprite**, or **Venomous Snake**.'
    ),
    CharacterEffects.descriptive(
      'When you take the Attack action, you can forgo one of your attacks to let your familiar make **one attack** with its Reaction.'
    ),
  ],
})

export const PactOfTheChain = Traits.defineTrait('eldritch-invocation/pact-of-the-chain', {
  effects: [CharacterEffects.gainAbility(Spells.FindFamiliar, null), CharacterEffects.gainAbility(PactFamiliar)],
  name: 'Pact of the Chain',
  tags: [EldritchInvocation],
  prerequisites: [],
})

export const SelectBookOfShadowsCantrip = CharacterOptions.selectAbilityOption('eldritch-invocation/select-book-of-shadows-cantrip', {
  name: 'Book of Shadows Cantrip',
  filter: { tags: [Spells.Spell, Spells.Cantrip] },
  loadout: null,
})

export const SelectBookOfShadowsRitual = CharacterOptions.selectAbilityOption('eldritch-invocation/select-book-of-shadows-ritual', {
  name: 'Book of Shadows Ritual',
  filter: { tags: [Spells.Spell, Spells.Rank1, Spells.Ritual] },
  loadout: null,
})

export const PactOfTheTome = Traits.defineTrait('eldritch-invocation/pact-of-the-tome', {
  description:
    "At the end of a Short or Long Rest, you can conjure a **Book of Shadows** in your hand, which only you can read. When it appears, choose three cantrips and two level 1 Ritual spells, from any class's spell list, that you don't already have prepared. You can choose differently each time.\n\nWhile the book is on your person, you have those spells prepared as **Warlock spells**, and you can use the book as a Spellcasting Focus. It disappears if you conjure another or die.",
  effects: [
    CharacterEffects.gainCharacterOption(SelectBookOfShadowsCantrip),
    CharacterEffects.gainCharacterOption(SelectBookOfShadowsCantrip),
    CharacterEffects.gainCharacterOption(SelectBookOfShadowsCantrip),
    CharacterEffects.gainCharacterOption(SelectBookOfShadowsRitual),
    CharacterEffects.gainCharacterOption(SelectBookOfShadowsRitual),
  ],
  name: 'Pact of the Tome',
  tags: [EldritchInvocation],
  prerequisites: [],
})

// ---------------------------------------------------------------------------------------------------------------------
// Invocations for a cantrip

export const AgonizingBlastAcidSplash = Traits.defineTrait('eldritch-invocation/agonizing-blast/acid-splash', {
  name: 'Acid Splash',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.AcidSplash)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.AcidSplash,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastEldritchBlast = Traits.defineTrait('eldritch-invocation/agonizing-blast/eldritch-blast', {
  name: 'Eldritch Blast',
  prerequisites: [Abilities.abilityPrerequisite(Spells.EldritchBlast)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.EldritchBlast,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastFireBolt = Traits.defineTrait('eldritch-invocation/agonizing-blast/fire-bolt', {
  name: 'Fire Bolt',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.FireBolt)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.FireBolt,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastMindSliver = Traits.defineTrait('eldritch-invocation/agonizing-blast/mind-sliver', {
  name: 'Mind Sliver',
  prerequisites: [Abilities.abilityPrerequisite(Spells.MindSliver)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.MindSliver,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastPoisonSpray = Traits.defineTrait('eldritch-invocation/agonizing-blast/poison-spray', {
  name: 'Poison Spray',
  prerequisites: [Abilities.abilityPrerequisite(Spells.PoisonSpray)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.PoisonSpray,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastRayOfFrost = Traits.defineTrait('eldritch-invocation/agonizing-blast/ray-of-frost', {
  name: 'Ray of Frost',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.RayOfFrost)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.RayOfFrost,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastSacredFlame = Traits.defineTrait('eldritch-invocation/agonizing-blast/sacred-flame', {
  name: 'Sacred Flame',
  prerequisites: [
    Expressions.and([
      Expressions.or([Traits.traitPrerequisite(PactOfTheTome), Traits.traitPrerequisite(CelestialSpells)]),
      Abilities.abilityPrerequisite(Spells.SacredFlame),
    ]),
  ],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.SacredFlame,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastSorcerousBurst = Traits.defineTrait('eldritch-invocation/agonizing-blast/sorcerous-burst', {
  name: 'Sorcerous Burst',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.SorcerousBurst)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.SorcerousBurst,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastStarryWisp = Traits.defineTrait('eldritch-invocation/agonizing-blast/starry-wisp', {
  name: 'Starry Wisp',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.StarryWisp)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.StarryWisp,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastThornWhip = Traits.defineTrait('eldritch-invocation/agonizing-blast/thorn-whip', {
  name: 'Thorn Whip',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ThornWhip)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ThornWhip,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastTollTheDead = Traits.defineTrait('eldritch-invocation/agonizing-blast/toll-the-dead', {
  name: 'Toll the Dead',
  prerequisites: [Abilities.abilityPrerequisite(Spells.TollTheDead)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.TollTheDead,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastViciousMockery = Traits.defineTrait('eldritch-invocation/agonizing-blast/vicious-mockery', {
  name: 'Vicious Mockery',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ViciousMockery)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ViciousMockery,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastChillTouch = Traits.defineTrait('eldritch-invocation/agonizing-blast/chill-touch', {
  name: 'Chill Touch',
  prerequisites: [Abilities.abilityPrerequisite(Spells.ChillTouch)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ChillTouch,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastProduceFlame = Traits.defineTrait('eldritch-invocation/agonizing-blast/produce-flame', {
  name: 'Produce Flame',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ProduceFlame)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ProduceFlame,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastShockingGrasp = Traits.defineTrait('eldritch-invocation/agonizing-blast/shocking-grasp', {
  name: 'Shocking Grasp',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ShockingGrasp)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ShockingGrasp,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const Thunderclap = Traits.defineTrait('eldritch-invocation/agonizing-blast/thunderclap', {
  name: 'Thunderclap',
  prerequisites: [Abilities.abilityPrerequisite(Spells.Thunderclap)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.Thunderclap,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const AgonizingBlastTrueStrike = Traits.defineTrait('eldritch-invocation/agonizing-blast/true-strike', {
  name: 'True Strike',
  prerequisites: [Abilities.abilityPrerequisite(Spells.TrueStrike)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.TrueStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const WordOfRadiance = Traits.defineTrait('eldritch-invocation/agonizing-blast/word-of-radiance', {
  name: 'Word of Radiance',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.WordOfRadiance)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.WordOfRadiance,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive("**Agonizing Blast:** You add your **Charisma modifier** to the spell's damage rolls."),
          ]),
        })
      )
    ),
  ],
})

export const SelectAgonizingBlastCantrip = CharacterOptions.selectTraitOption('eldritch-invocation/agonizing-blast/select-cantrip', {
  name: 'Agonizing Blast Cantrip',
  filter: {
    specificOptions: [
      AgonizingBlastAcidSplash,
      AgonizingBlastEldritchBlast,
      AgonizingBlastFireBolt,
      AgonizingBlastMindSliver,
      AgonizingBlastPoisonSpray,
      AgonizingBlastRayOfFrost,
      AgonizingBlastSacredFlame,
      AgonizingBlastSorcerousBurst,
      AgonizingBlastStarryWisp,
      AgonizingBlastThornWhip,
      AgonizingBlastTollTheDead,
      AgonizingBlastViciousMockery,
      AgonizingBlastChillTouch,
      AgonizingBlastProduceFlame,
      AgonizingBlastShockingGrasp,
      Thunderclap,
      AgonizingBlastTrueStrike,
      WordOfRadiance,
    ],
  },
})

export const AgonizingBlast = Traits.defineTrait('eldritch-invocation/agonizing-blast', {
  description:
    'Choose one of your Warlock cantrips that deals damage. You add your **Charisma modifier** to its damage rolls. You can gain this invocation more than once, choosing a different cantrip each time.',
  repeatable: true,
  effects: [CharacterEffects.gainCharacterOption(SelectAgonizingBlastCantrip)],
  name: 'Agonizing Blast',
  tags: [EldritchInvocation],
  prerequisites: [
    Traits.traitPrerequisite('trait:warlock/level-2' as TraitReference),
    Expressions.or([
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.AcidSplash)]),
      Abilities.abilityPrerequisite(Spells.EldritchBlast),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.FireBolt)]),
      Abilities.abilityPrerequisite(Spells.MindSliver),
      Abilities.abilityPrerequisite(Spells.PoisonSpray),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.RayOfFrost)]),
      Expressions.and([
        Expressions.or([Traits.traitPrerequisite(PactOfTheTome), Traits.traitPrerequisite(CelestialSpells)]),
        Abilities.abilityPrerequisite(Spells.SacredFlame),
      ]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.SorcerousBurst)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.StarryWisp)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ThornWhip)]),
      Abilities.abilityPrerequisite(Spells.TollTheDead),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ViciousMockery)]),
      Abilities.abilityPrerequisite(Spells.ChillTouch),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ProduceFlame)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ShockingGrasp)]),
      Abilities.abilityPrerequisite(Spells.Thunderclap),
      Abilities.abilityPrerequisite(Spells.TrueStrike),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.WordOfRadiance)]),
    ]),
  ],
})

export const EldritchSpearAcidSplash = Traits.defineTrait('eldritch-invocation/eldritch-spear/acid-splash', {
  name: 'Acid Splash',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.AcidSplash)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.AcidSplash,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearEldritchBlast = Traits.defineTrait('eldritch-invocation/eldritch-spear/eldritch-blast', {
  name: 'Eldritch Blast',
  prerequisites: [Abilities.abilityPrerequisite(Spells.EldritchBlast)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.EldritchBlast,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearFireBolt = Traits.defineTrait('eldritch-invocation/eldritch-spear/fire-bolt', {
  name: 'Fire Bolt',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.FireBolt)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.FireBolt,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearMindSliver = Traits.defineTrait('eldritch-invocation/eldritch-spear/mind-sliver', {
  name: 'Mind Sliver',
  prerequisites: [Abilities.abilityPrerequisite(Spells.MindSliver)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.MindSliver,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearPoisonSpray = Traits.defineTrait('eldritch-invocation/eldritch-spear/poison-spray', {
  name: 'Poison Spray',
  prerequisites: [Abilities.abilityPrerequisite(Spells.PoisonSpray)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.PoisonSpray,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearRayOfFrost = Traits.defineTrait('eldritch-invocation/eldritch-spear/ray-of-frost', {
  name: 'Ray of Frost',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.RayOfFrost)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.RayOfFrost,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearSacredFlame = Traits.defineTrait('eldritch-invocation/eldritch-spear/sacred-flame', {
  name: 'Sacred Flame',
  prerequisites: [
    Expressions.and([
      Expressions.or([Traits.traitPrerequisite(PactOfTheTome), Traits.traitPrerequisite(CelestialSpells)]),
      Abilities.abilityPrerequisite(Spells.SacredFlame),
    ]),
  ],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.SacredFlame,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearSorcerousBurst = Traits.defineTrait('eldritch-invocation/eldritch-spear/sorcerous-burst', {
  name: 'Sorcerous Burst',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.SorcerousBurst)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.SorcerousBurst,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearStarryWisp = Traits.defineTrait('eldritch-invocation/eldritch-spear/starry-wisp', {
  name: 'Starry Wisp',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.StarryWisp)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.StarryWisp,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearThornWhip = Traits.defineTrait('eldritch-invocation/eldritch-spear/thorn-whip', {
  name: 'Thorn Whip',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ThornWhip)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ThornWhip,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearTollTheDead = Traits.defineTrait('eldritch-invocation/eldritch-spear/toll-the-dead', {
  name: 'Toll the Dead',
  prerequisites: [Abilities.abilityPrerequisite(Spells.TollTheDead)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.TollTheDead,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const EldritchSpearViciousMockery = Traits.defineTrait('eldritch-invocation/eldritch-spear/vicious-mockery', {
  name: 'Vicious Mockery',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ViciousMockery)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ViciousMockery,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "**Eldritch Spear:** The spell's range increases by a number of feet equal to **30 times your Warlock level**."
            ),
          ]),
        })
      )
    ),
  ],
})

export const SelectEldritchSpearCantrip = CharacterOptions.selectTraitOption('eldritch-invocation/eldritch-spear/select-cantrip', {
  name: 'Eldritch Spear Cantrip',
  filter: {
    specificOptions: [
      EldritchSpearAcidSplash,
      EldritchSpearEldritchBlast,
      EldritchSpearFireBolt,
      EldritchSpearMindSliver,
      EldritchSpearPoisonSpray,
      EldritchSpearRayOfFrost,
      EldritchSpearSacredFlame,
      EldritchSpearSorcerousBurst,
      EldritchSpearStarryWisp,
      EldritchSpearThornWhip,
      EldritchSpearTollTheDead,
      EldritchSpearViciousMockery,
    ],
  },
})

export const EldritchSpear = Traits.defineTrait('eldritch-invocation/eldritch-spear', {
  description:
    'Choose one of your Warlock cantrips that deals damage and has a range of 10 feet or more. Its range increases by a number of feet equal to **30 times your Warlock level**. You can gain this invocation more than once, choosing a different cantrip each time.',
  repeatable: true,
  effects: [CharacterEffects.gainCharacterOption(SelectEldritchSpearCantrip)],
  name: 'Eldritch Spear',
  tags: [EldritchInvocation],
  prerequisites: [
    Traits.traitPrerequisite('trait:warlock/level-2' as TraitReference),
    Expressions.or([
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.AcidSplash)]),
      Abilities.abilityPrerequisite(Spells.EldritchBlast),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.FireBolt)]),
      Abilities.abilityPrerequisite(Spells.MindSliver),
      Abilities.abilityPrerequisite(Spells.PoisonSpray),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.RayOfFrost)]),
      Expressions.and([
        Expressions.or([Traits.traitPrerequisite(PactOfTheTome), Traits.traitPrerequisite(CelestialSpells)]),
        Abilities.abilityPrerequisite(Spells.SacredFlame),
      ]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.SorcerousBurst)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.StarryWisp)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ThornWhip)]),
      Abilities.abilityPrerequisite(Spells.TollTheDead),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ViciousMockery)]),
    ]),
  ],
})

export const RepellingBlastChillTouch = Traits.defineTrait('eldritch-invocation/repelling-blast/chill-touch', {
  name: 'Chill Touch',
  prerequisites: [Abilities.abilityPrerequisite(Spells.ChillTouch)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ChillTouch,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastEldritchBlast = Traits.defineTrait('eldritch-invocation/repelling-blast/eldritch-blast', {
  name: 'Eldritch Blast',
  prerequisites: [Abilities.abilityPrerequisite(Spells.EldritchBlast)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.EldritchBlast,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastFireBolt = Traits.defineTrait('eldritch-invocation/repelling-blast/fire-bolt', {
  name: 'Fire Bolt',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.FireBolt)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.FireBolt,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastPoisonSpray = Traits.defineTrait('eldritch-invocation/repelling-blast/poison-spray', {
  name: 'Poison Spray',
  prerequisites: [Abilities.abilityPrerequisite(Spells.PoisonSpray)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.PoisonSpray,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastProduceFlame = Traits.defineTrait('eldritch-invocation/repelling-blast/produce-flame', {
  name: 'Produce Flame',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ProduceFlame)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ProduceFlame,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastRayOfFrost = Traits.defineTrait('eldritch-invocation/repelling-blast/ray-of-frost', {
  name: 'Ray of Frost',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.RayOfFrost)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.RayOfFrost,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastShockingGrasp = Traits.defineTrait('eldritch-invocation/repelling-blast/shocking-grasp', {
  name: 'Shocking Grasp',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ShockingGrasp)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ShockingGrasp,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastSorcerousBurst = Traits.defineTrait('eldritch-invocation/repelling-blast/sorcerous-burst', {
  name: 'Sorcerous Burst',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.SorcerousBurst)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.SorcerousBurst,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastStarryWisp = Traits.defineTrait('eldritch-invocation/repelling-blast/starry-wisp', {
  name: 'Starry Wisp',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.StarryWisp)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.StarryWisp,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastThornWhip = Traits.defineTrait('eldritch-invocation/repelling-blast/thorn-whip', {
  name: 'Thorn Whip',
  prerequisites: [Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ThornWhip)])],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.ThornWhip,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const RepellingBlastTrueStrike = Traits.defineTrait('eldritch-invocation/repelling-blast/true-strike', {
  name: 'True Strike',
  prerequisites: [Abilities.abilityPrerequisite(Spells.TrueStrike)],
  effects: [
    CharacterEffects.modifyAbility(
      Spells.TrueStrike,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              '**Repelling Blast:** When you hit a Large or smaller creature with the spell, you can push the creature up to **10 feet** straight away from you.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const SelectRepellingBlastCantrip = CharacterOptions.selectTraitOption('eldritch-invocation/repelling-blast/select-cantrip', {
  name: 'Repelling Blast Cantrip',
  filter: {
    specificOptions: [
      RepellingBlastChillTouch,
      RepellingBlastEldritchBlast,
      RepellingBlastFireBolt,
      RepellingBlastPoisonSpray,
      RepellingBlastProduceFlame,
      RepellingBlastRayOfFrost,
      RepellingBlastShockingGrasp,
      RepellingBlastSorcerousBurst,
      RepellingBlastStarryWisp,
      RepellingBlastThornWhip,
      RepellingBlastTrueStrike,
    ],
  },
})

export const RepellingBlast = Traits.defineTrait('eldritch-invocation/repelling-blast', {
  description:
    'Choose one of your Warlock cantrips that requires an attack roll. When you hit a Large or smaller creature with it, you can push the creature up to **10 feet** straight away from you. You can gain this invocation more than once, choosing a different cantrip each time.',
  repeatable: true,
  effects: [CharacterEffects.gainCharacterOption(SelectRepellingBlastCantrip)],
  name: 'Repelling Blast',
  tags: [EldritchInvocation],
  prerequisites: [
    Traits.traitPrerequisite('trait:warlock/level-2' as TraitReference),
    Expressions.or([
      Abilities.abilityPrerequisite(Spells.ChillTouch),
      Abilities.abilityPrerequisite(Spells.EldritchBlast),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.FireBolt)]),
      Abilities.abilityPrerequisite(Spells.PoisonSpray),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ProduceFlame)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.RayOfFrost)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ShockingGrasp)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.SorcerousBurst)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.StarryWisp)]),
      Expressions.and([Expressions.or([Traits.traitPrerequisite(PactOfTheTome)]), Abilities.abilityPrerequisite(Spells.ThornWhip)]),
      Abilities.abilityPrerequisite(Spells.TrueStrike),
    ]),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Invocations that cast a spell

export const EldritchInvocationArmorOfShadows = Abilities.defineAbility('eldritch-invocation/armor-of-shadows', {
  name: 'Armor of Shadows',
  universal: false,
  actions: [
    Actions.action({
      name: 'Mage Armor',
      description: 'You cast [Mage Armor](ability:spell/mage-armor) on yourself without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [],
    }),
  ],
})

export const ArmorOfShadows = Traits.defineTrait('eldritch-invocation/armor-of-shadows', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationArmorOfShadows)],
  name: 'Armor of Shadows',
  tags: [EldritchInvocation],
  prerequisites: [],
})

export const EldritchInvocationAscendantStep = Abilities.defineAbility('eldritch-invocation/ascendant-step', {
  name: 'Ascendant Step',
  universal: false,
  actions: [
    Actions.action({
      name: 'Levitate',
      description: 'You cast [Levitate](ability:spell/levitate) on yourself without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [],
    }),
  ],
})

export const AscendantStep = Traits.defineTrait('eldritch-invocation/ascendant-step', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationAscendantStep)],
  name: 'Ascendant Step',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-5' as TraitReference)],
})

export const EldritchInvocationFiendishVigor = Abilities.defineAbility('eldritch-invocation/fiendish-vigor', {
  name: 'Fiendish Vigor',
  universal: false,
  actions: [
    Actions.action({
      name: 'False Life',
      description:
        'You cast [False Life](ability:spell/false-life) on yourself with the highest number on each die instead of rolling, without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, 12)])],
    }),
  ],
})

export const FiendishVigor = Traits.defineTrait('eldritch-invocation/fiendish-vigor', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationFiendishVigor)],
  name: 'Fiendish Vigor',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-2' as TraitReference)],
})

export const EldritchInvocationGiftOfTheDepths = Abilities.defineAbility('eldritch-invocation/gift-of-the-depths', {
  name: 'Gift of the Depths',
  universal: false,
  resource: oncePerLongRest,
  actions: [
    Actions.action({
      name: 'Water Breathing',
      description: 'You cast [Water Breathing](ability:spell/water-breathing) without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        {
          cost: 1,
        },
      ],
      effects: [],
    }),
  ],
})

export const GiftOfTheDepths = Traits.defineTrait('eldritch-invocation/gift-of-the-depths', {
  effects: [
    CharacterEffects.descriptive('You can breathe underwater, and you gain a **Swim Speed** equal to your Speed.'),
    CharacterEffects.gainAbility(EldritchInvocationGiftOfTheDepths),
  ],
  name: 'Gift of the Depths',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-5' as TraitReference)],
})

export const EldritchInvocationMaskOfManyFaces = Abilities.defineAbility('eldritch-invocation/mask-of-many-faces', {
  name: 'Mask of Many Faces',
  universal: false,
  actions: [
    Actions.action({
      name: 'Disguise Self',
      description: 'You cast [Disguise Self](ability:spell/disguise-self) without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [],
    }),
  ],
})

export const MaskOfManyFaces = Traits.defineTrait('eldritch-invocation/mask-of-many-faces', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationMaskOfManyFaces)],
  name: 'Mask of Many Faces',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-2' as TraitReference)],
})

export const EldritchInvocationMasterOfMyriadForms = Abilities.defineAbility('eldritch-invocation/master-of-myriad-forms', {
  name: 'Master of Myriad Forms',
  universal: false,
  actions: [
    Actions.action({
      name: 'Alter Self',
      description: 'You cast [Alter Self](ability:spell/alter-self) without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [],
    }),
  ],
})

export const MasterOfMyriadForms = Traits.defineTrait('eldritch-invocation/master-of-myriad-forms', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationMasterOfMyriadForms)],
  name: 'Master of Myriad Forms',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-5' as TraitReference)],
})

export const EldritchInvocationMistyVisions = Abilities.defineAbility('eldritch-invocation/misty-visions', {
  name: 'Misty Visions',
  universal: false,
  actions: [
    Actions.action({
      name: 'Silent Image',
      description: 'You cast [Silent Image](ability:spell/silent-image) without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [],
    }),
  ],
})

export const MistyVisions = Traits.defineTrait('eldritch-invocation/misty-visions', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationMistyVisions)],
  name: 'Misty Visions',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-2' as TraitReference)],
})

export const EldritchInvocationOneWithShadows = Abilities.defineAbility('eldritch-invocation/one-with-shadows', {
  name: 'One with Shadows',
  universal: false,
  actions: [
    Actions.action({
      name: 'Invisibility',
      description:
        "You cast [Invisibility](ability:spell/invisibility) on yourself, while you're in an area of Dim Light or Darkness, without expending a spell slot.",
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [],
    }),
  ],
})

export const OneWithShadows = Traits.defineTrait('eldritch-invocation/one-with-shadows', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationOneWithShadows)],
  name: 'One with Shadows',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-5' as TraitReference)],
})

export const EldritchInvocationOtherworldlyLeap = Abilities.defineAbility('eldritch-invocation/otherworldly-leap', {
  name: 'Otherworldly Leap',
  universal: false,
  actions: [
    Actions.action({
      name: 'Jump',
      description: 'You cast [Jump](ability:spell/jump) on yourself without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: BonusActions,
        },
      ],
      effects: [],
    }),
  ],
})

export const OtherworldlyLeap = Traits.defineTrait('eldritch-invocation/otherworldly-leap', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationOtherworldlyLeap)],
  name: 'Otherworldly Leap',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-2' as TraitReference)],
})

export const EldritchInvocationVisionsOfDistantRealms = Abilities.defineAbility('eldritch-invocation/visions-of-distant-realms', {
  name: 'Visions of Distant Realms',
  universal: false,
  actions: [
    Actions.action({
      name: 'Arcane Eye',
      description: 'You cast [Arcane Eye](ability:spell/arcane-eye) without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [],
    }),
  ],
})

export const VisionsOfDistantRealms = Traits.defineTrait('eldritch-invocation/visions-of-distant-realms', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationVisionsOfDistantRealms)],
  name: 'Visions of Distant Realms',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-9' as TraitReference)],
})

export const EldritchInvocationWhispersOfTheGrave = Abilities.defineAbility('eldritch-invocation/whispers-of-the-grave', {
  name: 'Whispers of the Grave',
  universal: false,
  actions: [
    Actions.action({
      name: 'Speak with Dead',
      description: 'You cast [Speak with Dead](ability:spell/speak-with-dead) without expending a spell slot.',
      class: 'Action',
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [],
    }),
  ],
})

export const WhispersOfTheGrave = Traits.defineTrait('eldritch-invocation/whispers-of-the-grave', {
  effects: [CharacterEffects.gainAbility(EldritchInvocationWhispersOfTheGrave)],
  name: 'Whispers of the Grave',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-7' as TraitReference)],
})

// ---------------------------------------------------------------------------------------------------------------------
// Pact invocations

const pactWeaponHit = {
  event: TriggerEvent.HitsWithAttack,
  source: { tags: [WeaponAttack] },
  requirement: 'You use your pact weapon.',
}

export const SmiteWithPactWeapon = Abilities.defineAbility('eldritch-invocation/eldritch-smite', {
  name: 'Eldritch Smite',
  universal: false,
  costs: [
    {
      cost: 1,
      resource: PactMagicSlots,
    },
  ],
  actions: [
    Actions.action({
      description: 'You can use this once per turn.',
      class: ActionClass.Free,
      trigger: pactWeaponHit,
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(
            Expressions.descriptive(
              '1d8 + 1d8 per level of the spell slot',
              RandomExpressions.dice(NumericExpressions.sum([1, PactMagicSlotLevel]), 8)
            ),
            Force
          ),
          Actions.descriptive('If it is Huge or smaller:'),
          Actions.choose(
            [
              {
                effects: [Actions.condition(Prone)],
              },
            ],
            {
              by: ActionRole.Self,
              optional: true,
            }
          ),
        ]),
      ],
    }),
  ],
})

export const EldritchSmite = Traits.defineTrait('eldritch-invocation/eldritch-smite', {
  effects: [CharacterEffects.gainAbility(SmiteWithPactWeapon)],
  name: 'Eldritch Smite',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-5' as TraitReference), Traits.traitPrerequisite(PactOfTheBlade)],
})

export const LifedrinkerStrike = Abilities.defineAbility('eldritch-invocation/lifedrinker', {
  name: 'Lifedrinker',
  universal: false,
  actions: [
    Actions.action({
      name: 'Deal Extra Damage',
      description: 'You can use this once per turn. When you do, you can also expend one of your Hit Point Dice to heal.',
      class: ActionClass.Free,
      trigger: pactWeaponHit,
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.choose(
            [
              {
                effects: [Actions.damage(RandomExpressions.dice(1, 6), Necrotic)],
              },
              {
                effects: [Actions.damage(RandomExpressions.dice(1, 6), Psychic)],
              },
              {
                effects: [Actions.damage(RandomExpressions.dice(1, 6), Radiant)],
              },
            ],
            {
              by: ActionRole.Self,
            }
          ),
        ]),
      ],
    }),
    Actions.action({
      name: 'Drain Life',
      description:
        'When you deal the extra damage, roll the Hit Point Die and regain Hit Points equal to the roll plus your **Constitution modifier** (minimum of 1 Hit Point).',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: HitPointDice.resource,
        },
      ],
    }),
  ],
})

export const Lifedrinker = Traits.defineTrait('eldritch-invocation/lifedrinker', {
  effects: [CharacterEffects.gainAbility(LifedrinkerStrike)],
  name: 'Lifedrinker',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-9' as TraitReference), Traits.traitPrerequisite(PactOfTheBlade)],
})

export const PactWeaponExtraAttack = Abilities.defineAbility('eldritch-invocation/thirsting-blade', {
  name: 'Thirsting Blade',
  universal: false,
  effects: [
    CharacterEffects.descriptive(
      '**Extra Attack:** you can attack **twice** with your pact weapon, instead of once, whenever you take the Attack action on your turn.'
    ),
  ],
})

export const ThirstingBlade = Traits.defineTrait('eldritch-invocation/thirsting-blade', {
  effects: [CharacterEffects.gainAbility(PactWeaponExtraAttack)],
  name: 'Thirsting Blade',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-5' as TraitReference), Traits.traitPrerequisite(PactOfTheBlade)],
})

export const DevouringBlade = Traits.defineTrait('eldritch-invocation/devouring-blade', {
  description: 'The Extra Attack of your **Thirsting Blade** gives you two extra attacks rather than one.',
  effects: [
    CharacterEffects.modifyAbility(
      PactWeaponExtraAttack,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              '**Extra Attack:** you can attack **three times** with your pact weapon, instead of once, whenever you take the Attack action on your turn.'
            ),
          ]),
        })
      )
    ),
  ],
  name: 'Devouring Blade',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-12' as TraitReference), Traits.traitPrerequisite(ThirstingBlade)],
})

export const CommandInvestedFamiliar = Abilities.defineAbility('eldritch-invocation/investment-of-the-chain-master', {
  name: 'Investment of the Chain Master',
  description: 'When you cast Find Familiar, the familiar gains these benefits.',
  universal: false,
  effects: [
    CharacterEffects.descriptive('**Aerial or Aquatic:** it gains a Fly Speed or a Swim Speed (your choice) of 40 feet.'),
    CharacterEffects.descriptive(
      '**Necrotic or Radiant Damage:** whenever it deals Bludgeoning, Piercing, or Slashing damage, you can make it Necrotic or Radiant.'
    ),
    CharacterEffects.descriptive('**Your Save DC:** if it forces a creature to make a saving throw, it uses your spell save DC.'),
  ],
  actions: [
    Actions.action({
      name: 'Quick Attack',
      description: 'You command the familiar to take the Attack action.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: BonusActions,
        },
      ],
    }),
    Actions.action({
      name: 'Resistance',
      description: 'When the familiar takes damage, you grant it Resistance against that damage.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: Reactions,
        },
      ],
    }),
  ],
})

export const InvestmentOfTheChainMaster = Traits.defineTrait('eldritch-invocation/investment-of-the-chain-master', {
  effects: [CharacterEffects.gainAbility(CommandInvestedFamiliar)],
  name: 'Investment of the Chain Master',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-5' as TraitReference), Traits.traitPrerequisite(PactOfTheChain)],
})

export const PageOfProtection = Abilities.defineAbility('eldritch-invocation/gift-of-the-protectors', {
  name: 'Gift of the Protectors',
  universal: false,
  resource: oncePerLongRest,
  effects: [
    CharacterEffects.descriptive(
      'Your **Book of Shadows** has a new page when you conjure it. With your permission, a creature can take an action to write its name there. The page holds a number of names equal to your **Charisma modifier** (minimum of one).'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Protect a Creature',
      description:
        'When any creature named on the page is reduced to 0 Hit Points but not killed outright, it magically drops to **1 Hit Point** instead.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
    }),
    Actions.action({
      name: 'Erase a Name',
      description: 'You erase a name on the page by touching it.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
    }),
  ],
})

export const GiftOfTheProtectors = Traits.defineTrait('eldritch-invocation/gift-of-the-protectors', {
  effects: [CharacterEffects.gainAbility(PageOfProtection)],
  name: 'Gift of the Protectors',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-9' as TraitReference), Traits.traitPrerequisite(PactOfTheTome)],
})

// ---------------------------------------------------------------------------------------------------------------------
// Other invocations

export const DevilsSight = Traits.defineTrait('eldritch-invocation/devils-sight', {
  effects: [
    CharacterEffects.descriptive('You can see normally in Dim Light and Darkness, both magical and nonmagical, within **120 feet** of yourself.'),
  ],
  name: "Devil's Sight",
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-2' as TraitReference)],
})

export const EldritchMind = Traits.defineTrait('eldritch-invocation/eldritch-mind', {
  effects: [CharacterEffects.descriptive('You have **Advantage** on Constitution saving throws that you make to maintain Concentration.')],
  name: 'Eldritch Mind',
  tags: [EldritchInvocation],
  prerequisites: [],
})

export const ShareSenses = Abilities.defineAbility('eldritch-invocation/gaze-of-two-minds', {
  name: 'Gaze of Two Minds',
  universal: false,
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: TouchRange,
          targets: ['Ally'],
          effects: [
            Actions.descriptive('If it is willing:'),
            Actions.condition('Gaze of Two Minds', {
              duration: ActionDurations.upkeep(
                Actions.action({
                  name: 'Maintain the Connection',
                  class: ActionClass.Action,
                  costs: [
                    {
                      cost: 1,
                      resource: BonusActions,
                    },
                  ],
                  requirement: 'The creature is on the same plane of existence as you.',
                })
              ),
              effects: [
                CharacterEffects.descriptive('You perceive through its senses, and benefit from any special senses it has.'),
                CharacterEffects.descriptive(
                  "While the two of you are within 60 feet of each other, you can cast spells as if you were in your space or the other creature's space."
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const GazeOfTwoMinds = Traits.defineTrait('eldritch-invocation/gaze-of-two-minds', {
  effects: [CharacterEffects.gainAbility(ShareSenses)],
  name: 'Gaze of Two Minds',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-5' as TraitReference)],
})

export const LessonsOfTheFirstOnes = Traits.defineTrait('eldritch-invocation/lessons-of-the-first-ones', {
  description:
    'An elder entity of the multiverse grants you knowledge in the form of an **Origin feat**. You can gain this invocation more than once, choosing a different feat each time.',
  repeatable: true,
  effects: [CharacterEffects.gainCharacterOption(SelectOriginFeat)],
  name: 'Lessons of the First Ones',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-2' as TraitReference)],
})

export const WitchSight = Traits.defineTrait('eldritch-invocation/witch-sight', {
  effects: [CharacterEffects.descriptive('You have **Truesight** with a range of 30 feet.')],
  name: 'Witch Sight',
  tags: [EldritchInvocation],
  prerequisites: [Traits.traitPrerequisite('trait:warlock/level-15' as TraitReference)],
})

export const AllEldritchInvocations = [
  AgonizingBlast,
  ArmorOfShadows,
  AscendantStep,
  DevilsSight,
  DevouringBlade,
  EldritchMind,
  EldritchSmite,
  EldritchSpear,
  FiendishVigor,
  GazeOfTwoMinds,
  GiftOfTheDepths,
  GiftOfTheProtectors,
  InvestmentOfTheChainMaster,
  LessonsOfTheFirstOnes,
  Lifedrinker,
  MaskOfManyFaces,
  MasterOfMyriadForms,
  MistyVisions,
  OneWithShadows,
  OtherworldlyLeap,
  PactOfTheBlade,
  PactOfTheChain,
  PactOfTheTome,
  RepellingBlast,
  ThirstingBlade,
  VisionsOfDistantRealms,
  WhispersOfTheGrave,
  WitchSight,
]

export const AllEldritchInvocationEntities = [
  EldritchInvocation,
  PactMagicSlots,
  ...AllEldritchInvocations,
  AgonizingBlastAcidSplash,
  AgonizingBlastEldritchBlast,
  AgonizingBlastFireBolt,
  AgonizingBlastMindSliver,
  AgonizingBlastPoisonSpray,
  AgonizingBlastRayOfFrost,
  AgonizingBlastSacredFlame,
  AgonizingBlastSorcerousBurst,
  AgonizingBlastStarryWisp,
  AgonizingBlastThornWhip,
  AgonizingBlastTollTheDead,
  AgonizingBlastViciousMockery,
  AgonizingBlastChillTouch,
  AgonizingBlastProduceFlame,
  AgonizingBlastShockingGrasp,
  Thunderclap,
  AgonizingBlastTrueStrike,
  WordOfRadiance,
  EldritchSpearAcidSplash,
  EldritchSpearEldritchBlast,
  EldritchSpearFireBolt,
  EldritchSpearMindSliver,
  EldritchSpearPoisonSpray,
  EldritchSpearRayOfFrost,
  EldritchSpearSacredFlame,
  EldritchSpearSorcerousBurst,
  EldritchSpearStarryWisp,
  EldritchSpearThornWhip,
  EldritchSpearTollTheDead,
  EldritchSpearViciousMockery,
  RepellingBlastChillTouch,
  RepellingBlastEldritchBlast,
  RepellingBlastFireBolt,
  RepellingBlastPoisonSpray,
  RepellingBlastProduceFlame,
  RepellingBlastRayOfFrost,
  RepellingBlastShockingGrasp,
  RepellingBlastSorcerousBurst,
  RepellingBlastStarryWisp,
  RepellingBlastThornWhip,
  RepellingBlastTrueStrike,
  EldritchInvocationArmorOfShadows,
  EldritchInvocationAscendantStep,
  SmiteWithPactWeapon,
  EldritchInvocationFiendishVigor,
  ShareSenses,
  EldritchInvocationGiftOfTheDepths,
  PageOfProtection,
  CommandInvestedFamiliar,
  LifedrinkerStrike,
  EldritchInvocationMaskOfManyFaces,
  EldritchInvocationMasterOfMyriadForms,
  EldritchInvocationMistyVisions,
  EldritchInvocationOneWithShadows,
  EldritchInvocationOtherworldlyLeap,
  ConjurePactWeapon,
  PactFamiliar,
  PactWeaponExtraAttack,
  EldritchInvocationVisionsOfDistantRealms,
  EldritchInvocationWhispersOfTheGrave,
]
