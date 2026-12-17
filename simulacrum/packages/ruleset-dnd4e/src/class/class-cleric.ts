import { Abilities, Attributes, CharacterOptions, CharacterValues, CharacterEffects, Traits, Actions } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions } from '@bessemer/cornerstone/expression'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-dnd4e/action-economy'
import { AttackPower, Class, ClassFeature, EncounterPower, UtilityPower } from '@simulacrum/ruleset-dnd4e/tag'
import { HealingSurges, HitPoints, Will } from '@simulacrum/ruleset-dnd4e/characteristic'
import * as Armor from '@simulacrum/ruleset-dnd4e/armor'
import * as Skills from '@simulacrum/ruleset-dnd4e/skill'
import * as Powers from '@simulacrum/ruleset-dnd4e/power'
import { RitualCaster } from '@simulacrum/ruleset-dnd4e/feat'
import { Human } from '@simulacrum/ruleset-dnd4e/race'
import { ChannelDivinity } from '@simulacrum/ruleset-dnd4e/common'
import { SelectDeity } from '@simulacrum/ruleset-dnd4e/deity'

export const ClericChannelDivinity = Traits.defineTrait('cleric/channel-divinity', {
  name: 'Channel Divinity',
  description:
    'Once per encounter you can invoke divine power, filling yourself with the might of your patron deity. With the divine might you invoke you can wield special powers, such as *[turn undead](ability:cleric/feature/turn-undead)* and *[divine fortune](ability:cleric/feature/divine-fortune)*. Some clerics learn other uses for this feature; for instance, the divinity feats in Chapter 6 grant characters with access to the Channel Divinity class feature the ability to use additional special powers.\n\nRegardless of how many different uses for Channel Divinity you know, you can use only one such ability per encounter. The special ability or power you invoke works just like your other powers.',
  tags: [ClassFeature],
  effects: [CharacterEffects.gainResourcePool(ChannelDivinity)],
})

export const DivineFortune = Abilities.defineAbility('cleric/feature/divine-fortune', {
  name: 'Channel Divinity: Divine Fortune',
  description: '*In the face of peril, you hold true to your faith and receive a special boon.*',
  tags: [EncounterPower, UtilityPower],
  prerequisites: [Traits.traitPrerequisite(ClericChannelDivinity)],
  effects: [
    CharacterEffects.descriptive(
      '**Cleric Feature**\n\n**Encounter** ✦ Divine\n\n**Free Action** · Personal\n\n**Effect:** You gain a +1 bonus to your next attack roll or saving throw before the end of your next turn.'
    ),
  ],
  actions: [Actions.action({ name: 'Channel Divinity: Divine Fortune', class: ActionClass.Free, costs: [{ cost: 1, resource: ChannelDivinity }] })],
})

export const TurnUndead = Abilities.defineAbility('cleric/feature/turn-undead', {
  name: 'Channel Divinity: Turn Undead',
  description: '*You sear undead foes, push them back, and root them in place.*',
  tags: [EncounterPower, AttackPower],
  prerequisites: [Traits.traitPrerequisite(ClericChannelDivinity)],
  effects: [
    CharacterEffects.descriptive(
      '**Cleric Feature**\n\n**Encounter** ✦ Divine, Implement, Radiant\n\n**Standard Action** · Close burst 2 (5 at 11th level, 8 at 21st level)\n\n**Target:** Each undead creature in burst\n\n**Attack:** Wisdom vs. Will\n\n**Hit:** 1d10 + Wisdom modifier radiant damage, and you push the target a number of squares equal to 3 + your Charisma modifier. The target is immobilized until the end of your next turn.\n\nIncrease damage to 2d10 + Wisdom modifier at 5th level, 3d10 + Wisdom modifier at 11th level, 4d10 + Wisdom modifier at 15th level, 5d10 + Wisdom modifier at 21st level, and 6d10 + Wisdom modifier at 25th level.\n\n**Miss:** Half damage, and the target is not pushed or immobilized.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Channel Divinity: Turn Undead',
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.StandardActions },
        { cost: 1, resource: ChannelDivinity },
      ],
    }),
  ],
})

