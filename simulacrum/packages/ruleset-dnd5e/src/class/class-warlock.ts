import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  Loadout,
  Tags,
  Traits,
  CharacterValues,
} from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionChoiceOptionProps, ActionRelation, ActionRole, MovementType, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Blinded, Incapacitated, Invisible } from '@simulacrum/ruleset-dnd5e/condition'
import { Psychic, Radiant } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { TemporaryHitPointResourcePool, HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { Class, Warlock } from '@simulacrum/ruleset-dnd5e/tag'
import {
  AllEldritchInvocationEntities,
  PactMagicSlotCount,
  PactMagicSlots,
  SelectEldritchInvocation,
} from '@simulacrum/ruleset-dnd5e/tag/eldritch-invocation'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { BonusActions, Reactions } from '@simulacrum/ruleset-dnd5e/action-economy'

const { CharismaModifier, CharismaSave, WarlockLevel, WisdomSave } = PlayerCharacteristics

const oncePerLongRest = {
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
}

const levelPlusCharisma = NumericExpressions.sum([WarlockLevel.variable, CharismaModifier.variable])

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('warlock/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.Arcana,
      SkillProficiencies.Deception,
      SkillProficiencies.History,
      SkillProficiencies.Intimidation,
      SkillProficiencies.Investigation,
      SkillProficiencies.Nature,
      SkillProficiencies.Religion,
    ],
  },
})

export const SelectCantrip = CharacterOptions.selectAbilityOption('warlock/select-cantrip', {
  name: 'Warlock Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Warlock]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel1 = CharacterOptions.selectAbilityOption('warlock/select-spell-up-to-level-1', {
  name: 'Warlock Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Warlock]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel2 = CharacterOptions.selectAbilityOption('warlock/select-spell-up-to-level-2', {
  name: 'Warlock Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Warlock]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel3 = CharacterOptions.selectAbilityOption('warlock/select-spell-up-to-level-3', {
  name: 'Warlock Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Warlock]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel4 = CharacterOptions.selectAbilityOption('warlock/select-spell-up-to-level-4', {
  name: 'Warlock Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Warlock]],
  },
  loadout: null,
})

export const SelectSpellUpToLevel5 = CharacterOptions.selectAbilityOption('warlock/select-spell-up-to-level-5', {
  name: 'Warlock Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4, Spells.Rank5], [Warlock]],
  },
  loadout: null,
})

const gainInvocation = CharacterEffects.gainCharacterOption(SelectEldritchInvocation)

const gainCantrip = CharacterEffects.gainCharacterOption(SelectCantrip)

export const EldritchInvocations = Traits.defineTrait('warlock/eldritch-invocations', {
  name: 'Eldritch Invocations',
  description:
    "Your invocations are pieces of forbidden knowledge that grant magical abilities or other lessons, and you learn more at higher levels. Whenever you gain a Warlock level, you can replace one with another you qualify for, unless it's a prerequisite for another you have. You can have each invocation only once unless it says otherwise.",
  effects: [],
})

export const PactMagic = Traits.defineTrait('warlock/pact-magic', {
  name: 'Pact Magic',
  description:
    'You cast Warlock spells with **Charisma**, and can use an Arcane Focus as your Spellcasting Focus. All your Pact Magic slots have the same level, and any spell you cast with one is cast at that level: **1**, **2** from Warlock level 3, **3** from level 5, **4** from level 7, and **5** from level 9.\n\nWhenever you gain a Warlock level, you can replace one of your cantrips and one of your prepared spells with others from the Warlock list, of a level no higher than your slots.\n\nIf you also have the Spellcasting feature, you can use Pact Magic slots for the spells you prepared with it, and its slots for your Warlock spells.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.gainResourcePool(PactMagicSlots),
  ],
})

export const WarlockSubclass = Tags.defineTraitTag('warlock/subclass', { name: 'Warlock Subclass' })

export const SelectWarlockSubclass = CharacterOptions.selectTraitOption('warlock/select-subclass', {
  name: 'Warlock Subclass',
  filter: { tags: [WarlockSubclass] },
})

