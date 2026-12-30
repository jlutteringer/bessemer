import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  CharacterValues,
  Loadout,
  ResourcePools,
  Tags,
  Traits,
} from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, ModifyTarget, MovementType, TouchRange, TriggerEvent, TurnBoundary } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ResourceCostProps } from '@simulacrum/ruleset/resource-pool'
import { TraitReference } from '@simulacrum/ruleset/trait'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, UnarmedAttack, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { IsWearingHeavyArmor, IsWieldingShield, HideArmor, ChainShirt, ScaleMail, Breastplate, HalfPlateArmor } from '@simulacrum/ruleset-dnd5e/armor'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { HitPointDice } from '@simulacrum/ruleset-dnd5e/common'
import { Grappled, Invisible, Poisoned, Prone } from '@simulacrum/ruleset-dnd5e/condition'
import { Bludgeoning, Piercing, Poison, Slashing } from '@simulacrum/ruleset-dnd5e/damage-type'
import { WeaponMasteryLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { HitPointResourcePool, TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { FullCasterSlots, HalfCasterSlots, ThirdCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Cleric, Druid, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import * as AbilityScoreIncreases from '@simulacrum/ruleset-dnd5e/tag/ability-score-increase'
import * as ArtisansTools from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { FightingStyle } from '@simulacrum/ruleset-dnd5e/tag/fighting-style'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillExpertise from '@simulacrum/ruleset-dnd5e/tag/skill-expertise'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import * as Tools from '@simulacrum/ruleset-dnd5e/tag/tool'
import { AttackRoll, SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'
import { RoundingMode } from '@bessemer/cornerstone/math'

const {
  ArmorClass,
  ConstitutionModifier,
  ConstitutionSave,
  ConstitutionSaveDC,
  DexteritySave,
  HitPoints,
  Initiative,
  MeleeAttack,
  MovementSpeed,
  ProficiencyBonus,
  StrengthModifier,
  StrengthSave,
  StrengthSaveDC,
} = PlayerCharacteristics

export const Feat = Tags.defineTraitTag('feat', { name: 'Feat' })

export const OriginFeat = Tags.defineTraitTag('feat/origin', { name: 'Origin Feat' })

export const EpicBoon = Tags.defineTraitTag('feat/epic-boon', { name: 'Epic Boon' })

// A choice of feat without a category allows any of them; each feat's prerequisites decide whether it is offered
const anyFeat = { tags: [[Feat, OriginFeat, FightingStyle, EpicBoon]] }

export const SelectFeat = CharacterOptions.selectTraitOption('feat/select', { name: 'Feat', filter: anyFeat })

export const SelectEpicBoon = CharacterOptions.selectTraitOption('feat/select-epic-boon', { name: 'Epic Boon', filter: anyFeat })

export const SelectOriginFeat = CharacterOptions.selectTraitOption('feat/select-origin', {
  name: 'Origin Feat',
  filter: { tags: [OriginFeat] },
})

// ---------------------------------------------------------------------------------------------------------------------
// Shared

const Spellcasting = Expressions.or([
  Traits.traitPrerequisite(FullCasterSlots),
  Traits.traitPrerequisite(HalfCasterSlots),
  Traits.traitPrerequisite(ThirdCasterSlots),
])

// The Warlock's trait goes by id, because classes import feats
const SpellcastingOrPactMagic = Expressions.or([Spellcasting, Traits.traitPrerequisite('trait:warlock/pact-magic' as TraitReference)])

const bonusAction: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.BonusActions }]

const reaction: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.Reactions }]

const untilStartOfNextTurn = ActionDurations.rounds(1, { boundary: TurnBoundary.TurnStart })

const untilEndOfNextTurn = ActionDurations.rounds(1, { boundary: TurnBoundary.TurnEnd })

// ---------------------------------------------------------------------------------------------------------------------
// Origin feats

export const Alert = Traits.defineTrait('feat/alert', {
  effects: [
    CharacterEffects.modifyCharacteristic(Initiative, Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {})),
    CharacterEffects.descriptive(
      "**Initiative Swap:** right after you roll Initiative, you can swap your Initiative with that of one willing ally in the same combat. You can't if either of you is Incapacitated."
    ),
  ],
  name: 'Alert',
  tags: [OriginFeat],
})

export const SelectCrafterTools = CharacterOptions.selectTraitOption('feat/crafter/select-tools', {
  name: "Artisan's Tools",
  filter: {
    specificOptions: [
      ArtisansTools.CarpentersTools,
      ArtisansTools.LeatherworkersTools,
      ArtisansTools.MasonsTools,
      ArtisansTools.PottersTools,
      ArtisansTools.SmithsTools,
      ArtisansTools.TinkersTools,
      ArtisansTools.WeaversTools,
      ArtisansTools.WoodcarversTools,
    ],
  },
})

export const FastCrafting = Abilities.defineAbility('feat/crafter/fast-crafting', {
  name: 'Fast Crafting',
  actions: [
    Actions.action({
      description:
        "You craft one piece of gear with Artisan's Tools that you have and are proficient with. It falls apart when you finish another Long Rest.\n\n- **Carpenter's Tools:** Ladder, Torch\n- **Leatherworker's Tools:** Case, Pouch\n- **Mason's Tools:** Block and Tackle\n- **Potter's Tools:** Jug, Lamp\n- **Smith's Tools:** Ball Bearings, Bucket, Caltrops, Grappling Hook, Iron Pot\n- **Tinker's Tools:** Bell, Shovel, Tinderbox\n- **Weaver's Tools:** Basket, Rope, Net, Tent\n- **Woodcarver's Tools:** Club, Greatclub, Quarterstaff",
      class: ActionClass.Activity,
      annotation: 'Long Rest',
    }),
  ],
  universal: false,
})

export const Crafter = Traits.defineTrait('feat/crafter', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectCrafterTools),
    CharacterEffects.gainCharacterOption(SelectCrafterTools),
    CharacterEffects.gainCharacterOption(SelectCrafterTools),
    CharacterEffects.descriptive('**Discount:** you get a **20 percent** discount on any nonmagical item you buy.'),
    CharacterEffects.gainAbility(FastCrafting),
  ],
  name: 'Crafter',
  tags: [OriginFeat],
})

