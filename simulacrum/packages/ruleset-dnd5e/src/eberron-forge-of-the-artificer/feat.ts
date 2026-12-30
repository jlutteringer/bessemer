import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  CharacterValues,
  ResourcePools,
  Tags,
  Traits,
} from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { Patch } from '@bessemer/cornerstone/patch'
import { Ability, AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRelation, ModifyTarget, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ResourceCostProps, ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { TraitReference } from '@simulacrum/ruleset/trait'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { HitPointDice } from '@simulacrum/ruleset-dnd5e/common'
import { Frightened } from '@simulacrum/ruleset-dnd5e/condition'
import { PreparedSpellLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import { TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { Cleric, Druid, Paladin, Ranger, Sorcerer, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import * as AbilityScoreIncreases from '@simulacrum/ruleset-dnd5e/tag/ability-score-increase'
import { EpicBoon, Feat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'

const { ConstitutionModifier, MovementSpeed, ProficiencyBonus, WisdomSave, WisdomSaveDC } = PlayerCharacteristics

export const DragonmarkFeat = Tags.defineTraitTag('feat/dragonmark', { name: 'Dragonmark Feat' })

// ---------------------------------------------------------------------------------------------------------------------
// Shared

const reactionUse: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.Reactions }, { cost: 1 }]

// ---------------------------------------------------------------------------------------------------------------------
// Dragonmark feats

export const DragonmarkSpellcastingAbilityIntelligence = Traits.defineTrait('feat/dragonmark/spellcasting-ability/intelligence', {
  name: 'Intelligence',
  description: 'Intelligence is your spellcasting ability for the spells your dragonmark gives you.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const DragonmarkSpellcastingAbilityWisdom = Traits.defineTrait('feat/dragonmark/spellcasting-ability/wisdom', {
  name: 'Wisdom',
  description: 'Wisdom is your spellcasting ability for the spells your dragonmark gives you.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const DragonmarkSpellcastingAbilityCharisma = Traits.defineTrait('feat/dragonmark/spellcasting-ability/charisma', {
  name: 'Charisma',
  description: 'Charisma is your spellcasting ability for the spells your dragonmark gives you.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const SelectDragonmarkSpellcastingAbility = CharacterOptions.selectTraitOption('feat/dragonmark/spellcasting-ability/select', {
  name: 'Spellcasting Ability',
  filter: {
    specificOptions: [DragonmarkSpellcastingAbilityIntelligence, DragonmarkSpellcastingAbilityWisdom, DragonmarkSpellcastingAbilityCharisma],
  },
})

export const AberrantFortitude = Abilities.defineAbility('feat/aberrant-dragonmark/aberrant-fortitude', {
  name: 'Aberrant Fortitude',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      costs: reactionUse,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [SavingThrow],
        requirement: 'It is a Constitution saving throw.',
      },
      effects: [Actions.modify(ModifyTarget.Roll, RandomExpressions.dice(1, 4)), Actions.descriptive('This can turn the failure into a success.')],
    }),
  ],
  universal: false,
})

export const SelectAberrantCantrip = CharacterOptions.selectAbilityOption('feat/aberrant-dragonmark/select-cantrip', {
  name: 'Aberrant Magic: Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Sorcerer]],
  },
  loadout: null,
})

export const SelectAberrantSpell = CharacterOptions.selectAbilityOption('feat/aberrant-dragonmark/select-spell-up-to-level-1', {
  name: 'Aberrant Magic: Level 1 Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Sorcerer]],
  },
  loadout: null,
})

export const AberrantMagic = Abilities.defineAbility('feat/aberrant-dragonmark/aberrant-magic', {
  name: 'Aberrant Magic',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.ShortRest,
        amount: RelativeAmount.All,
      },
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You cast the level 1 spell you chose for Aberrant Dragonmark without a spell slot. You can also cast it with any spell slots you have.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
  universal: false,
})

export const AberrantSurge = Abilities.defineAbility('feat/aberrant-dragonmark/aberrant-surge', {
  name: 'Aberrant Surge',
  costs: [
    {
      cost: 1,
      resource: HitPointDice.resource,
    },
  ],
  actions: [
    Actions.action({
      description:
        'When you cast the level 1 spell from Aberrant Dragonmark, you can expend one of your Hit Point Dice and roll it.\n\n- **Even:** you gain Temporary Hit Points equal to the number rolled.\n- **Odd:** one other creature within 30 feet of you takes Force damage equal to the number rolled. If no other creature is in range, you take the damage.',
      class: ActionClass.Free,
    }),
  ],
  universal: false,
})

export const AberrantDragonmark = Traits.defineTrait('feat/aberrant-dragonmark', {
  name: 'Aberrant Dragonmark',
  description:
    "You bear a rare mark outside the twelve established ones, which can appear on members of any species. Aberrant Fortitude can turn a failed Constitution saving throw into a success, and Aberrant Surge can strengthen you or harm others when you cast your aberrant spell. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(AberrantFortitude),
    CharacterEffects.gainCharacterOption(SelectAberrantCantrip),
    CharacterEffects.gainCharacterOption(SelectAberrantSpell),
    CharacterEffects.descriptive(
      '**Aberrant Magic:** you know the Sorcerer cantrip you choose, and always have the level 1 Sorcerer spell you choose prepared. Constitution is your spellcasting ability for the level 1 spell.'
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(ConstitutionModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.gainAbility(AberrantMagic),
    CharacterEffects.gainAbility(AberrantSurge),
  ],
})

export const DeductiveIntuition = Abilities.defineAbility('feat/mark-of-detection/deductive-intuition', {
  name: 'Deductive Intuition',
  effects: [
    CharacterEffects.descriptive(
      'When you make an Intelligence (Investigation) or Wisdom (Insight) check, you can roll **1d4** and add the number rolled to the check.'
    ),
  ],
  universal: false,
})

export const DetectMagic = Abilities.defineAbility('feat/mark-of-detection/detect-magic', {
  name: 'Magical Detection: Detect Magic',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Detect Magic without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const DetectPoisonAndDisease = Abilities.defineAbility('feat/mark-of-detection/detect-poison-and-disease', {
  name: 'Magical Detection: Detect Poison and Disease',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You cast Detect Poison and Disease without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const SeeInvisibility = Abilities.defineAbility('feat/mark-of-detection/see-invisibility', {
  name: 'Magical Detection: See Invisibility',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast See Invisibility without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfDetection = Traits.defineTrait('feat/mark-of-detection', {
  name: 'Mark of Detection',
  description:
    "The mark of House Medani, which uncovers threats and secrets. Deductive Intuition aids you when you make an Intelligence (Investigation) or Wisdom (Insight) check. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(DeductiveIntuition),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Magical Detection:** You always have Detect Magic and Detect Poison and Disease prepared. From character level 3, you always have See Invisibility prepared. You can cast each of these spells once per Long Rest without a spell slot.'
    ),
    CharacterEffects.gainAbility(Spells.DetectMagic, null),
    CharacterEffects.gainAbility(Spells.DetectPoisonAndDisease, null),
    CharacterEffects.gainAbility(DetectMagic, null),
    CharacterEffects.gainAbility(DetectPoisonAndDisease, null),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.gainAbility(Spells.SeeInvisibility, null),
      CharacterEffects.gainAbility(SeeInvisibility, null),
    ]),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Detect Evil and Good, Identify\n- **Level 2:** Detect Thoughts, Find Traps\n- **Level 3:** Clairvoyance, Nondetection\n- **Level 4:** Arcane Eye, Divination\n- **Level 5:** Legend Lore"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Identify, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Identify,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DetectThoughts, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DetectThoughts,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Nondetection, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Nondetection,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneEye,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DetectEvilAndGood, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DetectEvilAndGood,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Identify, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Identify,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DetectThoughts, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DetectThoughts,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Clairvoyance,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Nondetection, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Nondetection,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneEye,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LegendLore, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LegendLore,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Identify, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Identify,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DetectThoughts, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DetectThoughts,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.FindTraps, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindTraps,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Clairvoyance,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Nondetection, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Nondetection,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneEye,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.DivinationSpell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DivinationSpell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LegendLore, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LegendLore,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DetectEvilAndGood, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DetectEvilAndGood,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Identify, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Identify,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DetectThoughts, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DetectThoughts,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Clairvoyance,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneEye,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.DivinationSpell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DivinationSpell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LegendLore, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LegendLore,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DetectEvilAndGood, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DetectEvilAndGood,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FindTraps, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindTraps,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const HuntersIntuition = Abilities.defineAbility('feat/mark-of-finding/hunters-intuition', {
  name: "Hunter's Intuition",
  effects: [
    CharacterEffects.descriptive(
      'When you make a Wisdom (Perception or Survival) check, you can roll **1d4** and add the number rolled to the check.'
    ),
  ],
  universal: false,
})

export const HuntersMark = Abilities.defineAbility('feat/mark-of-finding/hunters-mark', {
  name: "Finder's Magic: Hunter's Mark",
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: "You cast Hunter's Mark without a spell slot. You can also cast it with any spell slots you have of the appropriate level.",
      class: 'Action',
    }),
  ],
  universal: false,
})

export const LocateObject = Abilities.defineAbility('feat/mark-of-finding/locate-object', {
  name: "Finder's Magic: Locate Object",
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Locate Object without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfFinding = Traits.defineTrait('feat/mark-of-finding', {
  name: 'Mark of Finding',
  description:
    "The mark of House Tharashk, which guides hunters to their quarry. Hunter's Intuition aids you when you make a Wisdom (Perception or Survival) check. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(HuntersIntuition),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      "**Finder's Magic:** You always have Hunter's Mark prepared. From character level 3, you always have Locate Object prepared. You can cast each of these spells once per Long Rest without a spell slot."
    ),
    CharacterEffects.gainAbility(Spells.HuntersMark, null),
    CharacterEffects.gainAbility(HuntersMark, null),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.gainAbility(Spells.LocateObject, null),
      CharacterEffects.gainAbility(LocateObject, null),
    ]),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Faerie Fire, Longstrider\n- **Level 2:** Locate Animals or Plants, Mind Spike\n- **Level 3:** Clairvoyance, Speak with Plants\n- **Level 4:** Divination, Locate Creature\n- **Level 5:** Commune with Nature"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FaerieFire, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FaerieFire,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Longstrider, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Longstrider,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LocateAnimalsOrPlants, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LocateAnimalsOrPlants,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MindSpike, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MindSpike,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.SpeakWithPlants, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SpeakWithPlants,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CommuneWithNature, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CommuneWithNature,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.MindSpike, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MindSpike,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Clairvoyance,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FaerieFire, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FaerieFire,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Longstrider, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Longstrider,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LocateAnimalsOrPlants, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LocateAnimalsOrPlants,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MindSpike, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MindSpike,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Clairvoyance,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.SpeakWithPlants, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SpeakWithPlants,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DivinationSpell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DivinationSpell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CommuneWithNature, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CommuneWithNature,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FaerieFire, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FaerieFire,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.MindSpike, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MindSpike,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Clairvoyance,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DivinationSpell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DivinationSpell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FaerieFire, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FaerieFire,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LocateAnimalsOrPlants, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LocateAnimalsOrPlants,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.SpeakWithPlants, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SpeakWithPlants,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CommuneWithNature, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CommuneWithNature,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const WildIntuition = Abilities.defineAbility('feat/mark-of-handling/wild-intuition', {
  name: 'Wild Intuition',
  effects: [
    CharacterEffects.descriptive(
      'When you make an Intelligence (Nature) or Wisdom (Animal Handling) check, you can roll **1d4** and add the number rolled to the check.'
    ),
  ],
  universal: false,
})

