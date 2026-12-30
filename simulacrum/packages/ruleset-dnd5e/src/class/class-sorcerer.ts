import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  Tags,
  Traits,
  CharacterValues,
} from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { NumericExpressions, Expressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRole, ModifyTarget, MovementType, TargetType, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { IsUnarmored } from '@simulacrum/ruleset-dnd5e/armor'
import { ArmorBase, SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Force } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { FullCasterSlots, SpellSlots1, SpellSlots2, SpellSlots3, SpellSlots4, SpellSlots5 } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Class, Sorcerer } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import { AllMetamagicEntities, SelectMetamagic, SorceryPoints } from '@simulacrum/ruleset-dnd5e/tag/metamagic'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { RoundingMode } from '@bessemer/cornerstone/math'

const { ArmorClass, CharismaModifier, DexterityModifier, FullCasterLevel, HitPoints, SorcererLevel, SpellSaveDC, StrengthSave } =
  PlayerCharacteristics

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('sorcerer/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.Arcana,
      SkillProficiencies.Deception,
      SkillProficiencies.Insight,
      SkillProficiencies.Intimidation,
      SkillProficiencies.Persuasion,
      SkillProficiencies.Religion,
    ],
  },
})

export const SelectCantrip = CharacterOptions.selectAbilityOption('sorcerer/select-cantrip', {
  name: 'Sorcerer Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Sorcerer]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel1 = CharacterOptions.selectAbilityOption('sorcerer/select-spell-up-to-level-1', {
  name: 'Sorcerer Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Sorcerer]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel2 = CharacterOptions.selectAbilityOption('sorcerer/select-spell-up-to-level-2', {
  name: 'Sorcerer Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Sorcerer]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel3 = CharacterOptions.selectAbilityOption('sorcerer/select-spell-up-to-level-3', {
  name: 'Sorcerer Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Sorcerer]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel4 = CharacterOptions.selectAbilityOption('sorcerer/select-spell-up-to-level-4', {
  name: 'Sorcerer Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Sorcerer]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel5 = CharacterOptions.selectAbilityOption('sorcerer/select-spell-up-to-level-5', {
  name: 'Sorcerer Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5], [Sorcerer]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel6 = CharacterOptions.selectAbilityOption('sorcerer/select-spell-up-to-level-6', {
  name: 'Sorcerer Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6], [Sorcerer]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel7 = CharacterOptions.selectAbilityOption('sorcerer/select-spell-up-to-level-7', {
  name: 'Sorcerer Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7], [Sorcerer]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel8 = CharacterOptions.selectAbilityOption('sorcerer/select-spell-up-to-level-8', {
  name: 'Sorcerer Spell',
  filter: {
    tags: [
      Spells.Spell,
      [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8],
      [Sorcerer],
    ],
  },
  loadout: null,
})

export const SelectSpellUpToLevel9 = CharacterOptions.selectAbilityOption('sorcerer/select-spell-up-to-level-9', {
  name: 'Sorcerer Spell',
  filter: {
    tags: [
      Spells.Spell,
      [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8, Spells.Rank9],
      [Sorcerer],
    ],
  },
  loadout: null,
})

export const SorcererSpellcasting = Traits.defineTrait('sorcerer/spellcasting', {
  name: 'Sorcerer Spellcasting',
  description:
    'You cast Sorcerer spells with **Charisma**, and can use an Arcane Focus as your Spellcasting Focus. Whenever you gain a Sorcerer level, you can replace one of your cantrips and one of your prepared spells with others from the Sorcerer list. A prepared spell must be of a level for which you have spell slots.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.modifyCharacteristic(FullCasterLevel, Attributes.modifier(Patches.sum(SorcererLevel.variable))),
    CharacterEffects.gainTrait(FullCasterSlots),
    ...Array.from(
      {
        length: 4,
      },
      () => CharacterEffects.gainCharacterOption(SelectCantrip)
    ),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
  ],
})

export const SorcererSubclass = Tags.defineTraitTag('sorcerer/subclass', { name: 'Sorcerer Subclass' })

export const SelectSorcererSubclass = CharacterOptions.selectTraitOption('sorcerer/select-subclass', {
  name: 'Sorcerer Subclass',
  filter: { tags: [SorcererSubclass] },
})