export const BattleMedic = Abilities.defineAbility('feat/healer/battle-medic', {
  name: 'Battle Medic',
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Actions,
    },
  ],
  actions: [
    Actions.action({
      description: "You take the Utilize action and expend one use of a Healer's Kit to tend to a creature.",
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 5,
          effects: [
            Actions.descriptive(
              'It can expend one of its Hit Point Dice. You roll that die, and it regains Hit Points equal to the roll plus your Proficiency Bonus.'
            ),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const Healer = Traits.defineTrait('feat/healer', {
  effects: [
    CharacterEffects.gainAbility(BattleMedic),
    CharacterEffects.descriptive(
      '**Healing Rerolls:** when you roll a **1** on a die for the Hit Points you restore with a spell or with Battle Medic, you can reroll it, and must use the new roll.'
    ),
  ],
  name: 'Healer',
  tags: [OriginFeat],
})

export const LuckPoints = ResourcePools.defineResourcePool('feat/lucky/luck-points', {
  name: 'Luck Points',
  size: ProficiencyBonus.variable,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const SpendLuck = Abilities.defineAbility('feat/lucky/spend-luck', {
  name: 'Lucky',
  costs: [
    {
      cost: 1,
      resource: LuckPoints,
    },
  ],
  actions: [
    Actions.action({
      name: 'Advantage',
      description: 'When you roll a d20 for a D20 Test, you give yourself Advantage on the roll.',
      class: ActionClass.Free,
    }),
    Actions.action({
      name: 'Disadvantage',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.Attacks,
        subject: {
          targets: [ActionRelation.Ally, ActionRelation.Enemy],
        },
        object: ActionRole.Self,
      },
      effects: [Actions.descriptive('The attack roll has Disadvantage.')],
    }),
  ],
  universal: false,
})

export const Lucky = Traits.defineTrait('feat/lucky', {
  description: 'Fortune bends your way when you need it to.',
  effects: [CharacterEffects.gainResourcePool(LuckPoints), CharacterEffects.gainAbility(SpendLuck)],
  name: 'Lucky',
  tags: [OriginFeat],
})

// Repeatable, because each list's feat chooses again
export const MagicInitiateIntelligence = Traits.defineTrait('feat/magic-initiate/spellcasting-ability/intelligence', {
  name: 'Intelligence',
  description: 'Intelligence is your spellcasting ability for these spells.',
  repeatable: true,
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const MagicInitiateWisdom = Traits.defineTrait('feat/magic-initiate/spellcasting-ability/wisdom', {
  name: 'Wisdom',
  description: 'Wisdom is your spellcasting ability for these spells.',
  repeatable: true,
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const MagicInitiateCharisma = Traits.defineTrait('feat/magic-initiate/spellcasting-ability/charisma', {
  name: 'Charisma',
  description: 'Charisma is your spellcasting ability for these spells.',
  repeatable: true,
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const SelectMagicInitiateClericCantrip = CharacterOptions.selectAbilityOption('feat/magic-initiate-cleric/select-cantrip', {
  name: 'Cantrips',
  filter: {
    tags: [Spells.Spell, Spells.Cantrip, Cleric],
  },
  loadout: null,
})

export const SelectMagicInitiateClericSpell = CharacterOptions.selectAbilityOption('feat/magic-initiate-cleric/select-spell', {
  name: 'Level 1 Spell',
  filter: {
    tags: [Spells.Spell, Spells.Rank1, Cleric],
  },
  loadout: null,
})

export const SelectMagicInitiateClericSpellcastingAbility = CharacterOptions.selectTraitOption(
  'feat/magic-initiate-cleric/select-spellcasting-ability',
  {
    name: 'Spellcasting Ability',
    filter: {
      specificOptions: [MagicInitiateIntelligence, MagicInitiateWisdom, MagicInitiateCharisma],
    },
  }
)

export const MagicInitiateClericCasting = Abilities.defineAbility('feat/magic-initiate-cleric/casting', {
  name: 'Magic Initiate (Cleric)',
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
      description:
        'You cast the level 1 Cleric spell you chose for this feat without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
  universal: false,
})

export const MagicInitiateCleric = Traits.defineTrait('feat/magic-initiate-cleric', {
  description: 'You can take this feat again for each of the other spell lists: Cleric, Druid, and Wizard.',
  effects: [
    CharacterEffects.gainCharacterOption(SelectMagicInitiateClericCantrip),
    CharacterEffects.gainCharacterOption(SelectMagicInitiateClericCantrip),
    CharacterEffects.gainCharacterOption(SelectMagicInitiateClericSpell),
    CharacterEffects.gainCharacterOption(SelectMagicInitiateClericSpellcastingAbility),
    CharacterEffects.descriptive('**Level 1 Spell:** you always have the level 1 Cleric spell you chose prepared.'),
    CharacterEffects.descriptive(
      '**Spell Change:** whenever you gain a level, you can replace one of the spells you chose for this feat with another of the same level from the Cleric spell list.'
    ),
    CharacterEffects.gainAbility(MagicInitiateClericCasting),
  ],
  name: 'Magic Initiate (Cleric)',
  tags: [OriginFeat],
})

export const SelectMagicInitiateDruidCantrip = CharacterOptions.selectAbilityOption('feat/magic-initiate-druid/select-cantrip', {
  name: 'Cantrips',
  filter: {
    tags: [Spells.Spell, Spells.Cantrip, Druid],
  },
  loadout: null,
})

export const SelectMagicInitiateDruidSpell = CharacterOptions.selectAbilityOption('feat/magic-initiate-druid/select-spell', {
  name: 'Level 1 Spell',
  filter: {
    tags: [Spells.Spell, Spells.Rank1, Druid],
  },
  loadout: null,
})

export const SelectMagicInitiateDruidSpellcastingAbility = CharacterOptions.selectTraitOption(
  'feat/magic-initiate-druid/select-spellcasting-ability',
  {
    name: 'Spellcasting Ability',
    filter: {
      specificOptions: [MagicInitiateIntelligence, MagicInitiateWisdom, MagicInitiateCharisma],
    },
  }
)

export const MagicInitiateDruidCasting = Abilities.defineAbility('feat/magic-initiate-druid/casting', {
  name: 'Magic Initiate (Druid)',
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
      description:
        'You cast the level 1 Druid spell you chose for this feat without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
  universal: false,
})

export const MagicInitiateDruid = Traits.defineTrait('feat/magic-initiate-druid', {
  description: 'You can take this feat again for each of the other spell lists: Cleric, Druid, and Wizard.',
  effects: [
    CharacterEffects.gainCharacterOption(SelectMagicInitiateDruidCantrip),
    CharacterEffects.gainCharacterOption(SelectMagicInitiateDruidCantrip),
    CharacterEffects.gainCharacterOption(SelectMagicInitiateDruidSpell),
    CharacterEffects.gainCharacterOption(SelectMagicInitiateDruidSpellcastingAbility),
    CharacterEffects.descriptive('**Level 1 Spell:** you always have the level 1 Druid spell you chose prepared.'),
    CharacterEffects.descriptive(
      '**Spell Change:** whenever you gain a level, you can replace one of the spells you chose for this feat with another of the same level from the Druid spell list.'
    ),
    CharacterEffects.gainAbility(MagicInitiateDruidCasting),
  ],
  name: 'Magic Initiate (Druid)',
  tags: [OriginFeat],
})

export const SelectMagicInitiateWizardCantrip = CharacterOptions.selectAbilityOption('feat/magic-initiate-wizard/select-cantrip', {
  name: 'Cantrips',
  filter: {
    tags: [Spells.Spell, Spells.Cantrip, Wizard],
  },
  loadout: null,
})

export const SelectMagicInitiateWizardSpell = CharacterOptions.selectAbilityOption('feat/magic-initiate-wizard/select-spell', {
  name: 'Level 1 Spell',
  filter: {
    tags: [Spells.Spell, Spells.Rank1, Wizard],
  },
  loadout: null,
})

export const SelectMagicInitiateWizardSpellcastingAbility = CharacterOptions.selectTraitOption(
  'feat/magic-initiate-wizard/select-spellcasting-ability',
  {
    name: 'Spellcasting Ability',
    filter: {
      specificOptions: [MagicInitiateIntelligence, MagicInitiateWisdom, MagicInitiateCharisma],
    },
  }
)

export const MagicInitiateWizardCasting = Abilities.defineAbility('feat/magic-initiate-wizard/casting', {
  name: 'Magic Initiate (Wizard)',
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
      description:
        'You cast the level 1 Wizard spell you chose for this feat without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
  universal: false,
})

export const MagicInitiateWizard = Traits.defineTrait('feat/magic-initiate-wizard', {
  description: 'You can take this feat again for each of the other spell lists: Cleric, Druid, and Wizard.',
  effects: [
    CharacterEffects.gainCharacterOption(SelectMagicInitiateWizardCantrip),
    CharacterEffects.gainCharacterOption(SelectMagicInitiateWizardCantrip),
    CharacterEffects.gainCharacterOption(SelectMagicInitiateWizardSpell),
    CharacterEffects.gainCharacterOption(SelectMagicInitiateWizardSpellcastingAbility),
    CharacterEffects.descriptive('**Level 1 Spell:** you always have the level 1 Wizard spell you chose prepared.'),
    CharacterEffects.descriptive(
      '**Spell Change:** whenever you gain a level, you can replace one of the spells you chose for this feat with another of the same level from the Wizard spell list.'
    ),
    CharacterEffects.gainAbility(MagicInitiateWizardCasting),
  ],
  name: 'Magic Initiate (Wizard)',
  tags: [OriginFeat],
})

export const EncouragingSong = Abilities.defineAbility('feat/musician/encouraging-song', {
  name: 'Encouraging Song',
  actions: [
    Actions.action({
      description:
        "As you finish the rest, you play a song on a Musical Instrument you're proficient with. A number of allies who hear it, up to your Proficiency Bonus, gain Heroic Inspiration.",
      class: ActionClass.Activity,
      annotation: 'Short or Long Rest',
    }),
  ],
  universal: false,
})

export const Musician = Traits.defineTrait('feat/musician', {
  description: 'A practiced musician whose songs lift the spirits of allies.',
  effects: [
    CharacterEffects.gainCharacterOption(Tools.SelectMusicalInstrument),
    CharacterEffects.gainCharacterOption(Tools.SelectMusicalInstrument),
    CharacterEffects.gainCharacterOption(Tools.SelectMusicalInstrument),
    CharacterEffects.gainAbility(EncouragingSong),
  ],
  name: 'Musician',
  tags: [OriginFeat],
})

export const SavageAttacker = Traits.defineTrait('feat/savage-attacker', {
  effects: [
    CharacterEffects.descriptive(
      "Once per turn when you hit a target with a weapon, you can roll the weapon's damage dice **twice** and use either roll against it."
    ),
  ],
  name: 'Savage Attacker',
  tags: [OriginFeat],
})

export const SelectSkilledProficiency = CharacterOptions.selectTraitOption('feat/skilled/select-proficiency', {
  name: 'Skilled',
  filter: { tags: [[SkillProficiencies.SkillProficiency, ...Tools.AllTools]] },
})

export const Skilled = Traits.defineTrait('feat/skilled', {
  description: 'You gain proficiency in any combination of three skills or tools. You can take this feat more than once.',
  repeatable: true,
  effects: [
    CharacterEffects.gainCharacterOption(SelectSkilledProficiency),
    CharacterEffects.gainCharacterOption(SelectSkilledProficiency),
    CharacterEffects.gainCharacterOption(SelectSkilledProficiency),
  ],
  name: 'Skilled',
  tags: [OriginFeat],
})

export const TavernBrawlerPush = Abilities.defineAbility('feat/tavern-brawler/push', {
  name: 'Tavern Brawler: Push',
  actions: [
    Actions.action({
      description: 'You can use this only once per turn. The target also takes damage as normal.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [UnarmedAttack],
        },
        requirement: 'The attack is part of the Attack action on your turn.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.move(MovementType.Push, 5)])],
    }),
  ],
  universal: false,
})

export const TavernBrawler = Traits.defineTrait('feat/tavern-brawler', {
  effects: [
    CharacterEffects.descriptive(
      '**Enhanced Unarmed Strike:** your Unarmed Strikes can deal Bludgeoning damage equal to **1d4 + your Strength modifier** instead of their normal damage.'
    ),
    CharacterEffects.descriptive(
      '**Damage Rerolls:** when you roll a **1** on a damage die for your Unarmed Strike, you can reroll it, and must use the new roll.'
    ),
    CharacterEffects.descriptive('**Improvised Weaponry:** you have proficiency with improvised weapons.'),
    CharacterEffects.gainAbility(TavernBrawlerPush),
  ],
  name: 'Tavern Brawler',
  tags: [OriginFeat],
})

export const Tough = Traits.defineTrait('feat/tough', {
  effects: [
    CharacterEffects.modifyCharacteristic(HitPoints, Attributes.modifier(Patches.sum(NumericExpressions.multiply([CharacterValues.Level, 2])), {})),
  ],
  name: 'Tough',
  tags: [OriginFeat],
})

// ---------------------------------------------------------------------------------------------------------------------
// General feats

export const AbilityScoreImprovement = Traits.defineTrait('feat/ability-score-improvement', {
  description:
    'Increase one ability score by 2 (by choosing it twice), or two ability scores by 1 each, to a maximum of 20. You can take this feat more than once.',
  repeatable: true,
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/ability-score-improvement/ability-score-1', {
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
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/ability-score-improvement/ability-score-2', {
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
  ],
  name: 'Ability Score Improvement',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const Actor = Traits.defineTrait('feat/actor', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/actor/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatCharismaPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive(
      "**Impersonation:** while you're disguised as a real or fictional person, you have **Advantage** on Charisma (Deception or Performance) checks to convince others that you are that person."
    ),
    CharacterEffects.descriptive(
      '**Mimicry:** you can mimic the sounds of other creatures, including speech. A creature that hears it can tell it is faked only with a successful Wisdom (Insight) check against your **Charisma Save DC** (8 + your Charisma modifier + your Proficiency Bonus).'
    ),
  ],
  name: 'Actor',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([Expressions.greaterThanOrEqual(PlayerCharacteristics.Charisma.variable, 13)]),
  ],
})

export const Athlete = Traits.defineTrait('feat/athlete', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/athlete/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive('**Climb Speed:** you have a Climb Speed equal to your Speed.'),
    CharacterEffects.descriptive('**Hop Up:** when you are Prone, you can right yourself with only **5 feet** of movement.'),
    CharacterEffects.descriptive('**Jumping:** you can make a running Long or High Jump after moving only **5 feet**.'),
  ],
  name: 'Athlete',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Strength.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13),
    ]),
  ],
})

export const ChargeAttack = Abilities.defineAbility('feat/charger/charge-attack', {
  name: 'Charge Attack',
  actions: [
    Actions.action({
      description: 'You can use this only once on each of your turns.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [Melee],
        },
        requirement:
          'The attack is part of the Attack action, and you moved at least 10 feet in a straight line toward the target immediately before it.',
      },
      effects: [
        Actions.choose([
          {
            effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(1, 8))])],
          },
          {
            effects: [
              Actions.on(ActionRole.Object, [
                Actions.descriptive('If it is no more than one size larger than you:'),
                Actions.move(MovementType.Push, 10),
              ]),
            ],
          },
        ]),
      ],
    }),
  ],
  universal: false,
})

