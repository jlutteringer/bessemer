import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  CharacterValues,
  Loadout,
  Traits,
} from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, ModifyTarget, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ResourceCostProps } from '@simulacrum/ruleset/resource-pool'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { TraitReference } from '@simulacrum/ruleset/trait'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { HitPointDice } from '@simulacrum/ruleset-dnd5e/common'
import { Frightened } from '@simulacrum/ruleset-dnd5e/condition'
import { Cold } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { HitPointResourcePool, TemporaryHitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { FullCasterSlots, HalfCasterSlots, ThirdCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import * as AbilityScoreIncreases from '@simulacrum/ruleset-dnd5e/tag/ability-score-increase'
import * as Feats from '@simulacrum/ruleset-dnd5e/tag/feat'
import { EpicBoon, Feat, OriginFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SkillExpertise from '@simulacrum/ruleset-dnd5e/tag/skill-expertise'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import * as Tools from '@simulacrum/ruleset-dnd5e/tag/tool'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'

const { CharismaSaveDC, ProficiencyBonus, WisdomSave, WisdomSaveDC } = PlayerCharacteristics

// ---------------------------------------------------------------------------------------------------------------------
// Shared

const PactMagic = 'trait:warlock/pact-magic' as TraitReference

const SpellcastingOrPactMagic = Expressions.or([
  Traits.traitPrerequisite(FullCasterSlots),
  Traits.traitPrerequisite(HalfCasterSlots),
  Traits.traitPrerequisite(ThirdCasterSlots),
  Traits.traitPrerequisite(PactMagic),
])

const oncePerLongRest = {
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
}

const oncePerRest = {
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
}

const proficiencyBonusPerLongRest = {
  size: ProficiencyBonus.variable,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
}

const action: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.Actions }]

const bonusAction: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.BonusActions }]

const reaction: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.Reactions }]

// ---------------------------------------------------------------------------------------------------------------------
// Origin feats

const terrify = Actions.select({
  range: 30,
  effects: [
    Actions.descriptive(
      'You must be able to see it. It is immune to this effect for 24 hours once it succeeds on the save or the effect ends for it.'
    ),
    Actions.test({
      offense: WisdomSaveDC,
      defense: WisdomSave,
      defenderRolls: true,
      outcomes: {
        success: [
          Actions.condition(Frightened, {
            duration: Spells.untilEndOfYourNextTurn,
          }),
        ],
        failure: [],
      },
    }),
  ],
})

export const DragonsTerror = Abilities.defineAbility('feat/cult-of-the-dragon-initiate/dragons-terror', {
  name: "Dragon's Terror",
  costs: action,
  actions: [
    Actions.action({
      class: ActionClass.Action,
      effects: [terrify],
    }),
  ],
  universal: false,
})

export const InspiredByFear = Abilities.defineAbility('feat/cult-of-the-dragon-initiate/inspired-by-fear', {
  name: 'Inspired by Fear',
  resource: oncePerRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'When you give a creature the Frightened condition and are the source of its fear, you gain Heroic Inspiration if you lack it.',
      class: ActionClass.Free,
    }),
  ],
  universal: false,
})

export const CultOfTheDragonInitiate = Traits.defineTrait('feat/cult-of-the-dragon-initiate', {
  effects: [
    CharacterEffects.descriptive("**Dragon's Tongue:** you know **Draconic**, or one other language of your choice if you already knew it."),
    CharacterEffects.gainAbility(DragonsTerror),
    CharacterEffects.gainAbility(InspiredByFear),
  ],
  name: 'Cult of the Dragon Initiate',
  tags: [OriginFeat],
})

export const SelectEmeraldEnclaveSpellcastingAbility = CharacterOptions.selectTraitOption(
  'feat/emerald-enclave-fledgling/select-spellcasting-ability',
  {
    name: 'Spellcasting Ability',
    filter: {
      specificOptions: [Feats.MagicInitiateIntelligence, Feats.MagicInitiateWisdom, Feats.MagicInitiateCharisma],
    },
  }
)

export const EmeraldEnclaveFledgling = Traits.defineTrait('feat/emerald-enclave-fledgling', {
  effects: [
    CharacterEffects.gainAbility(Spells.SpeakWithAnimals),
    CharacterEffects.gainCharacterOption(SelectEmeraldEnclaveSpellcastingAbility),
    CharacterEffects.descriptive(
      '**Speak with Animals:** you always have that spell prepared, and can cast it with any spell slots you have. When you cast it as a Ritual, its duration is **8 hours**.'
    ),
    CharacterEffects.descriptive(
      "**Tag Team:** when you take the Help action, you can switch places with a willing ally within 5 feet of you as part of it, unless the ally is Incapacitated. This movement doesn't provoke Opportunity Attacks."
    ),
  ],
  name: 'Emerald Enclave Fledgling',
  tags: [OriginFeat],
})

export const HarperAgent = Traits.defineTrait('feat/harper-agent', {
  effects: [
    CharacterEffects.gainCharacterOption(Tools.SelectMusicalInstrument),
    CharacterEffects.descriptive("You know **Thieves' Cant**."),
    CharacterEffects.descriptive(
      "**Distracting Melody:** when you take the Help action to assist an ally's attack roll, the enemy you distract can be within **30 feet** of you, rather than 5, if it can see or hear you."
    ),
  ],
  name: 'Harper Agent',
  tags: [OriginFeat],
})

export const LordsAllianceAgent = Traits.defineTrait('feat/lords-alliance-agent', {
  effects: [
    CharacterEffects.descriptive(
      '**Inspiring Strike:** once per turn when you score a Critical Hit against a creature, one ally within 30 feet of you who can see or hear you and lacks **Heroic Inspiration** gains it.'
    ),
    CharacterEffects.descriptive(
      '**Reassert Honor:** when an enemy you can see damages an ally within 5 feet of you, you have **Advantage** on your next attack roll against that enemy before the end of your next turn.'
    ),
  ],
  name: "Lords' Alliance Agent",
  tags: [OriginFeat],
})

export const SelectEntreatSkill = CharacterOptions.selectTraitOption('feat/purple-dragon-rook/select-entreat-skill', {
  name: 'Entreat',
  filter: { specificOptions: [SkillProficiencies.Insight, SkillProficiencies.Performance, SkillProficiencies.Persuasion] },
})

export const RallyingCry = Abilities.defineAbility('feat/purple-dragon-rook/rallying-cry', {
  name: 'Rallying Cry',
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'When you roll Initiative, a number of creatures of your choice up to your Proficiency Bonus gain Heroic Inspiration. You must be able to see them within 30 feet of you.',
      class: ActionClass.Free,
      requirement: "You aren't Incapacitated.",
    }),
  ],
  universal: false,
})