export const CoreTraits = Traits.defineTrait('warlock/core-traits', {
  name: 'Warlock Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(3))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Wisdom),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Charisma),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('warlock/level-1', {
  name: 'Warlock',
  description:
    "An occultist empowered by a **pact** with an otherworldly patron, who wields eldritch magic and forbidden knowledge.\n\n**Primary Ability:** Charisma\n\n**Hit Point Die:** d8 per Warlock level\n\n**Starting Equipment:** Leather Armor, Sickle, 2 Daggers, Arcane Focus (orb), Book (occult lore), Scholar's Pack, and 15 GP; or 100 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([
      Expressions.equals([CharacterValues.Level, 1]),
      Expressions.and([Expressions.greaterThanOrEqual(PlayerCharacteristics.Charisma.variable, 13)]),
    ]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.conditional(
      Expressions.and([Expressions.not(Expressions.equals([CharacterValues.Level, 1])), Expressions.not(Traits.traitPrerequisite(CoreTraits))]),
      [CharacterEffects.gainTrait(Proficiencies.LightArmor)]
    ),
    CharacterEffects.gainTrait(EldritchInvocations),
    CharacterEffects.gainTrait(PactMagic),
    gainInvocation,
    gainCantrip,
    gainCantrip,
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
  ],
})

export const Level2 = Traits.defineTrait('warlock/level-2', {
  name: 'Warlock (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    gainInvocation,
    gainInvocation,
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel1),
  ],
})

export const MagicalCunning = Abilities.defineAbility('warlock/magical-cunning', {
  name: 'Magical Cunning',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  resource: oncePerLongRest,
  actions: [
    Actions.action({
      name: 'Perform the Rite',
      description: 'You regain only expended slots, and round up half your maximum.',
      class: ActionClass.Activity,
      annotation: '1 minute',
      costs: [
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(
            PactMagicSlots,
            Expressions.descriptive(
              'up to half your maximum number of',
              NumericExpressions.round(NumericExpressions.multiply([PactMagicSlotCount, 0.5]), 0, RoundingMode.Ceiling)
            )
          ),
        ]),
      ],
    }),
  ],
})

export const Level3 = Traits.defineTrait('warlock/level-3', {
  name: 'Warlock (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectWarlockSubclass),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
  ],
})

export const Level4 = Traits.defineTrait('warlock/level-4', {
  name: 'Warlock (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    gainCantrip,
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel2),
  ],
})

export const Level5 = Traits.defineTrait('warlock/level-5', {
  name: 'Warlock (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    gainInvocation,
    gainInvocation,
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
  ],
})

export const Level6 = Traits.defineTrait('warlock/level-6', {
  name: 'Warlock (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel3),
  ],
})

export const Level7 = Traits.defineTrait('warlock/level-7', {
  name: 'Warlock (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    gainInvocation,
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
  ],
})

export const Level8 = Traits.defineTrait('warlock/level-8', {
  name: 'Warlock (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel4),
  ],
})

export const Level9 = Traits.defineTrait('warlock/level-9', {
  name: 'Warlock (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    gainInvocation,
    CharacterEffects.gainAbility(Spells.ContactOtherPlane, null),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
  ],
})

export const ContactPatron = Abilities.defineAbility('warlock/contact-patron', {
  name: 'Contact Patron',
  description: 'You always have **Contact Other Plane** prepared.',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  resource: oncePerLongRest,
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      name: 'Contact Other Plane',
      description: "You cast the spell without expending a spell slot to contact your patron, and automatically succeed on the spell's saving throw.",
      class: ActionClass.Activity,
      annotation: '1 minute',
    }),
  ],
})

export const Level10 = Traits.defineTrait('warlock/level-10', {
  name: 'Warlock (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    gainCantrip,
  ],
})

export const SelectMysticArcanum6 = CharacterOptions.selectAbilityOption('warlock/select-mystic-arcanum-6', {
  name: 'Mystic Arcanum (Level 6)',
  filter: {
    tags: [Spells.Spell, Spells.Rank6, Warlock],
  },
  loadout: null,
})

export const SelectMysticArcanum7 = CharacterOptions.selectAbilityOption('warlock/select-mystic-arcanum-7', {
  name: 'Mystic Arcanum (Level 7)',
  filter: {
    tags: [Spells.Spell, Spells.Rank7, Warlock],
  },
  loadout: null,
})

export const SelectMysticArcanum8 = CharacterOptions.selectAbilityOption('warlock/select-mystic-arcanum-8', {
  name: 'Mystic Arcanum (Level 8)',
  filter: {
    tags: [Spells.Spell, Spells.Rank8, Warlock],
  },
  loadout: null,
})

export const SelectMysticArcanum9 = CharacterOptions.selectAbilityOption('warlock/select-mystic-arcanum-9', {
  name: 'Mystic Arcanum (Level 9)',
  filter: {
    tags: [Spells.Spell, Spells.Rank9, Warlock],
  },
  loadout: null,
})

export const Level11 = Traits.defineTrait('warlock/level-11', {
  name: 'Warlock (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
    CharacterEffects.gainCharacterOption(SelectMysticArcanum6),
  ],
})