export const AnimalFriendship = Abilities.defineAbility('feat/mark-of-handling/animal-friendship', {
  name: 'Primal Connection: Animal Friendship',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Animal Friendship without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const SpeakWithAnimals = Abilities.defineAbility('feat/mark-of-handling/speak-with-animals', {
  name: 'Primal Connection: Speak with Animals',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Speak with Animals without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfHandling = Traits.defineTrait('feat/mark-of-handling', {
  name: 'Mark of Handling',
  description:
    "The mark of House Vadalis, which forges a bond with beasts. Wild Intuition aids you when you make an Intelligence (Nature) or Wisdom (Animal Handling) check. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(WildIntuition),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Primal Connection:** You always have Animal Friendship and Speak with Animals prepared. You can cast each of these spells once per Long Rest without a spell slot.'
    ),
    CharacterEffects.gainAbility(Spells.AnimalFriendship, null),
    CharacterEffects.gainAbility(Spells.SpeakWithAnimals, null),
    CharacterEffects.gainAbility(AnimalFriendship, null),
    CharacterEffects.gainAbility(SpeakWithAnimals, null),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.descriptive(
        "**Monstrous Connections:** you can target a Monstrosity when you cast Animal Friendship or Speak with Animals if the creature's Intelligence score is **3 or lower**."
      ),
    ]),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Command, Find Familiar\n- **Level 2:** Beast Sense, Calm Emotions\n- **Level 3:** Beacon of Hope, Conjure Animals\n- **Level 4:** Aura of Life, Dominate Beast\n- **Level 5:** Awaken"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FindFamiliar, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindFamiliar,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BeastSense, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BeastSense,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureAnimals, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureAnimals,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DominateBeast, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DominateBeast,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Awaken, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Awaken,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Command, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Command,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.FindFamiliar, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindFamiliar,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CalmEmotions, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CalmEmotions,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BeaconOfHope, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BeaconOfHope,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FindFamiliar, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindFamiliar,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BeastSense, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BeastSense,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.CalmEmotions, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CalmEmotions,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BeaconOfHope, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BeaconOfHope,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ConjureAnimals, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureAnimals,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DominateBeast, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DominateBeast,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Awaken, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Awaken,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Command, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Command,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.FindFamiliar, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindFamiliar,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CalmEmotions, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CalmEmotions,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BeaconOfHope, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BeaconOfHope,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Awaken, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Awaken,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Command, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Command,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BeastSense, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BeastSense,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.CalmEmotions, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CalmEmotions,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BeaconOfHope, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BeaconOfHope,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ConjureAnimals, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureAnimals,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.DominateBeast, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DominateBeast,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Awaken, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Awaken,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const MedicalIntuition = Abilities.defineAbility('feat/mark-of-healing/medical-intuition', {
  name: 'Medical Intuition',
  effects: [
    CharacterEffects.descriptive(
      'When you make a Wisdom (Medicine) check or an ability check using a Herbalism Kit, you can roll **1d4** and add the number rolled to the check.'
    ),
  ],
  universal: false,
})

export const CureWounds = Abilities.defineAbility('feat/mark-of-healing/cure-wounds', {
  name: 'Healing Touch: Cure Wounds',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Cure Wounds without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const LesserRestoration = Abilities.defineAbility('feat/mark-of-healing/lesser-restoration', {
  name: 'Healing Touch: Lesser Restoration',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Lesser Restoration without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfHealing = Traits.defineTrait('feat/mark-of-healing', {
  name: 'Mark of Healing',
  description:
    "The mark of House Jorasco, which mends wounds and illness. Medical Intuition aids you when you make a Wisdom (Medicine) check or an ability check using a Herbalism Kit. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(MedicalIntuition),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Healing Touch:** You always have Cure Wounds prepared. From character level 3, you always have Lesser Restoration prepared. You can cast each of these spells once per Long Rest without a spell slot.'
    ),
    CharacterEffects.gainAbility(Spells.CureWounds, null),
    CharacterEffects.gainAbility(CureWounds, null),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.gainAbility(Spells.LesserRestoration, null),
      CharacterEffects.gainAbility(LesserRestoration, null),
    ]),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** False Life, Healing Word\n- **Level 2:** Arcane Vigor, Prayer of Healing\n- **Level 3:** Aura of Vitality, Mass Healing Word\n- **Level 4:** Aura of Life, Aura of Purity\n- **Level 5:** Greater Restoration"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FalseLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FalseLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneVigor, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneVigor,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FalseLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FalseLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneVigor, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneVigor,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PrayerOfHealing, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PrayerOfHealing,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.MassHealingWord, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MassHealingWord,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.AuraOfPurity, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfPurity,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FalseLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FalseLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.HealingWord, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.HealingWord,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneVigor, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneVigor,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.MassHealingWord, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MassHealingWord,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FalseLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FalseLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.HealingWord, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.HealingWord,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneVigor, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneVigor,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PrayerOfHealing, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PrayerOfHealing,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfVitality, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfVitality,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MassHealingWord, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MassHealingWord,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.AuraOfPurity, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfPurity,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.HealingWord, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.HealingWord,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.PrayerOfHealing, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PrayerOfHealing,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfVitality, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfVitality,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MassHealingWord, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MassHealingWord,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfLife, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfLife,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.AuraOfPurity, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfPurity,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.GreaterRestoration, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GreaterRestoration,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const EverHospitable = Abilities.defineAbility('feat/mark-of-hospitality/ever-hospitable', {
  name: 'Ever Hospitable',
  effects: [
    CharacterEffects.descriptive(
      "When you make a Charisma (Persuasion) check or an ability check using Brewer's Supplies or Cook's Utensils, you can roll **1d4** and add the number rolled to the check."
    ),
  ],
  universal: false,
})

export const PurifyFoodAndDrink = Abilities.defineAbility('feat/mark-of-hospitality/purify-food-and-drink', {
  name: "Innkeeper's Magic: Purify Food and Drink",
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You cast Purify Food and Drink without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const UnseenServant = Abilities.defineAbility('feat/mark-of-hospitality/unseen-servant', {
  name: "Innkeeper's Magic: Unseen Servant",
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Unseen Servant without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const CalmEmotions = Abilities.defineAbility('feat/mark-of-hospitality/calm-emotions', {
  name: "Innkeeper's Magic: Calm Emotions",
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Calm Emotions without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfHospitality = Traits.defineTrait('feat/mark-of-hospitality', {
  name: 'Mark of Hospitality',
  description:
    "The mark of House Ghallanda, which provides food, shelter, and comfort. Ever Hospitable aids you when you make a Charisma (Persuasion) check or an ability check using Brewer's Supplies or Cook's Utensils. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(EverHospitable),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      "**Innkeeper's Magic:** You always have Purify Food and Drink and Unseen Servant prepared. From character level 3, you always have Calm Emotions prepared. You can cast each of these spells once per Long Rest without a spell slot."
    ),
    CharacterEffects.gainAbility(Spells.PurifyFoodAndDrink, null),
    CharacterEffects.gainAbility(Spells.UnseenServant, null),
    CharacterEffects.gainAbility(PurifyFoodAndDrink, null),
    CharacterEffects.gainAbility(UnseenServant, null),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.gainAbility(Spells.CalmEmotions, null),
      CharacterEffects.gainAbility(CalmEmotions, null),
    ]),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Goodberry, Sleep\n- **Level 2:** Aid, Enhance Ability\n- **Level 3:** Create Food and Water, Leomund's Tiny Hut\n- **Level 4:** Aura of Purity, Mordenkainen's Private Sanctum\n- **Level 5:** Hallow"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Goodberry, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Goodberry,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Sleep, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sleep,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LeomundsTinyHut, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LeomundsTinyHut,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.MordenkainensPrivateSanctum, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MordenkainensPrivateSanctum,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Sleep, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sleep,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CreateFoodAndWater, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CreateFoodAndWater,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.LeomundsTinyHut, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LeomundsTinyHut,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfPurity, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfPurity,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MordenkainensPrivateSanctum, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MordenkainensPrivateSanctum,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Hallow, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Hallow,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Goodberry, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Goodberry,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Sleep, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sleep,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.EnhanceAbility, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.EnhanceAbility,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LeomundsTinyHut, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LeomundsTinyHut,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.MordenkainensPrivateSanctum, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MordenkainensPrivateSanctum,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Hallow, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Hallow,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Sleep, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sleep,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CreateFoodAndWater, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CreateFoodAndWater,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.LeomundsTinyHut, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LeomundsTinyHut,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfPurity, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfPurity,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MordenkainensPrivateSanctum, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MordenkainensPrivateSanctum,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Hallow, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Hallow,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Goodberry, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Goodberry,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Aid, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Aid,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CreateFoodAndWater, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CreateFoodAndWater,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AuraOfPurity, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AuraOfPurity,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Hallow, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Hallow,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const ArtisansIntuition = Abilities.defineAbility('feat/mark-of-making/artisans-intuition', {
  name: "Artisan's Intuition",
  effects: [
    CharacterEffects.descriptive(
      "When you make an Intelligence (Arcana) check or an ability check using Artisan's Tools, you can roll **1d4** and add the number rolled to the check."
    ),
  ],
  universal: false,
})

export const MagicWeapon = Abilities.defineAbility('feat/mark-of-making/magic-weapon', {
  name: 'Spellsmith: Magic Weapon',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Magic Weapon without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfMaking = Traits.defineTrait('feat/mark-of-making', {
  name: 'Mark of Making',
  description:
    "The mark of House Cannith, which guides the hands of crafters. Artisan's Intuition aids you when you make an Intelligence (Arcana) check or an ability check using Artisan's Tools. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(ArtisansIntuition),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Spellsmith:** You know the Mending cantrip. You always have Magic Weapon prepared. You can cast it once per Long Rest without a spell slot.'
    ),
    CharacterEffects.gainAbility(Spells.Mending, null),
    CharacterEffects.gainAbility(Spells.MagicWeapon, null),
    CharacterEffects.gainAbility(MagicWeapon, null),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Identify, Tenser's Floating Disk\n- **Level 2:** Continual Flame, Spiritual Weapon\n- **Level 3:** Conjure Barrage, Elemental Weapon\n- **Level 4:** Fabricate, Stone Shape\n- **Level 5:** Creation"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Identify, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Identify,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.TensersFloatingDisk, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.TensersFloatingDisk,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureBarrage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureBarrage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ElementalWeapon, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ElementalWeapon,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Fabricate, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Fabricate,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Creation, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Creation,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Identify, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Identify,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.TensersFloatingDisk, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.TensersFloatingDisk,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.SpiritualWeapon, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SpiritualWeapon,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureBarrage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureBarrage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Fabricate, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Fabricate,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Creation, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Creation,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Identify, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Identify,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.TensersFloatingDisk, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.TensersFloatingDisk,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ContinualFlame, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ContinualFlame,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.SpiritualWeapon, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SpiritualWeapon,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureBarrage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureBarrage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Fabricate, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Fabricate,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.StoneShape, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.StoneShape,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Creation, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Creation,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Identify, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Identify,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.TensersFloatingDisk, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.TensersFloatingDisk,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ContinualFlame, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ContinualFlame,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.SpiritualWeapon, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SpiritualWeapon,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Fabricate, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Fabricate,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.StoneShape, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.StoneShape,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Creation, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Creation,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.SpiritualWeapon, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SpiritualWeapon,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureBarrage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureBarrage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ElementalWeapon, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ElementalWeapon,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const IntuitiveMotion = Abilities.defineAbility('feat/mark-of-passage/intuitive-motion', {
  name: 'Intuitive Motion',
  effects: [
    CharacterEffects.descriptive(
      'When you make a Strength (Athletics) or Dexterity (Acrobatics) check, you can roll **1d4** and add the number rolled to the check.'
    ),
  ],
  universal: false,
})

export const MistyStep = Abilities.defineAbility('feat/mark-of-passage/misty-step', {
  name: 'Magical Passage: Misty Step',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Misty Step without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfPassage = Traits.defineTrait('feat/mark-of-passage', {
  name: 'Mark of Passage',
  description:
    "The mark of House Orien, which speeds its bearer on their way. Your Speed increases by 5 feet. Intuitive Motion aids you when you make a Strength (Athletics) or Dexterity (Acrobatics) check. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(IntuitiveMotion),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Magical Passage:** You always have Misty Step prepared. You can cast it once per Long Rest without a spell slot.'
    ),
    CharacterEffects.gainAbility(Spells.MistyStep, null),
    CharacterEffects.gainAbility(MistyStep, null),
    CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Expeditious Retreat, Jump\n- **Level 2:** Find Steed, Pass without Trace\n- **Level 3:** Blink, Phantom Steed\n- **Level 4:** Dimension Door, Freedom of Movement\n- **Level 5:** Teleportation Circle"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ExpeditiousRetreat, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ExpeditiousRetreat,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Jump, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Jump,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FindSteed, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindSteed,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PassWithoutTrace, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PassWithoutTrace,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Blink, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Blink,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PhantomSteed, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PhantomSteed,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DimensionDoor, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DimensionDoor,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.TeleportationCircle, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.TeleportationCircle,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ExpeditiousRetreat, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ExpeditiousRetreat,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FindSteed, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindSteed,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Blink, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Blink,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PhantomSteed, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PhantomSteed,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DimensionDoor, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DimensionDoor,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.TeleportationCircle, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.TeleportationCircle,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ExpeditiousRetreat, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ExpeditiousRetreat,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Jump, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Jump,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.PassWithoutTrace, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PassWithoutTrace,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Blink, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Blink,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PhantomSteed, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PhantomSteed,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DimensionDoor, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DimensionDoor,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.FreedomOfMovement, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FreedomOfMovement,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.TeleportationCircle, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.TeleportationCircle,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ExpeditiousRetreat, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ExpeditiousRetreat,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FindSteed, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindSteed,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Blink, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Blink,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PhantomSteed, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PhantomSteed,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DimensionDoor, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DimensionDoor,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.TeleportationCircle, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.TeleportationCircle,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FindSteed, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FindSteed,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PassWithoutTrace, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PassWithoutTrace,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FreedomOfMovement, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FreedomOfMovement,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const GiftedScribe = Abilities.defineAbility('feat/mark-of-scribing/gifted-scribe', {
  name: 'Gifted Scribe',
  effects: [
    CharacterEffects.descriptive(
      "When you make an Intelligence (History) check or an ability check using Calligrapher's Supplies, you can roll **1d4** and add the number rolled to the check."
    ),
  ],
  universal: false,
})

export const ComprehendLanguages = Abilities.defineAbility('feat/mark-of-scribing/comprehend-languages', {
  name: "Scribe's Insight: Comprehend Languages",
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Comprehend Languages without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MagicMouth = Abilities.defineAbility('feat/mark-of-scribing/magic-mouth', {
  name: "Scribe's Insight: Magic Mouth",
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Magic Mouth without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Activity',
      annotation: '1 minute',
    }),
  ],
  universal: false,
})

export const MarkOfScribing = Traits.defineTrait('feat/mark-of-scribing', {
  name: 'Mark of Scribing',
  description:
    "The mark of House Sivis, which masters words and messages. Gifted Scribe aids you when you make an Intelligence (History) check or an ability check using Calligrapher's Supplies. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(GiftedScribe),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      "**Scribe's Insight:** You know the Message cantrip. You always have Comprehend Languages prepared. From character level 3, you always have Magic Mouth prepared. You can cast each of these spells once per Long Rest without a spell slot."
    ),
    CharacterEffects.gainAbility(Spells.Message, null),
    CharacterEffects.gainAbility(Spells.ComprehendLanguages, null),
    CharacterEffects.gainAbility(ComprehendLanguages, null),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.gainAbility(Spells.MagicMouth, null),
      CharacterEffects.gainAbility(MagicMouth, null),
    ]),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Command, Illusory Script\n- **Level 2:** Animal Messenger, Silence\n- **Level 3:** Sending, Tongues\n- **Level 4:** Arcane Eye, Confusion\n- **Level 5:** Dream"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.IllusoryScript, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.IllusoryScript,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AnimalMessenger, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AnimalMessenger,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneEye,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Confusion, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Confusion,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Dream, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Dream,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Command, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Command,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.IllusoryScript, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.IllusoryScript,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Silence, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Silence,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Sending, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sending,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Tongues, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Tongues,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneEye,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Dream, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Dream,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.IllusoryScript, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.IllusoryScript,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AnimalMessenger, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AnimalMessenger,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Silence, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Silence,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Sending, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sending,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Tongues, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Tongues,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneEye,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Confusion, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Confusion,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Dream, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Dream,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Command, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Command,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.IllusoryScript, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.IllusoryScript,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Sending, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sending,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Tongues, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Tongues,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArcaneEye,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Confusion, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Confusion,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Dream, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Dream,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Command, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Command,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AnimalMessenger, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AnimalMessenger,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Silence, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Silence,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const VigilantGuardian = Abilities.defineAbility('feat/mark-of-sentinel/vigilant-guardian', {
  name: 'Vigilant Guardian',
  resource: {
    size: ProficiencyBonus.variable,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: reactionUse,
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
        subject: {
          range: 5,
          targets: [ActionRelation.Ally, ActionRelation.Enemy],
        },
        requirement: 'You can see the creature that is hit.',
      },
      effects: [Actions.descriptive('You swap places with that creature, and the attack hits you instead.')],
    }),
  ],
  universal: false,
})