export const PurpleDragonRook = Traits.defineTrait('feat/purple-dragon-rook', {
  description: 'You gain proficiency in Insight, Performance, or Persuasion, and can rally others as a fight begins.',
  effects: [CharacterEffects.gainCharacterOption(SelectEntreatSkill), CharacterEffects.gainAbility(RallyingCry)],
  name: 'Purple Dragon Rook',
  tags: [OriginFeat],
})

export const MagicAbsorption = Abilities.defineAbility('feat/spellfire-spark/magic-absorption', {
  name: 'Magic Absorption',
  description: 'This happens only once per turn.',
  triggers: [
    Actions.trigger({
      event: TriggerEvent.TakesDamage,
      requirement: "The damage comes from a spell or magical effect, and you aren't Incapacitated.",
      effects: [Actions.modify(ModifyTarget.Damage, Actions.negative(RandomExpressions.dice(1, 4)))],
    }),
  ],
  universal: false,
})

export const SpellfireFlame = Abilities.defineAbility('feat/spellfire-spark/spellfire-flame', {
  name: 'Spellfire Flame',
  resource: proficiencyBonusPerLongRest,
  costs: [
    ...bonusAction,
    {
      cost: 1,
    },
  ],
  actions: [Actions.action({ description: 'You cast [Sacred Flame](ability:spell/sacred-flame).', class: ActionClass.Action })],
  universal: false,
})

export const SelectSpellfireSparkSpellcastingAbility = CharacterOptions.selectTraitOption('feat/spellfire-spark/select-spellcasting-ability', {
  name: 'Spellcasting Ability',
  filter: {
    specificOptions: [Feats.MagicInitiateIntelligence, Feats.MagicInitiateWisdom, Feats.MagicInitiateCharisma],
  },
})

export const SpellfireSpark = Traits.defineTrait('feat/spellfire-spark', {
  description: 'You know the Sacred Flame cantrip, can sometimes cast it as a Bonus Action, and absorb a little of the magic that harms you.',
  effects: [
    CharacterEffects.gainAbility(MagicAbsorption),
    CharacterEffects.gainAbility(Spells.SacredFlame),
    CharacterEffects.gainCharacterOption(SelectSpellfireSparkSpellcastingAbility),
    CharacterEffects.gainAbility(SpellfireFlame),
  ],
  name: 'Spellfire Spark',
  tags: [OriginFeat],
})

export const StandAsOne = Abilities.defineAbility('feat/tyro-of-the-gauntlet/stand-as-one', {
  name: 'Stand as One',
  costs: reaction,
  actions: [
    Actions.action({
      description: "When an ally within 5 feet of you who isn't Incapacitated would be pushed or pulled by an effect, you prevent it.",
      class: ActionClass.Reaction,
    }),
  ],
  universal: false,
})

export const TyroOfTheGauntlet = Traits.defineTrait('feat/tyro-of-the-gauntlet', {
  effects: [
    CharacterEffects.gainAbility(StandAsOne),
    CharacterEffects.descriptive(
      '**Vigilant:** when you take the Ready action, the next attack roll against you before the start of your next turn has **Disadvantage**.'
    ),
  ],
  name: 'Tyro of the Gauntlet',
  tags: [OriginFeat],
})

export const ZhentarimRuffian = Traits.defineTrait('feat/zhentarim-ruffian', {
  effects: [
    CharacterEffects.descriptive(
      '**Exploit Opening:** when you roll damage for an Opportunity Attack, you can roll the damage dice **twice** and use either roll.'
    ),
    CharacterEffects.descriptive(
      '**Family First:** when you roll Initiative, you can expend your **Heroic Inspiration** to give yourself and your allies **Advantage** on that roll.'
    ),
  ],
  name: 'Zhentarim Ruffian',
  tags: [OriginFeat],
})

// ---------------------------------------------------------------------------------------------------------------------
// General feats