export const MysticArcanum6 = Abilities.defineAbility('warlock/mystic-arcanum-6', {
  name: 'Mystic Arcanum (Level 6)',
  description: 'Whenever you gain a Warlock level, you can replace one of your arcanum spells with another Warlock spell of the same level.',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Cast Your Level 6 Arcanum',
      description: 'You cast the level 6 spell you chose without expending a spell slot.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
})

export const Level12 = Traits.defineTrait('warlock/level-12', {
  name: 'Warlock (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    gainInvocation,
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('warlock/level-13', {
  name: 'Warlock (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
    CharacterEffects.gainCharacterOption(SelectMysticArcanum7),
  ],
})

export const MysticArcanum7 = Abilities.defineAbility('warlock/mystic-arcanum-7', {
  name: 'Mystic Arcanum (Level 7)',
  description: 'Whenever you gain a Warlock level, you can replace one of your arcanum spells with another Warlock spell of the same level.',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Cast Your Level 7 Arcanum',
      description: 'You cast the level 7 spell you chose without expending a spell slot.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
})

export const Level14 = Traits.defineTrait('warlock/level-14', {
  name: 'Warlock (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
  ],
})

export const Level15 = Traits.defineTrait('warlock/level-15', {
  name: 'Warlock (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    gainInvocation,
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
    CharacterEffects.gainCharacterOption(SelectMysticArcanum8),
  ],
})

export const MysticArcanum8 = Abilities.defineAbility('warlock/mystic-arcanum-8', {
  name: 'Mystic Arcanum (Level 8)',
  description: 'Whenever you gain a Warlock level, you can replace one of your arcanum spells with another Warlock spell of the same level.',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Cast Your Level 8 Arcanum',
      description: 'You cast the level 8 spell you chose without expending a spell slot.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
})

export const Level16 = Traits.defineTrait('warlock/level-16', {
  name: 'Warlock (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level17 = Traits.defineTrait('warlock/level-17', {
  name: 'Warlock (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
    CharacterEffects.gainCharacterOption(SelectMysticArcanum9),
  ],
})

export const MysticArcanum9 = Abilities.defineAbility('warlock/mystic-arcanum-9', {
  name: 'Mystic Arcanum (Level 9)',
  description: 'Whenever you gain a Warlock level, you can replace one of your arcanum spells with another Warlock spell of the same level.',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Cast Your Level 9 Arcanum',
      description: 'You cast the level 9 spell you chose without expending a spell slot.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
})

export const Level18 = Traits.defineTrait('warlock/level-18', {
  name: 'Warlock (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    gainInvocation,
  ],
})

export const Level19 = Traits.defineTrait('warlock/level-19', {
  name: 'Warlock (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
    CharacterEffects.gainCharacterOption(SelectSpellUpToLevel5),
  ],
})

export const EldritchMaster = Traits.defineTrait('warlock/eldritch-master', {
  name: 'Eldritch Master',
  effects: [
    CharacterEffects.modifyAbility(
      MagicalCunning,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Perform the Rite',
              description: 'You regain only expended slots.',
              class: ActionClass.Activity,
              annotation: '1 minute',
              costs: [
                {
                  cost: 1,
                },
              ],
              effects: [
                Actions.on(ActionRole.Self, [Actions.gainResource(PactMagicSlots, Expressions.descriptive('all of your', PactMagicSlotCount))]),
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Level20 = Traits.defineTrait('warlock/level-20', {
  name: 'Warlock (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(WarlockLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainTrait(EldritchMaster),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Archfey Patron

export const ArchfeySpells = Traits.defineTrait('warlock/archfey-spells', {
  name: 'Archfey Spells',
  description:
    'Your patron ensures that you always have these spells prepared. They count as Warlock spells, but not against the number you can prepare.',
  effects: [
    CharacterEffects.gainAbility(Spells.CalmEmotions, null),
    CharacterEffects.gainAbility(Spells.FaerieFire, null),
    CharacterEffects.gainAbility(Spells.MistyStep, null),
    CharacterEffects.gainAbility(Spells.PhantasmalForce, null),
    CharacterEffects.gainAbility(Spells.Sleep, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.Blink, null),
      CharacterEffects.gainAbility(Spells.PlantGrowth, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.DominateBeast, null),
      CharacterEffects.gainAbility(Spells.GreaterInvisibility, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.DominatePerson, null),
      CharacterEffects.gainAbility(Spells.Seeming, null),
    ]),
  ],
})

const teleport = Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 30)])

const castMistyStep = Actions.action({
  name: 'Misty Step',
  description: 'You cast the spell without expending a spell slot.',
  class: ActionClass.Action,
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
    {
      cost: 1,
    },
  ],
  effects: [teleport],
})

const steps: Array<ActionChoiceOptionProps> = [
  {
    label: 'Refreshing Step',
    effects: [
      Actions.descriptive('Immediately after you teleport:'),
      Actions.select({
        range: 10,
        targets: Spells.AnyCreature,
        effects: [Actions.gainResource(TemporaryHitPointResourcePool, RandomExpressions.dice(1, 10))],
      }),
    ],
  },
  {
    label: 'Taunting Step',
    effects: [
      Actions.descriptive('The area is centered on the space you left.'),
      Actions.select({
        area: {
          type: AreaShape.Sphere,
          radius: 5,
        },
        effects: [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition('Taunting Step', {
                  duration: Spells.untilStartOfYourNextTurn,
                  effects: [CharacterEffects.descriptive('It has Disadvantage on attack rolls against creatures other than you.')],
                }),
              ],
              failure: [],
            },
          }),
        ],
      }),
    ],
  },
]