export const SentinelsIntuition = Abilities.defineAbility('feat/mark-of-sentinel/sentinels-intuition', {
  name: "Sentinel's Intuition",
  effects: [
    CharacterEffects.descriptive(
      'When you make a Wisdom (Insight or Perception) check, you can roll **1d4** and add the number rolled to the check.'
    ),
  ],
  universal: false,
})

export const Shield = Abilities.defineAbility('feat/mark-of-sentinel/shield', {
  name: "Guardian's Shield: Shield",
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Shield without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Reaction',
    }),
  ],
  universal: false,
})

export const MarkOfSentinel = Traits.defineTrait('feat/mark-of-sentinel', {
  name: 'Mark of Sentinel',
  description:
    "The mark of House Deneith, which shields others from harm. Vigilant Guardian lets you take a hit meant for a creature beside you. Sentinel's Intuition aids you when you make a Wisdom (Insight or Perception) check. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(SentinelsIntuition),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive("**Guardian's Shield:** You always have Shield prepared. You can cast it once per Long Rest without a spell slot."),
    CharacterEffects.gainAbility(Spells.Shield, null),
    CharacterEffects.gainAbility(Shield, null),
    CharacterEffects.gainAbility(VigilantGuardian),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Compelled Duel, Shield of Faith\n- **Level 2:** Warding Bond, Zone of Truth\n- **Level 3:** Counterspell, Protection from Energy\n- **Level 4:** Death Ward, Guardian of Faith\n- **Level 5:** Bigby's Hand"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CompelledDuel, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CompelledDuel,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Counterspell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Counterspell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BigbysHand, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BigbysHand,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CompelledDuel, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CompelledDuel,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ShieldOfFaith, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ShieldOfFaith,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.WardingBond, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.WardingBond,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ZoneOfTruth, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ZoneOfTruth,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Counterspell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Counterspell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DeathWard, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DeathWard,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.GuardianOfFaith, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GuardianOfFaith,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BigbysHand, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BigbysHand,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Counterspell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Counterspell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ProtectionFromEnergy,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.GuardianOfFaith, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GuardianOfFaith,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BigbysHand, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BigbysHand,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CompelledDuel, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CompelledDuel,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ShieldOfFaith, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ShieldOfFaith,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.WardingBond, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.WardingBond,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ZoneOfTruth, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ZoneOfTruth,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Counterspell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Counterspell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DeathWard, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DeathWard,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.GuardianOfFaith, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GuardianOfFaith,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.BigbysHand, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.BigbysHand,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.CompelledDuel, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.CompelledDuel,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ShieldOfFaith, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ShieldOfFaith,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.WardingBond, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.WardingBond,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ZoneOfTruth, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ZoneOfTruth,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DeathWard, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DeathWard,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.GuardianOfFaith, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GuardianOfFaith,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const CunningIntuition = Abilities.defineAbility('feat/mark-of-shadow/cunning-intuition', {
  name: 'Cunning Intuition',
  effects: [
    CharacterEffects.descriptive(
      'When you make a Dexterity (Stealth) or Charisma (Performance) check, you can roll **1d4** and add the number rolled to the check.'
    ),
  ],
  universal: false,
})