export const CoreTraits = Traits.defineTrait('sorcerer/core-traits', {
  name: 'Sorcerer Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(2))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Constitution),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Charisma),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('sorcerer/level-1', {
  name: 'Sorcerer',
  description:
    "A wielder of **innate magic**, stamped into their being by bloodline, blessing, or strange chance.\n\n**Primary Ability:** Charisma\n\n**Hit Point Die:** d6 per Sorcerer level\n\n**Starting Equipment:** Spear, 2 Daggers, Arcane Focus (crystal), Dungeoneer's Pack, and 28 GP; or 50 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([
      Expressions.equals([CharacterValues.Level, 1]),
      Expressions.and([Expressions.greaterThanOrEqual(PlayerCharacteristics.Charisma.variable, 13)]),
    ]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.gainTrait(SorcererSpellcasting),
  ],
})

const action = { cost: 1, resource: ActionEconomy.Actions }

const oncePerLongRest = { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] }

export const InnateSorcery = Abilities.defineAbility('sorcerer/innate-sorcery', {
  name: 'Innate Sorcery',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  resource: {
    size: 2,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  actions: [
    Actions.action({
      name: 'Unleash Innate Sorcery',
      description: 'Both benefits apply only to your **Sorcerer** spells.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Innate Sorcery', {
            duration: ActionDurations.minutes(1),
            effects: [Actions.bonus(SpellSaveDC, 1), CharacterEffects.descriptive('You have **Advantage** on the attack rolls of spells you cast.')],
          }),
        ]),
      ],
    }),
  ],
})

export const MetamagicFeature = Traits.defineTrait('sorcerer/metamagic', {
  name: 'Metamagic',
  description:
    "You can spend Sorcery Points to alter spells as you cast them, using only one Metamagic option per spell unless the option says otherwise. Whenever you gain a Sorcerer level, you can replace one of your options with one you don't know.",
  effects: [CharacterEffects.gainCharacterOption(SelectMetamagic), CharacterEffects.gainCharacterOption(SelectMetamagic)],
})

export const Level2 = Traits.defineTrait('sorcerer/level-2', {
  name: 'Sorcerer (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainResourcePool(SorceryPoints),
    CharacterEffects.gainTrait(MetamagicFeature),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
  ],
})

export const FontOfMagic = Abilities.defineAbility('sorcerer/font-of-magic', {
  name: 'Font of Magic',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  actions: [
    Actions.action({
      name: 'Convert Spell Slot',
      description: "Expend a spell slot to gain a number of Sorcery Points equal to the slot's level.",
      class: ActionClass.Free,
    }),
    Actions.action({
      name: 'Create Level 1 Spell Slot',
      description: 'Spell slots you create with this feature vanish when you finish a Long Rest.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
        {
          cost: 2,
          resource: SorceryPoints,
        },
      ],
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(SpellSlots1, 1)])],
    }),
  ],
})

export const Level3 = Traits.defineTrait('sorcerer/level-3', {
  name: 'Sorcerer (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectSorcererSubclass),
    CharacterEffects.modifyAbility(
      FontOfMagic,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Create Level 2 Spell Slot',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 3,
                  resource: SorceryPoints,
                },
              ],
              effects: [Actions.on(ActionRole.Self, [Actions.gainResource(SpellSlots2, 1)])],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
  ],
})

export const Level4 = Traits.defineTrait('sorcerer/level-4', {
  name: 'Sorcerer (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
  ],
})

export const Level5 = Traits.defineTrait('sorcerer/level-5', {
  name: 'Sorcerer (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.modifyAbility(
      FontOfMagic,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Create Level 3 Spell Slot',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 5,
                  resource: SorceryPoints,
                },
              ],
              effects: [Actions.on(ActionRole.Self, [Actions.gainResource(SpellSlots3, 1)])],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
  ],
})

export const SorcerousRestoration = Abilities.defineAbility('sorcerer/sorcerous-restoration', {
  name: 'Sorcerous Restoration',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You use this when you finish the rest.',
      class: ActionClass.Activity,
      annotation: 'Short Rest',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(
            SorceryPoints,
            NumericExpressions.round(NumericExpressions.multiply([SorcererLevel.variable, 1 / 2]), 0, RoundingMode.Floor)
          ),
        ]),
      ],
    }),
  ],
})

export const Level6 = Traits.defineTrait('sorcerer/level-6', {
  name: 'Sorcerer (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
  ],
})