export const Charger = Traits.defineTrait('feat/charger', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/charger/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive('**Improved Dash:** when you take the Dash action, your Speed increases by **10 feet** for that action.'),
    CharacterEffects.gainAbility(ChargeAttack),
  ],
  name: 'Charger',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Strength.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13),
    ]),
  ],
})

export const ReplenishingMeal = Abilities.defineAbility('feat/chef/replenishing-meal', {
  name: 'Replenishing Meal',
  actions: [
    Actions.action({
      description:
        "With ingredients and Cook's Utensils on hand, you cook special food for a number of creatures up to **4 + your Proficiency Bonus**. At the end of the rest, any creature who eats it and spends one or more Hit Point Dice to regain Hit Points regains an extra **1d8** Hit Points.",
      class: ActionClass.Activity,
      annotation: 'Short Rest',
    }),
  ],
  universal: false,
})

export const BolsteringTreats = Abilities.defineAbility('feat/chef/bolstering-treats', {
  name: 'Bolstering Treats',
  actions: [
    Actions.action({
      name: 'Cook Treats',
      description:
        "With ingredients and Cook's Utensils on hand, you cook a number of treats equal to your Proficiency Bonus. They last 8 hours after being made.",
      class: ActionClass.Activity,
      annotation: '1 hour, or as you finish a Long Rest',
    }),
    Actions.action({
      name: 'Eat a Treat',
      description: 'Any creature can do this with one of your treats, gaining the same amount.',
      class: ActionClass.Action,
      costs: bonusAction,
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, ProficiencyBonus.variable)])],
    }),
  ],
  universal: false,
})

export const Chef = Traits.defineTrait('feat/chef', {
  description: 'Your cooking restores and fortifies those who eat it.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/chef/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatConstitutionPlusOne, AbilityScoreIncreases.FeatWisdomPlusOne],
        },
      })
    ),
    CharacterEffects.gainTrait(ArtisansTools.CooksUtensils),
    CharacterEffects.gainAbility(ReplenishingMeal),
    CharacterEffects.gainAbility(BolsteringTreats),
  ],
  name: 'Chef',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const CrossbowExpert = Traits.defineTrait('feat/crossbow-expert', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/crossbow-expert/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive(
      "**Ignore Loading:** you ignore the Loading property of the Hand Crossbow, Heavy Crossbow, and Light Crossbow, and can load one you're holding even without a free hand."
    ),
    CharacterEffects.descriptive(
      "**Firing in Melee:** being within 5 feet of an enemy doesn't give you Disadvantage on attack rolls with those crossbows."
    ),
    CharacterEffects.descriptive(
      "**Dual Wielding:** when you make the extra attack of the Light property with a crossbow that has that property, you can add your **ability modifier** to its damage if you aren't already adding it."
    ),
  ],
  name: 'Crossbow Expert',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13)]),
  ],
})

export const CrusherPush = Abilities.defineAbility('feat/crusher/push', {
  name: 'Crusher: Push',
  actions: [
    Actions.action({
      description: 'You can use this only once per turn. The target moves to an unoccupied space.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        damageTypes: [Bludgeoning],
        requirement: 'The attack deals Bludgeoning damage, and the target is no more than one size larger than you.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.move(MovementType.Slide, 5)])],
    }),
  ],
  universal: false,
})

export const Crusher = Traits.defineTrait('feat/crusher', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/crusher/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatConstitutionPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(CrusherPush),
    CharacterEffects.descriptive(
      '**Enhanced Critical:** when you score a Critical Hit that deals Bludgeoning damage to a creature, attack rolls against it have **Advantage** until the start of your next turn.'
    ),
  ],
  name: 'Crusher',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const DefensiveDuelistParry = Abilities.defineAbility('feat/defensive-duelist/parry', {
  name: 'Parry',
  costs: reaction,
  actions: [
    Actions.action({
      description: 'The bonus applies only against melee attacks. It includes the triggering attack, which might then miss you.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
        source: {
          tags: [Melee],
        },
        requirement: "You're holding a Finesse weapon.",
      },
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Parry', {
            duration: untilStartOfNextTurn,
            effects: [Actions.bonus(ArmorClass, ProficiencyBonus.variable)],
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const DefensiveDuelist = Traits.defineTrait('feat/defensive-duelist', {
  description: 'You turn blows aside with a nimble blade.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/defensive-duelist/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(DefensiveDuelistParry),
  ],
  name: 'Defensive Duelist',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13)]),
  ],
})

export const EnhancedDualWielding = Abilities.defineAbility('feat/dual-wielder/enhanced-dual-wielding', {
  name: 'Enhanced Dual Wielding',
  costs: bonusAction,
  actions: [
    Actions.action({
      description:
        "After you take the Attack action on your turn and attack with a weapon that has the Light property, you make one extra attack later on the same turn with a different weapon, which must be a Melee weapon that lacks the Two-Handed property. You don't add your ability modifier to the extra attack's damage unless it is negative.",
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const DualWielder = Traits.defineTrait('feat/dual-wielder', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/dual-wielder/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(EnhancedDualWielding),
    CharacterEffects.descriptive(
      '**Quick Draw:** you can draw or stow **two** weapons that lack the Two-Handed property when you would normally be able to draw or stow only one.'
    ),
  ],
  name: 'Dual Wielder',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Strength.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13),
    ]),
  ],
})

export const SpeedyRecovery = Abilities.defineAbility('feat/durable/speedy-recovery', {
  name: 'Speedy Recovery',
  costs: [
    ...bonusAction,
    {
      cost: 1,
      resource: HitPointDice.resource,
    },
  ],
  actions: [
    Actions.action({ description: 'You roll the Hit Point Die you expend and regain Hit Points equal to the roll.', class: ActionClass.Action }),
  ],
  universal: false,
})

export const Durable = Traits.defineTrait('feat/durable', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/durable/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatConstitutionPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive('**Defy Death:** you have **Advantage** on Death Saving Throws.'),
    CharacterEffects.gainAbility(SpeedyRecovery),
  ],
  name: 'Durable',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const ElementalAdeptAcid = Traits.defineTrait('feat/elemental-adept/acid', {
  name: 'Acid',
  effects: [
    CharacterEffects.descriptive(
      'Spells you cast ignore Resistance to **Acid** damage. When you roll damage for a spell you cast that deals Acid damage, you can treat any 1 on a damage die as a **2**.'
    ),
  ],
})

export const ElementalAdeptCold = Traits.defineTrait('feat/elemental-adept/cold', {
  name: 'Cold',
  effects: [
    CharacterEffects.descriptive(
      'Spells you cast ignore Resistance to **Cold** damage. When you roll damage for a spell you cast that deals Cold damage, you can treat any 1 on a damage die as a **2**.'
    ),
  ],
})

export const ElementalAdeptFire = Traits.defineTrait('feat/elemental-adept/fire', {
  name: 'Fire',
  effects: [
    CharacterEffects.descriptive(
      'Spells you cast ignore Resistance to **Fire** damage. When you roll damage for a spell you cast that deals Fire damage, you can treat any 1 on a damage die as a **2**.'
    ),
  ],
})

export const ElementalAdeptLightning = Traits.defineTrait('feat/elemental-adept/lightning', {
  name: 'Lightning',
  effects: [
    CharacterEffects.descriptive(
      'Spells you cast ignore Resistance to **Lightning** damage. When you roll damage for a spell you cast that deals Lightning damage, you can treat any 1 on a damage die as a **2**.'
    ),
  ],
})

export const ElementalAdeptThunder = Traits.defineTrait('feat/elemental-adept/thunder', {
  name: 'Thunder',
  effects: [
    CharacterEffects.descriptive(
      'Spells you cast ignore Resistance to **Thunder** damage. When you roll damage for a spell you cast that deals Thunder damage, you can treat any 1 on a damage die as a **2**.'
    ),
  ],
})

export const SelectElementalAdeptDamageType = CharacterOptions.selectTraitOption('feat/elemental-adept/select-damage-type', {
  name: 'Energy Mastery',
  filter: {
    specificOptions: [ElementalAdeptAcid, ElementalAdeptCold, ElementalAdeptFire, ElementalAdeptLightning, ElementalAdeptThunder],
  },
})

export const ElementalAdept = Traits.defineTrait('feat/elemental-adept', {
  description:
    'Your spells overcome resistance to one type of damage: Acid, Cold, Fire, Lightning, or Thunder. You can take this feat more than once, choosing a different type each time.',
  repeatable: true,
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/elemental-adept/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(SelectElementalAdeptDamageType),
  ],
  name: 'Elemental Adept',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), SpellcastingOrPactMagic],
})

export const FeyTouchedIntelligence = Traits.defineTrait('feat/fey-touched/intelligence', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const FeyTouchedWisdom = Traits.defineTrait('feat/fey-touched/wisdom', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const FeyTouchedCharisma = Traits.defineTrait('feat/fey-touched/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const SelectFeyTouchedAbilityScore = CharacterOptions.selectTraitOption('feat/fey-touched/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [FeyTouchedIntelligence, FeyTouchedWisdom, FeyTouchedCharisma],
  },
})

export const SelectFeyTouchedSpell = CharacterOptions.selectAbilityOption('feat/fey-touched/select-spell', {
  name: 'Fey Magic',
  filter: {
    tags: [Spells.Spell, Spells.Rank1, [Spells.Divination, Spells.Enchantment]],
  },
  loadout: null,
})

export const FeyMagicMistyStep = Abilities.defineAbility('feat/fey-touched/misty-step', {
  name: 'Fey Magic: Misty Step',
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
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const FeyMagicSpell = Abilities.defineAbility('feat/fey-touched/spell', {
  name: 'Fey Magic: Level 1 Spell',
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
      description:
        'You cast the level 1 spell you chose for Fey-Touched without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
  universal: false,
})

export const FeyTouched = Traits.defineTrait('feat/fey-touched', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectFeyTouchedAbilityScore),
    CharacterEffects.gainAbility(Spells.MistyStep),
    CharacterEffects.gainCharacterOption(SelectFeyTouchedSpell),
    CharacterEffects.descriptive(
      '**Fey Magic:** you always have Misty Step and one level 1 Divination or Enchantment spell of your choice prepared. Your spellcasting ability for them is the ability this feat increased.'
    ),
    CharacterEffects.gainAbility(FeyMagicMistyStep),
    CharacterEffects.gainAbility(FeyMagicSpell),
  ],
  name: 'Fey-Touched',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const Grappler = Traits.defineTrait('feat/grappler', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/grappler/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive(
      '**Punch and Grab:** when you hit a creature with an Unarmed Strike as part of the Attack action on your turn, you can use both the **Damage** and the **Grapple** option. You can do so only once per turn.'
    ),
    CharacterEffects.descriptive('**Attack Advantage:** you have **Advantage** on attack rolls against a creature Grappled by you.'),
    CharacterEffects.descriptive("**Fast Wrestler:** moving a creature Grappled by you doesn't halve your Speed if it is your size or smaller."),
  ],
  name: 'Grappler',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Strength.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13),
    ]),
  ],
})