export const ColdCasterIntelligence = Traits.defineTrait('feat/cold-caster/intelligence', {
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

export const ColdCasterWisdom = Traits.defineTrait('feat/cold-caster/wisdom', {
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

export const ColdCasterCharisma = Traits.defineTrait('feat/cold-caster/charisma', {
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

export const SelectColdCasterAbilityScore = CharacterOptions.selectTraitOption('feat/cold-caster/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [ColdCasterIntelligence, ColdCasterWisdom, ColdCasterCharisma],
  },
})

export const ColdCasterRayOfFrost = Traits.defineTrait('feat/cold-caster/ray-of-frost', {
  name: 'Ray of Frost',
  description: 'You know the Ray of Frost cantrip.',
  effects: [CharacterEffects.gainAbility(Spells.RayOfFrost)],
})

export const SelectColdCasterWizardCantrip = CharacterOptions.selectAbilityOption('feat/cold-caster/select-wizard-cantrip', {
  name: 'Wizard Cantrip',
  filter: { tags: [Spells.Spell, Spells.Cantrip, Wizard] },
  loadout: null,
})

export const ColdCasterOtherCantrip = Traits.defineTrait('feat/cold-caster/other-cantrip', {
  name: 'Another Wizard Cantrip',
  description: 'If you already know Ray of Frost, you learn a different Wizard cantrip.',
  prerequisites: [Abilities.abilityPrerequisite(Spells.RayOfFrost)],
  effects: [CharacterEffects.gainCharacterOption(SelectColdCasterWizardCantrip)],
})

export const SelectColdCasterCantrip = CharacterOptions.selectTraitOption('feat/cold-caster/select-cantrip', {
  name: 'Cantrip',
  filter: { specificOptions: [ColdCasterRayOfFrost, ColdCasterOtherCantrip] },
})

export const Frostbite = Abilities.defineAbility('feat/cold-caster/frostbite', {
  name: 'Frostbite',
  actions: [
    Actions.action({
      description: 'You can use this only once per turn.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        damageTypes: [Cold],
        requirement: 'The attack deals Cold damage to a creature.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Frostbite', {
            duration: Spells.untilEndOfYourNextTurn,
            effects: [CharacterEffects.descriptive('It subtracts 1d4 from its next saving throw.')],
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const ColdCaster = Traits.defineTrait('feat/cold-caster', {
  description:
    'You learn the Ray of Frost cantrip, or a different Wizard cantrip if you already know it. Your spellcasting ability for it is the ability this feat increased.',
  effects: [
    CharacterEffects.gainCharacterOption(SelectColdCasterAbilityScore),
    CharacterEffects.gainCharacterOption(SelectColdCasterCantrip),
    CharacterEffects.gainAbility(Frostbite),
  ],
  name: 'Cold Caster',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const DragonscarredAcid = Traits.defineTrait('feat/dragonscarred/acid', {
  name: 'Acid',
  effects: [CharacterEffects.descriptive('You have **Resistance** to Acid damage.')],
})

export const DragonscarredCold = Traits.defineTrait('feat/dragonscarred/cold', {
  name: 'Cold',
  effects: [CharacterEffects.descriptive('You have **Resistance** to Cold damage.')],
})

export const DragonscarredFire = Traits.defineTrait('feat/dragonscarred/fire', {
  name: 'Fire',
  effects: [CharacterEffects.descriptive('You have **Resistance** to Fire damage.')],
})

export const DragonscarredLightning = Traits.defineTrait('feat/dragonscarred/lightning', {
  name: 'Lightning',
  effects: [CharacterEffects.descriptive('You have **Resistance** to Lightning damage.')],
})

export const DragonscarredPoison = Traits.defineTrait('feat/dragonscarred/poison', {
  name: 'Poison',
  effects: [CharacterEffects.descriptive('You have **Resistance** to Poison damage.')],
})

const DragonscarredResistances = [DragonscarredAcid, DragonscarredCold, DragonscarredFire, DragonscarredLightning, DragonscarredPoison]

export const SelectDragonscarredResistance = CharacterOptions.selectTraitOption('feat/dragonscarred/select-resistance', {
  name: 'Damage Resistance',
  filter: { specificOptions: DragonscarredResistances },
})

export const FearsomePower = Abilities.defineAbility('feat/dragonscarred/fearsome-power', {
  name: 'Fearsome Power',
  costs: bonusAction,
  actions: [
    Actions.action({
      description: "You use Dragon's Terror as a Bonus Action.",
      class: ActionClass.Action,
      requirement: 'You dealt damage to a creature as part of the Attack or Magic action this turn.',
      effects: [terrify],
    }),
  ],
  universal: false,
})

export const Dragonscarred = Traits.defineTrait('feat/dragonscarred', {
  description: 'You have Resistance to Acid, Cold, Fire, Lightning, or Poison damage, and can terrify others as you fight.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/dragonscarred/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatConstitutionPlusOne, AbilityScoreIncreases.FeatCharismaPlusOne],
        },
      })
    ),
    CharacterEffects.gainCharacterOption(SelectDragonscarredResistance),
    CharacterEffects.gainAbility(FearsomePower),
  ],
  name: 'Dragonscarred',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(CultOfTheDragonInitiate)],
})

export const EnclaveMagicIntelligence = Traits.defineTrait('feat/enclave-magic/intelligence', {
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

export const EnclaveMagicWisdom = Traits.defineTrait('feat/enclave-magic/wisdom', {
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

export const EnclaveMagicCharisma = Traits.defineTrait('feat/enclave-magic/charisma', {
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

export const SelectEnclaveMagicAbilityScore = CharacterOptions.selectTraitOption('feat/enclave-magic/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [EnclaveMagicIntelligence, EnclaveMagicWisdom, EnclaveMagicCharisma],
  },
})

export const EnclaveMagicBeastSense = Abilities.defineAbility('feat/enclave-magic/beast-sense', {
  name: 'Two Hearts, One Mind',
  resource: oncePerLongRest,
  costs: [
    ...action,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        "You cast [Beast Sense](ability:spell/beast-sense) without a spell slot, and this casting doesn't require Concentration. You can also cast it with any spell slots you have of the appropriate level.",
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const EnclaveMagic = Traits.defineTrait('feat/enclave-magic', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectEnclaveMagicAbilityScore),
    CharacterEffects.descriptive('**Friend to Animals:** you have **Advantage** on ability checks when you take the Influence action with Beasts.'),
    CharacterEffects.gainAbility(Spells.BeastSense),
    CharacterEffects.descriptive('You always have **Beast Sense** prepared. Your spellcasting ability for it is the ability this feat increased.'),
    CharacterEffects.gainAbility(EnclaveMagicBeastSense),
  ],
  name: 'Enclave Magic',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(EmeraldEnclaveFledgling)],
})

export const FlusteringStrikeDexterity = Abilities.defineAbility('feat/fairy-trickster/flustering-strike/dexterity', {
  name: 'Flustering Strike',
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: PlayerCharacteristics.DexteritySaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition('Flustered', {
                  duration: Spells.untilEndOfYourNextTurn,
                  effects: [CharacterEffects.descriptive('It has Disadvantage on saving throws.')],
                }),
              ],
              failure: [],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const FlusteringStrikeCharisma = Abilities.defineAbility('feat/fairy-trickster/flustering-strike/charisma', {
  name: 'Flustering Strike',
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: PlayerCharacteristics.CharismaSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [
                Actions.condition('Flustered', {
                  duration: Spells.untilEndOfYourNextTurn,
                  effects: [CharacterEffects.descriptive('It has Disadvantage on saving throws.')],
                }),
              ],
              failure: [],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const FairyTricksterDexterity = Traits.defineTrait('feat/fairy-trickster/dexterity', {
  name: 'Dexterity +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Dexterity.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(FlusteringStrikeDexterity),
  ],
})

export const FairyTricksterCharisma = Traits.defineTrait('feat/fairy-trickster/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(FlusteringStrikeCharisma),
  ],
})

export const SelectFairyTricksterAbilityScore = CharacterOptions.selectTraitOption('feat/fairy-trickster/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [FairyTricksterDexterity, FairyTricksterCharisma],
  },
})

export const FairyTrickster = Traits.defineTrait('feat/fairy-trickster', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectFairyTricksterAbilityScore),
    CharacterEffects.descriptive(
      "**Faerie Trod Trotter:** when you take the Disengage action on your turn, Difficult Terrain doesn't cost you extra movement for the rest of that turn."
    ),
  ],
  name: 'Fairy Trickster',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const GenieMagicIntelligence = Traits.defineTrait('feat/genie-magic/intelligence', {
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

export const GenieMagicWisdom = Traits.defineTrait('feat/genie-magic/wisdom', {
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

export const GenieMagicCharisma = Traits.defineTrait('feat/genie-magic/charisma', {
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

export const SelectGenieMagicAbilityScore = CharacterOptions.selectTraitOption('feat/genie-magic/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [GenieMagicIntelligence, GenieMagicWisdom, GenieMagicCharisma],
  },
})

export const WishMagic = Abilities.defineAbility('feat/genie-magic/wish-magic', {
  name: 'Wish Magic',
  resource: oncePerLongRest,
  costs: [
    ...action,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        "You cast a level 1 spell of your choice from the Sorcerer spell list that has a casting time of an action. You don't need to know it or have it prepared.\n\n**Upgrade:** it is cast as though with a level 2 spell slot from character level 11, and with a level 3 spell slot from level 17.",
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const GenieMagic = Traits.defineTrait('feat/genie-magic', {
  description: 'A genie-like wish lets you cast a Sorcerer spell. Your spellcasting ability for it is the ability this feat increased.',
  effects: [CharacterEffects.gainCharacterOption(SelectGenieMagicAbilityScore), CharacterEffects.gainAbility(WishMagic)],
  name: 'Genie Magic',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const HarperTeamwork = Traits.defineTrait('feat/harper-teamwork', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/harper-teamwork/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatDexterityPlusOne, AbilityScoreIncreases.FeatCharismaPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive(
      "**Withering Wordplay:** when you take the Help action to assist an ally's attack roll against an enemy, that enemy also has **Disadvantage** on the first saving throw it makes before the start of your next turn."
    ),
    CharacterEffects.descriptive(
      '**Inspiring Willpower:** when you succeed on a saving throw to end the Frightened or Paralyzed condition on yourself, the same condition ends for one ally of your choice that you can see within 30 feet of you.'
    ),
  ],
  name: 'Harper Teamwork',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(HarperAgent)],
})

export const StandardBearer = Abilities.defineAbility('feat/lordly-resolve/standard-bearer', {
  name: 'Standard Bearer',
  resource: oncePerLongRest,
  costs: [
    ...bonusAction,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'The targets must be able to see you.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 60,
          count: 3,
          effects: [
            Actions.descriptive('It can immediately take a Reaction to right itself, ending the Prone condition, unless its Speed is 0.'),
            Actions.condition('Bolstered', {
              duration: ActionDurations.minutes(1),
              effects: [
                CharacterEffects.descriptive("It can't be possessed or gain the Charmed or Frightened condition."),
                CharacterEffects.descriptive('If it already is, it has Advantage on any new saving throw against that effect.'),
                CharacterEffects.descriptive('This ends early if you are Incapacitated.'),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const LordlyResolve = Traits.defineTrait('feat/lordly-resolve', {
  description: 'You are a rallying point for those around you.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/lordly-resolve/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatCharismaPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(StandardBearer),
  ],
  name: 'Lordly Resolve',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(LordsAllianceAgent)],
})

export const MythalWardIntelligence = Abilities.defineAbility('feat/mythal-touched/mythal-ward/intelligence', {
  name: 'Mythal Ward',
  resource: proficiencyBonusPerLongRest,
  costs: [
    ...reaction,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        "When a spell attack hits you or you fail a saving throw against a spell, roll 1d20 to create a magical effect. The saves are against your **Intelligence Save DC**.\n\n- **1–2:** you and each creature within 15 feet of you make a Dexterity saving throw. Each takes Force damage equal to 1d8 times the triggering spell's level on a failed save, or half as much on a success.\n- **3–7:** you and the spell's caster form a telepathic link for 1 hour.\n- **8–10:** gravity is reversed for 1 minute, as with Reverse Gravity, in a Cylinder centered on you with a 15-foot radius and a height of 60 feet.\n- **11–13:** you and the spell's caster each make a Constitution saving throw. On a failed save, the creature is Stunned until the end of its next turn.\n- **14–17:** you gain a +2 bonus to AC for 1 minute, which can turn a triggering spell attack into a miss.\n- **18–19:** flammable, nonmagical objects within 10 feet of the spell's caster burst into flame, take 1d4 Fire damage, and are burning, except those worn or carried by another creature.\n- **20:** the spell dissipates with no effect. The action, Bonus Action, or Reaction used to cast it is wasted, but any spell slot isn't expended.",
      class: ActionClass.Reaction,
    }),
  ],
  universal: false,
})

export const MythalWardWisdom = Abilities.defineAbility('feat/mythal-touched/mythal-ward/wisdom', {
  name: 'Mythal Ward',
  resource: proficiencyBonusPerLongRest,
  costs: [
    ...reaction,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        "When a spell attack hits you or you fail a saving throw against a spell, roll 1d20 to create a magical effect. The saves are against your **Wisdom Save DC**.\n\n- **1–2:** you and each creature within 15 feet of you make a Dexterity saving throw. Each takes Force damage equal to 1d8 times the triggering spell's level on a failed save, or half as much on a success.\n- **3–7:** you and the spell's caster form a telepathic link for 1 hour.\n- **8–10:** gravity is reversed for 1 minute, as with Reverse Gravity, in a Cylinder centered on you with a 15-foot radius and a height of 60 feet.\n- **11–13:** you and the spell's caster each make a Constitution saving throw. On a failed save, the creature is Stunned until the end of its next turn.\n- **14–17:** you gain a +2 bonus to AC for 1 minute, which can turn a triggering spell attack into a miss.\n- **18–19:** flammable, nonmagical objects within 10 feet of the spell's caster burst into flame, take 1d4 Fire damage, and are burning, except those worn or carried by another creature.\n- **20:** the spell dissipates with no effect. The action, Bonus Action, or Reaction used to cast it is wasted, but any spell slot isn't expended.",
      class: ActionClass.Reaction,
    }),
  ],
  universal: false,
})

export const MythalWardCharisma = Abilities.defineAbility('feat/mythal-touched/mythal-ward/charisma', {
  name: 'Mythal Ward',
  resource: proficiencyBonusPerLongRest,
  costs: [
    ...reaction,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        "When a spell attack hits you or you fail a saving throw against a spell, roll 1d20 to create a magical effect. The saves are against your **Charisma Save DC**.\n\n- **1–2:** you and each creature within 15 feet of you make a Dexterity saving throw. Each takes Force damage equal to 1d8 times the triggering spell's level on a failed save, or half as much on a success.\n- **3–7:** you and the spell's caster form a telepathic link for 1 hour.\n- **8–10:** gravity is reversed for 1 minute, as with Reverse Gravity, in a Cylinder centered on you with a 15-foot radius and a height of 60 feet.\n- **11–13:** you and the spell's caster each make a Constitution saving throw. On a failed save, the creature is Stunned until the end of its next turn.\n- **14–17:** you gain a +2 bonus to AC for 1 minute, which can turn a triggering spell attack into a miss.\n- **18–19:** flammable, nonmagical objects within 10 feet of the spell's caster burst into flame, take 1d4 Fire damage, and are burning, except those worn or carried by another creature.\n- **20:** the spell dissipates with no effect. The action, Bonus Action, or Reaction used to cast it is wasted, but any spell slot isn't expended.",
      class: ActionClass.Reaction,
    }),
  ],
  universal: false,
})

export const MythalTouchedIntelligence = Traits.defineTrait('feat/mythal-touched/intelligence', {
  name: 'Intelligence +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Intelligence.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intelligence, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(MythalWardIntelligence),
  ],
})

export const MythalTouchedWisdom = Traits.defineTrait('feat/mythal-touched/wisdom', {
  name: 'Wisdom +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Wisdom.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Wisdom, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(MythalWardWisdom),
  ],
})

export const MythalTouchedCharisma = Traits.defineTrait('feat/mythal-touched/charisma', {
  name: 'Charisma +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Charisma.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Charisma, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(MythalWardCharisma),
  ],
})

export const SelectMythalTouchedAbilityScore = CharacterOptions.selectTraitOption('feat/mythal-touched/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [MythalTouchedIntelligence, MythalTouchedWisdom, MythalTouchedCharisma],
  },
})

export const MythalTouched = Traits.defineTrait('feat/mythal-touched', {
  description: 'The wild magic of a mythal lashes out when a spell affects you.',
  effects: [CharacterEffects.gainCharacterOption(SelectMythalTouchedAbilityScore)],
  name: 'Mythal Touched',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const OrdersResilience = Traits.defineTrait('feat/orders-resilience', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/orders-resilience/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.FeatStrengthPlusOne,
            AbilityScoreIncreases.FeatWisdomPlusOne,
            AbilityScoreIncreases.FeatCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.descriptive('**Resurge:** when you are Prone, you can right yourself with only **5 feet** of movement.'),
    CharacterEffects.descriptive(
      "**Stronger Together:** while you are within 5 feet of an ally, you and that ally have **Advantage** on Strength saving throws. This doesn't work while either of you is Incapacitated."
    ),
  ],
  name: "Order's Resilience",
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(TyroOfTheGauntlet)],
})

export const EncourageAllyStrength = Abilities.defineAbility('feat/purple-dragon-commandant/encourage-ally/strength', {
  name: 'Encourage Ally',
  resource: proficiencyBonusPerLongRest,
  costs: [
    ...bonusAction,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You must be able to see the ally.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          targets: [ActionRelation.Ally],
          effects: [
            Actions.gainResource(
              TemporaryHitPointResourcePool,
              NumericExpressions.sum([RandomExpressions.dice(2, 6), PlayerCharacteristics.StrengthModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const EncourageAllyDexterity = Abilities.defineAbility('feat/purple-dragon-commandant/encourage-ally/dexterity', {
  name: 'Encourage Ally',
  resource: proficiencyBonusPerLongRest,
  costs: [
    ...bonusAction,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You must be able to see the ally.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          targets: [ActionRelation.Ally],
          effects: [
            Actions.gainResource(
              TemporaryHitPointResourcePool,
              NumericExpressions.sum([RandomExpressions.dice(2, 6), PlayerCharacteristics.DexterityModifier.variable])
            ),
          ],
        }),
      ],
    }),
  ],
  universal: false,
})

export const PurpleDragonCommandantStrength = Traits.defineTrait('feat/purple-dragon-commandant/strength', {
  name: 'Strength +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Strength.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Strength, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(EncourageAllyStrength),
  ],
})

export const PurpleDragonCommandantDexterity = Traits.defineTrait('feat/purple-dragon-commandant/dexterity', {
  name: 'Dexterity +1',
  tags: [AbilityScoreIncreases.AbilityScoreIncrease],
  prerequisites: [Expressions.lessThan(PlayerCharacteristics.Dexterity.variable, 20)],
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Dexterity, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainAbility(EncourageAllyDexterity),
  ],
})

export const SelectPurpleDragonCommandantAbilityScore = CharacterOptions.selectTraitOption('feat/purple-dragon-commandant/ability-score', {
  name: 'Ability Score +1',
  filter: {
    specificOptions: [PurpleDragonCommandantStrength, PurpleDragonCommandantDexterity],
  },
})

export const PurpleDragonCommandant = Traits.defineTrait('feat/purple-dragon-commandant', {
  effects: [
    CharacterEffects.gainCharacterOption(SelectPurpleDragonCommandantAbilityScore),
    CharacterEffects.descriptive('**Last Stand:** you have **Advantage** on attack rolls while Bloodied.'),
  ],
  name: 'Purple Dragon Commandant',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([Traits.traitPrerequisite(PurpleDragonRook), Traits.traitPrerequisite(Proficiencies.MartialWeapons)]),
  ],
})

export const FueledSpellfire = Abilities.defineAbility('feat/spellfire-adept/fueled-spellfire', {
  name: 'Fueled Spellfire',
  costs: [
    {
      cost: 1,
      resource: HitPointDice.resource,
    },
  ],
  actions: [
    Actions.action({
      description:
        'You can use this once per turn, when a spell you cast deals Radiant damage. Expend one or two Hit Point Dice, roll them, and add the total to one damage roll of the spell.',
      class: ActionClass.Free,
    }),
  ],
  universal: false,
})

export const SpellfireAdept = Traits.defineTrait('feat/spellfire-adept', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/spellfire-adept/ability-score', {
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
    CharacterEffects.gainAbility(FueledSpellfire),
    CharacterEffects.descriptive('**Searing Spellfire:** your damage rolls that deal Radiant damage ignore **Resistance** to it.'),
  ],
  name: 'Spellfire Adept',
  tags: [Feat],
  prerequisites: [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.or([Traits.traitPrerequisite(SpellfireSpark), SpellcastingOrPactMagic]),
  ],
})

export const StreetJustice = Traits.defineTrait('feat/street-justice', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/street-justice/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatStrengthPlusOne, AbilityScoreIncreases.FeatDexterityPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive('**Headlock:** your allies have **Advantage** on attack rolls against a creature Grappled by you.'),
    CharacterEffects.descriptive(
      '**Sturdy Knot:** when you bind a creature with Chain, Manacles, or Rope, add your **Proficiency Bonus** to the DC to escape or burst them.'
    ),
    CharacterEffects.descriptive(
      "**Tough Talk:** a creature's Hostile attitude doesn't give you Disadvantage on Charisma (Intimidation) checks to influence it."
    ),
  ],
  name: 'Street Justice',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4)],
})