export const SorceryIncarnate = Traits.defineTrait('sorcerer/sorcery-incarnate', {
  name: 'Sorcery Incarnate',
  effects: [
    CharacterEffects.modifyAbility(
      InnateSorcery,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Sorcery Incarnate',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 2,
                  resource: SorceryPoints,
                },
              ],
              requirement: 'You have no uses of Innate Sorcery left.',
              effects: [
                Actions.on(ActionRole.Self, [
                  Actions.condition('Innate Sorcery', {
                    duration: ActionDurations.minutes(1),
                    effects: [
                      Actions.bonus(SpellSaveDC, 1),
                      CharacterEffects.descriptive('You have **Advantage** on the attack rolls of spells you cast.'),
                    ],
                  }),
                ]),
              ],
            }),
          ]),
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              'While Innate Sorcery is active, you can use up to **two** of your Metamagic options on each spell you cast.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const Level7 = Traits.defineTrait('sorcerer/level-7', {
  name: 'Sorcerer (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainTrait(SorceryIncarnate),
    CharacterEffects.modifyAbility(
      FontOfMagic,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Create Level 4 Spell Slot',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 6,
                  resource: SorceryPoints,
                },
              ],
              effects: [Actions.on(ActionRole.Self, [Actions.gainResource(SpellSlots4, 1)])],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
  ],
})

export const Level8 = Traits.defineTrait('sorcerer/level-8', {
  name: 'Sorcerer (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
  ],
})

export const Level9 = Traits.defineTrait('sorcerer/level-9', {
  name: 'Sorcerer (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.modifyAbility(
      FontOfMagic,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Create Level 5 Spell Slot',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 7,
                  resource: SorceryPoints,
                },
              ],
              effects: [Actions.on(ActionRole.Self, [Actions.gainResource(SpellSlots5, 1)])],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
  ],
})

export const Level10 = Traits.defineTrait('sorcerer/level-10', {
  name: 'Sorcerer (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectMetamagic),
    CharacterEffects.gainCharacterOption(SelectMetamagic),
    CharacterEffects.gainCharacterOption(SelectCantrip),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
  ],
})

export const Level11 = Traits.defineTrait('sorcerer/level-11', {
  name: 'Sorcerer (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel6),
  ],
})

export const Level12 = Traits.defineTrait('sorcerer/level-12', {
  name: 'Sorcerer (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('sorcerer/level-13', {
  name: 'Sorcerer (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel7),
  ],
})

export const Level14 = Traits.defineTrait('sorcerer/level-14', {
  name: 'Sorcerer (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
  ],
})

export const Level15 = Traits.defineTrait('sorcerer/level-15', {
  name: 'Sorcerer (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel8),
  ],
})

export const Level16 = Traits.defineTrait('sorcerer/level-16', {
  name: 'Sorcerer (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('sorcerer/level-17', {
  name: 'Sorcerer (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectMetamagic),
    CharacterEffects.gainCharacterOption(SelectMetamagic),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
  ],
})

export const Level18 = Traits.defineTrait('sorcerer/level-18', {
  name: 'Sorcerer (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
  ],
})

export const Level19 = Traits.defineTrait('sorcerer/level-19', {
  name: 'Sorcerer (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
  ],
})

export const Level20 = Traits.defineTrait('sorcerer/level-20', {
  name: 'Sorcerer (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(SorcererLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
  ],
})

export const ArcaneApotheosis = Abilities.defineAbility('sorcerer/arcane-apotheosis', {
  name: 'Arcane Apotheosis',
  prerequisites: [Traits.traitPrerequisite(Level20)],
  effects: [
    CharacterEffects.descriptive(
      'While your **Innate Sorcery** is active, you can use one Metamagic option on each of your turns without spending Sorcery Points on it.'
    ),
  ],
})

const AlwaysPreparedText =
  'You always have certain spells prepared, with more at Sorcerer levels 5, 7, and 9. They count as Sorcerer spells, but not against the number you can prepare.'

// ---------------------------------------------------------------------------------------------------------------------
// Aberrant Sorcery

export const PsionicSpells = Traits.defineTrait('sorcerer/psionic-spells', {
  name: 'Psionic Spells',
  description: AlwaysPreparedText,
  effects: [
    CharacterEffects.gainAbility(Spells.MindSliver, null),
    CharacterEffects.gainAbility(Spells.ArmsOfHadar, null),
    CharacterEffects.gainAbility(Spells.DissonantWhispers, null),
    CharacterEffects.gainAbility(Spells.CalmEmotions, null),
    CharacterEffects.gainAbility(Spells.DetectThoughts, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.HungerOfHadar, null),
      CharacterEffects.gainAbility(Spells.Sending, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.EvardsBlackTentacles, null),
      CharacterEffects.gainAbility(Spells.SummonAberration, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.RarysTelepathicBond, null),
      CharacterEffects.gainAbility(Spells.Telekinesis, null),
    ]),
  ],
})

export const AberrantSorcery = Traits.defineTrait('sorcerer/aberrant-sorcery', {
  name: 'Aberrant Sorcery',
  description: 'A sorcerer touched by an **alien influence**, whose psionic power reaches into other minds.',
  tags: [SorcererSubclass],
  effects: [CharacterEffects.gainTrait(PsionicSpells)],
})