const mistyEscapeSteps: Array<ActionChoiceOptionProps> = [
  {
    label: 'Disappearing Step',
    effects: [
      Actions.on(ActionRole.Self, [
        Actions.condition(Invisible, {
          duration: [
            Spells.untilStartOfYourNextTurn,
            ActionDurations.endsOn({
              event: TriggerEvent.Attacks,
            }),
          ],
        }),
      ]),
      Actions.descriptive('It also ends immediately after you deal damage or cast a spell.'),
    ],
  },
  {
    label: 'Dreadful Step',
    effects: [
      Actions.descriptive('The area is centered on the space you left or the space you appear in (your choice).'),
      Actions.select({
        area: {
          type: AreaShape.Sphere,
          radius: 5,
        },
        effects: [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.damage(RandomExpressions.dice(2, 10), Psychic)],
              failure: [],
            },
          }),
        ],
      }),
    ],
  },
]

export const StepsOfTheFey = Abilities.defineAbility('warlock/steps-of-the-fey', {
  name: 'Steps of the Fey',
  universal: false,
  resource: {
    size: NumericExpressions.max([1, CharismaModifier.variable]),
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  actions: [
    castMistyStep,
    Actions.action({
      name: 'Add a Step Effect',
      description: 'Whenever you cast **Misty Step**, with or without this feature, you can choose one of these additional effects.',
      class: ActionClass.Free,
      effects: [Actions.choose(steps)],
    }),
  ],
})

export const MistyEscape = Traits.defineTrait('warlock/misty-escape', {
  name: 'Misty Escape',
  effects: [
    CharacterEffects.modifyAbility(
      StepsOfTheFey,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            castMistyStep,
            Actions.action({
              name: 'Misty Escape',
              description: 'You cast **Misty Step** as a Reaction. You can expend a spell slot instead of a use of this feature.',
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
                event: TriggerEvent.TakesDamage,
              },
              effects: [teleport],
            }),
            Actions.action({
              name: 'Add a Step Effect',
              description: 'Whenever you cast **Misty Step**, with or without this feature, you can choose one of these additional effects.',
              class: ActionClass.Free,
              effects: [Actions.choose([...steps, ...mistyEscapeSteps])],
            }),
          ]),
        })
      )
    ),
  ],
})

export const ArchfeyPatron = Traits.defineTrait('warlock/archfey-patron', {
  name: 'Archfey Patron',
  description: 'A bargain with the **whimsical Fey**, whose magic lets you slip between places and beguile minds.',
  tags: [WarlockSubclass],
  effects: [
    CharacterEffects.gainTrait(ArchfeySpells),
    CharacterEffects.gainAbility(StepsOfTheFey),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level6), [CharacterEffects.gainTrait(MistyEscape)]),
  ],
})

export const BeguilingDefenses = Abilities.defineAbility('warlock/beguiling-defenses', {
  name: 'Beguiling Defenses',
  prerequisites: [Traits.traitPrerequisite(ArchfeyPatron), Traits.traitPrerequisite(Level10)],
  resource: oncePerLongRest,
  effects: [CharacterEffects.descriptive('You are immune to the [Charmed](condition-tag:charmed) condition.')],
  costs: [
    {
      cost: 1,
      resource: Reactions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Turn the Attack',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
        requirement: 'You can see the attacker.',
      },
      effects: [
        Actions.descriptive('You take half the damage of the attack, rounded down.'),
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.descriptive('It takes Psychic damage equal to the damage you take.')],
              failure: [],
            },
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Beguiling Defenses',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: PactMagicSlots,
        },
      ],
    }),
  ],
})

