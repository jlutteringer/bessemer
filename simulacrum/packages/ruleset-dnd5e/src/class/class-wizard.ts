import { Abilities, Actions, CharacterEffects, CharacterOptions, ResourcePools, Tags, Traits, Attributes, CharacterValues } from '@simulacrum/ruleset'
import { NumericExpressions, Expressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { CantripLoadout, PreparedSpellLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { FullCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Class, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillExpertise from '@simulacrum/ruleset-dnd5e/tag/skill-expertise'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { Patches } from '@bessemer/cornerstone'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'

const { FullCasterLevel, IntelligenceModifier, WizardLevel } = PlayerCharacteristics

const oncePerLongRest = {
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
}

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('wizard/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.Arcana,
      SkillProficiencies.History,
      SkillProficiencies.Insight,
      SkillProficiencies.Investigation,
      SkillProficiencies.Medicine,
      SkillProficiencies.Nature,
      SkillProficiencies.Religion,
    ],
  },
})

export const SelectSpellUpToLevel1 = CharacterOptions.selectAbilityOption('wizard/select-spell-up-to-level-1', {
  name: 'Spellbook',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Wizard]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectSpellUpToLevel2 = CharacterOptions.selectAbilityOption('wizard/select-spell-up-to-level-2', {
  name: 'Spellbook',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Wizard]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectSpellUpToLevel3 = CharacterOptions.selectAbilityOption('wizard/select-spell-up-to-level-3', {
  name: 'Spellbook',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Wizard]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectSpellUpToLevel4 = CharacterOptions.selectAbilityOption('wizard/select-spell-up-to-level-4', {
  name: 'Spellbook',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Wizard]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectSpellUpToLevel5 = CharacterOptions.selectAbilityOption('wizard/select-spell-up-to-level-5', {
  name: 'Spellbook',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5], [Wizard]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectSpellUpToLevel6 = CharacterOptions.selectAbilityOption('wizard/select-spell-up-to-level-6', {
  name: 'Spellbook',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6], [Wizard]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectSpellUpToLevel7 = CharacterOptions.selectAbilityOption('wizard/select-spell-up-to-level-7', {
  name: 'Spellbook',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7], [Wizard]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectSpellUpToLevel8 = CharacterOptions.selectAbilityOption('wizard/select-spell-up-to-level-8', {
  name: 'Spellbook',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8], [Wizard]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectSpellUpToLevel9 = CharacterOptions.selectAbilityOption('wizard/select-spell-up-to-level-9', {
  name: 'Spellbook',
  filter: {
    tags: [
      Spells.Spell,
      [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8, Spells.Rank9],
      [Wizard],
    ],
  },
  loadout: PreparedSpellLoadout,
})

const wizardCantrips = { tags: [Spells.Spell, Spells.Cantrip, Wizard] }

export const Spellcasting = Traits.defineTrait('wizard/spellcasting', {
  name: 'Wizard Spellcasting',
  description:
    'You cast Wizard spells with **Intelligence**, and can use an Arcane Focus or your spellbook as your Spellcasting Focus. Whenever you finish a Long Rest, you can replace **one** of your cantrips with another Wizard cantrip, and change your list of prepared spells to any others from your spellbook.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.modifyCharacteristic(FullCasterLevel, Attributes.modifier(Patches.sum(WizardLevel.variable))),
    CharacterEffects.gainTrait(FullCasterSlots),
  ],
})

export const Spellbook = Traits.defineTrait('wizard/spellbook', {
  name: 'Spellbook',
  description:
    'Your spellbook holds the level 1+ spells you know, and grows with each Wizard level. It is a Tiny object of 100 pages that weighs 3 pounds, and only you or someone casting Identify can read it.\n\n**Copying a Spell into the Book:** when you find a level 1+ Wizard spell of a level you can prepare, you can copy it into your spellbook. This takes 2 hours and 50 GP per spell level.\n\n**Copying the Book:** you can copy a spell from your spellbook into another book for 1 hour and 10 GP per spell level. If you lose your spellbook, you can transcribe the Wizard spells you have prepared into a new one the same way.',
  effects: [],
})

export const WizardSubclass = Tags.defineTraitTag('wizard/subclass', { name: 'Wizard Subclass' })

export const SelectWizardSubclass = CharacterOptions.selectTraitOption('wizard/select-subclass', {
  name: 'Wizard Subclass',
  filter: { tags: [WizardSubclass] },
})

export const CoreTraits = Traits.defineTrait('wizard/core-traits', {
  name: 'Wizard Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(2))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Intelligence),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Wisdom),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('wizard/level-1', {
  name: 'Wizard',
  description:
    "A scholar of **arcane magic**, who records spells in a spellbook and has one for nearly every situation.\n\n**Primary Ability:** Intelligence\n\n**Hit Point Die:** d6 per Wizard level\n\n**Starting Equipment:** 2 Daggers, Arcane Focus (Quarterstaff), Robe, Spellbook, Scholar's Pack, and 5 GP; or 55 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([
      Expressions.equals([CharacterValues.Level, 1]),
      Expressions.and([Expressions.greaterThanOrEqual(PlayerCharacteristics.Intelligence.variable, 13)]),
    ]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.gainTrait(Spellcasting),
    CharacterEffects.gainTrait(Spellbook),
    ...Array.from(
      {
        length: 6,
      },
      () => CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1)
    ),
    ...Array.from(
      {
        length: 3,
      },
      () =>
        CharacterEffects.gainLoadoutSlot(CantripLoadout, {
          filter: wizardCantrips,
        })
    ),
    CharacterEffects.gainAbility(Spells.AcidSplash, CantripLoadout),
    CharacterEffects.gainAbility(Spells.BladeWard, CantripLoadout),
    CharacterEffects.gainAbility(Spells.ChillTouch, CantripLoadout),
    CharacterEffects.gainAbility(Spells.DancingLights, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Elementalism, CantripLoadout),
    CharacterEffects.gainAbility(Spells.FireBolt, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Friends, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Light, CantripLoadout),
    CharacterEffects.gainAbility(Spells.MageHand, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Mending, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Message, CantripLoadout),
    CharacterEffects.gainAbility(Spells.MindSliver, CantripLoadout),
    CharacterEffects.gainAbility(Spells.MinorIllusion, CantripLoadout),
    CharacterEffects.gainAbility(Spells.PoisonSpray, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Prestidigitation, CantripLoadout),
    CharacterEffects.gainAbility(Spells.RayOfFrost, CantripLoadout),
    CharacterEffects.gainAbility(Spells.ShockingGrasp, CantripLoadout),
    CharacterEffects.gainAbility(Spells.Thunderclap, CantripLoadout),
    CharacterEffects.gainAbility(Spells.TollTheDead, CantripLoadout),
    CharacterEffects.gainAbility(Spells.TrueStrike, CantripLoadout),
    ...Array.from(
      {
        length: 4,
      },
      () =>
        CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
          filter: {
            tags: [Spells.Spell, Wizard],
          },
        })
    ),
  ],
})

export const RitualAdept = Abilities.defineAbility('wizard/ritual-adept', {
  name: 'Ritual Adept',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  effects: [
    CharacterEffects.descriptive(
      'You can cast any spell in your spellbook that has the **Ritual** tag as a Ritual, without having it prepared. You must read from the book to do so.'
    ),
  ],
})

export const ArcaneRecovery = Abilities.defineAbility('wizard/arcane-recovery', {
  name: 'Arcane Recovery',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  resource: oncePerLongRest,
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      description:
        'When you finish a Short Rest, choose expended spell slots to recover. Their combined level can be up to **half your Wizard level** (round up), and none of them can be level 6 or higher.',
      class: ActionClass.Activity,
      annotation: 'Short Rest',
    }),
  ],
})