export const TelepathicSpeech = Abilities.defineAbility('sorcerer/telepathic-speech', {
  name: 'Telepathic Speech',
  prerequisites: [Traits.traitPrerequisite(AberrantSorcery)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
  ],
  actions: [
    Actions.action({
      description: 'You must be able to see the creature. The connection ends early if you use this to connect with a different creature.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.condition('Telepathic Speech', {
              duration: ActionDurations.minutes(SorcererLevel.variable),
              effects: [
                CharacterEffects.descriptive(
                  'You and it can communicate telepathically while within a number of miles of each other equal to your Charisma modifier (minimum of 1 mile). To understand each other, each of you must mentally use a language the other knows.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const PsionicSorcery = Abilities.defineAbility('sorcerer/psionic-sorcery', {
  name: 'Psionic Sorcery',
  prerequisites: [Traits.traitPrerequisite(AberrantSorcery), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      "You can cast a level 1+ spell from your **Psionic Spells** by spending Sorcery Points equal to the spell's level instead of a spell slot. Cast this way, it needs no Verbal, Somatic, or Material components, except Material components that it consumes or that have a specified cost."
    ),
  ],
})

export const PsychicDefenses = Abilities.defineAbility('sorcerer/psychic-defenses', {
  name: 'Psychic Defenses',
  prerequisites: [Traits.traitPrerequisite(AberrantSorcery), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Psychic damage.'),
    CharacterEffects.descriptive('You have **Advantage** on saving throws to avoid or end the Charmed or Frightened condition.'),
  ],
})

export const RevelationInFlesh = Abilities.defineAbility('sorcerer/revelation-in-flesh', {
  name: 'Revelation in Flesh',
  prerequisites: [Traits.traitPrerequisite(AberrantSorcery), Traits.traitPrerequisite(Level14)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
      resource: SorceryPoints,
    },
  ],
  actions: [
    Actions.action({
      description: 'You can spend more than 1 Sorcery Point, gaining a different one of these benefits for each point you spend.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.choose([
            {
              effects: [
                Actions.condition('Aquatic Adaptation', {
                  duration: ActionDurations.minutes(10),
                  effects: [CharacterEffects.descriptive('You have a Swim Speed equal to twice your Speed and can breathe underwater.')],
                }),
              ],
            },
            {
              effects: [
                Actions.condition('Glistening Flight', {
                  duration: ActionDurations.minutes(10),
                  effects: [CharacterEffects.descriptive('You have a Fly Speed equal to your Speed and can hover.')],
                }),
              ],
            },
            {
              effects: [
                Actions.condition('See the Invisible', {
                  duration: ActionDurations.minutes(10),
                  effects: [CharacterEffects.descriptive("You can see any Invisible creature within 60 feet of you that isn't behind Total Cover.")],
                }),
              ],
            },
            {
              effects: [
                Actions.condition('Wormlike Movement', {
                  duration: ActionDurations.minutes(10),
                  effects: [
                    CharacterEffects.descriptive(
                      'You and your equipment can move through any space as narrow as 1 inch, and you can spend 5 feet of movement to escape from nonmagical restraints or the Grappled condition.'
                    ),
                  ],
                }),
              ],
            },
          ]),
        ]),
      ],
    }),
  ],
})

export const WarpingImplosion = Abilities.defineAbility('sorcerer/warping-implosion', {
  name: 'Warping Implosion',
  prerequisites: [Traits.traitPrerequisite(AberrantSorcery), Traits.traitPrerequisite(Level18)],
  resource: oncePerLongRest,
  costs: [
    action,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Implode',
      description: 'You teleport to an unoccupied space you can see. The area is centered on the space you left.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 120)]),
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(RandomExpressions.dice(3, 10), Force),
                  Actions.descriptive('It is pulled straight toward the space you left, to an unoccupied space as close to it as possible.'),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Restore Warping Implosion',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 5,
          resource: SorceryPoints,
        },
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Clockwork Sorcery

export const ClockworkSpells = Traits.defineTrait('sorcerer/clockwork-spells', {
  name: 'Clockwork Spells',
  description: `${AlwaysPreparedText}\n\nChoose or roll how your connection to order shows while you cast Sorcerer spells (1d6): **1** ghostly cogwheels behind you; **2** clock hands turning in your eyes; **3** glowing, brassy skin; **4** equations and geometric shapes floating over your body; **5** your Spellcasting Focus briefly becoming a Tiny clockwork device; **6** ticking or chiming heard by you and those your magic affects.`,
  effects: [
    CharacterEffects.gainAbility(Spells.Alarm, null),
    CharacterEffects.gainAbility(Spells.ProtectionFromEvilAndGood, null),
    CharacterEffects.gainAbility(Spells.Aid, null),
    CharacterEffects.gainAbility(Spells.LesserRestoration, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.DispelMagic, null),
      CharacterEffects.gainAbility(Spells.ProtectionFromEnergy, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.FreedomOfMovement, null),
      CharacterEffects.gainAbility(Spells.SummonConstruct, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.GreaterRestoration, null),
      CharacterEffects.gainAbility(Spells.WallOfForce, null),
    ]),
  ],
})