export const Invisibility = Abilities.defineAbility('feat/mark-of-shadow/invisibility', {
  name: 'Shape Shadows: Invisibility',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Invisibility without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfShadow = Traits.defineTrait('feat/mark-of-shadow', {
  name: 'Mark of Shadow',
  description:
    "The mark of Houses Phiarlan and Thuranni, which weaves illusion and concealment. Cunning Intuition aids you when you make a Dexterity (Stealth) or Charisma (Performance) check. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(CunningIntuition),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Shape Shadows:** You know the Minor Illusion cantrip. You always have Invisibility prepared. You can cast it once per Long Rest without a spell slot.'
    ),
    CharacterEffects.gainAbility(Spells.MinorIllusion, null),
    CharacterEffects.gainAbility(Spells.Invisibility, null),
    CharacterEffects.gainAbility(Invisibility, null),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Disguise Self, Silent Image\n- **Level 2:** Darkness, Pass without Trace\n- **Level 3:** Clairvoyance, Major Image\n- **Level 4:** Greater Invisibility, Hallucinatory Terrain\n- **Level 5:** Mislead"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DisguiseSelf, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DisguiseSelf,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.SilentImage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SilentImage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Darkness, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Darkness,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PassWithoutTrace, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PassWithoutTrace,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.MajorImage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MajorImage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.GreaterInvisibility, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GreaterInvisibility,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.HallucinatoryTerrain, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.HallucinatoryTerrain,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Mislead, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Mislead,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DisguiseSelf, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DisguiseSelf,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.SilentImage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SilentImage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Darkness, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Darkness,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Clairvoyance,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MajorImage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MajorImage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.GreaterInvisibility, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GreaterInvisibility,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Mislead, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Mislead,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DisguiseSelf, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DisguiseSelf,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.SilentImage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SilentImage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Darkness, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Darkness,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.PassWithoutTrace, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PassWithoutTrace,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Clairvoyance,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MajorImage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MajorImage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.GreaterInvisibility, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GreaterInvisibility,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.HallucinatoryTerrain, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.HallucinatoryTerrain,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Mislead, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Mislead,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.DisguiseSelf, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.DisguiseSelf,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.SilentImage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SilentImage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Darkness, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Darkness,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Clairvoyance,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MajorImage, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MajorImage,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.GreaterInvisibility, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GreaterInvisibility,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.HallucinatoryTerrain, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.HallucinatoryTerrain,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Mislead, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Mislead,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.PassWithoutTrace, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.PassWithoutTrace,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const WindwrightsIntuition = Abilities.defineAbility('feat/mark-of-storm/windwrights-intuition', {
  name: "Windwright's Intuition",
  effects: [
    CharacterEffects.descriptive(
      "When you make a Dexterity (Acrobatics) check or an ability check using Navigator's Tools, you can roll **1d4** and add the number rolled to the check."
    ),
  ],
  universal: false,
})

export const GustOfWind = Abilities.defineAbility('feat/mark-of-storm/gust-of-wind', {
  name: 'Storm Magic: Gust of Wind',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Gust of Wind without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfStorm = Traits.defineTrait('feat/mark-of-storm', {
  name: 'Mark of Storm',
  description:
    "The mark of House Lyrandar, which commands wind and weather. Windwright's Intuition aids you when you make a Dexterity (Acrobatics) check or an ability check using Navigator's Tools. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(WindwrightsIntuition),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Storm Magic:** You know the Thunderclap cantrip. From character level 3, you always have Gust of Wind prepared. You can cast it once per Long Rest without a spell slot.'
    ),
    CharacterEffects.gainAbility(Spells.Thunderclap, null),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.gainAbility(Spells.GustOfWind, null),
      CharacterEffects.gainAbility(GustOfWind, null),
    ]),
    CharacterEffects.descriptive("**Storm's Boon:** you have Resistance to **Lightning** damage."),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Feather Fall, Fog Cloud\n- **Level 2:** Levitate, Shatter\n- **Level 3:** Sleet Storm, Wind Wall\n- **Level 4:** Conjure Minor Elementals, Control Water\n- **Level 5:** Conjure Elemental"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FeatherFall, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FeatherFall,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.FogCloud, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FogCloud,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Levitate, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Levitate,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Shatter, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Shatter,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.SleetStorm, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SleetStorm,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.WindWall, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.WindWall,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureMinorElementals, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureMinorElementals,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureElemental, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureElemental,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FeatherFall, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FeatherFall,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Levitate, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Levitate,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Shatter, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Shatter,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FeatherFall, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FeatherFall,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.FogCloud, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FogCloud,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Levitate, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Levitate,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Shatter, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Shatter,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.SleetStorm, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SleetStorm,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.WindWall, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.WindWall,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureMinorElementals, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureMinorElementals,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ControlWater, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ControlWater,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureElemental, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureElemental,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.FeatherFall, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.FeatherFall,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Levitate, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Levitate,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Shatter, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Shatter,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.SleetStorm, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.SleetStorm,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureMinorElementals, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureMinorElementals,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.ControlWater, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ControlWater,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ConjureElemental, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ConjureElemental,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.WindWall, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.WindWall,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

export const WardersIntuition = Abilities.defineAbility('feat/mark-of-warding/warders-intuition', {
  name: "Warder's Intuition",
  effects: [
    CharacterEffects.descriptive(
      "When you make an Intelligence (Investigation) check or an ability check using Thieves' Tools, you can roll **1d4** and add the number rolled to the check."
    ),
  ],
  universal: false,
})

export const Alarm = Abilities.defineAbility('feat/mark-of-warding/alarm', {
  name: 'Wards and Seals: Alarm',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Alarm without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Activity',
      annotation: '1 minute',
    }),
  ],
  universal: false,
})

export const MageArmor = Abilities.defineAbility('feat/mark-of-warding/mage-armor', {
  name: 'Wards and Seals: Mage Armor',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Mage Armor without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const ArcaneLock = Abilities.defineAbility('feat/mark-of-warding/arcane-lock', {
  name: 'Wards and Seals: Arcane Lock',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You cast Arcane Lock without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: 'Action',
    }),
  ],
  universal: false,
})

