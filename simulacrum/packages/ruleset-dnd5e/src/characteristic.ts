import { Characteristics, CharacterValues } from '@simulacrum/ruleset'
import { Characteristic, CharacteristicTemplate } from '@simulacrum/ruleset/characteristic'
import { NumericExpressions } from '@bessemer/cornerstone/expression'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { ObjectPaths } from '@bessemer/cornerstone'

export namespace CharacteristicTemplates {
  export const HitPoints: CharacteristicTemplate = Characteristics.defineTemplate('hit-points', {
    name: 'Hit Points',
    path: ObjectPaths.from('hitPoints'),
  })
  export const ArmorClass: CharacteristicTemplate = Characteristics.defineTemplate('armor-class', {
    name: 'Armor Class',
    path: ObjectPaths.from('armorClass'),
  })
  export const Initiative: CharacteristicTemplate = Characteristics.defineTemplate('initiative', {
    name: 'Initiative',
    path: ObjectPaths.from('initiative'),
  })
  export const MovementSpeed: CharacteristicTemplate = Characteristics.defineTemplate('movement-speed', {
    name: 'Movement Speed',
    path: ObjectPaths.from('movementSpeed'),
  })
}

export namespace CharacteristicGroups {
  export const Abilities = Characteristics.defineGroup('abilities', { name: 'Abilities' })
  export const SavingThrows = Characteristics.defineGroup('saving-throws', { name: 'Saving Throws' })
  export const Combat = Characteristics.defineGroup('combat', { name: 'Combat' })
  export const Spellcasting = Characteristics.defineGroup('spellcasting', { name: 'Spellcasting' })
  export const SaveDCs = Characteristics.defineGroup('save-dcs', { name: 'Save DCs' })
  export const Skills = Characteristics.defineGroup('skills', { name: 'Skills' })
  export const ClassLevels = Characteristics.defineGroup('class-levels', { name: 'Class Levels' })
}