export const BewitchingMagic = Abilities.defineAbility('warlock/bewitching-magic', {
  name: 'Bewitching Magic',
  prerequisites: [Traits.traitPrerequisite(ArchfeyPatron), Traits.traitPrerequisite(Level14)],
  effects: [
    CharacterEffects.descriptive(
      'Immediately after you cast an **Enchantment** or **Illusion** spell using an action and a spell slot, you can cast **Misty Step** as part of the same action and without expending a spell slot.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Celestial Patron

export const CelestialSpells = Traits.defineTrait('warlock/celestial-spells', {
  name: 'Celestial Spells',
  description:
    'Your patron ensures that you always have these spells prepared. They count as Warlock spells, but not against the number you can prepare.',
  effects: [
    CharacterEffects.gainAbility(Spells.Aid, null),
    CharacterEffects.gainAbility(Spells.CureWounds, null),
    CharacterEffects.gainAbility(Spells.GuidingBolt, null),
    CharacterEffects.gainAbility(Spells.LesserRestoration, null),
    CharacterEffects.gainAbility(Spells.Light, null),
    CharacterEffects.gainAbility(Spells.SacredFlame, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.Daylight, null),
      CharacterEffects.gainAbility(Spells.Revivify, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.GuardianOfFaith, null),
      CharacterEffects.gainAbility(Spells.WallOfFire, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.GreaterRestoration, null),
      CharacterEffects.gainAbility(Spells.SummonCelestial, null),
    ]),
  ],
})

export const CelestialPatron = Traits.defineTrait('warlock/celestial-patron', {
  name: 'Celestial Patron',
  description: 'An agreement with a being of the **Upper Planes**, whose holy light heals your allies and sears your foes.',
  tags: [WarlockSubclass],
  effects: [CharacterEffects.gainTrait(CelestialSpells)],
})

export const HealingLight = Abilities.defineAbility('warlock/healing-light', {
  name: 'Healing Light',
  description: 'You have a pool of d6s that you spend to heal.',
  prerequisites: [Traits.traitPrerequisite(CelestialPatron)],
  resource: {
    size: NumericExpressions.sum([1, WarlockLevel.variable]),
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
      resource: BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Heal',
      description:
        'You must be able to see the creature. You can expend more dice at once, up to your **Charisma modifier** (minimum of one die), to restore another 1d6 Hit Points for each.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 60,
          targets: Spells.AnyCreature,
          effects: [Actions.gainResource(HitPointResourcePool, RandomExpressions.dice(1, 6))],
        }),
      ],
    }),
  ],
})

export const RadiantSoul = Abilities.defineAbility('warlock/radiant-soul', {
  name: 'Radiant Soul',
  prerequisites: [Traits.traitPrerequisite(CelestialPatron), Traits.traitPrerequisite(Level6)],
  effects: [
    CharacterEffects.descriptive('You have **Resistance** to Radiant damage.'),
    CharacterEffects.descriptive(
      "Once per turn, when a spell you cast deals Radiant or Fire damage, you can add your **Charisma modifier** to that spell's damage against one of its targets."
    ),
  ],
})

export const CelestialResilience = Abilities.defineAbility('warlock/celestial-resilience', {
  name: 'Celestial Resilience',
  prerequisites: [Traits.traitPrerequisite(CelestialPatron), Traits.traitPrerequisite(Level10)],
  actions: [
    Actions.action({
      description:
        'You gain this benefit whenever you use **Magical Cunning** or finish a Short or Long Rest. You must be able to see the other creatures.',
      class: ActionClass.Free,
      effects: [
        Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, levelPlusCharisma)]),
        Actions.select({
          range: Maths.Infinity,
          count: 5,
          effects: [
            Actions.gainResource(
              TemporaryHitPointResourcePool,
              NumericExpressions.sum([
                NumericExpressions.round(NumericExpressions.multiply([WarlockLevel.variable, 1 / 2]), 0, RoundingMode.Floor),
                CharismaModifier.variable,
              ])
            ),
          ],
        }),
      ],
    }),
  ],
})