export const SelectScholarExpertise = CharacterOptions.selectTraitOption('wizard/select-scholar-expertise', {
  name: 'Scholar',
  filter: {
    tags: [SkillExpertise.SkillExpertise],
    specificOptions: [
      SkillExpertise.Arcana,
      SkillExpertise.History,
      SkillExpertise.Investigation,
      SkillExpertise.Medicine,
      SkillExpertise.Nature,
      SkillExpertise.Religion,
    ],
  },
})

export const Level2 = Traits.defineTrait('wizard/level-2', {
  name: 'Wizard (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectScholarExpertise),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
  ],
})

export const Level3 = Traits.defineTrait('wizard/level-3', {
  name: 'Wizard (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectWizardSubclass),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
  ],
})

export const Level4 = Traits.defineTrait('wizard/level-4', {
  name: 'Wizard (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(CantripLoadout, {
      filter: wizardCantrips,
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
  ],
})

export const Level5 = Traits.defineTrait('wizard/level-5', {
  name: 'Wizard (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
  ],
})

export const MemorizeSpell = Abilities.defineAbility('wizard/memorize-spell', {
  name: 'Memorize Spell',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  effects: [
    CharacterEffects.descriptive(
      'Whenever you finish a **Short Rest**, you can replace one of the level 1+ Wizard spells you have prepared with another level 1+ spell from your spellbook.'
    ),
  ],
})