export const MarkOfWarding = Traits.defineTrait('feat/mark-of-warding', {
  name: 'Mark of Warding',
  description:
    "The mark of House Kundarak, which guards and seals valuables. Warder's Intuition aids you when you make an Intelligence (Investigation) check or an ability check using Thieves' Tools. You can't have more than one Dragonmark feat.",
  tags: [Feat, DragonmarkFeat],
  prerequisites: [
    Expressions.not(
      Expressions.or([
        Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
        Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
      ])
    ),
  ],
  effects: [
    CharacterEffects.gainAbility(WardersIntuition),
    CharacterEffects.gainCharacterOption(SelectDragonmarkSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Wards and Seals:** You always have Alarm and Mage Armor prepared. From character level 3, you always have Arcane Lock prepared. You can cast each of these spells once per Long Rest without a spell slot.'
    ),
    CharacterEffects.gainAbility(Spells.Alarm, null),
    CharacterEffects.gainAbility(Spells.MageArmor, null),
    CharacterEffects.gainAbility(Alarm, null),
    CharacterEffects.gainAbility(MageArmor, null),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.gainAbility(Spells.ArcaneLock, null),
      CharacterEffects.gainAbility(ArcaneLock, null),
    ]),
    CharacterEffects.descriptive(
      "**Spells of the Mark:** if you have the Spellcasting or Pact Magic feature, these spells are added to that feature's spell list.\n\n- **Level 1:** Armor of Agathys, Sanctuary\n- **Level 2:** Knock, Nystul's Magic Aura\n- **Level 3:** Glyph of Warding, Magic Circle\n- **Level 4:** Leomund's Secret Chest, Mordenkainen's Faithful Hound\n- **Level 5:** Antilife Shell"
    ),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArmorOfAgathys, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArmorOfAgathys,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Knock, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Knock,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.NystulsMagicAura, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.NystulsMagicAura,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LeomundsSecretChest, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LeomundsSecretChest,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MordenkainensFaithfulHound, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MordenkainensFaithfulHound,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:cleric/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AntilifeShell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AntilifeShell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Cleric.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArmorOfAgathys, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArmorOfAgathys,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Sanctuary, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sanctuary,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-3' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Knock, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Knock,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.NystulsMagicAura, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.NystulsMagicAura,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.GlyphOfWarding, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GlyphOfWarding,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MagicCircle, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MagicCircle,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:druid/level-7' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LeomundsSecretChest, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LeomundsSecretChest,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MordenkainensFaithfulHound, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MordenkainensFaithfulHound,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Druid.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArmorOfAgathys, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArmorOfAgathys,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Sanctuary, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sanctuary,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Knock, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Knock,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.NystulsMagicAura, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.NystulsMagicAura,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.GlyphOfWarding, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GlyphOfWarding,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LeomundsSecretChest, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LeomundsSecretChest,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MordenkainensFaithfulHound, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MordenkainensFaithfulHound,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:paladin/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AntilifeShell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AntilifeShell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Paladin.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArmorOfAgathys, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArmorOfAgathys,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Sanctuary, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sanctuary,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-5' as TraitReference), [
      CharacterEffects.gainAbility(Spells.Knock, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Knock,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.NystulsMagicAura, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.NystulsMagicAura,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.GlyphOfWarding, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.GlyphOfWarding,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MagicCircle, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MagicCircle,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-13' as TraitReference), [
      CharacterEffects.gainAbility(Spells.LeomundsSecretChest, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.LeomundsSecretChest,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.MordenkainensFaithfulHound, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.MordenkainensFaithfulHound,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:ranger/level-17' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AntilifeShell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AntilifeShell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Ranger.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-1' as TraitReference), [
      CharacterEffects.gainAbility(Spells.ArmorOfAgathys, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.ArmorOfAgathys,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
      CharacterEffects.gainAbility(Spells.Sanctuary, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.Sanctuary,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite('trait:wizard/level-9' as TraitReference), [
      CharacterEffects.gainAbility(Spells.AntilifeShell, PreparedSpellLoadout),
      CharacterEffects.modifyAbility(
        Spells.AntilifeShell,
        Attributes.modifier(
          Patches.patch<Ability>({
            tags: Patches.concatenate([Wizard.id]),
          }) as Patch<AbilityPatchProps>
        )
      ),
    ]),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// General feats

export const MarkOfInspiration = Abilities.defineAbility('feat/greater-aberrant-mark/mark-of-inspiration', {
  name: 'Mark of Inspiration',
  resource: {
    size: ProficiencyBonus.variable,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'When you cast a cantrip, you can expend and roll one or two of your Hit Point Dice. You gain Temporary Hit Points equal to the number rolled plus your Constitution modifier, and one other creature of your choice within 30 feet of you takes Force damage equal to the number rolled.',
      class: ActionClass.Free,
      annotation: '1 or 2 Hit Point Dice',
    }),
  ],
  universal: false,
})

export const GreaterAberrantMark = Traits.defineTrait('feat/greater-aberrant-mark', {
  name: 'Greater Aberrant Mark',
  description:
    'Aberrant Fortitude adds 1d6 instead of 1d4, and you regain its use when you finish a Short or Long Rest. You can also turn your vitality against others with Mark of Inspiration.',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(AberrantDragonmark)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-aberrant-mark/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatConstitutionPlusOne],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      AberrantFortitude,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              class: ActionClass.Reaction,
              costs: reactionUse,
              trigger: {
                event: TriggerEvent.FailsTest,
                tests: [SavingThrow],
                requirement: 'It is a Constitution saving throw.',
              },
              effects: [
                Actions.modify(ModifyTarget.Roll, RandomExpressions.dice(1, 6)),
                Actions.descriptive('This can turn the failure into a success.'),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.modifyResourcePool(
      AberrantFortitude.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          refresh: Patches.set([
            {
              period: GameTimeUnit.ShortRest,
              amount: RelativeAmount.All,
            },
            {
              period: GameTimeUnit.LongRest,
              amount: RelativeAmount.All,
            },
          ]),
        })
      )
    ),
    CharacterEffects.gainAbility(MarkOfInspiration),
  ],
})

export const GreaterMarkOfDetection = Traits.defineTrait('feat/greater-mark-of-detection', {
  name: 'Greater Mark of Detection',
  description:
    'Deductive Intuition adds 1d6 instead of 1d4. When you cast See Invisibility with Magical Detection, one creature you can see within 30 feet of yourself can share its benefits.',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfDetection)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-detection/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      DeductiveIntuition,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'When you make an Intelligence (Investigation) or Wisdom (Insight) check, you can roll **1d6** and add the number rolled to the check.'
            ),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      SeeInvisibility,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "You can choose one creature you can see within **30 feet** of yourself, which also gains the spell's benefits for its duration."
            ),
          ]),
        })
      )
    ),
  ],
})

export const GreaterMarkOfFinding = Traits.defineTrait('feat/greater-mark-of-finding', {
  name: 'Greater Mark of Finding',
  description:
    "Hunter's Intuition adds 1d6 instead of 1d4. When you cast Hunter's Mark with Finder's Magic, its range is doubled, and you can keep the target from benefiting from the Invisible condition.",
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfFinding)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-finding/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      HuntersIntuition,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'When you make a Wisdom (Perception or Survival) check, you can roll **1d6** and add the number rolled to the check.'
            ),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      HuntersMark,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              "The spell's range is **doubled**, and you can keep the target from benefiting from the Invisible condition for the duration."
            ),
          ]),
        })
      )
    ),
  ],
})

export const SubdueAnimal = Abilities.defineAbility('feat/greater-mark-of-handling/subdue-animal', {
  name: 'Subdue Animal',
  resource: {
    size: ProficiencyBonus.variable,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'The target must be a Beast or Monstrosity you can see.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.test({
              offense: WisdomSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Frightened, {
                    duration: Spells.untilStartOfYourNextTurn,
                  }),
                ],
              },
            }),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const GreaterMarkOfHandling = Traits.defineTrait('feat/greater-mark-of-handling', {
  name: 'Greater Mark of Handling',
  description: 'Wild Intuition adds 1d6 instead of 1d4. Subdue Animal can leave a Beast or Monstrosity Frightened of you.',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfHandling)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-handling/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      WildIntuition,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'When you make an Intelligence (Nature) or Wisdom (Animal Handling) check, you can roll **1d6** and add the number rolled to the check.'
            ),
          ]),
        })
      )
    ),
    CharacterEffects.descriptive(
      '**Improved Handling:** while you are mounted, immediately after you hit a target within 5 feet of your mount with a melee attack roll, your mount can take a **Reaction** to move up to its Speed or to take the Attack action to make one attack only (your choice).'
    ),
    CharacterEffects.gainAbility(SubdueAnimal),
  ],
})

export const GreaterMarkOfHealing = Traits.defineTrait('feat/greater-mark-of-healing', {
  name: 'Greater Mark of Healing',
  description:
    'Medical Intuition adds 1d6 instead of 1d4. You can cast Cure Wounds with Healing Touch a number of times equal to your Proficiency Bonus per Long Rest, instead of once.',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfHealing)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-healing/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      MedicalIntuition,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'When you make a Wisdom (Medicine) check or an ability check using a Herbalism Kit, you can roll **1d6** and add the number rolled to the check.'
            ),
          ]),
        })
      )
    ),
    CharacterEffects.modifyResourcePool(
      CureWounds.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.set(ProficiencyBonus.variable),
        })
      )
    ),
    CharacterEffects.descriptive(
      '**Improved Healing:** when you roll dice for the Hit Points Cure Wounds restores, you can treat any 1 or 2 as a **3**.'
    ),
  ],
})