export const SearingVengeance = Abilities.defineAbility('warlock/searing-vengeance', {
  name: 'Searing Vengeance',
  prerequisites: [Traits.traitPrerequisite(CelestialPatron), Traits.traitPrerequisite(Level14)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You can use this when you or an ally is about to make a Death Saving Throw.',
      class: ActionClass.Free,
      effects: [
        Actions.select({
          range: 60,
          targets: [ActionRelation.Origin, ActionRelation.Ally],
          effects: [
            Actions.descriptive(
              'It regains Hit Points equal to half its Hit Point maximum, and can end the [Prone](condition-tag:prone) condition on itself.'
            ),
            Actions.select({
              from: ActionRole.Target,
              area: {
                type: AreaShape.Sphere,
                radius: 30,
              },
              targets: [ActionRelation.Enemy],
              effects: [
                Actions.damage(NumericExpressions.sum([RandomExpressions.dice(2, 8), CharismaModifier.variable]), Radiant),
                Actions.condition(Blinded, {
                  duration: ActionDurations.until(GameTimeUnit.Turn),
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Fiend Patron

export const FiendSpells = Traits.defineTrait('warlock/fiend-spells', {
  name: 'Fiend Spells',
  description:
    'Your patron ensures that you always have these spells prepared. They count as Warlock spells, but not against the number you can prepare.',
  effects: [
    CharacterEffects.gainAbility(Spells.BurningHands, null),
    CharacterEffects.gainAbility(Spells.Command, null),
    CharacterEffects.gainAbility(Spells.ScorchingRay, null),
    CharacterEffects.gainAbility(Spells.Suggestion, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.Fireball, null),
      CharacterEffects.gainAbility(Spells.StinkingCloud, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.FireShield, null),
      CharacterEffects.gainAbility(Spells.WallOfFire, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.Geas, null),
      CharacterEffects.gainAbility(Spells.InsectPlague, null),
    ]),
  ],
})

export const FiendishResilienceLoadout = Loadout.defineLoadoutType('warlock/fiendish-resilience', { name: 'Fiendish Resilience' })

export const FiendishResilience = Traits.defineTrait('warlock/fiendish-resilience', {
  name: 'Fiendish Resilience',
  description:
    'You have Resistance to one damage type of your choice, other than Force. Whenever you finish a Short or Long Rest, you can choose a different one.',
  effects: [CharacterEffects.gainLoadoutSlot(FiendishResilienceLoadout, {})],
})

export const FiendPatron = Traits.defineTrait('warlock/fiend-patron', {
  name: 'Fiend Patron',
  description: 'A deal with a mighty evil of the **Lower Planes**, whose power brings you fire, luck, and resilience.',
  tags: [WarlockSubclass],
  effects: [
    CharacterEffects.gainTrait(FiendSpells),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [CharacterEffects.gainTrait(FiendishResilience)]),
  ],
})

export const DarkOnesBlessing = Abilities.defineAbility('warlock/dark-ones-blessing', {
  name: "Dark One's Blessing",
  prerequisites: [Traits.traitPrerequisite(FiendPatron)],
  actions: [
    Actions.action({
      description: 'You gain this benefit when you reduce an enemy to 0 Hit Points, or when someone else does so to an enemy within 10 feet of you.',
      class: ActionClass.Free,
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.max([1, levelPlusCharisma]))])],
    }),
  ],
})

export const DarkOnesOwnLuck = Abilities.defineAbility('warlock/dark-ones-own-luck', {
  name: "Dark One's Own Luck",
  prerequisites: [Traits.traitPrerequisite(FiendPatron), Traits.traitPrerequisite(Level6)],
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
    },
  ],
  actions: [
    Actions.action({
      description:
        'When you make an ability check or a saving throw, you can add **1d10** to the roll. You can do so after seeing the roll but before any of its effects occur, and no more than once per roll.',
      class: ActionClass.Free,
    }),
  ],
})

export const FiendishResilienceAcid = Abilities.defineAbility('warlock/fiendish-resilience/acid', {
  name: 'Acid',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Acid damage.')],
})

export const FiendishResilienceBludgeoning = Abilities.defineAbility('warlock/fiendish-resilience/bludgeoning', {
  name: 'Bludgeoning',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Bludgeoning damage.')],
})

export const FiendishResilienceCold = Abilities.defineAbility('warlock/fiendish-resilience/cold', {
  name: 'Cold',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Cold damage.')],
})

export const FiendishResilienceFire = Abilities.defineAbility('warlock/fiendish-resilience/fire', {
  name: 'Fire',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Fire damage.')],
})

export const FiendishResilienceLightning = Abilities.defineAbility('warlock/fiendish-resilience/lightning', {
  name: 'Lightning',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Lightning damage.')],
})

export const FiendishResilienceNecrotic = Abilities.defineAbility('warlock/fiendish-resilience/necrotic', {
  name: 'Necrotic',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Necrotic damage.')],
})

export const FiendishResiliencePiercing = Abilities.defineAbility('warlock/fiendish-resilience/piercing', {
  name: 'Piercing',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Piercing damage.')],
})

export const FiendishResiliencePoison = Abilities.defineAbility('warlock/fiendish-resilience/poison', {
  name: 'Poison',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Poison damage.')],
})

export const FiendishResiliencePsychic = Abilities.defineAbility('warlock/fiendish-resilience/psychic', {
  name: 'Psychic',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Psychic damage.')],
})

export const FiendishResilienceRadiant = Abilities.defineAbility('warlock/fiendish-resilience/radiant', {
  name: 'Radiant',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Radiant damage.')],
})

export const FiendishResilienceSlashing = Abilities.defineAbility('warlock/fiendish-resilience/slashing', {
  name: 'Slashing',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Slashing damage.')],
})

export const FiendishResilienceThunder = Abilities.defineAbility('warlock/fiendish-resilience/thunder', {
  name: 'Thunder',
  loadout: FiendishResilienceLoadout,
  prerequisites: [Traits.traitPrerequisite(FiendishResilience)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Thunder damage.')],
})

export const AllFiendishResiliences = [
  FiendishResilienceAcid,
  FiendishResilienceBludgeoning,
  FiendishResilienceCold,
  FiendishResilienceFire,
  FiendishResilienceLightning,
  FiendishResilienceNecrotic,
  FiendishResiliencePiercing,
  FiendishResiliencePoison,
  FiendishResiliencePsychic,
  FiendishResilienceRadiant,
  FiendishResilienceSlashing,
  FiendishResilienceThunder,
]

export const HurlThroughHell = Abilities.defineAbility('warlock/hurl-through-hell', {
  name: 'Hurl Through Hell',
  prerequisites: [Traits.traitPrerequisite(FiendPatron), Traits.traitPrerequisite(Level14)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You can use this once per turn.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: PlayerCharacteristics.SpellSaveDC,
            defense: CharismaSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.descriptive('It disappears and hurtles through the Lower Planes.'),
                Actions.damage(RandomExpressions.dice(8, 10), Psychic),
                Actions.descriptive("A Fiend doesn't take this damage."),
                Actions.condition(Incapacitated, {
                  duration: Spells.untilEndOfYourNextTurn,
                  endEffects: [Actions.descriptive('It returns to the space it left, or the nearest unoccupied space.')],
                }),
              ],
              failure: [],
            },
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Hurl Through Hell',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: PactMagicSlots,
        },
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Great Old One Patron

export const GreatOldOneSpells = Traits.defineTrait('warlock/great-old-one-spells', {
  name: 'Great Old One Spells',
  description:
    'Your patron ensures that you always have these spells prepared. They count as Warlock spells, but not against the number you can prepare.',
  effects: [
    CharacterEffects.gainAbility(Spells.DetectThoughts, null),
    CharacterEffects.gainAbility(Spells.DissonantWhispers, null),
    CharacterEffects.gainAbility(Spells.PhantasmalForce, null),
    CharacterEffects.gainAbility(Spells.TashasHideousLaughter, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.gainAbility(Spells.Clairvoyance, null),
      CharacterEffects.gainAbility(Spells.HungerOfHadar, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.gainAbility(Spells.Confusion, null),
      CharacterEffects.gainAbility(Spells.SummonAberration, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.gainAbility(Spells.ModifyMemory, null),
      CharacterEffects.gainAbility(Spells.Telekinesis, null),
    ]),
  ],
})

export const GreatOldOnePatron = Traits.defineTrait('warlock/great-old-one-patron', {
  name: 'Great Old One Patron',
  description: 'A bond with an **unfathomable being** of the Far Realm or an elder god, whose secrets open minds to you.',
  tags: [WarlockSubclass],
  effects: [
    CharacterEffects.gainTrait(GreatOldOneSpells),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [CharacterEffects.gainAbility(Spells.Hex, null)]),
  ],
})

export const AwakenedMind = Abilities.defineAbility('warlock/awakened-mind', {
  name: 'Awakened Mind',
  prerequisites: [Traits.traitPrerequisite(GreatOldOnePatron)],
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
  ],
  actions: [
    Actions.action({
      description: 'You must be able to see the creature. The connection ends early if you use this feature to connect with a different creature.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.condition('Awakened Mind', {
              duration: ActionDurations.minutes(WarlockLevel.variable),
              effects: [
                CharacterEffects.descriptive(
                  'You and it can communicate telepathically while within a number of miles of each other equal to your Charisma modifier (minimum of 1 mile). To understand each other, you each must mentally use a language the other knows.'
                ),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const PsychicSpells = Abilities.defineAbility('warlock/psychic-spells', {
  name: 'Psychic Spells',
  prerequisites: [Traits.traitPrerequisite(GreatOldOnePatron)],
  effects: [
    CharacterEffects.descriptive('When you cast a Warlock spell that deals damage, you can change its damage type to **Psychic**.'),
    CharacterEffects.descriptive(
      'When you cast a Warlock spell that is an **Enchantment** or **Illusion**, you can do so without Verbal or Somatic components.'
    ),
  ],
})

export const ClairvoyantCombatant = Abilities.defineAbility('warlock/clairvoyant-combatant', {
  name: 'Clairvoyant Combatant',
  prerequisites: [Traits.traitPrerequisite(GreatOldOnePatron), Traits.traitPrerequisite(Level6)],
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
      description: 'You can use this when you form a telepathic bond with a creature using your **Awakened Mind**, targeting that creature.',
      class: ActionClass.Free,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Clairvoyant Combatant', {
                    duration: ActionDurations.minutes(WarlockLevel.variable),
                    effects: [
                      CharacterEffects.descriptive(
                        'It has Disadvantage on attack rolls against you, and you have Advantage on attack rolls against it.'
                      ),
                      CharacterEffects.descriptive('This ends early if the bond does.'),
                    ],
                  }),
                ],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Restore Clairvoyant Combatant',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: PactMagicSlots,
        },
      ],
    }),
  ],
})

export const EldritchHex = Abilities.defineAbility('warlock/eldritch-hex', {
  name: 'Eldritch Hex',
  prerequisites: [Traits.traitPrerequisite(GreatOldOnePatron), Traits.traitPrerequisite(Level10)],
  effects: [
    CharacterEffects.descriptive(
      'You always have **Hex** prepared. When you cast it and choose an ability, the target also has Disadvantage on **saving throws** of that ability for the duration of the spell.'
    ),
  ],
})

export const ThoughtShield = Abilities.defineAbility('warlock/thought-shield', {
  name: 'Thought Shield',
  prerequisites: [Traits.traitPrerequisite(GreatOldOnePatron), Traits.traitPrerequisite(Level10)],
  effects: [
    CharacterEffects.descriptive("Your thoughts can't be read by telepathy or other means unless you allow it."),
    CharacterEffects.descriptive('You have **Resistance** to Psychic damage.'),
  ],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.TakesDamage,
      damageTypes: [Psychic],
      requirement: 'A creature dealt the damage.',
      effects: [Actions.on(ActionRole.Object, [Actions.descriptive('It takes the same amount of damage that you take.')])],
    }),
  ],
})