export const ClockworkSorcery = Traits.defineTrait('sorcerer/clockwork-sorcery', {
  name: 'Clockwork Sorcery',
  description: 'A sorcerer suffused with the **cosmic force of order**, like that of the clockwork plane of Mechanus.',
  tags: [SorcererSubclass],
  effects: [CharacterEffects.gainTrait(ClockworkSpells)],
})

export const RestoreBalance = Abilities.defineAbility('sorcerer/restore-balance', {
  name: 'Restore Balance',
  prerequisites: [Traits.traitPrerequisite(ClockworkSorcery)],
  resource: {
    size: NumericExpressions.max([1, CharismaModifier.variable]),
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
      class: ActionClass.Reaction,
      requirement: 'A creature you can see within 60 feet of you is about to roll a d20 with Advantage or Disadvantage.',
      effects: [Actions.descriptive("The roll isn't affected by Advantage or Disadvantage.")],
    }),
  ],
})

export const BastionOfLaw = Abilities.defineAbility('sorcerer/bastion-of-law', {
  name: 'Bastion of Law',
  prerequisites: [Traits.traitPrerequisite(ClockworkSorcery), Traits.traitPrerequisite(Level6)],
  costs: [
    action,
    {
      cost: 1,
      resource: SorceryPoints,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You can spend up to 5 Sorcery Points. A creature other than you must be one you can see. The ward ends early if you use this again.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          targets: Spells.AnyCreature,
          effects: [
            Actions.condition('Bastion of Law', {
              duration: ActionDurations.until(GameTimeUnit.LongRest),
              effects: [
                CharacterEffects.descriptive(
                  'It has a ward of one **d8** per Sorcery Point spent. When it takes damage, it can expend any number of those dice, roll them, and reduce the damage by the total.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const TranceOfOrder = Abilities.defineAbility('sorcerer/trance-of-order', {
  name: 'Trance of Order',
  prerequisites: [Traits.traitPrerequisite(ClockworkSorcery), Traits.traitPrerequisite(Level14)],
  resource: oncePerLongRest,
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
      name: 'Enter Trance',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Trance of Order', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive("Attack rolls against you can't benefit from Advantage."),
              CharacterEffects.descriptive('Whenever you make a D20 Test, you can treat a roll of 9 or lower on the d20 as a **10**.'),
            ],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Trance of Order',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 5,
          resource: SorceryPoints,
        },
      ],
    }),
  ],
})

export const ClockworkCavalcade = Abilities.defineAbility('sorcerer/clockwork-cavalcade', {
  name: 'Clockwork Cavalcade',
  prerequisites: [Traits.traitPrerequisite(ClockworkSorcery), Traits.traitPrerequisite(Level18)],
  resource: oncePerLongRest,
  costs: [
    action,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Summon Cavalcade',
      description:
        'You summon intangible, invulnerable spirits of order that look like modrons or other Constructs of your choice. They do all of the following in the area, which can include you, then vanish.\n\n- **Heal:** they restore up to **100 Hit Points**, divided as you choose among any number of creatures of your choice.\n- **Repair:** damaged objects entirely in the area are repaired instantly.\n- **Dispel:** every spell of **level 6 or lower** ends on the creatures and objects of your choice.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Cube,
            size: 30,
          },
          types: [TargetType.Creature, TargetType.Object],
          effects: [Actions.descriptive('The spirits can heal, repair, and dispel it.')],
        }),
      ],
    }),
    Actions.action({
      name: 'Restore Clockwork Cavalcade',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 7,
          resource: SorceryPoints,
        },
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Draconic Sorcery

export const DraconicResilience = Traits.defineTrait('sorcerer/draconic-resilience', {
  name: 'Draconic Resilience',
  description: 'Your body shows traits of your draconic gift, including patches of dragon-like scales.',
  effects: [
    CharacterEffects.modifyCharacteristic(HitPoints, Attributes.modifier(Patches.sum(SorcererLevel.variable))),
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.sum([10, DexterityModifier.variable, CharismaModifier.variable])), {
        combinability: ArmorBase,
        condition: IsUnarmored,
      })
    ),
  ],
})