export const Retaliate = Abilities.defineAbility('feat/zhentarim-tactics/retaliate', {
  name: 'Retaliate',
  costs: reaction,
  actions: [
    Actions.action({
      description: 'You make an Opportunity Attack against the attacker immediately after it hits you.',
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
        source: {
          tags: [Melee],
        },
        requirement: 'The attacker is within 5 feet of you.',
      },
    }),
  ],
  universal: false,
})

export const VersatileMercLoadout = Loadout.defineLoadoutType('versatile-merc', {
  name: 'Versatile Merc',
  description: 'Whenever you finish a Long Rest, you can change the skill.',
})

export const ZhentarimTactics = Traits.defineTrait('feat/zhentarim-tactics', {
  description: 'Whenever you finish a Long Rest, choose a skill in which you have proficiency. You have Expertise in it until your next Long Rest.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/zhentarim-tactics/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.FeatDexterityPlusOne, AbilityScoreIncreases.FeatCharismaPlusOne],
        },
      })
    ),
    CharacterEffects.gainAbility(Retaliate),
    CharacterEffects.gainLoadoutSlot(VersatileMercLoadout),
  ],
  name: 'Zhentarim Tactics',
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Traits.traitPrerequisite(ZhentarimRuffian)],
})

export const Acrobatics = Abilities.defineAbility('feat/zhentarim-tactics/acrobatics', {
  name: 'Acrobatics Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Acrobatics), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Acrobatics)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Acrobatics, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Acrobatics.'),
  ],
})