export const HealersLore = Traits.defineTrait('cleric/healers-lore', {
  name: "Healer's Lore",
  description:
    'Your study of healing allows you to make the most of your healing prayers. When you grant healing with one of your cleric powers that has the healing keyword, add your Wisdom modifier to the hit points the recipient regains.',
  tags: [ClassFeature],
  effects: [],
})

export const HealingWordFeature = Traits.defineTrait('cleric/healing-word', {
  name: 'Healing Word',
  description:
    'Using the *[healing word](ability:cleric/feature/healing-word)* power, clerics can grant their comrades additional resilience with nothing more than a short prayer.',
  tags: [ClassFeature],
  effects: [],
})

export const HealingWord = Abilities.defineAbility('cleric/feature/healing-word', {
  name: 'Healing Word',
  description: '*You whisper a brief prayer as divine light washes over your target, helping to mend its wounds.*',
  tags: [EncounterPower, UtilityPower],
  prerequisites: [Traits.traitPrerequisite(HealingWordFeature)],
  effects: [
    CharacterEffects.descriptive(
      '**Cleric Feature**\n\n**Encounter (Special)** ✦ Divine, Healing\n\n**Special:** You can use this power twice per encounter, but only once per round. At 16th level, you can use this power three times per encounter.\n\n**Minor Action** · Close burst 5 (10 at 11th level, 15 at 21st level)\n\n**Target:** You or one ally\n\n**Effect:** The target can spend a healing surge and regain an additional 1d6 hit points.\n\nIncrease the amount of additional hit points regained to 2d6 at 6th level, 3d6 at 11th level, 4d6 at 16th level, 5d6 at 21st level, and 6d6 at 26th level.'
    ),
  ],
  actions: [Actions.action({ name: 'Healing Word', class: ActionClass.Action })],
  resource: { size: 2, refresh: [{ period: GameTimeUnit.ShortRest, amount: RelativeAmount.All }] },
  costs: [{ cost: 1, resource: ActionEconomy.MinorActions }, { cost: 1 }],
})

export const RitualCasting = Traits.defineTrait('cleric/ritual-casting', {
  name: 'Ritual Casting',
  description:
    'You gain the [Ritual Caster](trait:feat/ritual-caster) feat (page 200) as a bonus feat, allowing you to use magical rituals (see [Chapter 10](content:rituals)). You possess a ritual book, and it contains two rituals you have mastered: the Gentle Repose ritual and one other 1st-level ritual of your choice.',
  tags: [ClassFeature],
  effects: [CharacterEffects.gainTrait(RitualCaster)],
})

export const SelectSkill = CharacterOptions.selectTraitOption('cleric/select-skill', {
  name: 'Trained Skill',
  filter: {
    specificOptions: [
      Skills.TrainedArcana,
      Skills.TrainedDiplomacy,
      Skills.TrainedHeal,
      Skills.TrainedHistory,
      Skills.TrainedInsight,
      Skills.TrainedReligion,
    ],
  },
})