export const DraconicSpells = Traits.defineTrait('sorcerer/draconic-spells', {
  name: 'Draconic Spells',
  description: AlwaysPreparedText,
  effects: [
    CharacterEffects.gainAbility(Spells.ChromaticOrb, null),
    CharacterEffects.gainAbility(Spells.Command, null),
    CharacterEffects.gainAbility(Spells.AlterSelf, null),
    CharacterEffects.gainAbility(Spells.DragonsBreath, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.Fear, null),
      CharacterEffects.gainAbility(Spells.Fly, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.ArcaneEye, null),
      CharacterEffects.gainAbility(Spells.CharmMonster, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.LegendLore, null),
      CharacterEffects.gainAbility(Spells.SummonDragon, null),
    ]),
  ],
})

export const ElementalAffinityAcid = Traits.defineTrait('sorcerer/elemental-affinity/acid', {
  name: 'Elemental Affinity (Acid)',
  universal: false,
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Acid damage.'),
    CharacterEffects.descriptive(
      'When you cast a spell that deals Acid damage, you can add your **Charisma modifier** to one damage roll of that spell.'
    ),
  ],
})

export const ElementalAffinityCold = Traits.defineTrait('sorcerer/elemental-affinity/cold', {
  name: 'Elemental Affinity (Cold)',
  universal: false,
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Cold damage.'),
    CharacterEffects.descriptive(
      'When you cast a spell that deals Cold damage, you can add your **Charisma modifier** to one damage roll of that spell.'
    ),
  ],
})

export const ElementalAffinityFire = Traits.defineTrait('sorcerer/elemental-affinity/fire', {
  name: 'Elemental Affinity (Fire)',
  universal: false,
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Fire damage.'),
    CharacterEffects.descriptive(
      'When you cast a spell that deals Fire damage, you can add your **Charisma modifier** to one damage roll of that spell.'
    ),
  ],
})

export const ElementalAffinityLightning = Traits.defineTrait('sorcerer/elemental-affinity/lightning', {
  name: 'Elemental Affinity (Lightning)',
  universal: false,
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Lightning damage.'),
    CharacterEffects.descriptive(
      'When you cast a spell that deals Lightning damage, you can add your **Charisma modifier** to one damage roll of that spell.'
    ),
  ],
})

export const ElementalAffinityPoison = Traits.defineTrait('sorcerer/elemental-affinity/poison', {
  name: 'Elemental Affinity (Poison)',
  universal: false,
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Poison damage.'),
    CharacterEffects.descriptive(
      'When you cast a spell that deals Poison damage, you can add your **Charisma modifier** to one damage roll of that spell.'
    ),
  ],
})

export const SelectElementalAffinity = CharacterOptions.selectTraitOption('sorcerer/select-elemental-affinity', {
  name: 'Elemental Affinity',
  filter: {
    specificOptions: [ElementalAffinityAcid, ElementalAffinityCold, ElementalAffinityFire, ElementalAffinityLightning, ElementalAffinityPoison],
  },
})

export const DraconicSorcery = Traits.defineTrait('sorcerer/draconic-sorcery', {
  name: 'Draconic Sorcery',
  description: 'A sorcerer whose innate magic is the gift of a **dragon**, whether from its blessing, its hoard, or its blood.',
  tags: [SorcererSubclass],
  effects: [
    CharacterEffects.gainTrait(DraconicResilience),
    CharacterEffects.gainTrait(DraconicSpells),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [CharacterEffects.gainCharacterOption(SelectElementalAffinity)]),
  ],
})

export const DragonWings = Abilities.defineAbility('sorcerer/dragon-wings', {
  name: 'Dragon Wings',
  prerequisites: [Traits.traitPrerequisite(DraconicSorcery), Traits.traitPrerequisite(Level14)],
  resource: oncePerLongRest,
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
      name: 'Manifest Wings',
      description: 'You can dismiss the wings early (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Dragon Wings', {
            duration: ActionDurations.hours(1),
            effects: [CharacterEffects.descriptive('You have a **Fly Speed** of 60 feet.')],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Dragon Wings',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 3,
          resource: SorceryPoints,
        },
      ],
    }),
  ],
})