export const HeavyWeaponMastery = Abilities.defineAbility('feat/great-weapon-master/heavy-weapon-mastery', {
  name: 'Heavy Weapon Mastery',
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [WeaponAttack],
        },
        requirement: 'The weapon has the Heavy property, and the attack is part of the Attack action on your turn.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(ProficiencyBonus.variable)])],
    }),
  ],
  universal: false,
})

export const Hew = Abilities.defineAbility('feat/great-weapon-master/hew', {
  name: 'Hew',
  costs: bonusAction,
  actions: [
    Actions.action({
      description:
        'Immediately after you score a Critical Hit with a Melee weapon or reduce a creature to 0 Hit Points with one, you make one attack with the same weapon.',
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const GreatWeaponMaster = Traits.defineTrait('feat/great-weapon-master', {
  description: 'You put the full weight of a heavy weapon behind every blow.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/great-weapon-master/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(HeavyWeaponMastery),
    CharacterEffects.gainAbility(Hew),
  ],
  name: 'Great Weapon Master',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([Expressions.greaterThanOrEqual(PlayerCharacteristics.Strength.variable, 13)]),
  ],
})

export const HeavilyArmored = Traits.defineTrait('feat/heavily-armored', {
  description: 'You gain training with Heavy armor.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/heavily-armored/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatConstitutionPlusOne, AbilityScoreIncreases.FeatStrengthPlusOne],
        },
      })
    ),
    CharacterEffects.gainTrait(Proficiencies.HeavyArmor),
  ],
  name: 'Heavily Armored',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(Proficiencies.MediumArmor)],
})

export const HeavyArmorDamageReduction = Abilities.defineAbility('feat/heavy-armor-master/damage-reduction', {
  name: 'Damage Reduction',
  description: "Only the attack's Bludgeoning, Piercing, and Slashing damage is reduced.",
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitByAttack,
      damageTypes: [Bludgeoning, Piercing, Slashing],
      requirement: IsWearingHeavyArmor,
      effects: [Actions.modify(ModifyTarget.Damage, Actions.negative(ProficiencyBonus.variable))],
    }),
  ],
  universal: false,
})

export const HeavyArmorMaster = Traits.defineTrait('feat/heavy-armor-master', {
  description: 'Your Heavy armor blunts the attacks that get through to you.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/heavy-armor-master/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatConstitutionPlusOne, AbilityScoreIncreases.FeatStrengthPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(HeavyArmorDamageReduction),
  ],
  name: 'Heavy Armor Master',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(Proficiencies.HeavyArmor)],
})

export const BolsteringPerformanceWisdom = Abilities.defineAbility('feat/inspiring-leader/bolstering-performance/wisdom', {
  name: 'Bolstering Performance',
  actions: [
    Actions.action({
      description: 'As you finish the rest, you give an inspiring speech, song, or dance. Each target must witness it.',
      class: ActionClass.Activity,
      annotation: 'Short or Long Rest',
      effects: [
        Actions.select({
          range: 30,
          count: 6,
          targets: [ActionRelation.Origin, ActionRelation.Ally],
          effects: [
            Actions.gainResource(
              TemporaryHitPointResourcePool,
              NumericExpressions.sum([CharacterValues.Level, PlayerCharacteristics.WisdomModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const BolsteringPerformanceCharisma = Abilities.defineAbility('feat/inspiring-leader/bolstering-performance/charisma', {
  name: 'Bolstering Performance',
  actions: [
    Actions.action({
      description: 'As you finish the rest, you give an inspiring speech, song, or dance. Each target must witness it.',
      class: ActionClass.Activity,
      annotation: 'Short or Long Rest',
      effects: [
        Actions.select({
          range: 30,
          count: 6,
          targets: [ActionRelation.Origin, ActionRelation.Ally],
          effects: [
            Actions.gainResource(
              TemporaryHitPointResourcePool,
              NumericExpressions.sum([CharacterValues.Level, PlayerCharacteristics.CharismaModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const InspiringLeaderWisdom = Traits.defineTrait('feat/inspiring-leader/wisdom', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(BolsteringPerformanceWisdom),
  ],
})

export const InspiringLeaderCharisma = Traits.defineTrait('feat/inspiring-leader/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(BolsteringPerformanceCharisma),
  ],
})

export const SelectInspiringLeaderAbilityScore = CharacterOptions.selectTraitOption('feat/inspiring-leader/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [InspiringLeaderWisdom, InspiringLeaderCharisma],
  },
})

export const InspiringLeader = Traits.defineTrait('feat/inspiring-leader', {
  description: 'After a Short or Long Rest, you can fortify your companions with a stirring performance.',
  effects: [CharacterEffects.gainCharacterOption(SelectInspiringLeaderAbilityScore)],
  name: 'Inspiring Leader',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Wisdom.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Charisma.variable, 13),
    ]),
  ],
})

export const SelectLoreKnowledge = CharacterOptions.selectTraitOption('feat/keen-mind/select-lore-knowledge', {
  name: 'Lore Knowledge',
  // Expertise in a skill needs its proficiency, so each skill is offered as one or the other
  filter: {
    specificOptions: [
      SkillProficiencies.Arcana,
      SkillProficiencies.History,
      SkillProficiencies.Investigation,
      SkillProficiencies.Nature,
      SkillProficiencies.Religion,
      SkillExpertise.Arcana,
      SkillExpertise.History,
      SkillExpertise.Investigation,
      SkillExpertise.Nature,
      SkillExpertise.Religion,
    ],
  },
})

export const QuickStudy = Abilities.defineAbility('feat/keen-mind/quick-study', {
  name: 'Quick Study',
  costs: bonusAction,
  actions: [Actions.action({ description: 'You take the Study action.', class: ActionClass.Action })],
  universal: false,
})

export const KeenMind = Traits.defineTrait('feat/keen-mind', {
  description:
    "Choose Arcana, History, Investigation, Nature, or Religion. You gain proficiency in that skill, or Expertise in it if you're already proficient.",
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/keen-mind/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatIntelligencePlusOne],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(SelectLoreKnowledge),
    CharacterEffects.gainAbility(QuickStudy),
  ],
  name: 'Keen Mind',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([Expressions.greaterThanOrEqual(PlayerCharacteristics.Intelligence.variable, 13)]),
  ],
})

export const LightlyArmored = Traits.defineTrait('feat/lightly-armored', {
  description: 'You gain training with Light armor and Shields.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/lightly-armored/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainTrait(Proficiencies.Shields),
  ],
  name: 'Lightly Armored',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const MageSlayerGuardedMind = Abilities.defineAbility('feat/mage-slayer/guarded-mind', {
  name: 'Guarded Mind',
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
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [SavingThrow],
        requirement: 'It is an Intelligence, Wisdom, or Charisma saving throw.',
      },
      effects: [Actions.descriptive('You succeed instead.')],
    }),
  ],
  universal: false,
})

export const MageSlayer = Traits.defineTrait('feat/mage-slayer', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/mage-slayer/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive(
      '**Concentration Breaker:** when you damage a creature that is concentrating, it has **Disadvantage** on the saving throw it makes to maintain Concentration.'
    ),
    CharacterEffects.gainAbility(MageSlayerGuardedMind),
  ],
  name: 'Mage Slayer',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const MartialWeaponTraining = Traits.defineTrait('feat/martial-weapon-training', {
  description: 'You gain proficiency with Martial weapons.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/martial-weapon-training/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.gainTrait(Proficiencies.MartialWeapons),
  ],
  name: 'Martial Weapon Training',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

const IsDexterousWearer = Expressions.descriptive(
  "you're wearing Medium armor and have a Dexterity score of 16 or higher",
  Expressions.and([
    Expressions.or([
      Abilities.abilityPrerequisite(HideArmor),
      Abilities.abilityPrerequisite(ChainShirt),
      Abilities.abilityPrerequisite(ScaleMail),
      Abilities.abilityPrerequisite(Breastplate),
      Abilities.abilityPrerequisite(HalfPlateArmor),
    ]),
    Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 16),
  ])
) as Expression<boolean>

export const MediumArmorMaster = Traits.defineTrait('feat/medium-armor-master', {
  description: 'You can add up to 3, rather than 2, from Dexterity to your Armor Class in Medium armor.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/medium-armor-master/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.sum(1), {
        condition: IsDexterousWearer,
      })
    ),
  ],
  name: 'Medium Armor Master',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(Proficiencies.MediumArmor)],
})

export const ModeratelyArmored = Traits.defineTrait('feat/moderately-armored', {
  description: 'You gain training with Medium armor.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/moderately-armored/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.gainTrait(Proficiencies.MediumArmor),
  ],
  name: 'Moderately Armored',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(Proficiencies.LightArmor)],
})

export const MountedCombatant = Traits.defineTrait('feat/mounted-combatant', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/mounted-combatant/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatDexterityPlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.descriptive(
      '**Mounted Strike:** while mounted, you have **Advantage** on attack rolls against any unmounted creature within 5 feet of your mount that is at least one size smaller than the mount.'
    ),
    CharacterEffects.descriptive(
      '**Leap Aside:** when your mount makes a Dexterity saving throw to take only half damage from an effect, it takes no damage on a success and half damage on a failure. You must be riding it, and neither of you can be Incapacitated.'
    ),
    CharacterEffects.descriptive(
      "**Veer:** while mounted, you can force an attack that hits your mount to hit you instead, as long as you aren't Incapacitated."
    ),
  ],
  name: 'Mounted Combatant',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const SelectKeenObserver = CharacterOptions.selectTraitOption('feat/observant/select-keen-observer', {
  name: 'Keen Observer',
  filter: {
    specificOptions: [
      SkillProficiencies.Insight,
      SkillProficiencies.Investigation,
      SkillProficiencies.Perception,
      SkillExpertise.Insight,
      SkillExpertise.Investigation,
      SkillExpertise.Perception,
    ],
  },
})

export const QuickSearch = Abilities.defineAbility('feat/observant/quick-search', {
  name: 'Quick Search',
  costs: bonusAction,
  actions: [Actions.action({ description: 'You take the Search action.', class: ActionClass.Action })],
  universal: false,
})

export const Observant = Traits.defineTrait('feat/observant', {
  description: "Choose Insight, Investigation, or Perception. You gain proficiency in that skill, or Expertise in it if you're already proficient.",
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/observant/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatIntelligencePlusOne, AbilityScoreIncreases.FeatWisdomPlusOne],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(SelectKeenObserver),
    CharacterEffects.gainAbility(QuickSearch),
  ],
  name: 'Observant',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Intelligence.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Wisdom.variable, 13),
    ]),
  ],
})