export const InspiredHospitalityIntelligence = Abilities.defineAbility('feat/greater-mark-of-hospitality/inspired-hospitality/intelligence', {
  name: 'Inspired Hospitality',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You modify Purify Food and Drink as you cast it, replacing its normal effect.',
      class: ActionClass.Free,
      annotation: 'as you cast Purify Food and Drink',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          count: Maths.Infinity,
          targets: Spells.AnyCreature,
          effects: [
            Actions.descriptive('Its Exhaustion level is reduced by 1.'),
            Actions.gainResource(
              TemporaryHitPointResourcePool,
              NumericExpressions.sum([ProficiencyBonus.variable, PlayerCharacteristics.IntelligenceModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const GreaterMarkOfHospitalityIntelligence = Traits.defineTrait('feat/greater-mark-of-hospitality/intelligence', {
  name: 'Intelligence',
  description: 'The Temporary Hit Points from Inspired Hospitality use your Intelligence modifier.',
  effects: [CharacterEffects.gainAbility(InspiredHospitalityIntelligence)],
})

export const InspiredHospitalityWisdom = Abilities.defineAbility('feat/greater-mark-of-hospitality/inspired-hospitality/wisdom', {
  name: 'Inspired Hospitality',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You modify Purify Food and Drink as you cast it, replacing its normal effect.',
      class: ActionClass.Free,
      annotation: 'as you cast Purify Food and Drink',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          count: Maths.Infinity,
          targets: Spells.AnyCreature,
          effects: [
            Actions.descriptive('Its Exhaustion level is reduced by 1.'),
            Actions.gainResource(
              TemporaryHitPointResourcePool,
              NumericExpressions.sum([ProficiencyBonus.variable, PlayerCharacteristics.WisdomModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const GreaterMarkOfHospitalityWisdom = Traits.defineTrait('feat/greater-mark-of-hospitality/wisdom', {
  name: 'Wisdom',
  description: 'The Temporary Hit Points from Inspired Hospitality use your Wisdom modifier.',
  effects: [CharacterEffects.gainAbility(InspiredHospitalityWisdom)],
})

export const InspiredHospitalityCharisma = Abilities.defineAbility('feat/greater-mark-of-hospitality/inspired-hospitality/charisma', {
  name: 'Inspired Hospitality',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You modify Purify Food and Drink as you cast it, replacing its normal effect.',
      class: ActionClass.Free,
      annotation: 'as you cast Purify Food and Drink',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          count: Maths.Infinity,
          targets: Spells.AnyCreature,
          effects: [
            Actions.descriptive('Its Exhaustion level is reduced by 1.'),
            Actions.gainResource(
              TemporaryHitPointResourcePool,
              NumericExpressions.sum([ProficiencyBonus.variable, PlayerCharacteristics.CharismaModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const GreaterMarkOfHospitalityCharisma = Traits.defineTrait('feat/greater-mark-of-hospitality/charisma', {
  name: 'Charisma',
  description: 'The Temporary Hit Points from Inspired Hospitality use your Charisma modifier.',
  effects: [CharacterEffects.gainAbility(InspiredHospitalityCharisma)],
})

export const SelectInspiredHospitalityAbility = CharacterOptions.selectTraitOption('feat/greater-mark-of-hospitality/select-ability', {
  name: 'Inspired Hospitality',
  filter: {
    specificOptions: [GreaterMarkOfHospitalityIntelligence, GreaterMarkOfHospitalityWisdom, GreaterMarkOfHospitalityCharisma],
  },
})

export const GreaterMarkOfHospitality = Traits.defineTrait('feat/greater-mark-of-hospitality', {
  name: 'Greater Mark of Hospitality',
  description:
    'Ever Hospitable adds 1d6 instead of 1d4. Inspired Hospitality lets your Purify Food and Drink reduce the Exhaustion of those around you and give them Temporary Hit Points.',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfHospitality)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-hospitality/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      EverHospitable,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              "When you make a Charisma (Persuasion) check or an ability check using Brewer's Supplies or Cook's Utensils, you can roll **1d6** and add the number rolled to the check."
            ),
          ]),
        })
      )
    ),
    CharacterEffects.gainCharacterOption(SelectInspiredHospitalityAbility),
  ],
})

export const GreaterMarkOfMaking = Traits.defineTrait('feat/greater-mark-of-making', {
  name: 'Greater Mark of Making',
  description: "Artisan's Intuition adds 1d6 instead of 1d4. When you cast Magic Weapon with Spellsmith, you cast it as its level 3 version.",
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfMaking)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-making/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      ArtisansIntuition,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              "When you make an Intelligence (Arcana) check or an ability check using Artisan's Tools, you can roll **1d6** and add the number rolled to the check."
            ),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      MagicWeapon,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([CharacterEffects.descriptive('You cast the spell as its **level 3** version.')]),
        })
      )
    ),
  ],
})

export const GreaterMarkOfPassage = Traits.defineTrait('feat/greater-mark-of-passage', {
  name: 'Greater Mark of Passage',
  description:
    'Intuitive Motion adds 1d6 instead of 1d4. When you cast Misty Step with Magical Passage, up to two willing creatures can also teleport up to 30 feet as a Reaction.',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfPassage)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-passage/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      IntuitiveMotion,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'When you make a Strength (Athletics) or Dexterity (Acrobatics) check, you can roll **1d6** and add the number rolled to the check.'
            ),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      MistyStep,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              'Before you teleport, you can choose up to **two** willing creatures you can see within 30 feet of yourself. Each can then take a **Reaction** to teleport up to 30 feet to an unoccupied space it can see.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const InspiredScribing = Abilities.defineAbility('feat/greater-mark-of-scribing/inspired-scribing', {
  name: 'Inspired Scribing',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You modify Comprehend Languages as you cast it. The targets must be willing, and you must be able to see them.',
      class: ActionClass.Free,
      annotation: 'as you cast Comprehend Languages',
      effects: [
        Actions.select({
          range: 30,
          count: 3,
          effects: [
            Actions.condition('Inspired Scribing', {
              duration: ActionDurations.hours(1),
              effects: [
                CharacterEffects.descriptive('It has the benefits of your Comprehend Languages spell.'),
                CharacterEffects.descriptive(
                  'It, you, and the other targets can communicate telepathically with each other while within **1 mile** of each other.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const GreaterMarkOfScribing = Traits.defineTrait('feat/greater-mark-of-scribing', {
  name: 'Greater Mark of Scribing',
  description:
    'Gifted Scribe adds 1d6 instead of 1d4. Inspired Scribing extends Comprehend Languages to up to three others and links you telepathically.',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfScribing)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-scribing/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      GiftedScribe,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              "When you make an Intelligence (History) check or an ability check using Calligrapher's Supplies, you can roll **1d6** and add the number rolled to the check."
            ),
          ]),
        })
      )
    ),
    CharacterEffects.gainAbility(InspiredScribing),
  ],
})

export const GreaterMarkOfSentinel = Traits.defineTrait('feat/greater-mark-of-sentinel', {
  name: 'Greater Mark of Sentinel',
  description:
    "Sentinel's Intuition adds 1d6 instead of 1d4. When you use Vigilant Guardian, you can also make one attack with a weapon or an Unarmed Strike.",
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfSentinel)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-sentinel/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      SentinelsIntuition,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'When you make a Wisdom (Insight or Perception) check, you can roll **1d6** and add the number rolled to the check.'
            ),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      VigilantGuardian,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive('You can also make one attack with a weapon or an Unarmed Strike as part of the same Reaction.'),
          ]),
        })
      )
    ),
  ],
})

export const GreaterMarkOfShadow = Traits.defineTrait('feat/greater-mark-of-shadow', {
  name: 'Greater Mark of Shadow',
  description: 'Cunning Intuition adds 1d6 instead of 1d4. When you cast Invisibility with Shape Shadows, you cast it as its level 3 version.',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfShadow)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-shadow/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      CunningIntuition,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'When you make a Dexterity (Stealth) or Charisma (Performance) check, you can roll **1d6** and add the number rolled to the check.'
            ),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      Invisibility,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([CharacterEffects.descriptive('You cast the spell as its **level 3** version.')]),
        })
      )
    ),
  ],
})

export const GreaterMarkOfStorm = Traits.defineTrait('feat/greater-mark-of-storm', {
  name: 'Greater Mark of Storm',
  description:
    "Windwright's Intuition adds 1d6 instead of 1d4. When you cast Gust of Wind with Storm Magic, you also gain a Fly Speed of 60 feet for its duration.",
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfStorm)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-storm/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      WindwrightsIntuition,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              "When you make a Dexterity (Acrobatics) check or an ability check using Navigator's Tools, you can roll **1d6** and add the number rolled to the check."
            ),
          ]),
        })
      )
    ),
    CharacterEffects.modifyAbility(
      GustOfWind,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([CharacterEffects.descriptive("You also gain a **Fly Speed** of 60 feet for the spell's duration.")]),
        })
      )
    ),
  ],
})

export const ImprovedWarding = Abilities.defineAbility('feat/greater-mark-of-warding/improved-warding', {
  name: 'Improved Warding',
  resource: {
    size: ProficiencyBonus.variable,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: reactionUse,
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.Attacks,
        subject: {
          targets: [ActionRelation.Ally, ActionRelation.Enemy],
        },
        requirement: 'The target of the attack is you or a creature you can see within 30 feet of yourself.',
      },
      effects: [Actions.descriptive('The attack roll has Disadvantage.')],
    }),
  ],
  universal: false,
})

export const GreaterMarkOfWarding = Traits.defineTrait('feat/greater-mark-of-warding', {
  name: 'Greater Mark of Warding',
  description:
    "Warder's Intuition adds 1d6 instead of 1d4. Improved Warding lets you impose Disadvantage on attacks against you and creatures near you.",
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(MarkOfWarding)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/greater-mark-of-warding/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatConstitutionPlusOne,
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.modifyAbility(
      WardersIntuition,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              "When you make an Intelligence (Investigation) check or an ability check using Thieves' Tools, you can roll **1d6** and add the number rolled to the check."
            ),
          ]),
        })
      )
    ),
    CharacterEffects.gainAbility(ImprovedWarding),
  ],
})

export const PotentDragonmarkConstitution = Traits.defineTrait('feat/potent-dragonmark/constitution', {
  name: 'Constitution +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Traits.traitPrerequisite(AberrantDragonmark), Expressions.lessThan(PlayerCharacteristics.Constitution.variable, 20)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1)))],
})

export const PotentDragonmarkIntelligence = Traits.defineTrait('feat/potent-dragonmark/intelligence', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [
    Traits.traitPrerequisite(DragonmarkSpellcastingAbilityIntelligence),
    Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, 20),
  ],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1)))],
})

export const PotentDragonmarkWisdom = Traits.defineTrait('feat/potent-dragonmark/wisdom', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Traits.traitPrerequisite(DragonmarkSpellcastingAbilityWisdom), Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, 20)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1)))],
})

export const PotentDragonmarkCharisma = Traits.defineTrait('feat/potent-dragonmark/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Traits.traitPrerequisite(DragonmarkSpellcastingAbilityCharisma), Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20)],
  effects: [CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1)))],
})

export const SelectPotentDragonmarkAbilityScore = CharacterOptions.selectTraitOption('feat/potent-dragonmark/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [PotentDragonmarkConstitution, PotentDragonmarkIntelligence, PotentDragonmarkWisdom, PotentDragonmarkCharisma],
  },
})