export const DragonCompanion = Abilities.defineAbility('sorcerer/dragon-companion', {
  name: 'Dragon Companion',
  prerequisites: [Traits.traitPrerequisite(DraconicSorcery), Traits.traitPrerequisite(Level18)],
  effects: [
    CharacterEffects.descriptive('You can cast **Summon Dragon** without a Material component.'),
    CharacterEffects.descriptive(
      "Whenever you start casting it, you can modify it so that it doesn't require Concentration. Its duration then becomes 1 minute for that casting."
    ),
  ],
  resource: oncePerLongRest,
  costs: [action, { cost: 1 }],
  actions: [
    Actions.action({
      name: 'Summon Dragon',
      description: 'You cast the spell without a spell slot.',
      class: ActionClass.Action,
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Wild Magic Sorcery

export const WildMagicSorcery = Traits.defineTrait('sorcerer/wild-magic-sorcery', {
  name: 'Wild Magic Sorcery',
  description: 'A sorcerer whose magic springs from the **forces of chaos**, and churns within them waiting for any outlet.',
  tags: [SorcererSubclass],
  effects: [],
})

export const WildMagicSurge = Abilities.defineAbility('sorcerer/wild-magic-surge', {
  name: 'Wild Magic Surge',
  prerequisites: [Traits.traitPrerequisite(WildMagicSorcery)],
  actions: [
    Actions.action({
      description:
        'A spell created by a surge is too wild to be affected by your Metamagic.\n\n| 1d100 | Wild Magic Surge |\n| :--- | :--- |\n| 01–04 | For the next minute, roll on this table at the start of each of your turns, ignoring this result. |\n| 05–08 | A creature Friendly to you, controlled by the DM, appears in a random unoccupied space within 60 feet of you for 1 minute (1d4): **1** Modron Duodrone; **2** Flumph; **3** Modron Monodrone; **4** Unicorn. |\n| 09–12 | For the next minute, you regain 5 Hit Points at the start of each of your turns. |\n| 13–16 | Creatures have Disadvantage on saves against the next spell you cast in the next minute that involves a saving throw. |\n| 17–20 | One of these affects you, for 1 minute unless it says otherwise (1d8): **1** faint, ethereal music that only you and creatures within 5 feet of you hear; **2** you grow one size category; **3** you have a long beard of feathers until you sneeze, which blows them off; **4** you can only shout when you speak; **5** illusory butterflies flutter within 10 feet of you; **6** an eye on your forehead gives you Advantage on Wisdom (Perception) checks; **7** pink bubbles leave your mouth when you speak; **8** your skin is bright blue for 24 hours or until a Remove Curse spell ends it. |\n| 21–24 | For the next minute, your spells with a casting time of an action have a casting time of a Bonus Action. |\n| 25–28 | You are on the Astral Plane until the end of your next turn, then return to the space you left or the nearest unoccupied one. |\n| 29–32 | The next time you cast a damaging spell within the next minute, each of its damage dice counts as its highest number instead of being rolled. |\n| 33–36 | You have Resistance to all damage for the next minute. |\n| 37–40 | You are a potted plant until the start of your next turn, with the Incapacitated condition and Vulnerability to all damage. If you drop to 0 Hit Points, the pot breaks and you return to your form. |\n| 41–44 | For the next minute, you can teleport up to 20 feet as a Bonus Action on each of your turns. |\n| 45–48 | You and up to three creatures you choose within 30 feet of you have the Invisible condition for 1 minute. It ends on a creature right after it makes an attack roll, deals damage, or casts a spell. |\n| 49–52 | For the next minute, a spectral shield gives you +2 to AC and immunity to Magic Missile. |\n| 53–56 | You can take one extra action on this turn. |\n| 57–60 | You cast a random spell, which lasts its full duration without Concentration (1d10): **1** Confusion; **2** Fireball; **3** Fog Cloud; **4** Fly, on a random creature within 60 feet of you; **5** Grease; **6** Levitate, on yourself; **7** Magic Missile, as a level 5 spell; **8** Mirror Image; **9** Polymorph, on yourself, turning you into a Goat if you fail the save; **10** See Invisibility. |\n| 61–64 | For the next minute, any flammable, nonmagical object you touch that no other creature wears or carries bursts into flame, takes 1d4 Fire damage, and is burning. |\n| 65–68 | If you die within the next hour, you immediately revive as if by the Reincarnate spell. |\n| 69–72 | You have the Frightened condition until the end of your next turn. The DM chooses the source of your fear. |\n| 73–76 | You teleport up to 60 feet to an unoccupied space you can see. |\n| 77–80 | A random creature within 60 feet of you has the Poisoned condition for 1d4 hours. |\n| 81–84 | For the next minute, you shed Bright Light in a 30-foot radius, and any creature that ends its turn within 5 feet of you has the Blinded condition until the end of its next turn. |\n| 85–88 | Up to three creatures of your choice that you can see within 30 feet of you take 1d10 Necrotic damage, and you regain Hit Points equal to the total dealt. |\n| 89–92 | Up to three creatures of your choice that you can see within 30 feet of you take 4d10 Lightning damage. |\n| 93–96 | You and all creatures within 30 feet of you have Vulnerability to Piercing damage for the next minute. |\n| 97–00 | Roll 1d6: **1** you regain 2d10 Hit Points; **2** an ally of your choice within 300 feet of you regains 2d10 Hit Points; **3** you regain your lowest-level expended spell slot; **4** an ally of your choice within 300 feet of you regains theirs; **5** you regain all expended Sorcery Points; **6** every effect of row 17–20 affects you at once. |',
      class: ActionClass.Free,
      requirement: 'You just cast a Sorcerer spell with a spell slot.',
      effects: [Actions.descriptive('Once per turn, you can roll 1d20. On a 20, roll on the Wild Magic Surge table.')],
    }),
  ],
})

export const TidesOfChaos = Abilities.defineAbility('sorcerer/tides-of-chaos', {
  name: 'Tides of Chaos',
  prerequisites: [Traits.traitPrerequisite(WildMagicSorcery)],
  resource: oncePerLongRest,
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      description:
        'If you cast a Sorcerer spell with a spell slot after using this and before you finish a Long Rest, you regain the use and automatically roll on the **Wild Magic Surge** table.',
      class: ActionClass.Free,
      requirement: "You are making a D20 Test and haven't rolled the d20 yet.",
      effects: [Actions.descriptive('You have Advantage on the roll.')],
    }),
  ],
})

export const BendLuck = Abilities.defineAbility('sorcerer/bend-luck', {
  name: 'Bend Luck',
  prerequisites: [Traits.traitPrerequisite(WildMagicSorcery), Traits.traitPrerequisite(Level6)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
    {
      cost: 1,
      resource: SorceryPoints,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      requirement: 'Another creature you can see just rolled the d20 for a D20 Test.',
      effects: [
        Actions.choose([
          {
            effects: [Actions.modify(ModifyTarget.Roll, RandomExpressions.dice(1, 4))],
          },
          {
            effects: [Actions.modify(ModifyTarget.Roll, Actions.negative(RandomExpressions.dice(1, 4)))],
          },
        ]),
      ],
    }),
  ],
})

export const ControlledChaos = Abilities.defineAbility('sorcerer/controlled-chaos', {
  name: 'Controlled Chaos',
  prerequisites: [Traits.traitPrerequisite(WildMagicSorcery), Traits.traitPrerequisite(Level14)],
  effects: [CharacterEffects.descriptive('Whenever you roll on the **Wild Magic Surge** table, you can roll **twice** and use either number.')],
})

export const TamedSurge = Abilities.defineAbility('sorcerer/tamed-surge', {
  name: 'Tamed Surge',
  prerequisites: [Traits.traitPrerequisite(WildMagicSorcery), Traits.traitPrerequisite(Level18)],
  resource: oncePerLongRest,
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement: 'You just cast a Sorcerer spell with a spell slot.',
      effects: [
        Actions.descriptive(
          'You create an effect of your choice from the Wild Magic Surge table, except the last row, instead of rolling on it. If the effect involves a roll, you must make it.'
        ),
      ],
    }),
  ],
})