export namespace PlayerCharacteristics {
  export const Strength: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('strength', { name: 'Strength', path: ObjectPaths.from('strength') }),
    initialValue: true,
  })

  export const Dexterity: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('dexterity', { name: 'Dexterity', path: ObjectPaths.from('dexterity') }),
    initialValue: true,
  })

  export const Constitution: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('constitution', { name: 'Constitution', path: ObjectPaths.from('constitution') }),
    initialValue: true,
  })

  export const Wisdom: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('wisdom', { name: 'Wisdom', path: ObjectPaths.from('wisdom') }),
    initialValue: true,
  })

  export const Intelligence: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('intelligence', { name: 'Intelligence', path: ObjectPaths.from('intelligence') }),
    initialValue: true,
  })

  export const Charisma: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('charisma', { name: 'Charisma', path: ObjectPaths.from('charisma') }),
    initialValue: true,
  })

  export const StrengthModifier: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('strength-modifier', {
      name: 'Strength Modifier',
      path: ObjectPaths.from('strengthModifier'),
    }),
    baseValue: NumericExpressions.round(NumericExpressions.multiply([NumericExpressions.sum([Strength.variable, -10]), 0.5]), 0, RoundingMode.Floor),
  })

  export const DexterityModifier: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('dexterity-modifier', {
      name: 'Dexterity Modifier',
      path: ObjectPaths.from('dexterityModifier'),
    }),
    baseValue: NumericExpressions.round(NumericExpressions.multiply([NumericExpressions.sum([Dexterity.variable, -10]), 0.5]), 0, RoundingMode.Floor),
  })

  export const ConstitutionModifier: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('constitution-modifier', {
      name: 'Constitution Modifier',
      path: ObjectPaths.from('constitutionModifier'),
    }),
    baseValue: NumericExpressions.round(
      NumericExpressions.multiply([NumericExpressions.sum([Constitution.variable, -10]), 0.5]),
      0,
      RoundingMode.Floor
    ),
  })

  export const WisdomModifier: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('wisdom-modifier', {
      name: 'Wisdom Modifier',
      path: ObjectPaths.from('wisdomModifier'),
    }),
    baseValue: NumericExpressions.round(NumericExpressions.multiply([NumericExpressions.sum([Wisdom.variable, -10]), 0.5]), 0, RoundingMode.Floor),
  })

  export const IntelligenceModifier: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('intelligence-modifier', {
      name: 'Intelligence Modifier',
      path: ObjectPaths.from('intelligenceModifier'),
    }),
    baseValue: NumericExpressions.round(
      NumericExpressions.multiply([NumericExpressions.sum([Intelligence.variable, -10]), 0.5]),
      0,
      RoundingMode.Floor
    ),
  })

  export const CharismaModifier: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Abilities,
    template: Characteristics.defineTemplate('charisma-modifier', {
      name: 'Charisma Modifier',
      path: ObjectPaths.from('charismaModifier'),
    }),
    baseValue: NumericExpressions.round(NumericExpressions.multiply([NumericExpressions.sum([Charisma.variable, -10]), 0.5]), 0, RoundingMode.Floor),
  })

  export const ProficiencyBonus: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Combat,
    template: Characteristics.defineTemplate('proficiency-bonus', {
      name: 'Proficiency Bonus',
      path: ObjectPaths.from('proficiencyBonus'),
    }),
    baseValue: NumericExpressions.sum([
      2,
      NumericExpressions.round(NumericExpressions.multiply([NumericExpressions.sum([CharacterValues.Level, -1]), 0.25]), 0, RoundingMode.Floor),
    ]),
  })

  export const HitPoints: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Combat,
    template: CharacteristicTemplates.HitPoints,
    baseValue: NumericExpressions.multiply([CharacterValues.Level, ConstitutionModifier.variable]),
  })

  export const ArmorClass: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Combat,
    template: CharacteristicTemplates.ArmorClass,
    baseValue: NumericExpressions.sum([10, DexterityModifier.variable]),
  })

  export const Initiative: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Combat,
    template: CharacteristicTemplates.Initiative,
    baseValue: DexterityModifier.variable,
  })

  export const MovementSpeed: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Combat,
    template: CharacteristicTemplates.MovementSpeed,
    baseValue: 30,
  })

  export const Acrobatics: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/acrobatics', { name: 'Acrobatics', path: ObjectPaths.from('acrobatics') }),
    baseValue: DexterityModifier.variable,
  })

  export const AnimalHandling: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/animal-handling', {
      name: 'Animal Handling',
      path: ObjectPaths.from('animalHandling'),
    }),
    baseValue: WisdomModifier.variable,
  })

  export const Arcana: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/arcana', { name: 'Arcana', path: ObjectPaths.from('arcana') }),
    baseValue: IntelligenceModifier.variable,
  })

  export const Athletics: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/athletics', { name: 'Athletics', path: ObjectPaths.from('athletics') }),
    baseValue: StrengthModifier.variable,
  })

  export const Deception: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/deception', { name: 'Deception', path: ObjectPaths.from('deception') }),
    baseValue: CharismaModifier.variable,
  })

  export const History: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/history', { name: 'History', path: ObjectPaths.from('history') }),
    baseValue: IntelligenceModifier.variable,
  })

  export const Insight: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/insight', { name: 'Insight', path: ObjectPaths.from('insight') }),
    baseValue: WisdomModifier.variable,
  })

  export const Intimidation: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/intimidation', { name: 'Intimidation', path: ObjectPaths.from('intimidation') }),
    baseValue: CharismaModifier.variable,
  })

  export const Investigation: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/investigation', {
      name: 'Investigation',
      path: ObjectPaths.from('investigation'),
    }),
    baseValue: IntelligenceModifier.variable,
  })

  export const Medicine: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/medicine', { name: 'Medicine', path: ObjectPaths.from('medicine') }),
    baseValue: WisdomModifier.variable,
  })

  export const Nature: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/nature', { name: 'Nature', path: ObjectPaths.from('nature') }),
    baseValue: IntelligenceModifier.variable,
  })

  export const Perception: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/perception', { name: 'Perception', path: ObjectPaths.from('perception') }),
    baseValue: WisdomModifier.variable,
  })

  export const Performance: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/performance', { name: 'Performance', path: ObjectPaths.from('performance') }),
    baseValue: CharismaModifier.variable,
  })

  export const Persuasion: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/persuasion', { name: 'Persuasion', path: ObjectPaths.from('persuasion') }),
    baseValue: CharismaModifier.variable,
  })

  export const Religion: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/religion', { name: 'Religion', path: ObjectPaths.from('religion') }),
    baseValue: IntelligenceModifier.variable,
  })

  export const SleightOfHand: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/sleight-of-hand', {
      name: 'Sleight of Hand',
      path: ObjectPaths.from('sleightOfHand'),
    }),
    baseValue: DexterityModifier.variable,
  })

  export const Stealth: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/stealth', { name: 'Stealth', path: ObjectPaths.from('stealth') }),
    baseValue: DexterityModifier.variable,
  })

  export const Survival: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Skills,
    template: Characteristics.defineTemplate('skill/survival', { name: 'Survival', path: ObjectPaths.from('survival') }),
    baseValue: WisdomModifier.variable,
  })

  export const StrengthSave: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SavingThrows,
    template: Characteristics.defineTemplate('saving-throw/strength', {
      name: 'Strength',
      path: ObjectPaths.from('strengthSave'),
    }),
    baseValue: StrengthModifier.variable,
  })

  export const DexteritySave: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SavingThrows,
    template: Characteristics.defineTemplate('saving-throw/dexterity', {
      name: 'Dexterity',
      path: ObjectPaths.from('dexteritySave'),
    }),
    baseValue: DexterityModifier.variable,
  })

  export const ConstitutionSave: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SavingThrows,
    template: Characteristics.defineTemplate('saving-throw/constitution', {
      name: 'Constitution',
      path: ObjectPaths.from('constitutionSave'),
    }),
    baseValue: ConstitutionModifier.variable,
  })

  export const IntelligenceSave: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SavingThrows,
    template: Characteristics.defineTemplate('saving-throw/intelligence', {
      name: 'Intelligence',
      path: ObjectPaths.from('intelligenceSave'),
    }),
    baseValue: IntelligenceModifier.variable,
  })

  export const WisdomSave: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SavingThrows,
    template: Characteristics.defineTemplate('saving-throw/wisdom', { name: 'Wisdom', path: ObjectPaths.from('wisdomSave') }),
    baseValue: WisdomModifier.variable,
  })

  export const CharismaSave: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SavingThrows,
    template: Characteristics.defineTemplate('saving-throw/charisma', {
      name: 'Charisma',
      path: ObjectPaths.from('charismaSave'),
    }),
    baseValue: CharismaModifier.variable,
  })

  export const FinesseModifier: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Combat,
    template: Characteristics.defineTemplate('finesse-modifier', {
      name: 'Finesse Modifier',
      path: ObjectPaths.from('finesseModifier'),
    }),
    baseValue: NumericExpressions.max([StrengthModifier.variable, DexterityModifier.variable]),
  })

  export const MeleeAttack: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Combat,
    template: Characteristics.defineTemplate('melee-attack', {
      name: 'Melee Attack',
      path: ObjectPaths.from('meleeAttack'),
    }),
    baseValue: NumericExpressions.sum([StrengthModifier.variable, ProficiencyBonus.variable]),
  })

  export const FinesseAttack: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Combat,
    template: Characteristics.defineTemplate('finesse-attack', {
      name: 'Finesse Attack',
      path: ObjectPaths.from('finesseAttack'),
    }),
    baseValue: NumericExpressions.sum([FinesseModifier.variable, ProficiencyBonus.variable]),
  })

  export const RangedAttack: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Combat,
    template: Characteristics.defineTemplate('ranged-attack', {
      name: 'Ranged Attack',
      path: ObjectPaths.from('rangedAttack'),
    }),
    baseValue: NumericExpressions.sum([DexterityModifier.variable, ProficiencyBonus.variable]),
  })

  export const SpellcastingModifier: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Spellcasting,
    template: Characteristics.defineTemplate('spellcasting-modifier', {
      name: 'Spellcasting Modifier',
      path: ObjectPaths.from('spellcastingModifier'),
    }),
    baseValue: 0,
  })

  export const SpellAttack: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Spellcasting,
    template: Characteristics.defineTemplate('spell-attack', {
      name: 'Spell Attack',
      path: ObjectPaths.from('spellAttack'),
    }),
    baseValue: NumericExpressions.sum([SpellcastingModifier.variable, ProficiencyBonus.variable]),
  })

  export const SpellSaveDC: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Spellcasting,
    template: Characteristics.defineTemplate('spell-save-dc', {
      name: 'Spell Save DC',
      path: ObjectPaths.from('spellSaveDc'),
    }),
    baseValue: NumericExpressions.sum([8, SpellcastingModifier.variable, ProficiencyBonus.variable]),
  })

  export const FullCasterLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Spellcasting,
    template: Characteristics.defineTemplate('full-caster-level', {
      name: 'Full Caster Level',
      path: ObjectPaths.from('fullCasterLevel'),
    }),
    baseValue: 0,
  })

  export const HalfCasterLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Spellcasting,
    template: Characteristics.defineTemplate('half-caster-level', {
      name: 'Half Caster Level',
      path: ObjectPaths.from('halfCasterLevel'),
    }),
    baseValue: 0,
  })

  export const ThirdCasterLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Spellcasting,
    template: Characteristics.defineTemplate('third-caster-level', {
      name: 'Third Caster Level',
      path: ObjectPaths.from('thirdCasterLevel'),
    }),
    baseValue: 0,
  })

  const third = NumericExpressions.multiply([ThirdCasterLevel.variable, 1 / 3])
  const thirdRoundedDown = NumericExpressions.round(third, 0, RoundingMode.Floor)
  const thirdRoundedUp = NumericExpressions.round(third, 0, RoundingMode.Ceiling)
  const isMulticlassCaster = NumericExpressions.min([1, NumericExpressions.sum([FullCasterLevel.variable, HalfCasterLevel.variable])])

  // A third of a Fighter or Rogue's levels, rounded up unless another class also gives Spellcasting
  export const SpellcasterLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.Spellcasting,
    template: Characteristics.defineTemplate('spellcaster-level', { name: 'Spellcaster Level', path: ObjectPaths.from('spellcasterLevel') }),
    baseValue: NumericExpressions.sum([
      FullCasterLevel.variable,
      NumericExpressions.round(NumericExpressions.multiply([HalfCasterLevel.variable, 0.5]), 0, RoundingMode.Ceiling),
      thirdRoundedUp,
      NumericExpressions.multiply([
        isMulticlassCaster,
        NumericExpressions.sum([thirdRoundedDown, NumericExpressions.multiply([-1, thirdRoundedUp])]),
      ]),
    ]),
  })

  export const StrengthSaveDC: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SaveDCs,
    template: Characteristics.defineTemplate('strength-save-dc', {
      name: 'Strength Save DC',
      path: ObjectPaths.from('strengthSaveDc'),
    }),
    baseValue: NumericExpressions.sum([8, StrengthModifier.variable, ProficiencyBonus.variable]),
  })

  export const DexteritySaveDC: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SaveDCs,
    template: Characteristics.defineTemplate('dexterity-save-dc', {
      name: 'Dexterity Save DC',
      path: ObjectPaths.from('dexteritySaveDc'),
    }),
    baseValue: NumericExpressions.sum([8, DexterityModifier.variable, ProficiencyBonus.variable]),
  })

  // Your choice of Strength or Dexterity
  export const ManeuverSaveDC: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SaveDCs,
    template: Characteristics.defineTemplate('maneuver-save-dc', {
      name: 'Maneuver Save DC',
      path: ObjectPaths.from('maneuverSaveDc'),
    }),
    baseValue: NumericExpressions.max([StrengthSaveDC.variable, DexteritySaveDC.variable]),
  })

  export const ConstitutionSaveDC: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SaveDCs,
    template: Characteristics.defineTemplate('constitution-save-dc', {
      name: 'Constitution Save DC',
      path: ObjectPaths.from('constitutionSaveDc'),
    }),
    baseValue: NumericExpressions.sum([8, ConstitutionModifier.variable, ProficiencyBonus.variable]),
  })

  export const IntelligenceSaveDC: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SaveDCs,
    template: Characteristics.defineTemplate('intelligence-save-dc', {
      name: 'Intelligence Save DC',
      path: ObjectPaths.from('intelligenceSaveDc'),
    }),
    baseValue: NumericExpressions.sum([8, IntelligenceModifier.variable, ProficiencyBonus.variable]),
  })

  export const WisdomSaveDC: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SaveDCs,
    template: Characteristics.defineTemplate('wisdom-save-dc', {
      name: 'Wisdom Save DC',
      path: ObjectPaths.from('wisdomSaveDc'),
    }),
    baseValue: NumericExpressions.sum([8, WisdomModifier.variable, ProficiencyBonus.variable]),
  })

  export const CharismaSaveDC: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.SaveDCs,
    template: Characteristics.defineTemplate('charisma-save-dc', {
      name: 'Charisma Save DC',
      path: ObjectPaths.from('charismaSaveDc'),
    }),
    baseValue: NumericExpressions.sum([8, CharismaModifier.variable, ProficiencyBonus.variable]),
  })

  export const BarbarianLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('barbarian-level', {
      name: 'Barbarian Level',
      path: ObjectPaths.from('barbarianLevel'),
    }),
    baseValue: 0,
  })

  export const BardLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('bard-level', {
      name: 'Bard Level',
      path: ObjectPaths.from('bardLevel'),
    }),
    baseValue: 0,
  })

  export const ClericLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('cleric-level', {
      name: 'Cleric Level',
      path: ObjectPaths.from('clericLevel'),
    }),
    baseValue: 0,
  })

  export const DruidLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('druid-level', {
      name: 'Druid Level',
      path: ObjectPaths.from('druidLevel'),
    }),
    baseValue: 0,
  })

  export const FighterLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('fighter-level', {
      name: 'Fighter Level',
      path: ObjectPaths.from('fighterLevel'),
    }),
    baseValue: 0,
  })

  export const MonkLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('monk-level', {
      name: 'Monk Level',
      path: ObjectPaths.from('monkLevel'),
    }),
    baseValue: 0,
  })

  export const PaladinLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('paladin-level', {
      name: 'Paladin Level',
      path: ObjectPaths.from('paladinLevel'),
    }),
    baseValue: 0,
  })

  export const RangerLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('ranger-level', {
      name: 'Ranger Level',
      path: ObjectPaths.from('rangerLevel'),
    }),
    baseValue: 0,
  })

  export const RogueLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('rogue-level', {
      name: 'Rogue Level',
      path: ObjectPaths.from('rogueLevel'),
    }),
    baseValue: 0,
  })

  export const SorcererLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('sorcerer-level', {
      name: 'Sorcerer Level',
      path: ObjectPaths.from('sorcererLevel'),
    }),
    baseValue: 0,
  })

  export const WarlockLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('warlock-level', {
      name: 'Warlock Level',
      path: ObjectPaths.from('warlockLevel'),
    }),
    baseValue: 0,
  })

  export const WizardLevel: Characteristic = Characteristics.defineCharacteristic({
    group: CharacteristicGroups.ClassLevels,
    template: Characteristics.defineTemplate('wizard-level', {
      name: 'Wizard Level',
      path: ObjectPaths.from('wizardLevel'),
    }),
    baseValue: 0,
  })
}