export const Piercer = Traits.defineTrait('feat/piercer', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/piercer/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive(
      "**Puncture:** once per turn, when you hit a creature with an attack that deals Piercing damage, you can **reroll one** of the attack's damage dice, and must use the new roll."
    ),
    CharacterEffects.descriptive(
      '**Enhanced Critical:** when you score a Critical Hit that deals Piercing damage to a creature, you can roll **one additional damage die** for the extra Piercing damage.'
    ),
  ],
  name: 'Piercer',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const BrewPoisonDexterity = Abilities.defineAbility('feat/poisoner/brew-poison/dexterity', {
  name: 'Brew Poison',
  actions: [
    Actions.action({
      name: 'Brew Poison',
      description:
        "Using a Poisoner's Kit and expending 50 GP worth of materials, you create a number of poison doses equal to your Proficiency Bonus.",
      class: ActionClass.Activity,
      annotation: '1 hour',
    }),
    Actions.action({
      name: 'Apply Poison',
      description: 'You apply a dose to a weapon or piece of ammunition.',
      class: ActionClass.Action,
      costs: bonusAction,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Poisoned Weapon', {
            duration: ActionDurations.minutes(1),
            triggers: [
              Actions.trigger({
                event: TriggerEvent.HitsWithAttack,
                source: {
                  tags: [WeaponAttack],
                },
                requirement: 'You attack with the poisoned item and deal damage.',
                effects: [
                  Actions.on(ActionRole.Object, [
                    Actions.test({
                      offense: PlayerCharacteristics.DexteritySaveDC,
                      defense: ConstitutionSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.damage(RandomExpressions.dice(2, 8), Poison),
                          Actions.condition(Poisoned, {
                            duration: untilEndOfNextTurn,
                          }),
                        ],
                      },
                    }),
                  ]),
                  Actions.expire(),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const BrewPoisonIntelligence = Abilities.defineAbility('feat/poisoner/brew-poison/intelligence', {
  name: 'Brew Poison',
  actions: [
    Actions.action({
      name: 'Brew Poison',
      description:
        "Using a Poisoner's Kit and expending 50 GP worth of materials, you create a number of poison doses equal to your Proficiency Bonus.",
      class: ActionClass.Activity,
      annotation: '1 hour',
    }),
    Actions.action({
      name: 'Apply Poison',
      description: 'You apply a dose to a weapon or piece of ammunition.',
      class: ActionClass.Action,
      costs: bonusAction,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Poisoned Weapon', {
            duration: ActionDurations.minutes(1),
            triggers: [
              Actions.trigger({
                event: TriggerEvent.HitsWithAttack,
                source: {
                  tags: [WeaponAttack],
                },
                requirement: 'You attack with the poisoned item and deal damage.',
                effects: [
                  Actions.on(ActionRole.Object, [
                    Actions.test({
                      offense: PlayerCharacteristics.IntelligenceSaveDC,
                      defense: ConstitutionSave,
                      defenderRolls: true,
                      outcomes: {
                        success: [
                          Actions.damage(RandomExpressions.dice(2, 8), Poison),
                          Actions.condition(Poisoned, {
                            duration: untilEndOfNextTurn,
                          }),
                        ],
                      },
                    }),
                  ]),
                  Actions.expire(),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const PoisonerDexterity = Traits.defineTrait('feat/poisoner/dexterity', {
  name: 'Dexterity +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Dexterity.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(BrewPoisonDexterity),
  ],
})

export const PoisonerIntelligence = Traits.defineTrait('feat/poisoner/intelligence', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(BrewPoisonIntelligence),
  ],
})

export const SelectPoisonerAbilityScore = CharacterOptions.selectTraitOption('feat/poisoner/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [PoisonerDexterity, PoisonerIntelligence],
  },
})

export const Poisoner = Traits.defineTrait('feat/poisoner', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectPoisonerAbilityScore),
    CharacterEffects.descriptive('**Potent Poison:** when you make a damage roll that deals Poison damage, it ignores Resistance to Poison damage.'),
    CharacterEffects.gainTrait(Tools.PoisonersKit),
  ],
  name: 'Poisoner',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const PoleStrike = Abilities.defineAbility('feat/polearm-master/pole-strike', {
  name: 'Pole Strike',
  costs: bonusAction,
  actions: [
    Actions.attack({
      description:
        'Immediately after you take the Attack action and attack with a Quarterstaff, a Spear, or a weapon that has the Heavy and Reach properties, you attack with the opposite end of the weapon.',
      class: ActionClass.Action,
      tags: [WeaponAttack, Melee],
      range: TouchRange,
      offense: MeleeAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Bludgeoning,
      potency: StrengthModifier,
    }),
  ],
  universal: false,
})

export const ReactiveStrike = Abilities.defineAbility('feat/polearm-master/reactive-strike', {
  name: 'Reactive Strike',
  costs: reaction,
  actions: [
    Actions.action({
      description:
        "While you're holding a Quarterstaff, a Spear, or a weapon that has the Heavy and Reach properties, you make one melee attack against a creature that enters the reach you have with that weapon.",
      class: ActionClass.Reaction,
    }),
  ],
  universal: false,
})

export const PolearmMaster = Traits.defineTrait('feat/polearm-master', {
  description: 'You fight with both ends of a polearm and keep foes from closing in.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/polearm-master/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatDexterityPlusOne, AbilityScoreIncreases.FeatStrengthPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(PoleStrike),
    CharacterEffects.gainAbility(ReactiveStrike),
  ],
  name: 'Polearm Master',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Strength.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13),
    ]),
  ],
})

export const ResilientStrength = Traits.defineTrait('feat/resilient/strength', {
  name: 'Strength +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [
    Expressions.descriptive(
      "you aren't otherwise proficient",
      Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Strength))
    ) as Expression<boolean>,
    Expressions.lessThan(PlayerCharacteristics.Strength.variable, 20),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.StrengthSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Strength))
        ) as Expression<boolean>,
      })
    ),
  ],
})

export const ResilientDexterity = Traits.defineTrait('feat/resilient/dexterity', {
  name: 'Dexterity +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [
    Expressions.descriptive(
      "you aren't otherwise proficient",
      Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Dexterity))
    ) as Expression<boolean>,
    Expressions.lessThan(PlayerCharacteristics.Dexterity.variable, 20),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.DexteritySave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Dexterity))
        ) as Expression<boolean>,
      })
    ),
  ],
})

export const ResilientConstitution = Traits.defineTrait('feat/resilient/constitution', {
  name: 'Constitution +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [
    Expressions.descriptive(
      "you aren't otherwise proficient",
      Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Constitution))
    ) as Expression<boolean>,
    Expressions.lessThan(PlayerCharacteristics.Constitution.variable, 20),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Constitution, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.ConstitutionSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Constitution))
        ) as Expression<boolean>,
      })
    ),
  ],
})

export const ResilientIntelligence = Traits.defineTrait('feat/resilient/intelligence', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [
    Expressions.descriptive(
      "you aren't otherwise proficient",
      Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Intelligence))
    ) as Expression<boolean>,
    Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, 20),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.IntelligenceSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Intelligence))
        ) as Expression<boolean>,
      })
    ),
  ],
})

export const ResilientWisdom = Traits.defineTrait('feat/resilient/wisdom', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [
    Expressions.descriptive(
      "you aren't otherwise proficient",
      Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Wisdom))
    ) as Expression<boolean>,
    Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, 20),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.WisdomSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Wisdom))
        ) as Expression<boolean>,
      })
    ),
  ],
})

export const ResilientCharisma = Traits.defineTrait('feat/resilient/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [
    Expressions.descriptive(
      "you aren't otherwise proficient",
      Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Charisma))
    ) as Expression<boolean>,
    Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.CharismaSave,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SavingThrowProficiencies.Charisma))
        ) as Expression<boolean>,
      })
    ),
  ],
})

export const SelectResilientAbilityScore = CharacterOptions.selectTraitOption('feat/resilient/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [ResilientStrength, ResilientDexterity, ResilientConstitution, ResilientIntelligence, ResilientWisdom, ResilientCharisma],
  },
})

export const Resilient = Traits.defineTrait('feat/resilient', {
  description: 'Choose an ability in which you lack saving throw proficiency. You gain saving throw proficiency with it.',
  effects: [CharacterEffects.gainCharacterOption(SelectResilientAbilityScore)],
  name: 'Resilient',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const RitualCasterIntelligence = Traits.defineTrait('feat/ritual-caster/intelligence', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const RitualCasterWisdom = Traits.defineTrait('feat/ritual-caster/wisdom', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const RitualCasterCharisma = Traits.defineTrait('feat/ritual-caster/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const SelectRitualCasterAbilityScore = CharacterOptions.selectTraitOption('feat/ritual-caster/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [RitualCasterIntelligence, RitualCasterWisdom, RitualCasterCharisma],
  },
})

export const SelectRitualCasterSpell = CharacterOptions.selectAbilityOption('feat/ritual-caster/select-spell', {
  name: 'Ritual Spells',
  filter: {
    tags: [Spells.Spell, Spells.Rank1, Spells.Ritual],
  },
  loadout: null,
})

export const QuickRitual = Abilities.defineAbility('feat/ritual-caster/quick-ritual', {
  name: 'Quick Ritual',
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
      description:
        "You cast a Ritual spell that you have prepared, using its regular casting time rather than the extended time for a Ritual. This doesn't require a spell slot.",
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
  universal: false,
})

export const RitualCaster = Traits.defineTrait('feat/ritual-caster', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectRitualCasterAbilityScore),
    CharacterEffects.gainCharacterOption(SelectRitualCasterSpell),
    CharacterEffects.gainCharacterOption(SelectRitualCasterSpell),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 5), [
      CharacterEffects.gainCharacterOption(SelectRitualCasterSpell),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 9), [
      CharacterEffects.gainCharacterOption(SelectRitualCasterSpell),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 13), [
      CharacterEffects.gainCharacterOption(SelectRitualCasterSpell),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 17), [
      CharacterEffects.gainCharacterOption(SelectRitualCasterSpell),
    ]),
    CharacterEffects.descriptive(
      '**Ritual Spells:** you always have a number of level 1 Ritual spells equal to your **Proficiency Bonus** prepared, and can cast them with any spell slots you have. Your spellcasting ability for them is the ability this feat increased.'
    ),
    CharacterEffects.gainAbility(QuickRitual),
  ],
  name: 'Ritual Caster',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Intelligence.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Wisdom.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Charisma.variable, 13),
    ]),
  ],
})

export const Guardian = Abilities.defineAbility('feat/sentinel/guardian', {
  name: 'Guardian',
  costs: reaction,
  actions: [
    Actions.action({
      description:
        'Immediately after a creature within 5 feet of you takes the Disengage action or hits a target other than you with an attack, you make an Opportunity Attack against that creature.',
      class: ActionClass.Reaction,
    }),
  ],
  universal: false,
})