export const Level6 = Traits.defineTrait('wizard/level-6', {
  name: 'Wizard (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
  ],
})

export const Level7 = Traits.defineTrait('wizard/level-7', {
  name: 'Wizard (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
  ],
})

export const Level8 = Traits.defineTrait('wizard/level-8', {
  name: 'Wizard (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
  ],
})

export const Level9 = Traits.defineTrait('wizard/level-9', {
  name: 'Wizard (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
  ],
})

export const Level10 = Traits.defineTrait('wizard/level-10', {
  name: 'Wizard (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(CantripLoadout, {
      filter: wizardCantrips,
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
  ],
})

export const Level11 = Traits.defineTrait('wizard/level-11', {
  name: 'Wizard (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel6),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel6),
  ],
})

export const Level12 = Traits.defineTrait('wizard/level-12', {
  name: 'Wizard (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel6),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel6),
  ],
})

export const Level13 = Traits.defineTrait('wizard/level-13', {
  name: 'Wizard (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel7),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel7),
  ],
})

export const Level14 = Traits.defineTrait('wizard/level-14', {
  name: 'Wizard (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel7),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel7),
  ],
})

export const Level15 = Traits.defineTrait('wizard/level-15', {
  name: 'Wizard (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel8),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel8),
  ],
})

export const Level16 = Traits.defineTrait('wizard/level-16', {
  name: 'Wizard (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel8),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel8),
  ],
})

export const Level17 = Traits.defineTrait('wizard/level-17', {
  name: 'Wizard (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
  ],
})

export const SpellMastery = Traits.defineTrait('wizard/spell-mastery', {
  name: 'Spell Mastery',
  description:
    'Choose a level 1 and a level 2 spell in your spellbook that have a casting time of an action. You always have them prepared, and can cast them **at their lowest level** without expending a spell slot. Casting either at a higher level takes a spell slot as normal.\n\nWhenever you finish a Long Rest, you can replace **one** of those spells with an eligible spell of the same level from the book.',
  effects: [
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        specificOptions: [
          Spells.BurningHands,
          Spells.CharmPerson,
          Spells.ChromaticOrb,
          Spells.ColorSpray,
          Spells.ComprehendLanguages,
          Spells.DetectMagic,
          Spells.DisguiseSelf,
          Spells.FalseLife,
          Spells.FogCloud,
          Spells.Grease,
          Spells.IceKnife,
          Spells.Longstrider,
          Spells.MageArmor,
          Spells.MagicMissile,
          Spells.ProtectionFromEvilAndGood,
          Spells.RayOfSickness,
          Spells.SilentImage,
          Spells.Sleep,
          Spells.TashasHideousLaughter,
          Spells.TensersFloatingDisk,
          Spells.Thunderwave,
          Spells.UnseenServant,
          Spells.WitchBolt,
        ],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        specificOptions: [
          Spells.AlterSelf,
          Spells.ArcaneLock,
          Spells.BlindnessDeafness,
          Spells.Blur,
          Spells.CloudOfDaggers,
          Spells.ContinualFlame,
          Spells.CrownOfMadness,
          Spells.Darkness,
          Spells.Darkvision,
          Spells.DetectThoughts,
          Spells.EnhanceAbility,
          Spells.EnlargeReduce,
          Spells.FlamingSphere,
          Spells.GentleRepose,
          Spells.GustOfWind,
          Spells.HoldPerson,
          Spells.Invisibility,
          Spells.Knock,
          Spells.Levitate,
          Spells.LocateObject,
          Spells.MelfsAcidArrow,
          Spells.MindSpike,
          Spells.MirrorImage,
          Spells.NystulsMagicAura,
          Spells.PhantasmalForce,
          Spells.RayOfEnfeeblement,
          Spells.RopeTrick,
          Spells.ScorchingRay,
          Spells.SeeInvisibility,
          Spells.Shatter,
          Spells.SpiderClimb,
          Spells.Suggestion,
          Spells.Web,
        ],
      },
    }),
  ],
})

export const Level18 = Traits.defineTrait('wizard/level-18', {
  name: 'Wizard (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainTrait(SpellMastery),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
  ],
})

export const Level19 = Traits.defineTrait('wizard/level-19', {
  name: 'Wizard (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
  ],
})

export const SignatureSpells = Traits.defineTrait('wizard/signature-spells', {
  name: 'Signature Spells',
  description:
    'Choose two level 3 spells in your spellbook as your signature spells. This choice is permanent. You always have them prepared, and can cast each once **at level 3** without expending a spell slot. Casting either at a higher level takes a spell slot as normal.',
  effects: [
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Spells.Rank3, Wizard],
      },
    }),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Spells.Rank3, Wizard],
      },
    }),
  ],
})