export const AnimalHandling = Abilities.defineAbility('feat/zhentarim-tactics/animal-handling', {
  name: 'Animal Handling Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.AnimalHandling), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.AnimalHandling)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.AnimalHandling, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Animal Handling.'),
  ],
})

export const Arcana = Abilities.defineAbility('feat/zhentarim-tactics/arcana', {
  name: 'Arcana Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Arcana), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Arcana)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Arcana, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Arcana.'),
  ],
})

export const Athletics = Abilities.defineAbility('feat/zhentarim-tactics/athletics', {
  name: 'Athletics Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Athletics), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Athletics)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Athletics, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Athletics.'),
  ],
})

export const Deception = Abilities.defineAbility('feat/zhentarim-tactics/deception', {
  name: 'Deception Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Deception), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Deception)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Deception, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Deception.'),
  ],
})

export const History = Abilities.defineAbility('feat/zhentarim-tactics/history', {
  name: 'History Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.History), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.History)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.History, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in History.'),
  ],
})

export const Insight = Abilities.defineAbility('feat/zhentarim-tactics/insight', {
  name: 'Insight Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Insight), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Insight)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Insight, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Insight.'),
  ],
})

export const Intimidation = Abilities.defineAbility('feat/zhentarim-tactics/intimidation', {
  name: 'Intimidation Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Intimidation), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Intimidation)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Intimidation, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Intimidation.'),
  ],
})