export const Cleric = Traits.defineTrait('cleric', {
  name: 'Cleric',
  description:
    "**Role:** Leader. You lead by shielding allies with your prayers, healing, and using powers that improve your allies' attacks.\n\n**Power Source:** Divine. You have been invested with the authority to wield divine power on behalf of a deity, faith, or philosophy.\n\n**Key Abilities:** [Wisdom](characteristic:wisdom), [Strength](characteristic:strength), [Charisma](characteristic:charisma)\n\n**Armor Proficiencies:** [Cloth](ability:armor/cloth), [leather](ability:armor/leather), [hide](ability:armor/hide), [chainmail](ability:armor/chainmail)\n\n**Weapon Proficiencies:** Simple melee, simple ranged\n\n**Implement:** Holy symbol\n\n**Bonus to Defense:** +2 [Will](characteristic:will)\n\n**Hit Points at 1st Level:** 12 + [Constitution](characteristic:constitution) score\n\n**Hit Points per Level Gained:** 5\n\n**Healing Surges per Day:** 7 + Constitution modifier\n\n**Trained Skills:** [Religion](characteristic:skill/religion). From the class skills list below, choose three more trained skills at 1st level.\n\n**Class Skills:** [Arcana](characteristic:skill/arcana) (Int), [Diplomacy](characteristic:skill/diplomacy) (Cha), [Heal](characteristic:skill/heal) (Wis), [History](characteristic:skill/history) (Int), [Insight](characteristic:skill/insight) (Wis), [Religion](characteristic:skill/religion) (Int)\n\n**Build Options:** [Battle cleric](content:classes/battle-cleric), [devoted cleric](content:classes/devoted-cleric)\n\n**Class Features:** [Channel Divinity](trait:cleric/channel-divinity), [Healer's Lore](trait:cleric/healers-lore), [healing word](trait:cleric/healing-word), [Ritual Casting](trait:cleric/ritual-casting)",
  tags: [Class],
  effects: [
    CharacterEffects.gainCharacterOption(SelectDeity),
    CharacterEffects.modifyCharacteristic(
      HitPoints,
      Attributes.modifier(Patches.sum(NumericExpressions.sum([7, NumericExpressions.multiply([CharacterValues.Level, 5])])))
    ),
    CharacterEffects.modifyCharacteristic(HealingSurges, Attributes.modifier(Patches.sum(7))),
    CharacterEffects.modifyCharacteristic(Will, Attributes.modifier(Patches.sum(2))),
    CharacterEffects.gainTrait(Armor.LeatherProficiency),
    CharacterEffects.gainTrait(Armor.HideProficiency),
    CharacterEffects.gainTrait(Armor.ChainmailProficiency),
    CharacterEffects.gainTrait(Skills.TrainedReligion),
    CharacterEffects.gainCharacterOption(SelectSkill),
    CharacterEffects.gainCharacterOption(SelectSkill),
    CharacterEffects.gainCharacterOption(SelectSkill),
    CharacterEffects.gainTrait(ClericChannelDivinity),
    CharacterEffects.gainTrait(HealersLore),
    CharacterEffects.gainTrait(HealingWordFeature),
    CharacterEffects.gainTrait(RitualCasting),
    CharacterEffects.gainCharacterOption(Powers.SelectAtWillAttack),
    CharacterEffects.gainCharacterOption(Powers.SelectAtWillAttack),
    CharacterEffects.gainCharacterOption(Powers.SelectEncounterAttack1),
    CharacterEffects.gainCharacterOption(Powers.SelectDailyAttack1),
    CharacterEffects.conditional(Traits.traitPrerequisite(Human), [CharacterEffects.gainCharacterOption(SelectSkill)]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 2), [
      CharacterEffects.gainCharacterOption(Powers.SelectUtility2),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.gainCharacterOption(Powers.SelectEncounterAttack3),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 5), [
      CharacterEffects.gainCharacterOption(Powers.SelectDailyAttack5),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 6), [
      CharacterEffects.gainCharacterOption(Powers.SelectUtility6),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 7), [
      CharacterEffects.gainCharacterOption(Powers.SelectEncounterAttack7),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 9), [
      CharacterEffects.gainCharacterOption(Powers.SelectDailyAttack9),
    ]),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 10), [
      CharacterEffects.gainCharacterOption(Powers.SelectUtility10),
    ]),
  ],
})

export const AllClericTraits = [Cleric, ClericChannelDivinity, DivineFortune, TurnUndead, HealersLore, HealingWordFeature, HealingWord, RitualCasting]