export const Level20 = Traits.defineTrait('wizard/level-20', {
  name: 'Wizard (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WizardLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainTrait(SignatureSpells),
    CharacterEffects.gainLoadoutSlot(PreparedSpellLoadout, {
      filter: {
        tags: [Spells.Spell, Wizard],
      },
    }),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel9),
  ],
})

export const FirstSignatureSpell = Abilities.defineAbility('wizard/first-signature-spell', {
  name: 'First Signature Spell',
  prerequisites: [Traits.traitPrerequisite(Level20)],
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
      name: 'Cast a Signature Spell',
      description: 'You cast this signature spell at level 3 without expending a spell slot.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
})

export const SecondSignatureSpell = Abilities.defineAbility('wizard/second-signature-spell', {
  name: 'Second Signature Spell',
  prerequisites: [Traits.traitPrerequisite(Level20)],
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
      name: 'Cast a Signature Spell',
      description: 'You cast this signature spell at level 3 without expending a spell slot.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Abjurer

export const SelectAbjurationSavantSpellUpToLevel1 = CharacterOptions.selectAbilityOption('wizard/select-abjuration-savant-spell-up-to-level-1', {
  name: 'Abjuration Savant',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Wizard], [Spells.Abjuration]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectAbjurationSavantSpellUpToLevel2 = CharacterOptions.selectAbilityOption('wizard/select-abjuration-savant-spell-up-to-level-2', {
  name: 'Abjuration Savant',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Wizard], [Spells.Abjuration]],
  },
  loadout: PreparedSpellLoadout,
})

export const AbjurationSavant = Traits.defineTrait('wizard/abjuration-savant', {
  name: 'Abjuration Savant',
  description:
    'You add two Abjuration spells to your spellbook for free, and another each time you gain access to a new level of spell slots in this class.',
  effects: [
    CharacterEffects.gainCharacterOption(SelectAbjurationSavantSpellUpToLevel2),
    CharacterEffects.gainCharacterOption(SelectAbjurationSavantSpellUpToLevel2),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-abjuration-savant-spell-up-to-level-3', {
          name: 'Abjuration Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Wizard], [Spells.Abjuration]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-abjuration-savant-spell-up-to-level-4', {
          name: 'Abjuration Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Wizard], [Spells.Abjuration]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-abjuration-savant-spell-up-to-level-5', {
          name: 'Abjuration Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5], [Wizard], [Spells.Abjuration]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level11), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-abjuration-savant-spell-up-to-level-6', {
          name: 'Abjuration Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6], [Wizard], [Spells.Abjuration]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-abjuration-savant-spell-up-to-level-7', {
          name: 'Abjuration Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7],
              [Wizard],
              [Spells.Abjuration],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-abjuration-savant-spell-up-to-level-8', {
          name: 'Abjuration Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8],
              [Wizard],
              [Spells.Abjuration],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-abjuration-savant-spell-up-to-level-9', {
          name: 'Abjuration Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8, Spells.Rank9],
              [Wizard],
              [Spells.Abjuration],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
  ],
})

const WardHitPoints = NumericExpressions.max([
  0,
  NumericExpressions.sum([NumericExpressions.multiply([WizardLevel.variable, 2]), IntelligenceModifier.variable]),
])

export const ArcaneWardHitPoints = ResourcePools.defineResourcePool('wizard/arcane-ward-hit-points', {
  name: 'Arcane Ward Hit Points',
  description: 'The ward lasts until you finish a Long Rest.',
  size: WardHitPoints,
  initial: 0,
  refresh: [],
})

export const Abjurer = Traits.defineTrait('wizard/abjurer', {
  name: 'Abjurer',
  description: 'A specialist in magic that **blocks, banishes, and protects**.',
  tags: [WizardSubclass],
  effects: [
    CharacterEffects.gainTrait(AbjurationSavant),
    CharacterEffects.gainResourcePool(ArcaneWardHitPoints),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [
      CharacterEffects.gainAbility(Spells.Counterspell, null),
      CharacterEffects.gainAbility(Spells.DispelMagic, null),
    ]),
  ],
})

export const ArcaneWard = Abilities.defineAbility('wizard/arcane-ward', {
  name: 'Arcane Ward',
  prerequisites: [Traits.traitPrerequisite(Abjurer)],
  resource: oncePerLongRest,
  effects: [
    CharacterEffects.descriptive(
      "Whenever you take damage, the ward takes it instead, after applying any Resistances or Vulnerabilities you have. If this reduces the ward to 0 Hit Points, you take any remaining damage. At 0 Hit Points it can't absorb damage, but its magic remains."
    ),
    CharacterEffects.descriptive(
      'Whenever you cast an Abjuration spell with a spell slot, the ward regains Hit Points equal to **twice the level of the spell slot**.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Create the Ward',
      description:
        'When you cast an Abjuration spell with a spell slot, you create the ward on yourself at the same time. It lasts until you finish a Long Rest.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(ArcaneWardHitPoints, WardHitPoints)])],
    }),
    Actions.action({
      name: 'Restore the Ward',
      description: 'You expend a spell slot, and the ward regains Hit Points equal to **twice its level**.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
    }),
  ],
})

export const ProjectedWard = Abilities.defineAbility('wizard/projected-ward', {
  name: 'Projected Ward',
  prerequisites: [Traits.traitPrerequisite(Abjurer), Traits.traitPrerequisite(Level6)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TakesDamage,
        subject: {
          targets: [ActionRelation.Ally, ActionRelation.Enemy],
          range: 30,
        },
        requirement: 'You can see the creature.',
      },
      effects: [
        Actions.descriptive(
          'Your Arcane Ward absorbs the damage, after applying any Resistances or Vulnerabilities the creature has. If this reduces the ward to 0 Hit Points, the creature takes any remaining damage.'
        ),
      ],
    }),
  ],
})