export const Investigation = Abilities.defineAbility('feat/zhentarim-tactics/investigation', {
  name: 'Investigation Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Investigation), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Investigation)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Investigation, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Investigation.'),
  ],
})

export const Medicine = Abilities.defineAbility('feat/zhentarim-tactics/medicine', {
  name: 'Medicine Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Medicine), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Medicine)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Medicine, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Medicine.'),
  ],
})

export const Nature = Abilities.defineAbility('feat/zhentarim-tactics/nature', {
  name: 'Nature Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Nature), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Nature)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Nature, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Nature.'),
  ],
})

export const Perception = Abilities.defineAbility('feat/zhentarim-tactics/perception', {
  name: 'Perception Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Perception), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Perception)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Perception, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Perception.'),
  ],
})

export const Performance = Abilities.defineAbility('feat/zhentarim-tactics/performance', {
  name: 'Performance Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Performance), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Performance)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Performance, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Performance.'),
  ],
})

export const Persuasion = Abilities.defineAbility('feat/zhentarim-tactics/persuasion', {
  name: 'Persuasion Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Persuasion), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Persuasion)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Persuasion, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Persuasion.'),
  ],
})

export const Religion = Abilities.defineAbility('feat/zhentarim-tactics/religion', {
  name: 'Religion Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Religion), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Religion)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Religion, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Religion.'),
  ],
})

export const SleightOfHand = Abilities.defineAbility('feat/zhentarim-tactics/sleight-of-hand', {
  name: 'Sleight of Hand Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.SleightOfHand), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.SleightOfHand)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.SleightOfHand, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Sleight of Hand.'),
  ],
})

export const Stealth = Abilities.defineAbility('feat/zhentarim-tactics/stealth', {
  name: 'Stealth Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Stealth), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Stealth)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Stealth, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Stealth.'),
  ],
})

export const Survival = Abilities.defineAbility('feat/zhentarim-tactics/survival', {
  name: 'Survival Expertise',
  prerequisites: [
    Traits.traitPrerequisite(ZhentarimTactics),
    Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Survival), Traits.traitPrerequisite(Feats.BoonOfSkill)]),
    Expressions.not(Traits.traitPrerequisite(SkillExpertise.Survival)),
  ],
  loadout: VersatileMercLoadout,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.Survival, Attributes.modifier(Patches.sum(ProficiencyBonus.variable))),
    CharacterEffects.descriptive('You have **Expertise** in Survival.'),
  ],
})

export const VersatileMercSkills = [
  Acrobatics,
  AnimalHandling,
  Arcana,
  Athletics,
  Deception,
  History,
  Insight,
  Intimidation,
  Investigation,
  Medicine,
  Nature,
  Perception,
  Performance,
  Persuasion,
  Religion,
  SleightOfHand,
  Stealth,
  Survival,
]

// ---------------------------------------------------------------------------------------------------------------------
// Epic Boons

export const BoonOfBloodshed = Traits.defineTrait('feat/boon-of-bloodshed', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-bloodshed/ability-score', {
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
    CharacterEffects.descriptive(
      "**Killer's Fortune:** when an enemy you can see is reduced to 0 Hit Points, you have **Advantage** on the next attack roll you make before the end of your next turn."
    ),
    CharacterEffects.descriptive(
      '**Power from Pain:** once per turn when you make an attack roll while Bloodied, you can deal extra damage to the target equal to your **Proficiency Bonus**, of the same type as the attack.'
    ),
  ],
  name: 'Boon of Bloodshed',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BoonOfBountifulHealth = Traits.defineTrait('feat/boon-of-bountiful-health', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-bountiful-health/ability-score', {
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
    CharacterEffects.descriptive('**Augmented Health:** whenever you gain Temporary Hit Points, you gain **5** more.'),
    CharacterEffects.descriptive(
      '**Superior Recuperation:** when you spend Hit Point Dice to regain Hit Points, you can use the **highest number** possible for each die instead of rolling.'
    ),
  ],
  name: 'Boon of Bountiful Health',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BoonOfCommunication = Traits.defineTrait('feat/boon-of-communication', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-communication/ability-score', {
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
    CharacterEffects.descriptive("**Cunning Speaker:** you don't have Disadvantage on ability checks to influence Hostile creatures."),
    CharacterEffects.descriptive(
      '**Gifted Interpreter:** you understand the literal meaning of any language you hear or see signed, and of any written language you see.'
    ),
    CharacterEffects.descriptive('**Mental Communication:** you have **telepathy** with a range of 120 feet.'),
  ],
  name: 'Boon of Communication',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BoonOfDesperateResilience = Traits.defineTrait('feat/boon-of-desperate-resilience', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-desperate-resilience/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.EpicBoonStrengthPlusOne, AbilityScoreIncreases.EpicBoonConstitutionPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive('**Defense of Body and Mind:** while Bloodied, you have **Resistance** to every damage type except Force.'),
  ],
  name: 'Boon of Desperate Resilience',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const PowerfulRadiance = Abilities.defineAbility('feat/boon-of-exquisite-radiance/powerful-radiance', {
  name: 'Powerful Radiance',
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'When you make a damage roll that deals Radiant damage, you use the highest number possible for each damage die instead of rolling.',
      class: ActionClass.Free,
    }),
  ],
  universal: false,
})

