import { Abilities, Attributes, CharacterOptions, CharacterValues, CharacterEffects, Traits, Actions } from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions } from '@bessemer/cornerstone/expression'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-dnd4e/action-economy'
import { AtWillPower, Class, ClassFeature, Feat } from '@simulacrum/ruleset-dnd4e/tag'
import { Dexterity, Fortitude, HealingSurges, HitPoints, Reflex, Wisdom } from '@simulacrum/ruleset-dnd4e/characteristic'
import * as Armor from '@simulacrum/ruleset-dnd4e/armor'
import * as Skills from '@simulacrum/ruleset-dnd4e/skill'
import * as Powers from '@simulacrum/ruleset-dnd4e/power'
import { DefensiveMobility, Toughness } from '@simulacrum/ruleset-dnd4e/feat'
import { Human } from '@simulacrum/ruleset-dnd4e/race'

export const ArcherFightingStyle = Traits.defineTrait('ranger/fighting-style/archer', {
  name: 'Archer Fighting Style',
  description: 'Because of your focus on ranged attacks, you gain [Defensive Mobility](trait:feat/defensive-mobility) as a bonus feat.',
  tags: [ClassFeature],
  effects: [CharacterEffects.gainTrait(DefensiveMobility)],
})

export const TwoBladeFightingStyle = Traits.defineTrait('ranger/fighting-style/two-blade', {
  name: 'Two-Blade Fighting Style',
  description:
    'Because of your focus on two-weapon melee attacks, you can wield a one-handed weapon in your off hand as if it were an off-hand weapon. (Make sure to designate on your character sheet which weapon is main and which is off-hand.) In addition, you gain [Toughness](trait:feat/toughness) as a bonus feat.',
  tags: [ClassFeature],
  effects: [CharacterEffects.gainTrait(Toughness)],
})

export const SelectFightingStyle = CharacterOptions.selectTraitOption('ranger/select-fighting-style', {
  name: 'Fighting Style',
  description: 'Choose one of the following fighting styles and gain its benefit.',
  filter: { specificOptions: [ArcherFightingStyle, TwoBladeFightingStyle] },
})

export const HuntersQuarry = Traits.defineTrait('ranger/hunters-quarry', {
  name: "Hunter's Quarry",
  description:
    "Once per turn as a minor action, you can designate the enemy nearest to you as your quarry.\n\nOnce per round, you deal extra damage to your quarry. The extra damage is based on your level. If you can make multiple attacks in a round, you decide which attack to apply the extra damage to after all the attacks are rolled.\n\nThe hunter's quarry effect remains active until the end of the encounter, until the quarry is defeated, or until you designate a different target as your quarry.\n\nYou can designate one enemy as your quarry at a time.\n\n| Level | Hunter's Quarry Extra Damage |\n|---|---|\n| 1st–10th | +1d6 |\n| 11th–20th | +2d6 |\n| 21st–30th | +3d6 |",
  tags: [ClassFeature],
  effects: [],
})

export const HuntersQuarryPower = Abilities.defineAbility('ranger/power/hunters-quarry', {
  name: "Hunter's Quarry",
  tags: [AtWillPower],
  prerequisites: [Traits.traitPrerequisite(HuntersQuarry)],
  effects: [
    CharacterEffects.descriptive(
      "**Ranger Class Feature**\n\n**At-Will**\n\n**Minor Action**\n\nOnce per turn as a minor action, you can designate the enemy nearest to you as your quarry.\n\nOnce per round, you deal extra damage to your quarry. The extra damage is based on your level. If you can make multiple attacks in a round, you decide which attack to apply the extra damage to after all the attacks are rolled.\n\nThe hunter's quarry effect remains active until the end of the encounter, until the quarry is defeated, or until you designate a different target as your quarry.\n\nYou can designate one enemy as your quarry at a time.\n\n| Level | Hunter's Quarry Extra Damage |\n|---|---|\n| 1st–10th | +1d6 |\n| 11th–20th | +2d6 |\n| 21st–30th | +3d6 |"
    ),
  ],
  actions: [Actions.action({ name: "Hunter's Quarry", class: ActionClass.Action })],
  costs: [{ cost: 1, resource: ActionEconomy.MinorActions }],
})

export const PrimeShot = Traits.defineTrait('ranger/prime-shot', {
  name: 'Prime Shot',
  description: 'If none of your allies are nearer to your target than you are, you receive a +1 bonus to ranged attack rolls against that target.',
  tags: [ClassFeature],
  effects: [],
})

export const SelectDungeoneeringOrNature = CharacterOptions.selectTraitOption('ranger/select-dungeoneering-or-nature', {
  name: 'Trained Skill: Dungeoneering or Nature',
  description: 'Dungeoneering or Nature (your choice).',
  filter: { specificOptions: [Skills.TrainedDungeoneering, Skills.TrainedNature] },
})

export const SelectSkill = CharacterOptions.selectTraitOption('ranger/select-skill', {
  name: 'Trained Skill',
  description: 'From the class skills list, choose four more trained skills at 1st level.',
  filter: {
    specificOptions: [
      Skills.TrainedAcrobatics,
      Skills.TrainedAthletics,
      Skills.TrainedDungeoneering,
      Skills.TrainedEndurance,
      Skills.TrainedHeal,
      Skills.TrainedNature,
      Skills.TrainedPerception,
      Skills.TrainedStealth,
    ],
  },
})