export const SpellBreaker = Abilities.defineAbility('wizard/spell-breaker', {
  name: 'Spell Breaker',
  prerequisites: [Traits.traitPrerequisite(Abjurer), Traits.traitPrerequisite(Level10)],
  effects: [
    CharacterEffects.descriptive('You always have **Counterspell** and **Dispel Magic** prepared.'),
    CharacterEffects.descriptive("When you cast either with a spell slot, the slot isn't expended if the spell fails to stop a spell."),
    CharacterEffects.descriptive('You add your **Proficiency Bonus** to the ability check of Dispel Magic.'),
  ],
  actions: [
    Actions.action({
      name: 'Dispel Magic',
      description: 'You cast the spell as a Bonus Action.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
    }),
  ],
})

export const SpellResistance = Abilities.defineAbility('wizard/spell-resistance', {
  name: 'Spell Resistance',
  prerequisites: [Traits.traitPrerequisite(Abjurer), Traits.traitPrerequisite(Level14)],
  effects: [
    CharacterEffects.descriptive('You have **Advantage** on saving throws against spells.'),
    CharacterEffects.descriptive('You have **Resistance** to the damage of spells.'),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Diviner

export const SelectDivinationSavantSpellUpToLevel1 = CharacterOptions.selectAbilityOption('wizard/select-divination-savant-spell-up-to-level-1', {
  name: 'Divination Savant',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Wizard], [Spells.Divination]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectDivinationSavantSpellUpToLevel2 = CharacterOptions.selectAbilityOption('wizard/select-divination-savant-spell-up-to-level-2', {
  name: 'Divination Savant',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Wizard], [Spells.Divination]],
  },
  loadout: PreparedSpellLoadout,
})

export const DivinationSavant = Traits.defineTrait('wizard/divination-savant', {
  name: 'Divination Savant',
  description:
    'You add two Divination spells to your spellbook for free, and another each time you gain access to a new level of spell slots in this class.',
  effects: [
    CharacterEffects.gainCharacterOption(SelectDivinationSavantSpellUpToLevel2),
    CharacterEffects.gainCharacterOption(SelectDivinationSavantSpellUpToLevel2),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-divination-savant-spell-up-to-level-3', {
          name: 'Divination Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Wizard], [Spells.Divination]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-divination-savant-spell-up-to-level-4', {
          name: 'Divination Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Wizard], [Spells.Divination]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-divination-savant-spell-up-to-level-5', {
          name: 'Divination Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5], [Wizard], [Spells.Divination]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level11), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-divination-savant-spell-up-to-level-6', {
          name: 'Divination Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6], [Wizard], [Spells.Divination]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-divination-savant-spell-up-to-level-7', {
          name: 'Divination Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7],
              [Wizard],
              [Spells.Divination],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-divination-savant-spell-up-to-level-8', {
          name: 'Divination Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8],
              [Wizard],
              [Spells.Divination],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-divination-savant-spell-up-to-level-9', {
          name: 'Divination Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8, Spells.Rank9],
              [Wizard],
              [Spells.Divination],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
  ],
})

export const Portent = Abilities.defineAbility('wizard/portent', {
  name: 'Portent',
  description:
    'Whenever you finish a Long Rest, roll a **d20** for each use of this feature and record the numbers. You lose any unused rolls when you finish a Long Rest.',
  universal: false,
  resource: {
    size: 2,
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
      name: 'Foretell a Roll',
      description:
        'You replace a D20 Test made by you or a creature that you can see with one of your recorded rolls. You must choose to do so before the roll, and can do so only once per turn.',
      class: ActionClass.Free,
    }),
  ],
})

export const GreaterPortent = Traits.defineTrait('wizard/greater-portent', {
  name: 'Greater Portent',
  description: 'You roll **three** d20s for your **Portent** rather than two.',
  effects: [
    CharacterEffects.modifyResourcePool(
      Portent.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const Diviner = Traits.defineTrait('wizard/diviner', {
  name: 'Diviner',
  description: 'A seer who parts the veils of **space, time, and consciousness**.',
  tags: [WizardSubclass],
  effects: [
    CharacterEffects.gainTrait(DivinationSavant),
    CharacterEffects.gainAbility(Portent),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level14), [CharacterEffects.gainTrait(GreaterPortent)]),
  ],
})

export const ExpertDivination = Abilities.defineAbility('wizard/expert-divination', {
  name: 'Expert Divination',
  prerequisites: [Traits.traitPrerequisite(Diviner), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      'When you cast a **Divination** spell using a level 2+ spell slot, you regain one expended spell slot of a lower level than the one you expended, and no higher than level 5.'
    ),
  ],
})

export const TheThirdEye = Abilities.defineAbility('wizard/the-third-eye', {
  name: 'The Third Eye',
  prerequisites: [Traits.traitPrerequisite(Diviner), Traits.traitPrerequisite(Level10)],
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
      resource: ActionEconomy.BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'The benefit lasts until you start a Short or Long Rest.',
      class: ActionClass.Action,
      effects: [
        Actions.choose([
          {
            label: 'Darkvision',
            effects: [Actions.descriptive('You gain Darkvision with a range of 120 feet.')],
          },
          {
            label: 'Greater Comprehension',
            effects: [Actions.descriptive('You can read any language.')],
          },
          {
            label: 'See Invisibility',
            effects: [Actions.descriptive('You can cast See Invisibility without expending a spell slot.')],
          },
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Evoker

export const SelectEvocationSavantSpellUpToLevel1 = CharacterOptions.selectAbilityOption('wizard/select-evocation-savant-spell-up-to-level-1', {
  name: 'Evocation Savant',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Wizard], [Spells.Evocation]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectEvocationSavantSpellUpToLevel2 = CharacterOptions.selectAbilityOption('wizard/select-evocation-savant-spell-up-to-level-2', {
  name: 'Evocation Savant',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Wizard], [Spells.Evocation]],
  },
  loadout: PreparedSpellLoadout,
})

export const EvocationSavant = Traits.defineTrait('wizard/evocation-savant', {
  name: 'Evocation Savant',
  description:
    'You add two Evocation spells to your spellbook for free, and another each time you gain access to a new level of spell slots in this class.',
  effects: [
    CharacterEffects.gainCharacterOption(SelectEvocationSavantSpellUpToLevel2),
    CharacterEffects.gainCharacterOption(SelectEvocationSavantSpellUpToLevel2),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-evocation-savant-spell-up-to-level-3', {
          name: 'Evocation Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Wizard], [Spells.Evocation]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-evocation-savant-spell-up-to-level-4', {
          name: 'Evocation Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Wizard], [Spells.Evocation]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-evocation-savant-spell-up-to-level-5', {
          name: 'Evocation Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5], [Wizard], [Spells.Evocation]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level11), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-evocation-savant-spell-up-to-level-6', {
          name: 'Evocation Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6], [Wizard], [Spells.Evocation]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-evocation-savant-spell-up-to-level-7', {
          name: 'Evocation Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7],
              [Wizard],
              [Spells.Evocation],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-evocation-savant-spell-up-to-level-8', {
          name: 'Evocation Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8],
              [Wizard],
              [Spells.Evocation],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-evocation-savant-spell-up-to-level-9', {
          name: 'Evocation Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8, Spells.Rank9],
              [Wizard],
              [Spells.Evocation],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
  ],
})

export const Evoker = Traits.defineTrait('wizard/evoker', {
  name: 'Evoker',
  description: 'A wielder of **explosive elemental magic** such as cold, flame, thunder, lightning, and acid.',
  tags: [WizardSubclass],
  effects: [CharacterEffects.gainTrait(EvocationSavant)],
})

export const PotentCantrip = Abilities.defineAbility('wizard/potent-cantrip', {
  name: 'Potent Cantrip',
  prerequisites: [Traits.traitPrerequisite(Evoker)],
  effects: [
    CharacterEffects.descriptive(
      "When you cast a cantrip at a creature and you miss with the attack roll or it succeeds on its saving throw, it takes **half** the cantrip's damage (if any) but suffers no additional effect from it."
    ),
  ],
})

export const SculptSpells = Abilities.defineAbility('wizard/sculpt-spells', {
  name: 'Sculpt Spells',
  prerequisites: [Traits.traitPrerequisite(Evoker), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      "When you cast an **Evocation** spell that affects other creatures that you can see, you can choose a number of them equal to **1 plus the spell's level**. They automatically succeed on their saving throws against the spell, and take no damage if they would normally take half damage on a successful save."
    ),
  ],
})

export const EmpoweredEvocation = Abilities.defineAbility('wizard/empowered-evocation', {
  name: 'Empowered Evocation',
  prerequisites: [Traits.traitPrerequisite(Evoker), Traits.traitPrerequisite(Level10)],
  effects: [
    CharacterEffects.descriptive(
      'Whenever you cast a Wizard **Evocation** spell, you can add your **Intelligence modifier** to one of its damage rolls.'
    ),
  ],
})

export const Overchannel = Abilities.defineAbility('wizard/overchannel', {
  name: 'Overchannel',
  prerequisites: [Traits.traitPrerequisite(Evoker), Traits.traitPrerequisite(Level14)],
  effects: [
    CharacterEffects.descriptive(
      'When you cast a Wizard spell that deals damage with a level 1–5 spell slot, you can deal **maximum damage** with it on the turn you cast it.'
    ),
    CharacterEffects.descriptive(
      'The first time you do so, there is no adverse effect. If you do so again before you finish a Long Rest, you take **2d12 Necrotic damage per level of the slot** immediately after you cast the spell, ignoring Resistance and Immunity. Each further use before a Long Rest increases this damage by 1d12 per slot level.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Illusionist

export const SelectIllusionSavantSpellUpToLevel1 = CharacterOptions.selectAbilityOption('wizard/select-illusion-savant-spell-up-to-level-1', {
  name: 'Illusion Savant',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Wizard], [Spells.Illusion]],
  },
  loadout: PreparedSpellLoadout,
})

export const SelectIllusionSavantSpellUpToLevel2 = CharacterOptions.selectAbilityOption('wizard/select-illusion-savant-spell-up-to-level-2', {
  name: 'Illusion Savant',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Wizard], [Spells.Illusion]],
  },
  loadout: PreparedSpellLoadout,
})

export const IllusionSavant = Traits.defineTrait('wizard/illusion-savant', {
  name: 'Illusion Savant',
  description:
    'You add two Illusion spells to your spellbook for free, and another each time you gain access to a new level of spell slots in this class.',
  effects: [
    CharacterEffects.gainCharacterOption(SelectIllusionSavantSpellUpToLevel2),
    CharacterEffects.gainCharacterOption(SelectIllusionSavantSpellUpToLevel2),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-illusion-savant-spell-up-to-level-3', {
          name: 'Illusion Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Wizard], [Spells.Illusion]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-illusion-savant-spell-up-to-level-4', {
          name: 'Illusion Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Wizard], [Spells.Illusion]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-illusion-savant-spell-up-to-level-5', {
          name: 'Illusion Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5], [Wizard], [Spells.Illusion]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level11), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-illusion-savant-spell-up-to-level-6', {
          name: 'Illusion Savant',
          filter: {
            tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6], [Wizard], [Spells.Illusion]],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-illusion-savant-spell-up-to-level-7', {
          name: 'Illusion Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7],
              [Wizard],
              [Spells.Illusion],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-illusion-savant-spell-up-to-level-8', {
          name: 'Illusion Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8],
              [Wizard],
              [Spells.Illusion],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.gainCharacterOption(
        CharacterOptions.selectAbilityOption('wizard/select-illusion-savant-spell-up-to-level-9', {
          name: 'Illusion Savant',
          filter: {
            tags: [
              Spells.Spell,
              [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5, Spells.Rank6, Spells.Rank7, Spells.Rank8, Spells.Rank9],
              [Wizard],
              [Spells.Illusion],
            ],
          },
          loadout: PreparedSpellLoadout,
        })
      ),
    ]),
  ],
})

export const PhantasmalSummonBeast = ResourcePools.defineResourcePool('wizard/phantasmal-creatures/summon-beast', {
  name: 'Phantasmal Summon Beast',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const PhantasmalSummonFey = ResourcePools.defineResourcePool('wizard/phantasmal-creatures/summon-fey', {
  name: 'Phantasmal Summon Fey',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const Illusionist = Traits.defineTrait('wizard/illusionist', {
  name: 'Illusionist',
  description: 'A master of magic that **dazzles the senses and tricks the mind**, making the impossible seem real.',
  tags: [WizardSubclass],
  effects: [
    CharacterEffects.gainTrait(IllusionSavant),
    CharacterEffects.gainAbility(Spells.MinorIllusion, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [
      CharacterEffects.gainAbility(Spells.SummonBeast, null),
      CharacterEffects.gainAbility(Spells.SummonFey, null),
      CharacterEffects.gainResourcePool(PhantasmalSummonBeast),
      CharacterEffects.gainResourcePool(PhantasmalSummonFey),
    ]),
  ],
})

export const ImprovedIllusions = Abilities.defineAbility('wizard/improved-illusions', {
  name: 'Improved Illusions',
  prerequisites: [Traits.traitPrerequisite(Illusionist)],
  effects: [
    CharacterEffects.descriptive(
      'You can cast Illusion spells without Verbal components, and those with a range of 10+ feet gain **60 feet** of range.'
    ),
    CharacterEffects.descriptive(
      "You know **Minor Illusion**, or a different Wizard cantrip of your choice if you already knew it. It doesn't count against your number of cantrips."
    ),
  ],
  actions: [
    Actions.action({
      name: 'Minor Illusion',
      description: 'You cast the cantrip as a Bonus Action. However you cast it, you can create both a sound and an image with a single casting.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.BonusActions,
        },
      ],
    }),
  ],
})

export const PhantasmalCreatures = Abilities.defineAbility('wizard/phantasmal-creatures', {
  name: 'Phantasmal Creatures',
  prerequisites: [Traits.traitPrerequisite(Illusionist), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive(
      'You always have **Summon Beast** and **Summon Fey** prepared. Whenever you cast either, you can change its school to Illusion, which makes the summoned creature appear spectral.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Summon Beast',
      description: 'You cast the Illusion version of the spell without expending a spell slot. The creature has half its normal Hit Points.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        {
          cost: 1,
          resource: PhantasmalSummonBeast,
        },
      ],
    }),
    Actions.action({
      name: 'Summon Fey',
      description: 'You cast the Illusion version of the spell without expending a spell slot. The creature has half its normal Hit Points.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        {
          cost: 1,
          resource: PhantasmalSummonFey,
        },
      ],
    }),
  ],
})

export const IllusorySelf = Abilities.defineAbility('wizard/illusory-self', {
  name: 'Illusory Self',
  prerequisites: [Traits.traitPrerequisite(Illusionist), Traits.traitPrerequisite(Level10)],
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
  actions: [
    Actions.action({
      name: 'Interpose a Duplicate',
      description:
        'An illusory duplicate of you appears between you and the attacker. The attack automatically misses, then the illusion dissipates.',
      class: ActionClass.Reaction,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Reactions,
        },
        {
          cost: 1,
        },
      ],
      trigger: {
        event: TriggerEvent.HitByAttack,
      },
    }),
    Actions.action({
      name: 'Restore Illusory Self',
      description: 'You expend a level 2+ spell slot to regain an expended use of this feature.',
      class: ActionClass.Free,
    }),
  ],
})

export const IllusoryReality = Abilities.defineAbility('wizard/illusory-reality', {
  name: 'Illusory Reality',
  prerequisites: [Traits.traitPrerequisite(Illusionist), Traits.traitPrerequisite(Level14)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.BonusActions,
    },
  ],
  actions: [
    Actions.action({
      description:
        "While an Illusion spell you cast with a spell slot is ongoing, you choose one inanimate, nonmagical object that is part of the illusion and make it real for **1 minute**. During that time, it can't deal damage or give any conditions. You can use this only on your turn, including the turn you cast the spell.",
      class: ActionClass.Action,
    }),
  ],
})

export const AllWizardEntities = [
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
  WizardSubclass,
  Spellcasting,
  Spellbook,
  RitualAdept,
  ArcaneRecovery,
  MemorizeSpell,
  SpellMastery,
  SignatureSpells,
  FirstSignatureSpell,
  SecondSignatureSpell,
  AbjurationSavant,
  Abjurer,
  ArcaneWardHitPoints,
  ArcaneWard,
  ProjectedWard,
  SpellBreaker,
  SpellResistance,
  DivinationSavant,
  Diviner,
  Portent,
  ExpertDivination,
  TheThirdEye,
  GreaterPortent,
  EvocationSavant,
  Evoker,
  PotentCantrip,
  SculptSpells,
  EmpoweredEvocation,
  Overchannel,
  IllusionSavant,
  Illusionist,
  ImprovedIllusions,
  PhantasmalSummonBeast,
  PhantasmalSummonFey,
  PhantasmalCreatures,
  IllusorySelf,
  IllusoryReality,
]