export const BoonOfExquisiteRadiance = Traits.defineTrait('feat/boon-of-exquisite-radiance', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-exquisite-radiance/ability-score', {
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
    CharacterEffects.descriptive("**Eternal Rest:** creatures you reduce to 0 Hit Points can't become Undead."),
    CharacterEffects.gainAbility(PowerfulRadiance),
  ],
  name: 'Boon of Exquisite Radiance',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const Shapechanger = Abilities.defineAbility('feat/boon-of-fluid-forms/shapechanger', {
  name: 'Shapechanger',
  resource: oncePerLongRest,
  costs: [
    ...action,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You take the form of a Beast, Humanoid, or Monstrosity with a Challenge Rating of 10 or lower.',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.descriptive("You gain Temporary Hit Points equal to the form's Hit Points."),
          Actions.condition('Shape-Shifted', {
            duration: ActionDurations.hours(1),
            effects: [
              CharacterEffects.descriptive(
                "The form's stat block replaces your game statistics, but you keep your creature type, alignment, personality, Intelligence, Wisdom, and Charisma scores, Hit Points, Hit Point Dice, proficiencies, and ability to communicate. You also keep the Spellcasting or Pact Magic feature if you have it."
              ),
              CharacterEffects.descriptive(
                'You decide whether your equipment drops to the ground or changes in size and shape to fit the form while you are in it.'
              ),
              CharacterEffects.descriptive('This ends early if you have no Temporary Hit Points left.'),
            ],
            actions: [
              Actions.action({
                name: 'Return to True Form',
                class: ActionClass.Action,
                costs: action,
                effects: [Actions.expire()],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const BoonOfFluidForms = Traits.defineTrait('feat/boon-of-fluid-forms', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-fluid-forms/ability-score', {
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
    CharacterEffects.gainAbility(Shapechanger),
    CharacterEffects.descriptive('**Hardy Transformation:** whenever you gain Temporary Hit Points from shape-shifting, you gain **20** more.'),
  ],
  name: 'Boon of Fluid Forms',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const SavingThrowReroll = Abilities.defineAbility('feat/boon-of-fortunes-favor/saving-throw-reroll', {
  name: 'Saving Throw Reroll',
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
        tests: [SavingThrow],
      },
      effects: [Actions.reroll(), Actions.descriptive("You must use the new roll. You can't do this again until the start of your next turn.")],
    }),
  ],
  universal: false,
})

export const BoonOfFortunesFavor = Traits.defineTrait('feat/boon-of-fortunes-favor', {
  description: 'Luck gives you a second chance to escape harm, again and again.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-fortunes-favor/ability-score', {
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
    CharacterEffects.gainAbility(SavingThrowReroll),
  ],
  name: "Boon of Fortune's Favor",
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BoonOfPoisonMastery = Traits.defineTrait('feat/boon-of-poison-mastery', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-poison-mastery/ability-score', {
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
    CharacterEffects.descriptive('**Antitoxic:** you have **Immunity** to Poison damage and the Poisoned condition.'),
    CharacterEffects.descriptive(
      '**Perfect Poisoner:** once per turn when you roll dice for the Poison damage a creature takes from your attack, spell, or feature, you can use the **highest number** possible for each die instead.'
    ),
  ],
  name: 'Boon of Poison Mastery',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const InspireDance = Abilities.defineAbility('feat/boon-of-revelry/inspire-dance', {
  name: 'Inspire Dance',
  resource: oncePerLongRest,
  costs: [
    ...action,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        "You cast [Otto's Irresistible Dance](ability:spell/ottos-irresistible-dance) without a spell slot. You can also cast it with any spell slots you have of the appropriate level.",
      class: ActionClass.Action,
    }),
  ],
  universal: false,
})

export const BoonOfRevelry = Traits.defineTrait('feat/boon-of-revelry', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-revelry/ability-score', {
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
    CharacterEffects.gainAbility(Spells.OttosIrresistibleDance),
    CharacterEffects.descriptive(
      "You always have **Otto's Irresistible Dance** prepared. When you cast it, it requires no spell components, and taking damage doesn't break your Concentration on it."
    ),
    CharacterEffects.gainAbility(InspireDance),
    CharacterEffects.descriptive(
      "**Sing Out:** a creature that failed its save against that spell can't cast spells with Verbal components while Charmed by it, and sings delightful nonsense if it can sing."
    ),
  ],
  name: 'Boon of Revelry',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const FleeFools = Abilities.defineAbility('feat/boon-of-terror/flee-fools', {
  name: 'Flee, Fools!',
  resource: oncePerRest,
  costs: [
    ...reaction,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TurnStart,
        subject: {
          range: 60,
          filter: [Frightened],
        },
        requirement: "You can see the creature, and it isn't behind Total Cover.",
      },
      effects: [
        Actions.on(ActionRole.Subject, [
          Actions.test({
            offense: CharismaSaveDC,
            defense: WisdomSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.descriptive('It spends its turn moving away from you by the fastest available means.')],
              failure: [],
            },
          }),
        ]),
      ],
    }),
  ],
  universal: false,
})