export const DragonmarkSpellSlot = ResourcePools.defineResourcePool('feat/potent-dragonmark/spell-slot', {
  name: 'Dragonmark Spell Slot',
  description:
    "The slot's level is half your level (rounded up), to a maximum of level 5. It can cast only spells you have prepared because of your Dragonmark feat or Potent Dragonmark.",
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.ShortRest,
      amount: RelativeAmount.All,
    },
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const PotentDragonmark = Traits.defineTrait('feat/potent-dragonmark', {
  name: 'Potent Dragonmark',
  description: 'Increase the spellcasting ability score your Dragonmark feat uses by 1, to a maximum of 20.',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Traits.traitPrerequisite('trait:feat/aberrant-dragonmark' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-detection' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-finding' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-handling' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-healing' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-hospitality' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-making' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-passage' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-scribing' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-sentinel' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-shadow' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-storm' as TraitReference),
      Traits.traitPrerequisite('trait:feat/mark-of-warding' as TraitReference),
    ]),
  ],
  effects: [
    CharacterEffects.gainCharacterOption(SelectPotentDragonmarkAbilityScore),
    CharacterEffects.descriptive('**Dragonmark Preparation:** you always have the spells on your Spells of the Mark list (if any) prepared.'),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfDetection), [
      CharacterEffects.gainAbility(Spells.DetectEvilAndGood, null),
      CharacterEffects.gainAbility(Spells.Identify, null),
      CharacterEffects.gainAbility(Spells.DetectThoughts, null),
      CharacterEffects.gainAbility(Spells.FindTraps, null),
      CharacterEffects.gainAbility(Spells.Clairvoyance, null),
      CharacterEffects.gainAbility(Spells.Nondetection, null),
      CharacterEffects.gainAbility(Spells.ArcaneEye, null),
      CharacterEffects.gainAbility(Spells.DivinationSpell, null),
      CharacterEffects.gainAbility(Spells.LegendLore, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfFinding), [
      CharacterEffects.gainAbility(Spells.FaerieFire, null),
      CharacterEffects.gainAbility(Spells.Longstrider, null),
      CharacterEffects.gainAbility(Spells.LocateAnimalsOrPlants, null),
      CharacterEffects.gainAbility(Spells.MindSpike, null),
      CharacterEffects.gainAbility(Spells.Clairvoyance, null),
      CharacterEffects.gainAbility(Spells.SpeakWithPlants, null),
      CharacterEffects.gainAbility(Spells.DivinationSpell, null),
      CharacterEffects.gainAbility(Spells.LocateCreature, null),
      CharacterEffects.gainAbility(Spells.CommuneWithNature, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfHandling), [
      CharacterEffects.gainAbility(Spells.Command, null),
      CharacterEffects.gainAbility(Spells.FindFamiliar, null),
      CharacterEffects.gainAbility(Spells.BeastSense, null),
      CharacterEffects.gainAbility(Spells.CalmEmotions, null),
      CharacterEffects.gainAbility(Spells.BeaconOfHope, null),
      CharacterEffects.gainAbility(Spells.ConjureAnimals, null),
      CharacterEffects.gainAbility(Spells.AuraOfLife, null),
      CharacterEffects.gainAbility(Spells.DominateBeast, null),
      CharacterEffects.gainAbility(Spells.Awaken, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfHealing), [
      CharacterEffects.gainAbility(Spells.FalseLife, null),
      CharacterEffects.gainAbility(Spells.HealingWord, null),
      CharacterEffects.gainAbility(Spells.ArcaneVigor, null),
      CharacterEffects.gainAbility(Spells.PrayerOfHealing, null),
      CharacterEffects.gainAbility(Spells.AuraOfVitality, null),
      CharacterEffects.gainAbility(Spells.MassHealingWord, null),
      CharacterEffects.gainAbility(Spells.AuraOfLife, null),
      CharacterEffects.gainAbility(Spells.AuraOfPurity, null),
      CharacterEffects.gainAbility(Spells.GreaterRestoration, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfHospitality), [
      CharacterEffects.gainAbility(Spells.Goodberry, null),
      CharacterEffects.gainAbility(Spells.Sleep, null),
      CharacterEffects.gainAbility(Spells.Aid, null),
      CharacterEffects.gainAbility(Spells.EnhanceAbility, null),
      CharacterEffects.gainAbility(Spells.CreateFoodAndWater, null),
      CharacterEffects.gainAbility(Spells.LeomundsTinyHut, null),
      CharacterEffects.gainAbility(Spells.AuraOfPurity, null),
      CharacterEffects.gainAbility(Spells.MordenkainensPrivateSanctum, null),
      CharacterEffects.gainAbility(Spells.Hallow, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfMaking), [
      CharacterEffects.gainAbility(Spells.Identify, null),
      CharacterEffects.gainAbility(Spells.TensersFloatingDisk, null),
      CharacterEffects.gainAbility(Spells.ContinualFlame, null),
      CharacterEffects.gainAbility(Spells.SpiritualWeapon, null),
      CharacterEffects.gainAbility(Spells.ConjureBarrage, null),
      CharacterEffects.gainAbility(Spells.ElementalWeapon, null),
      CharacterEffects.gainAbility(Spells.Fabricate, null),
      CharacterEffects.gainAbility(Spells.StoneShape, null),
      CharacterEffects.gainAbility(Spells.Creation, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfPassage), [
      CharacterEffects.gainAbility(Spells.ExpeditiousRetreat, null),
      CharacterEffects.gainAbility(Spells.Jump, null),
      CharacterEffects.gainAbility(Spells.FindSteed, null),
      CharacterEffects.gainAbility(Spells.PassWithoutTrace, null),
      CharacterEffects.gainAbility(Spells.Blink, null),
      CharacterEffects.gainAbility(Spells.PhantomSteed, null),
      CharacterEffects.gainAbility(Spells.DimensionDoor, null),
      CharacterEffects.gainAbility(Spells.FreedomOfMovement, null),
      CharacterEffects.gainAbility(Spells.TeleportationCircle, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfScribing), [
      CharacterEffects.gainAbility(Spells.Command, null),
      CharacterEffects.gainAbility(Spells.IllusoryScript, null),
      CharacterEffects.gainAbility(Spells.AnimalMessenger, null),
      CharacterEffects.gainAbility(Spells.Silence, null),
      CharacterEffects.gainAbility(Spells.Sending, null),
      CharacterEffects.gainAbility(Spells.Tongues, null),
      CharacterEffects.gainAbility(Spells.ArcaneEye, null),
      CharacterEffects.gainAbility(Spells.Confusion, null),
      CharacterEffects.gainAbility(Spells.Dream, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfSentinel), [
      CharacterEffects.gainAbility(Spells.CompelledDuel, null),
      CharacterEffects.gainAbility(Spells.ShieldOfFaith, null),
      CharacterEffects.gainAbility(Spells.WardingBond, null),
      CharacterEffects.gainAbility(Spells.ZoneOfTruth, null),
      CharacterEffects.gainAbility(Spells.Counterspell, null),
      CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, null),
      CharacterEffects.gainAbility(Spells.DeathWard, null),
      CharacterEffects.gainAbility(Spells.GuardianOfFaith, null),
      CharacterEffects.gainAbility(Spells.BigbysHand, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfShadow), [
      CharacterEffects.gainAbility(Spells.DisguiseSelf, null),
      CharacterEffects.gainAbility(Spells.SilentImage, null),
      CharacterEffects.gainAbility(Spells.Darkness, null),
      CharacterEffects.gainAbility(Spells.PassWithoutTrace, null),
      CharacterEffects.gainAbility(Spells.Clairvoyance, null),
      CharacterEffects.gainAbility(Spells.MajorImage, null),
      CharacterEffects.gainAbility(Spells.GreaterInvisibility, null),
      CharacterEffects.gainAbility(Spells.HallucinatoryTerrain, null),
      CharacterEffects.gainAbility(Spells.Mislead, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfStorm), [
      CharacterEffects.gainAbility(Spells.FeatherFall, null),
      CharacterEffects.gainAbility(Spells.FogCloud, null),
      CharacterEffects.gainAbility(Spells.Levitate, null),
      CharacterEffects.gainAbility(Spells.Shatter, null),
      CharacterEffects.gainAbility(Spells.SleetStorm, null),
      CharacterEffects.gainAbility(Spells.WindWall, null),
      CharacterEffects.gainAbility(Spells.ConjureMinorElementals, null),
      CharacterEffects.gainAbility(Spells.ControlWater, null),
      CharacterEffects.gainAbility(Spells.ConjureElemental, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(MarkOfWarding), [
      CharacterEffects.gainAbility(Spells.ArmorOfAgathys, null),
      CharacterEffects.gainAbility(Spells.Sanctuary, null),
      CharacterEffects.gainAbility(Spells.Knock, null),
      CharacterEffects.gainAbility(Spells.NystulsMagicAura, null),
      CharacterEffects.gainAbility(Spells.GlyphOfWarding, null),
      CharacterEffects.gainAbility(Spells.MagicCircle, null),
      CharacterEffects.gainAbility(Spells.LeomundsSecretChest, null),
      CharacterEffects.gainAbility(Spells.MordenkainensFaithfulHound, null),
      CharacterEffects.gainAbility(Spells.AntilifeShell, null),
    ]),
    CharacterEffects.descriptive(
      '**Dragonmark Spellcasting:** you have one extra spell slot, of a level equal to **half your level** (rounded up, maximum 5), which you regain when you finish a Short or Long Rest. You can use it to cast only a spell you have prepared because of your Dragonmark feat or Dragonmark Preparation.'
    ),
    CharacterEffects.gainResourcePool(DragonmarkSpellSlot),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Epic Boon

export const SelectSiberysSpell = CharacterOptions.selectAbilityOption('feat/boon-of-siberys/select-spell', {
  name: 'Aberrant Magic',
  filter: {
    specificOptions: [
      Spells.BurningHands,
      Spells.CharmPerson,
      Spells.ChromaticOrb,
      Spells.ColorSpray,
      Spells.ComprehendLanguages,
      Spells.DetectMagic,
      Spells.DisguiseSelf,
      Spells.ExpeditiousRetreat,
      Spells.FalseLife,
      Spells.FeatherFall,
      Spells.FogCloud,
      Spells.Grease,
      Spells.IceKnife,
      Spells.Jump,
      Spells.MageArmor,
      Spells.MagicMissile,
      Spells.RayOfSickness,
      Spells.Shield,
      Spells.SilentImage,
      Spells.Sleep,
      Spells.Thunderwave,
      Spells.WitchBolt,
      Spells.AlterSelf,
      Spells.ArcaneVigor,
      Spells.BlindnessDeafness,
      Spells.Blur,
      Spells.CloudOfDaggers,
      Spells.CrownOfMadness,
      Spells.Darkness,
      Spells.Darkvision,
      Spells.DetectThoughts,
      Spells.DragonsBreath,
      Spells.EnhanceAbility,
      Spells.EnlargeReduce,
      Spells.FlameBlade,
      Spells.FlamingSphere,
      Spells.GustOfWind,
      Spells.HoldPerson,
      Spells.Invisibility,
      Spells.Knock,
      Spells.Levitate,
      Spells.MagicWeapon,
      Spells.MindSpike,
      Spells.MirrorImage,
      Spells.MistyStep,
      Spells.PhantasmalForce,
      Spells.ScorchingRay,
      Spells.SeeInvisibility,
      Spells.Shatter,
      Spells.SpiderClimb,
      Spells.Suggestion,
      Spells.Web,
      Spells.Blink,
      Spells.Clairvoyance,
      Spells.Counterspell,
      Spells.Daylight,
      Spells.DispelMagic,
      Spells.Fear,
      Spells.Fireball,
      Spells.Fly,
      Spells.GaseousForm,
      Spells.Haste,
      Spells.HypnoticPattern,
      Spells.LightningBolt,
      Spells.MajorImage,
      Spells.ProtectionFromEnergy,
      Spells.SleetStorm,
      Spells.Slow,
      Spells.StinkingCloud,
      Spells.Tongues,
      Spells.VampiricTouch,
      Spells.WaterBreathing,
      Spells.WaterWalk,
      Spells.Banishment,
      Spells.Blight,
      Spells.CharmMonster,
      Spells.Confusion,
      Spells.DimensionDoor,
      Spells.DominateBeast,
      Spells.FireShield,
      Spells.GreaterInvisibility,
      Spells.IceStorm,
      Spells.Polymorph,
      Spells.Stoneskin,
      Spells.VitriolicSphere,
      Spells.WallOfFire,
      Spells.AnimateObjects,
      Spells.BigbysHand,
      Spells.Cloudkill,
      Spells.ConeOfCold,
      Spells.Creation,
      Spells.DominatePerson,
      Spells.HoldMonster,
      Spells.InsectPlague,
      Spells.Seeming,
      Spells.SynapticStatic,
      Spells.Telekinesis,
      Spells.TeleportationCircle,
      Spells.WallOfStone,
      Spells.ArcaneGate,
      Spells.ChainLightning,
      Spells.CircleOfDeath,
      Spells.Disintegrate,
      Spells.Eyebite,
      Spells.FleshToStone,
      Spells.GlobeOfInvulnerability,
      Spells.HeroesFeast,
      Spells.MassSuggestion,
      Spells.MoveEarth,
      Spells.OtilukesFreezingSphere,
      Spells.Sunbeam,
      Spells.TrueSeeing,
      Spells.DelayedBlastFireball,
      Spells.Etherealness,
      Spells.FingerOfDeath,
      Spells.FireStorm,
      Spells.PlaneShift,
      Spells.PrismaticSpray,
      Spells.ProjectImage,
      Spells.Regenerate,
      Spells.ReverseGravity,
      Spells.Symbol,
      Spells.Teleport,
      Spells.AnimalShapes,
      Spells.ControlWeather,
      Spells.Demiplane,
      Spells.DominateMonster,
      Spells.Earthquake,
      Spells.IncendiaryCloud,
      Spells.Maze,
      Spells.MindBlank,
      Spells.PowerWordStun,
      Spells.Sunburst,
    ],
  },
  loadout: null,
})

export const BoonOfSiberysSpellcastingAbilityIntelligence = Traits.defineTrait('feat/boon-of-siberys/spellcasting-ability/intelligence', {
  name: 'Intelligence',
  description: 'Intelligence is your spellcasting ability for the spells the Boon of Siberys gives you.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const BoonOfSiberysSpellcastingAbilityWisdom = Traits.defineTrait('feat/boon-of-siberys/spellcasting-ability/wisdom', {
  name: 'Wisdom',
  description: 'Wisdom is your spellcasting ability for the spells the Boon of Siberys gives you.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const BoonOfSiberysSpellcastingAbilityCharisma = Traits.defineTrait('feat/boon-of-siberys/spellcasting-ability/charisma', {
  name: 'Charisma',
  description: 'Charisma is your spellcasting ability for the spells the Boon of Siberys gives you.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const SelectSiberysSpellcastingAbility = CharacterOptions.selectTraitOption('feat/boon-of-siberys/spellcasting-ability/select', {
  name: 'Spellcasting Ability',
  filter: {
    specificOptions: [BoonOfSiberysSpellcastingAbilityIntelligence, BoonOfSiberysSpellcastingAbilityWisdom, BoonOfSiberysSpellcastingAbilityCharisma],
  },
})

export const SiberysMagic = Abilities.defineAbility('feat/boon-of-siberys/aberrant-magic', {
  name: 'Boon of Siberys: Aberrant Magic',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.ShortRest,
        amount: RelativeAmount.All,
      },
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You cast the spell you chose for the Boon of Siberys without a spell slot or spell components. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
  universal: false,
})

export const BoonOfSiberys = Traits.defineTrait('feat/boon-of-siberys', {
  name: 'Boon of Siberys',
  description:
    'You manifest a mighty Siberys mark or a powerful aberrant mark. Choose a Sorcerer spell of level 8 or lower or one of the Siberys Dragonmark Spells, which you then always have prepared.',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-siberys/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.EpicBoonStrengthPlusOne,
            AbilityScoreIncreases.EpicBoonDexterityPlusOne,
            AbilityScoreIncreases.EpicBoonConstitutionPlusOne,
            AbilityScoreIncreases.EpicBoonIntelligencePlusOne,
            AbilityScoreIncreases.EpicBoonWisdomPlusOne,
            AbilityScoreIncreases.EpicBoonCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(SelectSiberysSpell),
    CharacterEffects.gainCharacterOption(SelectSiberysSpellcastingAbility),
    CharacterEffects.gainAbility(SiberysMagic),
    CharacterEffects.descriptive(
      "**Siberys Dragonmark Spells** (with the mark each suggests): Animal Shapes (Handling), Control Weather (Storm), Demiplane (Making), Heroes' Feast (Hospitality), Maze (Warding), Mind Blank (Sentinel), Plane Shift (Passage), Project Image (Shadow), Regenerate (Healing), Symbol (Scribing), Teleport (Finding), True Seeing (Detection)."
    ),
  ],
})

export const AllEberronFeatEntities: Array<RulesetEntity> = [
  DragonmarkFeat,
  DragonmarkSpellcastingAbilityIntelligence,
  DragonmarkSpellcastingAbilityWisdom,
  DragonmarkSpellcastingAbilityCharisma,
  AberrantFortitude,
  AberrantMagic,
  AberrantSurge,
  AberrantDragonmark,
  DeductiveIntuition,
  DetectMagic,
  DetectPoisonAndDisease,
  SeeInvisibility,
  MarkOfDetection,
  HuntersIntuition,
  HuntersMark,
  LocateObject,
  MarkOfFinding,
  WildIntuition,
  AnimalFriendship,
  SpeakWithAnimals,
  MarkOfHandling,
  MedicalIntuition,
  CureWounds,
  LesserRestoration,
  MarkOfHealing,
  EverHospitable,
  PurifyFoodAndDrink,
  UnseenServant,
  CalmEmotions,
  MarkOfHospitality,
  ArtisansIntuition,
  MagicWeapon,
  MarkOfMaking,
  IntuitiveMotion,
  MistyStep,
  MarkOfPassage,
  GiftedScribe,
  ComprehendLanguages,
  MagicMouth,
  MarkOfScribing,
  SentinelsIntuition,
  Shield,
  VigilantGuardian,
  MarkOfSentinel,
  CunningIntuition,
  Invisibility,
  MarkOfShadow,
  WindwrightsIntuition,
  GustOfWind,
  MarkOfStorm,
  WardersIntuition,
  Alarm,
  MageArmor,
  ArcaneLock,
  MarkOfWarding,
  MarkOfInspiration,
  GreaterAberrantMark,
  GreaterMarkOfDetection,
  GreaterMarkOfFinding,
  SubdueAnimal,
  GreaterMarkOfHandling,
  GreaterMarkOfHealing,
  InspiredHospitalityIntelligence,
  GreaterMarkOfHospitalityIntelligence,
  InspiredHospitalityWisdom,
  GreaterMarkOfHospitalityWisdom,
  InspiredHospitalityCharisma,
  GreaterMarkOfHospitalityCharisma,
  GreaterMarkOfHospitality,
  GreaterMarkOfMaking,
  GreaterMarkOfPassage,
  InspiredScribing,
  GreaterMarkOfScribing,
  GreaterMarkOfSentinel,
  GreaterMarkOfShadow,
  GreaterMarkOfStorm,
  ImprovedWarding,
  GreaterMarkOfWarding,
  PotentDragonmarkConstitution,
  PotentDragonmarkIntelligence,
  PotentDragonmarkWisdom,
  PotentDragonmarkCharisma,
  DragonmarkSpellSlot,
  PotentDragonmark,
  SiberysMagic,
  BoonOfSiberysSpellcastingAbilityIntelligence,
  BoonOfSiberysSpellcastingAbilityWisdom,
  BoonOfSiberysSpellcastingAbilityCharisma,
  BoonOfSiberys,
]