export const AllSorcererEntities = [
  CoreTraits,
  Level1,
  Level2,
  Level3,
  Level4,
  Level5,
  Level6,
  Level7,
  Level8,
  Level9,
  Level10,
  Level11,
  Level12,
  Level13,
  Level14,
  Level15,
  Level16,
  Level17,
  Level18,
  Level19,
  Level20,
  SorcererSpellcasting,
  SorcererSubclass,
  InnateSorcery,
  FontOfMagic,
  MetamagicFeature,
  ...AllMetamagicEntities,
  SorcerousRestoration,
  SorceryIncarnate,
  ArcaneApotheosis,
  PsionicSpells,
  AberrantSorcery,
  TelepathicSpeech,
  PsionicSorcery,
  PsychicDefenses,
  RevelationInFlesh,
  WarpingImplosion,
  ClockworkSpells,
  ClockworkSorcery,
  RestoreBalance,
  BastionOfLaw,
  TranceOfOrder,
  ClockworkCavalcade,
  DraconicResilience,
  DraconicSpells,
  ElementalAffinityAcid,
  ElementalAffinityCold,
  ElementalAffinityFire,
  ElementalAffinityLightning,
  ElementalAffinityPoison,
  DraconicSorcery,
  DragonWings,
  DragonCompanion,
  WildMagicSorcery,
  WildMagicSurge,
  TidesOfChaos,
  BendLuck,
  ControlledChaos,
  TamedSurge,
]