export const Sentinel = Traits.defineTrait('feat/sentinel', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/sentinel/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(Guardian),
    CharacterEffects.descriptive(
      '**Halt:** when you hit a creature with an Opportunity Attack, its Speed becomes **0** for the rest of the current turn.'
    ),
  ],
  name: 'Sentinel',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Strength.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13),
    ]),
  ],
})

export const ShadowTouchedIntelligence = Traits.defineTrait('feat/shadow-touched/intelligence', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const ShadowTouchedWisdom = Traits.defineTrait('feat/shadow-touched/wisdom', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const ShadowTouchedCharisma = Traits.defineTrait('feat/shadow-touched/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const SelectShadowTouchedAbilityScore = CharacterOptions.selectTraitOption('feat/shadow-touched/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [ShadowTouchedIntelligence, ShadowTouchedWisdom, ShadowTouchedCharisma],
  },
})

export const SelectShadowTouchedSpell = CharacterOptions.selectAbilityOption('feat/shadow-touched/select-spell', {
  name: 'Shadow Magic',
  filter: {
    tags: [Spells.Spell, Spells.Rank1, [Spells.Illusion, Spells.Necromancy]],
  },
  loadout: null,
})

export const ShadowMagicInvisibility = Abilities.defineAbility('feat/shadow-touched/invisibility', {
  name: 'Shadow Magic: Invisibility',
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
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const ShadowMagicSpell = Abilities.defineAbility('feat/shadow-touched/spell', {
  name: 'Shadow Magic: Level 1 Spell',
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
      description:
        'You cast the level 1 spell you chose for Shadow-Touched without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Activity,
      annotation: "The spell's casting time",
    }),
  ],
  universal: false,
})

export const ShadowTouched = Traits.defineTrait('feat/shadow-touched', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectShadowTouchedAbilityScore),
    CharacterEffects.gainAbility(Spells.Invisibility),
    CharacterEffects.gainCharacterOption(SelectShadowTouchedSpell),
    CharacterEffects.descriptive(
      '**Shadow Magic:** you always have Invisibility and one level 1 Illusion or Necromancy spell of your choice prepared. Your spellcasting ability for them is the ability this feat increased.'
    ),
    CharacterEffects.gainAbility(ShadowMagicInvisibility),
    CharacterEffects.gainAbility(ShadowMagicSpell),
  ],
  name: 'Shadow-Touched',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const Sharpshooter = Traits.defineTrait('feat/sharpshooter', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/sharpshooter/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive('**Bypass Cover:** your ranged attacks with weapons ignore **Half Cover** and **Three-Quarters Cover**.'),
    CharacterEffects.descriptive(
      "**Firing in Melee:** being within 5 feet of an enemy doesn't give you Disadvantage on attack rolls with Ranged weapons."
    ),
    CharacterEffects.descriptive("**Long Shots:** attacking at long range doesn't give you Disadvantage on attack rolls with Ranged weapons."),
  ],
  name: 'Sharpshooter',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13)]),
  ],
})

export const ShieldBash = Abilities.defineAbility('feat/shield-master/shield-bash', {
  name: 'Shield Bash',
  prerequisites: [IsWieldingShield],
  actions: [
    Actions.action({
      description: 'You can use this only once on each of your turns.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [WeaponAttack, Melee],
        },
        requirement: 'The attack is part of the Attack action, and the target is within 5 feet of you.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: StrengthSaveDC,
            defense: StrengthSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.choose(
                  [
                    {
                      effects: [Actions.move(MovementType.Push, 5)],
                    },
                    {
                      effects: [Actions.condition(Prone)],
                    },
                  ],
                  {
                    by: ActionRole.Self,
                  }
                ),
              ],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const InterposeShield = Abilities.defineAbility('feat/shield-master/interpose-shield', {
  name: 'Interpose Shield',
  prerequisites: [IsWieldingShield],
  costs: reaction,
  actions: [
    Actions.action({
      description:
        'When you succeed on a Dexterity saving throw against an effect that lets you make one to take only half damage, you take no damage instead.',
      class: ActionClass.Reaction,
    }),
  ],
  universal: false,
})

export const ShieldMaster = Traits.defineTrait('feat/shield-master', {
  description: 'You use your Shield to batter foes as well as to protect yourself.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/shield-master/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(ShieldBash),
    CharacterEffects.gainAbility(InterposeShield),
  ],
  name: 'Shield Master',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(Proficiencies.Shields)],
})

export const SelectSkillExpertProficiency = CharacterOptions.selectTraitOption('feat/skill-expert/select-proficiency', {
  name: 'Skill Proficiency',
  filter: { tags: [SkillProficiencies.SkillProficiency] },
})

export const SelectSkillExpertExpertise = CharacterOptions.selectTraitOption('feat/skill-expert/select-expertise', {
  name: 'Skill Expertise',
  filter: { tags: [SkillExpertise.SkillExpertise] },
})

export const SkillExpert = Traits.defineTrait('feat/skill-expert', {
  description: 'You gain proficiency in one skill, and Expertise in one skill in which you have proficiency but lack Expertise.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/skill-expert/ability-score', {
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
    CharacterEffects.gainCharacterOption(SelectSkillExpertProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillExpertExpertise),
  ],
  name: 'Skill Expert',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const Skulker = Traits.defineTrait('feat/skulker', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/skulker/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive('You have **Blindsight** with a range of 10 feet.'),
    CharacterEffects.descriptive(
      '**Fog of War:** you have **Advantage** on any Dexterity (Stealth) check you make as part of the Hide action during combat.'
    ),
    CharacterEffects.descriptive("**Sniper:** if you make an attack roll while hidden and it misses, making the roll doesn't reveal your location."),
  ],
  name: 'Skulker',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13)]),
  ],
})

export const Hamstring = Abilities.defineAbility('feat/slasher/hamstring', {
  name: 'Hamstring',
  actions: [
    Actions.action({
      description: 'You can use this only once per turn.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        damageTypes: [Slashing],
        requirement: 'The attack deals Slashing damage.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Hamstring', {
            duration: untilStartOfNextTurn,
            effects: [Actions.bonus(MovementSpeed, -10)],
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const Slasher = Traits.defineTrait('feat/slasher', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/slasher/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(Hamstring),
    CharacterEffects.descriptive(
      '**Enhanced Critical:** when you score a Critical Hit that deals Slashing damage to a creature, it has **Disadvantage** on attack rolls until the start of your next turn.'
    ),
  ],
  name: 'Slasher',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const Speedy = Traits.defineTrait('feat/speedy', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/speedy/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatDexterityPlusOne, AbilityScoreIncreases.FeatConstitutionPlusOne],
        },
      })
    ),
    CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.sum(10), {})),
    CharacterEffects.descriptive(
      "**Dash over Difficult Terrain:** when you take the Dash action on your turn, Difficult Terrain doesn't cost you extra movement for the rest of that turn."
    ),
    CharacterEffects.descriptive('**Agile Movement:** Opportunity Attacks have **Disadvantage** against you.'),
  ],
  name: 'Speedy',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13),
      Expressions.greaterThanOrEqual(PlayerCharacteristics.Constitution.variable, 13),
    ]),
  ],
})

export const SpellSniper = Traits.defineTrait('feat/spell-sniper', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/spell-sniper/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.descriptive('**Bypass Cover:** your attack rolls for spells ignore **Half Cover** and **Three-Quarters Cover**.'),
    CharacterEffects.descriptive("**Casting in Melee:** being within 5 feet of an enemy doesn't give you Disadvantage on attack rolls with spells."),
    CharacterEffects.descriptive(
      '**Increased Range:** when you cast a spell that has a range of at least 10 feet and requires an attack roll, you can increase its range by **60 feet**.'
    ),
  ],
  name: 'Spell Sniper',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), SpellcastingOrPactMagic],
})

export const TelekineticShoveIntelligence = Abilities.defineAbility('feat/telekinetic/telekinetic-shove/intelligence', {
  name: 'Telekinetic Shove',
  costs: bonusAction,
  actions: [
    Actions.action({
      description: 'You must be able to see the target.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.IntelligenceSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.choose(
                    [
                      {
                        effects: [Actions.move(MovementType.Pull, 5)],
                      },
                      {
                        effects: [Actions.move(MovementType.Push, 5)],
                      },
                    ],
                    {
                      by: ActionRole.Self,
                    }
                  ),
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

export const TelekineticShoveWisdom = Abilities.defineAbility('feat/telekinetic/telekinetic-shove/wisdom', {
  name: 'Telekinetic Shove',
  costs: bonusAction,
  actions: [
    Actions.action({
      description: 'You must be able to see the target.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.WisdomSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.choose(
                    [
                      {
                        effects: [Actions.move(MovementType.Pull, 5)],
                      },
                      {
                        effects: [Actions.move(MovementType.Push, 5)],
                      },
                    ],
                    {
                      by: ActionRole.Self,
                    }
                  ),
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

export const TelekineticShoveCharisma = Abilities.defineAbility('feat/telekinetic/telekinetic-shove/charisma', {
  name: 'Telekinetic Shove',
  costs: bonusAction,
  actions: [
    Actions.action({
      description: 'You must be able to see the target.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.CharismaSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.choose(
                    [
                      {
                        effects: [Actions.move(MovementType.Pull, 5)],
                      },
                      {
                        effects: [Actions.move(MovementType.Push, 5)],
                      },
                    ],
                    {
                      by: ActionRole.Self,
                    }
                  ),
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

export const TelekineticIntelligence = Traits.defineTrait('feat/telekinetic/intelligence', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.gainAbility(TelekineticShoveIntelligence),
  ],
})

export const TelekineticWisdom = Traits.defineTrait('feat/telekinetic/wisdom', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.gainAbility(TelekineticShoveWisdom),
  ],
})

export const TelekineticCharisma = Traits.defineTrait('feat/telekinetic/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.gainAbility(TelekineticShoveCharisma),
  ],
})

export const SelectTelekineticAbilityScore = CharacterOptions.selectTraitOption('feat/telekinetic/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [TelekineticIntelligence, TelekineticWisdom, TelekineticCharisma],
  },
})

export const Telekinetic = Traits.defineTrait('feat/telekinetic', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectTelekineticAbilityScore),
    CharacterEffects.gainAbility(Spells.MageHand),
    CharacterEffects.descriptive(
      '**Minor Telekinesis:** you know the Mage Hand cantrip. You can cast it without Verbal or Somatic components, you can make the hand Invisible, and its range increases by **30 feet**. Your spellcasting ability for it is the ability this feat increased.'
    ),
  ],
  name: 'Telekinetic',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const TelepathicIntelligence = Traits.defineTrait('feat/telepathic/intelligence', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const TelepathicWisdom = Traits.defineTrait('feat/telepathic/wisdom', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const TelepathicCharisma = Traits.defineTrait('feat/telepathic/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(PlayerCharacteristics.CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const SelectTelepathicAbilityScore = CharacterOptions.selectTraitOption('feat/telepathic/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [TelepathicIntelligence, TelepathicWisdom, TelepathicCharisma],
  },
})

export const TelepathicDetectThoughts = Abilities.defineAbility('feat/telepathic/detect-thoughts', {
  name: 'Telepathic: Detect Thoughts',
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
        'You cast Detect Thoughts without spell components and without a spell slot. You can also cast it with any spell slots you have of the appropriate level.',
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const Telepathic = Traits.defineTrait('feat/telepathic', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectTelepathicAbilityScore),
    CharacterEffects.descriptive(
      "**Telepathic Utterance:** you can speak telepathically to any creature you can see within **60 feet** of you, in a language you know. It understands you only if it knows that language, and this doesn't let it respond telepathically."
    ),
    CharacterEffects.gainAbility(Spells.DetectThoughts),
    CharacterEffects.descriptive(
      '**Detect Thoughts:** you always have that spell prepared. Your spellcasting ability for it is the ability this feat increased.'
    ),
    CharacterEffects.gainAbility(TelepathicDetectThoughts),
  ],
  name: 'Telepathic',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const ReactiveSpell = Abilities.defineAbility('feat/war-caster/reactive-spell', {
  name: 'Reactive Spell',
  costs: reaction,
  actions: [
    Actions.action({
      description:
        'When a creature provokes an Opportunity Attack from you by leaving your reach, you cast a spell at it rather than making the attack. The spell must have a casting time of an action and must target only that creature.',
      class: ActionClass.Reaction,
    }),
  ],
  universal: false,
})

export const WarCaster = Traits.defineTrait('feat/war-caster', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/war-caster/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatIntelligencePlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.descriptive('**Concentration:** you have **Advantage** on Constitution saving throws to maintain Concentration.'),
    CharacterEffects.gainAbility(ReactiveSpell),
    CharacterEffects.descriptive(
      '**Somatic Components:** you can perform the Somatic components of spells even when you have weapons or a Shield in one or both hands.'
    ),
  ],
  name: 'War Caster',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), SpellcastingOrPactMagic],
})