export const BoonOfTerror = Traits.defineTrait('feat/boon-of-terror', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-terror/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [AbilityScoreIncreases.EpicBoonCharismaPlusOne],
        },
      })
    ),
    CharacterEffects.descriptive('**Fearless:** you have **Immunity** to the Frightened condition.'),
    CharacterEffects.gainAbility(FleeFools),
    CharacterEffects.descriptive('**Intimidating:** you have proficiency and **Expertise** in Intimidation.'),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Intimidation,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you aren't otherwise proficient",
          Expressions.not(Expressions.or([Traits.traitPrerequisite(SkillProficiencies.Intimidation), Traits.traitPrerequisite(Feats.BoonOfSkill)]))
        ) as Expression<boolean>,
      })
    ),
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.Intimidation,
      Attributes.modifier(Patches.sum(ProficiencyBonus.variable), {
        condition: Expressions.descriptive(
          "you don't otherwise have Expertise",
          Expressions.not(Traits.traitPrerequisite(SkillExpertise.Intimidation))
        ) as Expression<boolean>,
      })
    ),
  ],
  name: 'Boon of Terror',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const DaylightPresence = Abilities.defineAbility('feat/boon-of-the-bright-sun/daylight-presence', {
  name: 'Daylight Presence',
  costs: bonusAction,
  actions: [
    Actions.action({
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Daylight Presence', {
            duration: ActionDurations.unlimited(),
            effects: [
              CharacterEffects.descriptive('You radiate Bright Light in a 30-foot Emanation. The light is sunlight.'),
              CharacterEffects.descriptive(
                "If any of the Emanation's area overlaps with an area of Darkness created by a spell, that spell is dispelled."
              ),
              CharacterEffects.descriptive('This lasts until you dismiss it (no action required), die, or are Incapacitated.'),
              CharacterEffects.descriptive('Fortifying Light benefits only allies you can see.'),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnStart,
                effects: [
                  Actions.select({
                    area: {
                      type: AreaShape.Sphere,
                      radius: 30,
                    },
                    targets: [ActionRelation.Origin, ActionRelation.Ally],
                    effects: [Actions.gainResource(TemporaryHitPointResourcePool, 10)],
                  }),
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

export const BoonOfTheBrightSun = Traits.defineTrait('feat/boon-of-the-bright-sun', {
  description: 'You shine with sunlight that dispels darkness and fortifies your allies.',
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-the-bright-sun/ability-score', {
        name: 'Ability Score +1',
        filter: {
          specificOptions: [
            AbilityScoreIncreases.EpicBoonConstitutionPlusOne,
            AbilityScoreIncreases.EpicBoonWisdomPlusOne,
            AbilityScoreIncreases.EpicBoonCharismaPlusOne,
          ],
        },
      })
    ),
    CharacterEffects.gainAbility(DaylightPresence),
  ],
  name: 'Boon of the Bright Sun',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const BoonOfTheFuriousStorm = Traits.defineTrait('feat/boon-of-the-furious-storm', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-the-furious-storm/ability-score', {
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
      '**Eye of the Storm:** you have **Resistance** to Lightning and Thunder damage, and **Immunity** to both while Bloodied.'
    ),
    CharacterEffects.descriptive(
      "**Storm's Strength:** creatures have **Disadvantage** on saving throws against your spells that deal Lightning or Thunder damage."
    ),
  ],
  name: 'Boon of the Furious Storm',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19), SpellcastingOrPactMagic],
})

export const SiphonLife = Abilities.defineAbility('feat/boon-of-the-soul-drinker/siphon-life', {
  name: 'Siphon Life',
  resource: oncePerRest,
  costs: [
    ...reaction,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'You can use this when an enemy within 120 feet of you is reduced to 0 Hit Points.',
      class: ActionClass.Reaction,
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(HitPointResourcePool, 50)])],
    }),
  ],
  universal: false,
})

export const BoonOfTheSoulDrinker = Traits.defineTrait('feat/boon-of-the-soul-drinker', {
  effects: [
    CharacterEffects.gainCharacterOption(
      CharacterOptions.selectTraitOption('feat/boon-of-the-soul-drinker/ability-score', {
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
    CharacterEffects.descriptive('**Grave Resistance:** you have **Resistance** to Cold and Necrotic damage.'),
    CharacterEffects.gainAbility(SiphonLife),
  ],
  name: 'Boon of the Soul Drinker',
  tags: [EpicBoon],
  prerequisites: [Expressions.greaterThanOrEqual(CharacterValues.Level, 19)],
})

export const AllFaerunFeatEntities: Array<RulesetEntity> = [
  DragonsTerror,
  InspiredByFear,
  CultOfTheDragonInitiate,
  EmeraldEnclaveFledgling,
  HarperAgent,
  LordsAllianceAgent,
  RallyingCry,
  PurpleDragonRook,
  MagicAbsorption,
  SpellfireFlame,
  SpellfireSpark,
  StandAsOne,
  TyroOfTheGauntlet,
  ZhentarimRuffian,
  ColdCasterIntelligence,
  ColdCasterWisdom,
  ColdCasterCharisma,
  ColdCasterRayOfFrost,
  ColdCasterOtherCantrip,
  Frostbite,
  ColdCaster,
  ...DragonscarredResistances,
  FearsomePower,
  Dragonscarred,
  EnclaveMagicIntelligence,
  EnclaveMagicWisdom,
  EnclaveMagicCharisma,
  EnclaveMagicBeastSense,
  EnclaveMagic,
  FlusteringStrikeDexterity,
  FlusteringStrikeCharisma,
  FairyTricksterDexterity,
  FairyTricksterCharisma,
  FairyTrickster,
  GenieMagicIntelligence,
  GenieMagicWisdom,
  GenieMagicCharisma,
  WishMagic,
  GenieMagic,
  HarperTeamwork,
  StandardBearer,
  LordlyResolve,
  MythalWardIntelligence,
  MythalWardWisdom,
  MythalWardCharisma,
  MythalTouchedIntelligence,
  MythalTouchedWisdom,
  MythalTouchedCharisma,
  MythalTouched,
  OrdersResilience,
  EncourageAllyStrength,
  EncourageAllyDexterity,
  PurpleDragonCommandantStrength,
  PurpleDragonCommandantDexterity,
  PurpleDragonCommandant,
  FueledSpellfire,
  SpellfireAdept,
  StreetJustice,
  Retaliate,
  VersatileMercLoadout,
  ZhentarimTactics,
  ...VersatileMercSkills,
  BoonOfBloodshed,
  BoonOfBountifulHealth,
  BoonOfCommunication,
  BoonOfDesperateResilience,
  PowerfulRadiance,
  BoonOfExquisiteRadiance,
  Shapechanger,
  BoonOfFluidForms,
  SavingThrowReroll,
  BoonOfFortunesFavor,
  BoonOfPoisonMastery,
  InspireDance,
  BoonOfRevelry,
  FleeFools,
  BoonOfTerror,
  DaylightPresence,
  BoonOfTheBrightSun,
  BoonOfTheFuriousStorm,
  SiphonLife,
  BoonOfTheSoulDrinker,
]