export const Ranger = Traits.defineTrait('ranger', {
  name: 'Ranger',
  description:
    "**Role:** Striker. You concentrate on either ranged attacks or two-weapon melee fighting to deal a lot of damage to one enemy at a time. Your attacks rely on speed and mobility, since you prefer to use hit-and-run tactics whenever possible.\n\n**Power Source:** Martial. Your talents depend on extensive training and practice, inner confidence, and natural proficiency.\n\n**Key Abilities:** [Strength](characteristic:strength), [Dexterity](characteristic:dexterity), [Wisdom](characteristic:wisdom)\n\n**Armor Proficiencies:** [Cloth](ability:armor/cloth), [leather](ability:armor/leather), [hide](ability:armor/hide)\n\n**Weapon Proficiencies:** Simple melee, military melee, simple ranged, military ranged\n\n**Bonus to Defense:** +1 [Fortitude](characteristic:fortitude), +1 [Reflex](characteristic:reflex)\n\n**Hit Points at 1st Level:** 12 + [Constitution](characteristic:constitution) score\n\n**Hit Points per Level Gained:** 5\n\n**Healing Surges per Day:** 6 + Constitution modifier\n\n**Trained Skills:** [Dungeoneering](characteristic:skill/dungeoneering) or [Nature](characteristic:skill/nature) (your choice). From the class skills list below, choose four more trained skills at 1st level.\n\n**Class Skills:** [Acrobatics](characteristic:skill/acrobatics) (Dex), [Athletics](characteristic:skill/athletics) (Str), Dungeoneering (Wis), [Endurance](characteristic:skill/endurance) (Con), [Heal](characteristic:skill/heal) (Wis), Nature (Wis), [Perception](characteristic:skill/perception) (Wis), [Stealth](characteristic:skill/stealth) (Dex)\n\n**Build Options:** [Archer ranger](content:classes/archer-ranger), [two-blade ranger](content:classes/two-blade-ranger)\n\n**Class Features:** [Fighting Style](content:classes/ranger-fighting-style), [Hunter's Quarry](trait:ranger/hunters-quarry), [Prime Shot](trait:ranger/prime-shot)",
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(
      HitPoints,
      Attributes.modifier(Patches.sum(NumericExpressions.sum([7, NumericExpressions.multiply([CharacterValues.Level, 5])])))
    ),
    CharacterEffects.modifyCharacteristic(HealingSurges, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.modifyCharacteristic(Fortitude, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(Reflex, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.gainCharacterOption(SelectFightingStyle),
    CharacterEffects.gainTrait(HuntersQuarry),
    CharacterEffects.gainTrait(PrimeShot),
    CharacterEffects.gainTrait(Armor.LeatherProficiency),
    CharacterEffects.gainTrait(Armor.HideProficiency),
    CharacterEffects.gainCharacterOption(SelectDungeoneeringOrNature),
    CharacterEffects.gainCharacterOption(SelectSkill),
    CharacterEffects.gainCharacterOption(SelectSkill),
    CharacterEffects.gainCharacterOption(SelectSkill),
    CharacterEffects.gainCharacterOption(SelectSkill),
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

export const AgileHunter = Traits.defineTrait('feat/agile-hunter', {
  name: 'Agile Hunter',
  description:
    "**Prerequisites:** Dex 15, ranger, Hunter's Quarry class feature\n\nWhen you score a critical hit with a melee attack against the target of your Hunter's Quarry, you can shift as a free action, and the enemy takes a –2 penalty on attack rolls against you until the end of your next turn.",
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(Dexterity.variable, 15), Traits.traitPrerequisite(Ranger), Traits.traitPrerequisite(HuntersQuarry)],
  effects: [],
})

export const LethalHunter = Traits.defineTrait('feat/lethal-hunter', {
  name: 'Lethal Hunter',
  description:
    "**Prerequisites:** Ranger, Hunter's Quarry class feature\n\nThe extra damage dice from your Hunter's Quarry class feature increase from d6s to d8s.",
  tags: [Feat],
  prerequisites: [Traits.traitPrerequisite(Ranger), Traits.traitPrerequisite(HuntersQuarry)],
  effects: [],
})

export const PreciseHunter = Traits.defineTrait('feat/precise-hunter', {
  name: 'Precise Hunter',
  description:
    "**Prerequisites:** Wis 15, ranger, Hunter's Quarry class feature\n\nWhen you score a critical hit against the target of your Hunter's Quarry with a ranged attack, your allies gain a +1 bonus to attack rolls against that target until the start of your next turn.",
  tags: [Feat],
  prerequisites: [Expressions.greaterThanOrEqual(Wisdom.variable, 15), Traits.traitPrerequisite(Ranger), Traits.traitPrerequisite(HuntersQuarry)],
  effects: [],
})

export const AllRangerTraits = [
  Ranger,
  ArcherFightingStyle,
  TwoBladeFightingStyle,
  HuntersQuarry,
  HuntersQuarryPower,
  PrimeShot,
  AgileHunter,
  LethalHunter,
  PreciseHunter,
]