export const WeaponMaster = Traits.defineTrait('feat/weapon-master', {
  description:
    'You can use the mastery property of one kind of Simple or Martial weapon with which you have proficiency. Whenever you finish a Long Rest, you can change it to another eligible kind.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/weapon-master/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout),
  ],
  name: 'Weapon Master',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

// ---------------------------------------------------------------------------------------------------------------------
// Epic Boons

export const PeerlessAim = Abilities.defineAbility('feat/boon-of-combat-prowess/peerless-aim', {
  name: 'Peerless Aim',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.Turn,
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
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [AttackRoll],
      },
      effects: [Actions.descriptive("The attack hits instead. You can't do this again until the start of your next turn.")],
    }),
  ],
  universal: false,
})

export const BoonOfCombatProwess = Traits.defineTrait('feat/boon-of-combat-prowess', {
  description: 'Your attacks find their mark even when they should miss.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-combat-prowess/ability-score', {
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
    CharacterEffects.gainAbility(PeerlessAim),
  ],
  name: 'Boon of Combat Prowess',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BlinkSteps = Abilities.defineAbility('feat/boon-of-dimensional-travel/blink-steps', {
  name: 'Blink Steps',
  actions: [
    Actions.action({
      description:
        'You can use this immediately after you take the Attack action or the Magic action. You teleport to an unoccupied space you can see.',
      class: ActionClass.Free,
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 30)])],
    }),
  ],
  universal: false,
})

export const BoonOfDimensionalTravel = Traits.defineTrait('feat/boon-of-dimensional-travel', {
  description: 'You flicker from place to place as you fight or cast.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-dimensional-travel/ability-score', {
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
    CharacterEffects.gainAbility(BlinkSteps),
  ],
  name: 'Boon of Dimensional Travel',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const EnergyResistanceLoadout = Loadout.defineLoadoutType('energy-resistance', {
  name: 'Energy Resistances',
  description: 'Whenever you finish a Long Rest, you can change your choices.',
})

export const EnergyRedirection = Abilities.defineAbility('feat/boon-of-energy-resistance/energy-redirection', {
  name: 'Energy Redirection',
  costs: reaction,
  actions: [
    Actions.action({
      description: "The damage is of the same type as the damage you took. You must be able to see the target, which can't be behind Total Cover.",
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TakesDamage,
        requirement: 'The damage is of a type you chose for Energy Resistances.',
      },
      effects: [
        Actions.select({
          range: 60,
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(2, 12), ConstitutionModifier.variable]))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const BoonOfEnergyResistance = Traits.defineTrait('feat/boon-of-energy-resistance', {
  description:
    'You gain Resistance to two damage types of your choice: Acid, Cold, Fire, Lightning, Necrotic, Poison, Psychic, Radiant, or Thunder. Whenever you finish a Long Rest, you can change your choices.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-energy-resistance/ability-score', {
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
    CharacterEffects.gainLoadoutSlot(EnergyResistanceLoadout),
    CharacterEffects.gainLoadoutSlot(EnergyResistanceLoadout),
    CharacterEffects.gainAbility(EnergyRedirection),
  ],
  name: 'Boon of Energy Resistance',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BoonOfEnergyResistanceAcid = Abilities.defineAbility('feat/boon-of-energy-resistance/acid', {
  name: 'Acid Resistance',
  prerequisites: [Traits.traitPrerequisite(BoonOfEnergyResistance)],
  loadout: EnergyResistanceLoadout,
  effects: [CharacterEffects.descriptive('You have **Resistance** to Acid damage.')],
})

export const BoonOfEnergyResistanceCold = Abilities.defineAbility('feat/boon-of-energy-resistance/cold', {
  name: 'Cold Resistance',
  prerequisites: [Traits.traitPrerequisite(BoonOfEnergyResistance)],
  loadout: EnergyResistanceLoadout,
  effects: [CharacterEffects.descriptive('You have **Resistance** to Cold damage.')],
})

export const BoonOfEnergyResistanceFire = Abilities.defineAbility('feat/boon-of-energy-resistance/fire', {
  name: 'Fire Resistance',
  prerequisites: [Traits.traitPrerequisite(BoonOfEnergyResistance)],
  loadout: EnergyResistanceLoadout,
  effects: [CharacterEffects.descriptive('You have **Resistance** to Fire damage.')],
})

export const BoonOfEnergyResistanceLightning = Abilities.defineAbility('feat/boon-of-energy-resistance/lightning', {
  name: 'Lightning Resistance',
  prerequisites: [Traits.traitPrerequisite(BoonOfEnergyResistance)],
  loadout: EnergyResistanceLoadout,
  effects: [CharacterEffects.descriptive('You have **Resistance** to Lightning damage.')],
})

export const BoonOfEnergyResistanceNecrotic = Abilities.defineAbility('feat/boon-of-energy-resistance/necrotic', {
  name: 'Necrotic Resistance',
  prerequisites: [Traits.traitPrerequisite(BoonOfEnergyResistance)],
  loadout: EnergyResistanceLoadout,
  effects: [CharacterEffects.descriptive('You have **Resistance** to Necrotic damage.')],
})

export const BoonOfEnergyResistancePoison = Abilities.defineAbility('feat/boon-of-energy-resistance/poison', {
  name: 'Poison Resistance',
  prerequisites: [Traits.traitPrerequisite(BoonOfEnergyResistance)],
  loadout: EnergyResistanceLoadout,
  effects: [CharacterEffects.descriptive('You have **Resistance** to Poison damage.')],
})

export const BoonOfEnergyResistancePsychic = Abilities.defineAbility('feat/boon-of-energy-resistance/psychic', {
  name: 'Psychic Resistance',
  prerequisites: [Traits.traitPrerequisite(BoonOfEnergyResistance)],
  loadout: EnergyResistanceLoadout,
  effects: [CharacterEffects.descriptive('You have **Resistance** to Psychic damage.')],
})

export const BoonOfEnergyResistanceRadiant = Abilities.defineAbility('feat/boon-of-energy-resistance/radiant', {
  name: 'Radiant Resistance',
  prerequisites: [Traits.traitPrerequisite(BoonOfEnergyResistance)],
  loadout: EnergyResistanceLoadout,
  effects: [CharacterEffects.descriptive('You have **Resistance** to Radiant damage.')],
})

export const BoonOfEnergyResistanceThunder = Abilities.defineAbility('feat/boon-of-energy-resistance/thunder', {
  name: 'Thunder Resistance',
  prerequisites: [Traits.traitPrerequisite(BoonOfEnergyResistance)],
  loadout: EnergyResistanceLoadout,
  effects: [CharacterEffects.descriptive('You have **Resistance** to Thunder damage.')],
})

export const EnergyResistances = [
  BoonOfEnergyResistanceAcid,
  BoonOfEnergyResistanceCold,
  BoonOfEnergyResistanceFire,
  BoonOfEnergyResistanceLightning,
  BoonOfEnergyResistanceNecrotic,
  BoonOfEnergyResistancePoison,
  BoonOfEnergyResistancePsychic,
  BoonOfEnergyResistanceRadiant,
  BoonOfEnergyResistanceThunder,
]

export const ImproveFate = Abilities.defineAbility('feat/boon-of-fate/improve-fate', {
  name: 'Improve Fate',
  resource: {
    size: 1,
    refresh: [
      {
        period: GameTimeUnit.Encounter,
        amount: RelativeAmount.All,
      },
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
        "When you or another creature within 60 feet of you succeeds on or fails a D20 Test, you roll **2d4** and apply the total as a bonus or a penalty to the d20 roll. You can't do this again until you roll Initiative or finish a Short or Long Rest.",
      class: ActionClass.Free,
    }),
  ],
  universal: false,
})

export const BoonOfFate = Traits.defineTrait('feat/boon-of-fate', {
  description: 'You nudge the outcome of events around you.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-fate/ability-score', {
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
    CharacterEffects.gainAbility(ImproveFate),
  ],
  name: 'Boon of Fate',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BoonOfFortitude = Traits.defineTrait('feat/boon-of-fortitude', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-fortitude/ability-score', {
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
    CharacterEffects.modifyCharacteristic(HitPoints, Attributes.modifier(Patches.sum(40), {})),
    CharacterEffects.descriptive(
      "**Fortified Health:** whenever you regain Hit Points, you can regain additional Hit Points equal to your **Constitution modifier**. Once you do, you can't do so again until the start of your next turn."
    ),
  ],
  name: 'Boon of Fortitude',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const OverwhelmingStrikeStrength = Abilities.defineAbility('feat/boon-of-irresistible-offense/overwhelming-strike/strength', {
  name: 'Overwhelming Strike',
  actions: [
    Actions.action({
      description: "The extra damage equals your Strength score and has the attack's damage type.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You rolled a 20 on the d20 for the attack roll.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(PlayerCharacteristics.Strength.variable)])],
    }),
  ],
  universal: false,
})

export const OverwhelmingStrikeDexterity = Abilities.defineAbility('feat/boon-of-irresistible-offense/overwhelming-strike/dexterity', {
  name: 'Overwhelming Strike',
  actions: [
    Actions.action({
      description: "The extra damage equals your Dexterity score and has the attack's damage type.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You rolled a 20 on the d20 for the attack roll.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(PlayerCharacteristics.Dexterity.variable)])],
    }),
  ],
  universal: false,
})

export const BoonOfIrresistibleOffenseStrength = Traits.defineTrait('feat/boon-of-irresistible-offense/strength', {
  name: 'Strength +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Strength.variable, 30)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(OverwhelmingStrikeStrength),
  ],
})

export const BoonOfIrresistibleOffenseDexterity = Traits.defineTrait('feat/boon-of-irresistible-offense/dexterity', {
  name: 'Dexterity +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Dexterity.variable, 30)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(OverwhelmingStrikeDexterity),
  ],
})

export const SelectBoonOfIrresistibleOffenseAbilityScore = CharacterOptions.selectTraitOption('feat/boon-of-irresistible-offense/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [BoonOfIrresistibleOffenseStrength, BoonOfIrresistibleOffenseDexterity],
  },
})

export const BoonOfIrresistibleOffense = Traits.defineTrait('feat/boon-of-irresistible-offense', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectBoonOfIrresistibleOffenseAbilityScore),
    CharacterEffects.descriptive('**Overcome Defenses:** the Bludgeoning, Piercing, and Slashing damage you deal always ignores **Resistance**.'),
  ],
  name: 'Boon of Irresistible Offense',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const LastStand = Abilities.defineAbility('feat/boon-of-recovery/last-stand', {
  name: 'Last Stand',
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
      description: 'When you would be reduced to 0 Hit Points, you drop to 1 Hit Point instead and regain Hit Points.',
      class: ActionClass.Free,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(
            HitPointResourcePool,
            Expressions.descriptive(
              'half your maximum',
              NumericExpressions.round(NumericExpressions.multiply([HitPoints.variable, 1 / 2]), 0, RoundingMode.Floor)
            ) as Expression<number>
          ),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const RecoverVitality = Abilities.defineAbility('feat/boon-of-recovery/recover-vitality', {
  name: 'Recover Vitality',
  resource: {
    size: 10,
    refresh: [
      {
        period: GameTimeUnit.LongRest,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    ...bonusAction,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'Your pool holds ten d10s. You can expend any number of them with the same Bonus Action, and regain Hit Points equal to the total of the dice you roll.',
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const BoonOfRecovery = Traits.defineTrait('feat/boon-of-recovery', {
  description: 'You are all but impossible to put down.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-recovery/ability-score', {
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
    CharacterEffects.gainAbility(LastStand),
    CharacterEffects.gainAbility(RecoverVitality),
  ],
  name: 'Boon of Recovery',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const SelectBoonOfSkillExpertise = CharacterOptions.selectTraitOption('feat/boon-of-skill/select-expertise', {
  name: 'Expertise',
  filter: { tags: [SkillExpertise.SkillExpertise] },
})

export const BoonOfSkill = Traits.defineTrait('feat/boon-of-skill', {
  description: 'You gain proficiency in all skills, and Expertise in one skill in which you lack it.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-skill/ability-score', {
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
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Acrobatics,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Acrobatics))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.AnimalHandling,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.AnimalHandling))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Arcana,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Arcana))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Athletics,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Athletics))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Deception,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Deception))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.History,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.History))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Insight,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Insight))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Intimidation,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Intimidation))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Investigation,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Investigation))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Medicine,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Medicine))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Nature,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Nature))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Perception,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Perception))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Performance,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Performance))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Persuasion,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Persuasion))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Religion,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Religion))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SleightOfHand,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.SleightOfHand))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Stealth,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Stealth))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Survival,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Traits.traitPrerequisite(SkillProficiencies.Survival))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.gainCharacterOption(SelectBoonOfSkillExpertise),
  ],
  name: 'Boon of Skill',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const EscapeArtist = Abilities.defineAbility('feat/boon-of-speed/escape-artist', {
  name: 'Escape Artist',
  costs: bonusAction,
  actions: [
    Actions.action({
      description: 'You take the Disengage action.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.end({
            filter: [Grappled],
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const BoonOfSpeed = Traits.defineTrait('feat/boon-of-speed', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-speed/ability-score', {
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
    CharacterEffects.gainAbility(EscapeArtist),
    CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.sum(30), {})),
  ],
  name: 'Boon of Speed',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BoonOfSpellRecall = Traits.defineTrait('feat/boon-of-spell-recall', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-spell-recall/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.EpicBoonIntelligencePlusOne,
            AbilityScoreIncreases.EpicBoonWisdomPlusOne,
            AbilityScoreIncreases.EpicBoonCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.descriptive(
      "**Free Casting:** whenever you cast a spell with a level 1–4 spell slot, roll **1d4**. If the number equals the slot's level, the slot isn't expended."
    ),
  ],
  name: 'Boon of Spell Recall',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19), Spellcasting],
})