export const CreateThrall = Abilities.defineAbility('warlock/create-thrall', {
  name: 'Create Thrall',
  prerequisites: [Traits.traitPrerequisite(GreatOldOnePatron), Traits.traitPrerequisite(Level14)],
  effects: [
    CharacterEffects.descriptive(
      "When you cast **Summon Aberration**, you can modify it so that it doesn't require Concentration. If you do, its duration becomes **1 minute** for that casting, and the Aberration has Temporary Hit Points equal to your Warlock level plus your Charisma modifier when summoned."
    ),
    CharacterEffects.descriptive(
      'The first time each turn the Aberration hits a creature under the effect of your **Hex**, it deals extra Psychic damage equal to the bonus damage of that spell.'
    ),
  ],
})

export const AllWarlockEntities = [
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
  WarlockSubclass,
  EldritchInvocations,
  PactMagic,
  MagicalCunning,
  ContactPatron,
  MysticArcanum6,
  MysticArcanum7,
  MysticArcanum8,
  MysticArcanum9,
  EldritchMaster,
  ArchfeySpells,
  ArchfeyPatron,
  StepsOfTheFey,
  MistyEscape,
  BeguilingDefenses,
  BewitchingMagic,
  CelestialSpells,
  CelestialPatron,
  HealingLight,
  RadiantSoul,
  CelestialResilience,
  SearingVengeance,
  FiendSpells,
  FiendPatron,
  DarkOnesBlessing,
  DarkOnesOwnLuck,
  FiendishResilienceLoadout,
  FiendishResilience,
  ...AllFiendishResiliences,
  HurlThroughHell,
  GreatOldOneSpells,
  GreatOldOnePatron,
  AwakenedMind,
  PsychicSpells,
  ClairvoyantCombatant,
  EldritchHex,
  ThoughtShield,
  CreateThrall,
  ...AllEldritchInvocationEntities,
]