export const MergeWithShadows = Abilities.defineAbility('feat/boon-of-the-night-spirit/merge-with-shadows', {
  name: 'Merge with Shadows',
  costs: bonusAction,
  actions: [
    Actions.action({
      description: 'The condition ends on you immediately after you take an action, a Bonus Action, or a Reaction.',
      class: ActionClass.Action,
      requirement: "You're within Dim Light or Darkness.",
      effects: [Actions.on(ActionRole.Self, [Actions.condition(Invisible)])],
    }),
  ],
  universal: false,
})

export const BoonOfTheNightSpirit = Traits.defineTrait('feat/boon-of-the-night-spirit', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-the-night-spirit/ability-score', {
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
    CharacterEffects.gainAbility(MergeWithShadows),
    CharacterEffects.descriptive(
      '**Shadowy Form:** while within Dim Light or Darkness, you have **Resistance** to all damage except Psychic and Radiant.'
    ),
  ],
  name: 'Boon of the Night Spirit',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BoonOfTruesight = Traits.defineTrait('feat/boon-of-truesight', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-truesight/ability-score', {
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
    CharacterEffects.descriptive('You have **Truesight** with a range of 60 feet.'),
  ],
  name: 'Boon of Truesight',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const AllFeatEntities = [
  Feat,
  OriginFeat,
  EpicBoon,
  Alert,
  FastCrafting,
  Crafter,
  BattleMedic,
  Healer,
  LuckPoints,
  SpendLuck,
  Lucky,
  MagicInitiateIntelligence,
  MagicInitiateWisdom,
  MagicInitiateCharisma,
  MagicInitiateClericCasting,
  MagicInitiateDruidCasting,
  MagicInitiateWizardCasting,
  MagicInitiateCleric,
  MagicInitiateDruid,
  MagicInitiateWizard,
  EncouragingSong,
  Musician,
  SavageAttacker,
  Skilled,
  TavernBrawlerPush,
  TavernBrawler,
  Tough,
  AbilityScoreImprovement,
  Actor,
  Athlete,
  ChargeAttack,
  Charger,
  ReplenishingMeal,
  BolsteringTreats,
  Chef,
  CrossbowExpert,
  CrusherPush,
  Crusher,
  DefensiveDuelistParry,
  DefensiveDuelist,
  EnhancedDualWielding,
  DualWielder,
  SpeedyRecovery,
  Durable,
  ElementalAdeptAcid,
  ElementalAdeptCold,
  ElementalAdeptFire,
  ElementalAdeptLightning,
  ElementalAdeptThunder,
  ElementalAdept,
  FeyTouchedIntelligence,
  FeyTouchedWisdom,
  FeyTouchedCharisma,
  FeyMagicMistyStep,
  FeyMagicSpell,
  FeyTouched,
  Grappler,
  HeavyWeaponMastery,
  Hew,
  GreatWeaponMaster,
  HeavilyArmored,
  HeavyArmorDamageReduction,
  HeavyArmorMaster,
  BolsteringPerformanceWisdom,
  BolsteringPerformanceCharisma,
  InspiringLeaderWisdom,
  InspiringLeaderCharisma,
  InspiringLeader,
  QuickStudy,
  KeenMind,
  LightlyArmored,
  MageSlayerGuardedMind,
  MageSlayer,
  MartialWeaponTraining,
  MediumArmorMaster,
  ModeratelyArmored,
  MountedCombatant,
  QuickSearch,
  Observant,
  Piercer,
  BrewPoisonDexterity,
  BrewPoisonIntelligence,
  PoisonerDexterity,
  PoisonerIntelligence,
  Poisoner,
  PoleStrike,
  ReactiveStrike,
  PolearmMaster,
  ResilientStrength,
  ResilientDexterity,
  ResilientConstitution,
  ResilientIntelligence,
  ResilientWisdom,
  ResilientCharisma,
  Resilient,
  RitualCasterIntelligence,
  RitualCasterWisdom,
  RitualCasterCharisma,
  QuickRitual,
  RitualCaster,
  Guardian,
  Sentinel,
  ShadowTouchedIntelligence,
  ShadowTouchedWisdom,
  ShadowTouchedCharisma,
  ShadowMagicInvisibility,
  ShadowMagicSpell,
  ShadowTouched,
  Sharpshooter,
  ShieldBash,
  InterposeShield,
  ShieldMaster,
  SkillExpert,
  Skulker,
  Hamstring,
  Slasher,
  Speedy,
  SpellSniper,
  TelekineticShoveIntelligence,
  TelekineticShoveWisdom,
  TelekineticShoveCharisma,
  TelekineticIntelligence,
  TelekineticWisdom,
  TelekineticCharisma,
  Telekinetic,
  TelepathicIntelligence,
  TelepathicWisdom,
  TelepathicCharisma,
  TelepathicDetectThoughts,
  Telepathic,
  ReactiveSpell,
  WarCaster,
  WeaponMaster,
  PeerlessAim,
  BoonOfCombatProwess,
  BlinkSteps,
  BoonOfDimensionalTravel,
  EnergyResistanceLoadout,
  EnergyRedirection,
  BoonOfEnergyResistance,
  ...EnergyResistances,
  ImproveFate,
  BoonOfFate,
  BoonOfFortitude,
  OverwhelmingStrikeStrength,
  OverwhelmingStrikeDexterity,
  BoonOfIrresistibleOffenseStrength,
  BoonOfIrresistibleOffenseDexterity,
  BoonOfIrresistibleOffense,
  LastStand,
  RecoverVitality,
  BoonOfRecovery,
  BoonOfSkill,
  EscapeArtist,
  BoonOfSpeed,
  BoonOfSpellRecall,
  MergeWithShadows,
  BoonOfTheNightSpirit,
  BoonOfTruesight,
]
