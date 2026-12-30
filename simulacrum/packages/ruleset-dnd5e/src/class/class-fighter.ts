import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  ResourcePools,
  Tags,
  Traits,
  CharacterValues,
} from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { NumericExpressions, RandomExpressions, Expressions, Expression } from '@bessemer/cornerstone/expression'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRelation, ActionRole, ModifyTarget, MovementType, TargetType, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Charmed, Frightened, Prone } from '@simulacrum/ruleset-dnd5e/condition'
import { Force } from '@simulacrum/ruleset-dnd5e/damage-type'
import { WeaponMasteryLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import * as Proficiencies from '@simulacrum/ruleset-dnd5e/proficiency'
import { HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import { ThirdCasterSlots } from '@simulacrum/ruleset-dnd5e/spellcasting'
import { Class, Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectArtisansTools } from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { SelectEpicBoon, SelectFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import { FightingStyle, FightingStyleFeature, SelectFightingStyle } from '@simulacrum/ruleset-dnd5e/tag/fighting-style'
import { SelectManeuver, SuperiorityDice } from '@simulacrum/ruleset-dnd5e/tag/maneuver'
import * as SavingThrowProficiencies from '@simulacrum/ruleset-dnd5e/tag/saving-throw-proficiency'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { SavingThrow } from '@simulacrum/ruleset-dnd5e/test-tag'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'

const { ConstitutionModifier, FighterLevel, IntelligenceModifier, IntelligenceSaveDC, StrengthSave, ThirdCasterLevel } = PlayerCharacteristics

export const SelectSkillProficiency = CharacterOptions.selectTraitOption('fighter/select-skill-proficiency', {
  name: 'Skill Proficiency',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
    specificOptions: [
      SkillProficiencies.Acrobatics,
      SkillProficiencies.AnimalHandling,
      SkillProficiencies.Athletics,
      SkillProficiencies.History,
      SkillProficiencies.Insight,
      SkillProficiencies.Intimidation,
      SkillProficiencies.Persuasion,
      SkillProficiencies.Perception,
      SkillProficiencies.Survival,
    ],
  },
})

export const WeaponMastery = Traits.defineTrait('fighter/weapon-mastery', {
  name: 'Weapon Mastery',
  description:
    'You can use the mastery properties of the kinds of Simple or Martial weapons you choose. Whenever you finish a Long Rest, you can change one of those choices.',
  effects: Array.from(
    {
      length: 3,
    },
    () => CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {})
  ),
})

export const FighterSubclass = Tags.defineTraitTag('fighter/subclass', { name: 'Fighter Subclass' })

export const SelectFighterSubclass = CharacterOptions.selectTraitOption('fighter/select-subclass', {
  name: 'Fighter Subclass',
  filter: { tags: [FighterSubclass] },
})

export const CoreTraits = Traits.defineTrait('fighter/core-traits', {
  name: 'Fighter Core Traits',
  description: 'What you gain by choosing this class at level 1, instead of multiclassing into it.',
  universal: false,
  effects: [
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(4))),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Strength),
    CharacterEffects.gainTrait(SavingThrowProficiencies.Constitution),
    CharacterEffects.gainTrait(Proficiencies.SimpleWeapons),
    CharacterEffects.gainTrait(Proficiencies.MartialWeapons),
    CharacterEffects.gainTrait(Proficiencies.LightArmor),
    CharacterEffects.gainTrait(Proficiencies.MediumArmor),
    CharacterEffects.gainTrait(Proficiencies.HeavyArmor),
    CharacterEffects.gainTrait(Proficiencies.Shields),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
    CharacterEffects.gainCharacterOption(SelectSkillProficiency),
  ],
})

export const Level1 = Traits.defineTrait('fighter/level-1', {
  name: 'Fighter',
  description:
    "A master of martial combat, at home with **any weapon** and **any armor**.\n\n**Primary Ability:** Strength or Dexterity\n\n**Hit Point Die:** d10 per Fighter level\n\n**Starting Equipment:** Chain Mail, Greatsword, Flail, 8 Javelins, Dungeoneer's Pack, and 4 GP; or Studded Leather Armor, Scimitar, Shortsword, Longbow, 20 Arrows, Quiver, Dungeoneer's Pack, and 11 GP; or 155 GP",
  tags: [Class],
  prerequisites: [
    Expressions.or([
      Expressions.equals([CharacterValues.Level, 1]),
      Expressions.and([Expressions.greaterThanOrEqual(PlayerCharacteristics.Strength.variable, 13)]),
      Expressions.and([Expressions.greaterThanOrEqual(PlayerCharacteristics.Dexterity.variable, 13)]),
    ]),
  ],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.conditional(Expressions.equals([CharacterValues.Level, 1]), [CharacterEffects.gainTrait(CoreTraits)]),
    CharacterEffects.conditional(
      Expressions.and([Expressions.not(Expressions.equals([CharacterValues.Level, 1])), Expressions.not(Traits.traitPrerequisite(CoreTraits))]),
      [
        CharacterEffects.gainTrait(Proficiencies.MartialWeapons),
        CharacterEffects.gainTrait(Proficiencies.LightArmor),
        CharacterEffects.gainTrait(Proficiencies.MediumArmor),
        CharacterEffects.gainTrait(Proficiencies.Shields),
      ]
    ),
    CharacterEffects.gainTrait(FightingStyleFeature),
    CharacterEffects.gainCharacterOption(SelectFightingStyle),
    CharacterEffects.gainTrait(WeaponMastery),
  ],
})

export const SecondWind = Abilities.defineAbility('fighter/second-wind', {
  name: 'Second Wind',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  resource: {
    size: 2,
    refresh: [
      { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
      { period: GameTimeUnit.ShortRest, amount: 1 },
    ],
  },
  costs: [{ cost: 1, resource: ActionEconomy.BonusActions }, { cost: 1 }],
  actions: [
    Actions.action({
      name: 'Use Second Wind',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(1, 10), FighterLevel.variable])),
        ]),
      ],
    }),
  ],
})

export const TacticalMind = Traits.defineTrait('fighter/tactical-mind', {
  name: 'Tactical Mind',
  effects: [
    CharacterEffects.modifyAbility(
      SecondWind,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Tactical Mind',
              description: "When you fail an ability check, roll **1d10** and add it to the check. If it still fails, the use isn't expended.",
              class: ActionClass.Free,
              costs: [{ cost: 1, resource: SecondWind.resource }],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Level2 = Traits.defineTrait('fighter/level-2', {
  name: 'Fighter (2)',
  prerequisites: [Traits.traitPrerequisite(Level1)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(TacticalMind),
  ],
})

export const ActionSurge = Abilities.defineAbility('fighter/action-surge', {
  name: 'Action Surge',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  resource: {
    size: 1,
    refresh: [
      { period: GameTimeUnit.ShortRest, amount: RelativeAmount.All },
      { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
    ],
  },
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      description: 'On your turn, you can take one additional action, except the Magic action. You can use this only once on a turn.',
      class: ActionClass.Free,
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(ActionEconomy.Actions, 1)])],
    }),
  ],
})

export const Level3 = Traits.defineTrait('fighter/level-3', {
  name: 'Fighter (3)',
  prerequisites: [Traits.traitPrerequisite(Level2)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFighterSubclass),
  ],
})

export const Level4 = Traits.defineTrait('fighter/level-4', {
  name: 'Fighter (4)',
  prerequisites: [Traits.traitPrerequisite(Level3)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {}),
    CharacterEffects.modifyResourcePool(
      SecondWind.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const TacticalShift = Traits.defineTrait('fighter/tactical-shift', {
  name: 'Tactical Shift',
  effects: [
    CharacterEffects.modifyAbility(
      SecondWind,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.concatenate([
            CharacterEffects.descriptive(
              'When you use Second Wind as a Bonus Action, you can also move up to **half your Speed** without provoking Opportunity Attacks.'
            ),
          ]),
        })
      )
    ),
  ],
})

export const Level5 = Traits.defineTrait('fighter/level-5', {
  name: 'Fighter (5)',
  prerequisites: [Traits.traitPrerequisite(Level4)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainTrait(TacticalShift),
  ],
})

export const ExtraAttack = Abilities.defineAbility('fighter/extra-attack', {
  name: 'Extra Attack',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  effects: [CharacterEffects.descriptive('You can attack **twice**, instead of once, whenever you take the Attack action on your turn.')],
})

export const Level6 = Traits.defineTrait('fighter/level-6', {
  name: 'Fighter (6)',
  prerequisites: [Traits.traitPrerequisite(Level5)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level7 = Traits.defineTrait('fighter/level-7', {
  name: 'Fighter (7)',
  prerequisites: [Traits.traitPrerequisite(Level6)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
  ],
})

export const Level8 = Traits.defineTrait('fighter/level-8', {
  name: 'Fighter (8)',
  prerequisites: [Traits.traitPrerequisite(Level7)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level9 = Traits.defineTrait('fighter/level-9', {
  name: 'Fighter (9)',
  prerequisites: [Traits.traitPrerequisite(Level8)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
  ],
})

export const Indomitable = Abilities.defineAbility('fighter/indomitable', {
  name: 'Indomitable',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  resource: { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] },
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      description: 'You must use the new roll.',
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.FailsTest, tests: [SavingThrow] },
      effects: [Actions.reroll(), Actions.modify(ModifyTarget.Roll, FighterLevel.variable)],
    }),
  ],
})

export const TacticalMaster = Abilities.defineAbility('fighter/tactical-master', {
  name: 'Tactical Master',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  effects: [
    CharacterEffects.descriptive(
      'When you attack with a weapon whose mastery property you can use, you can replace that property with **Push**, **Sap**, or **Slow** for that attack.'
    ),
  ],
})

export const Level10 = Traits.defineTrait('fighter/level-10', {
  name: 'Fighter (10)',
  prerequisites: [Traits.traitPrerequisite(Level9)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {}),
    CharacterEffects.modifyResourcePool(
      SecondWind.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const Level11 = Traits.defineTrait('fighter/level-11', {
  name: 'Fighter (11)',
  prerequisites: [Traits.traitPrerequisite(Level10)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.modifyAbility(
      ExtraAttack,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          name: Patches.set('Two Extra Attacks'),
          effects: Patches.set([
            CharacterEffects.descriptive('You can attack **three times**, instead of once, whenever you take the Attack action on your turn.'),
          ]),
        })
      )
    ),
  ],
})

export const Level12 = Traits.defineTrait('fighter/level-12', {
  name: 'Fighter (12)',
  prerequisites: [Traits.traitPrerequisite(Level11)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level13 = Traits.defineTrait('fighter/level-13', {
  name: 'Fighter (13)',
  prerequisites: [Traits.traitPrerequisite(Level12)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.modifyResourcePool(
      Indomitable.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const StudiedAttacks = Abilities.defineAbility('fighter/studied-attacks', {
  name: 'Studied Attacks',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  effects: [
    CharacterEffects.descriptive(
      'If you make an attack roll against a creature and miss, you have **Advantage** on your next attack roll against it before the end of your next turn.'
    ),
  ],
})

export const Level14 = Traits.defineTrait('fighter/level-14', {
  name: 'Fighter (14)',
  prerequisites: [Traits.traitPrerequisite(Level13)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
  ],
})

export const Level15 = Traits.defineTrait('fighter/level-15', {
  name: 'Fighter (15)',
  prerequisites: [Traits.traitPrerequisite(Level14)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
  ],
})

export const Level16 = Traits.defineTrait('fighter/level-16', {
  name: 'Fighter (16)',
  prerequisites: [Traits.traitPrerequisite(Level15)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectFeat),
    CharacterEffects.gainLoadoutSlot(WeaponMasteryLoadout, {}),
  ],
})

export const Level17 = Traits.defineTrait('fighter/level-17', {
  name: 'Fighter (17)',
  prerequisites: [Traits.traitPrerequisite(Level16)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.modifyResourcePool(
      ActionSurge.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
    CharacterEffects.modifyResourcePool(
      Indomitable.resource,
      Attributes.modifier(
        Patches.patch<ResourcePool>({
          size: Patches.sum(1),
        })
      )
    ),
  ],
})

export const Level18 = Traits.defineTrait('fighter/level-18', {
  name: 'Fighter (18)',
  prerequisites: [Traits.traitPrerequisite(Level17)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
  ],
})

export const Level19 = Traits.defineTrait('fighter/level-19', {
  name: 'Fighter (19)',
  prerequisites: [Traits.traitPrerequisite(Level18)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.gainCharacterOption(SelectEpicBoon),
  ],
})

export const Level20 = Traits.defineTrait('fighter/level-20', {
  name: 'Fighter (20)',
  prerequisites: [Traits.traitPrerequisite(Level19)],
  tags: [Class],
  effects: [
    CharacterEffects.modifyCharacteristic(FighterLevel, Attributes.modifier(Patches.sum(1))),
    CharacterEffects.modifyCharacteristic(PlayerCharacteristics.HitPoints, Attributes.modifier(Patches.sum(6))),
    CharacterEffects.modifyAbility(
      ExtraAttack,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          name: Patches.set('Three Extra Attacks'),
          effects: Patches.set([
            CharacterEffects.descriptive('You can attack **four times**, instead of once, whenever you take the Attack action on your turn.'),
          ]),
        })
      )
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Battle Master

export const CombatSuperiority = Traits.defineTrait('fighter/combat-superiority', {
  name: 'Combat Superiority',
  description:
    'You learn maneuvers fueled by Superiority Dice. You can use only one maneuver per attack. Each time you learn new maneuvers, you can replace one you know with a different one.',
  effects: [
    CharacterEffects.gainResourcePool(SuperiorityDice),
    CharacterEffects.gainCharacterOption(SelectManeuver),
    CharacterEffects.gainCharacterOption(SelectManeuver),
    CharacterEffects.gainCharacterOption(SelectManeuver),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [
      CharacterEffects.modifyResourcePool(
        SuperiorityDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(1),
          })
        )
      ),
      CharacterEffects.gainCharacterOption(SelectManeuver),
      CharacterEffects.gainCharacterOption(SelectManeuver),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [
      CharacterEffects.gainCharacterOption(SelectManeuver),
      CharacterEffects.gainCharacterOption(SelectManeuver),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [
      CharacterEffects.modifyResourcePool(
        SuperiorityDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(1),
          })
        )
      ),
      CharacterEffects.gainCharacterOption(SelectManeuver),
      CharacterEffects.gainCharacterOption(SelectManeuver),
    ]),
  ],
})

export const StudentOfWar = Traits.defineTrait('fighter/student-of-war', {
  name: 'Student of War',
  effects: [CharacterEffects.gainCharacterOption(SelectArtisansTools), CharacterEffects.gainCharacterOption(SelectSkillProficiency)],
})

export const BattleMaster = Traits.defineTrait('fighter/battle-master', {
  name: 'Battle Master',
  description: 'A student of the **art of battle**, who pairs combat maneuvers with the study of history, theory, and the arts.',
  tags: [FighterSubclass],
  effects: [CharacterEffects.gainTrait(CombatSuperiority), CharacterEffects.gainTrait(StudentOfWar)],
})

export const KnowYourEnemy = Abilities.defineAbility('fighter/know-your-enemy', {
  name: 'Know Your Enemy',
  prerequisites: [Traits.traitPrerequisite(BattleMaster), Traits.traitPrerequisite(Level7)],
  resource: { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] },
  costs: [{ cost: 1, resource: ActionEconomy.BonusActions }, { cost: 1 }],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.descriptive('If you can see it, you learn whether it has any Immunities, Resistances, or Vulnerabilities, and what they are.'),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Restore Know Your Enemy',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [{ cost: 1, resource: SuperiorityDice }],
    }),
  ],
})

export const Relentless = Abilities.defineAbility('fighter/relentless', {
  name: 'Relentless',
  prerequisites: [Traits.traitPrerequisite(BattleMaster), Traits.traitPrerequisite(Level15)],
  effects: [
    CharacterEffects.descriptive(
      'Once per turn, when you use a maneuver, you can roll **1d8** and use that number instead of expending a Superiority Die.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Champion

export const SelectChampionFightingStyle = CharacterOptions.selectTraitOption('fighter/select-champion-fighting-style', {
  name: 'Additional Fighting Style',
  filter: { tags: [FightingStyle] },
})

export const ImprovedCritical = Abilities.defineAbility('fighter/improved-critical', {
  name: 'Improved Critical',
  universal: false,
  effects: [CharacterEffects.descriptive('Your attack rolls with weapons and Unarmed Strikes score a Critical Hit on a roll of **19 or 20**.')],
})

export const Champion = Traits.defineTrait('fighter/champion', {
  name: 'Champion',
  description: 'A warrior devoted to **physical excellence**, who lands devastating blows and shrugs off peril.',
  tags: [FighterSubclass],
  effects: [
    CharacterEffects.gainAbility(ImprovedCritical),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainCharacterOption(SelectChampionFightingStyle)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level15), [
      CharacterEffects.modifyAbility(
        ImprovedCritical,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            name: Patches.set('Superior Critical'),
            effects: Patches.set([
              CharacterEffects.descriptive('Your attack rolls with weapons and Unarmed Strikes score a Critical Hit on a roll of **18–20**.'),
            ]),
          })
        )
      ),
    ]),
  ],
})

export const RemarkableAthlete = Abilities.defineAbility('fighter/remarkable-athlete', {
  name: 'Remarkable Athlete',
  prerequisites: [Traits.traitPrerequisite(Champion)],
  effects: [
    CharacterEffects.descriptive('You have **Advantage** on Initiative rolls and Strength (Athletics) checks.'),
    CharacterEffects.descriptive(
      'Right after you score a Critical Hit, you can move up to **half your Speed** without provoking Opportunity Attacks.'
    ),
  ],
})

export const HeroicWarrior = Abilities.defineAbility('fighter/heroic-warrior', {
  name: 'Heroic Warrior',
  prerequisites: [Traits.traitPrerequisite(Champion), Traits.traitPrerequisite(Level10)],
  effects: [CharacterEffects.descriptive('During combat, you can give yourself **Heroic Inspiration** whenever you start your turn without it.')],
})

export const Survivor = Abilities.defineAbility('fighter/survivor', {
  name: 'Survivor',
  prerequisites: [Traits.traitPrerequisite(Champion), Traits.traitPrerequisite(Level18)],
  effects: [
    CharacterEffects.descriptive('You have **Advantage** on Death Saving Throws, and a roll of 18–20 on one gives you the benefit of rolling a 20.'),
  ],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.TurnStart,
      requirement: 'You are Bloodied and have at least 1 Hit Point.',
      effects: [
        Actions.on(ActionRole.Self, [Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([5, ConstitutionModifier.variable]))]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Eldritch Knight

export const SelectEldritchKnightCantrip = CharacterOptions.selectAbilityOption('fighter/select-eldritch-knight-cantrip', {
  name: 'Eldritch Knight Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Wizard]],
  },
  loadout: null,
})

export const SelectEldritchKnightSpellUpToLevel1 = CharacterOptions.selectAbilityOption('fighter/select-eldritch-knight-spell-up-to-level-1', {
  name: 'Eldritch Knight Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1], [Wizard]],
  },
  loadout: null,
})

export const SelectEldritchKnightSpellUpToLevel2 = CharacterOptions.selectAbilityOption('fighter/select-eldritch-knight-spell-up-to-level-2', {
  name: 'Eldritch Knight Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2], [Wizard]],
  },
  loadout: null,
})

export const SelectEldritchKnightSpellUpToLevel3 = CharacterOptions.selectAbilityOption('fighter/select-eldritch-knight-spell-up-to-level-3', {
  name: 'Eldritch Knight Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3], [Wizard]],
  },
  loadout: null,
})

export const SelectEldritchKnightSpellUpToLevel4 = CharacterOptions.selectAbilityOption('fighter/select-eldritch-knight-spell-up-to-level-4', {
  name: 'Eldritch Knight Spell',
  filter: {
    tags: [Spells.Spell, [Spells.Rank1, Spells.Rank2, Spells.Rank3, Spells.Rank4], [Wizard]],
  },
  loadout: null,
})

export const EldritchKnightSpellcasting = Traits.defineTrait('fighter/eldritch-knight-spellcasting', {
  name: 'Spellcasting',
  description:
    'You cast Wizard spells with **Intelligence**, and can use an Arcane Focus as your Spellcasting Focus. Whenever you gain a Fighter level, you can replace one of your cantrips and one of your prepared spells with others from the Wizard list.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
    CharacterEffects.modifyCharacteristic(ThirdCasterLevel, Attributes.modifier(Patches.sum(FighterLevel.variable))),
    CharacterEffects.gainTrait(ThirdCasterSlots),
    CharacterEffects.gainCharacterOption(SelectEldritchKnightCantrip),
    CharacterEffects.gainCharacterOption(SelectEldritchKnightCantrip),
    CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel1),
    CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel1),
    CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel1),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level4), [CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel1)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level7), [CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel2)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level8), [CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel2)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level10), [
      CharacterEffects.gainCharacterOption(SelectEldritchKnightCantrip),
      CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel2),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level11), [CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel2)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel3)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level14), [CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel3)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level16), [CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel3)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level19), [CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel4)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level20), [CharacterEffects.gainCharacterOption(SelectEldritchKnightSpellUpToLevel4)]),
  ],
})

export const EldritchKnight = Traits.defineTrait('fighter/eldritch-knight', {
  name: 'Eldritch Knight',
  description: 'A fighter who backs up martial skill with a careful study of **Wizard magic**.',
  tags: [FighterSubclass],
  effects: [CharacterEffects.gainTrait(EldritchKnightSpellcasting)],
})

export const WarBond = Abilities.defineAbility('fighter/war-bond', {
  name: 'War Bond',
  description:
    "Over 1 hour, which can be during a Short Rest, you bond with a weapon in your reach, unless another Fighter is bonded to it or someone else is attuned to it. You can't be disarmed of a bonded weapon unless you're Incapacitated. You can have two bonded weapons.",
  prerequisites: [Traits.traitPrerequisite(EldritchKnight)],
  costs: [{ cost: 1, resource: ActionEconomy.BonusActions }],
  actions: [
    Actions.action({
      name: 'Summon Weapon',
      description: 'A bonded weapon on the same plane of existence teleports to your hand.',
      class: ActionClass.Action,
    }),
  ],
})

export const WarMagic = Abilities.defineAbility('fighter/war-magic', {
  name: 'War Magic',
  prerequisites: [Traits.traitPrerequisite(EldritchKnight), Traits.traitPrerequisite(Level7)],
  effects: [
    CharacterEffects.descriptive(
      'When you take the Attack action on your turn, you can replace **one** of the attacks with casting one of your Wizard **cantrips** that has a casting time of an action.'
    ),
  ],
})

export const EldritchStrike = Abilities.defineAbility('fighter/eldritch-strike', {
  name: 'Eldritch Strike',
  prerequisites: [Traits.traitPrerequisite(EldritchKnight), Traits.traitPrerequisite(Level10)],
  triggers: [
    Actions.trigger({
      event: TriggerEvent.HitsWithAttack,
      source: { tags: [WeaponAttack] },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive('It has Disadvantage on the next saving throw it makes against a spell you cast before the end of your next turn.'),
        ]),
      ],
    }),
  ],
})

export const ArcaneCharge = Abilities.defineAbility('fighter/arcane-charge', {
  name: 'Arcane Charge',
  prerequisites: [Traits.traitPrerequisite(EldritchKnight), Traits.traitPrerequisite(Level15)],
  effects: [
    CharacterEffects.descriptive(
      'When you use your **Action Surge**, you can teleport up to 30 feet to an unoccupied space you can see, before or after the additional action.'
    ),
  ],
})

export const ImprovedWarMagic = Abilities.defineAbility('fighter/improved-war-magic', {
  name: 'Improved War Magic',
  prerequisites: [Traits.traitPrerequisite(EldritchKnight), Traits.traitPrerequisite(Level18)],
  effects: [
    CharacterEffects.descriptive(
      'When you take the Attack action on your turn, you can replace **two** of the attacks with casting one of your **level 1 or 2** Wizard spells that has a casting time of an action.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Psi Warrior

export const PsiWarriorEnergyDice = ResourcePools.defineResourcePool('fighter/psionic-energy-dice', {
  name: 'Psionic Energy Dice',
  description: 'These dice are d6s, d8s from Fighter level 5, d10s from level 11, and d12s from level 17.',
  size: 4,
  refresh: [
    { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
    { period: GameTimeUnit.ShortRest, amount: 1 },
  ],
})

const PsionicEnergyDie = Expressions.descriptive(
  '1 Psionic Energy Die',
  NumericExpressions.sum([
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, 0])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -4])])]),
        ]),
      ]),
      6
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -4])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -10])])]),
        ]),
      ]),
      8
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -10])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -16])])]),
        ]),
      ]),
      10
    ),
    RandomExpressions.dice(NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([FighterLevel.variable, -16])])]), 12),
  ])
) as Expression<number>

export const PsiWarrior = Traits.defineTrait('fighter/psi-warrior', {
  name: 'Psi Warrior',
  description: 'A warrior who augments physical might with **telekinetic** strikes, thrusts, and barriers.',
  tags: [FighterSubclass],
  effects: [
    CharacterEffects.gainResourcePool(PsiWarriorEnergyDice),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level5), [
      CharacterEffects.modifyResourcePool(
        PsiWarriorEnergyDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(2),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level9), [
      CharacterEffects.modifyResourcePool(
        PsiWarriorEnergyDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(2),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level13), [
      CharacterEffects.modifyResourcePool(
        PsiWarriorEnergyDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(2),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Level17), [
      CharacterEffects.modifyResourcePool(
        PsiWarriorEnergyDice,
        Attributes.modifier(
          Patches.patch<ResourcePool>({
            size: Patches.sum(2),
          })
        )
      ),
    ]),
  ],
})

export const ProtectiveField = Abilities.defineAbility('fighter/protective-field', {
  name: 'Protective Field',
  prerequisites: [Traits.traitPrerequisite(PsiWarrior)],
  costs: [
    {
      cost: 1,
      resource: ActionEconomy.Reactions,
    },
    {
      cost: 1,
      resource: PsiWarriorEnergyDice,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TakesDamage,
        subject: {
          targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy],
          range: 30,
        },
        requirement: 'You can see the creature.',
      },
      effects: [
        Actions.modify(
          ModifyTarget.Damage,
          Actions.negative(NumericExpressions.max([1, NumericExpressions.sum([PsionicEnergyDie, IntelligenceModifier.variable])]))
        ),
      ],
    }),
  ],
})

export const PsionicStrike = Abilities.defineAbility('fighter/psionic-strike', {
  name: 'Psionic Strike',
  prerequisites: [Traits.traitPrerequisite(PsiWarrior)],
  costs: [{ cost: 1, resource: PsiWarriorEnergyDice }],
  actions: [
    Actions.action({
      description: 'You can use this once on each of your turns, right after dealing damage to a target within 30 feet of you with a weapon.',
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.HitsWithAttack, source: { tags: [WeaponAttack] } },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(NumericExpressions.sum([PsionicEnergyDie, IntelligenceModifier.variable]), Force)])],
    }),
  ],
})

export const TelekineticThrust = Abilities.defineAbility('fighter/telekinetic-thrust', {
  name: 'Telekinetic Thrust',
  prerequisites: [Traits.traitPrerequisite(PsiWarrior), Traits.traitPrerequisite(Level7)],
  actions: [
    Actions.action({
      description: 'You can use this when you deal damage to a target with your **Psionic Strike**.',
      class: ActionClass.Free,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.test({
              offense: IntelligenceSaveDC,
              defense: StrengthSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.choose([{ effects: [Actions.condition(Prone)] }, { effects: [Actions.move(MovementType.Slide, 10)] }], {
                    by: ActionRole.Self,
                  }),
                ],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const TelekineticMovement = Abilities.defineAbility('fighter/telekinetic-movement', {
  name: 'Telekinetic Movement',
  prerequisites: [Traits.traitPrerequisite(PsiWarrior)],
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
      resource: ActionEconomy.Actions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'The target must be a willing creature or a loose object that is Large or smaller, and moves to an unoccupied space you can see. You can move a Tiny object to or from your hand.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          types: [TargetType.Creature, TargetType.Object],
          effects: [Actions.move(MovementType.Move, 30)],
        }),
      ],
    }),
    Actions.action({
      name: 'Restore Telekinetic Movement',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: PsiWarriorEnergyDice,
        },
      ],
    }),
  ],
})

export const PsiPoweredLeap = Abilities.defineAbility('fighter/psi-powered-leap', {
  name: 'Psi-Powered Leap',
  prerequisites: [Traits.traitPrerequisite(PsiWarrior), Traits.traitPrerequisite(Level7)],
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
      description: 'You gain a Fly Speed equal to twice your Speed until the end of the current turn.',
      class: ActionClass.Action,
    }),
    Actions.action({
      name: 'Restore Psi-Powered Leap',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: PsiWarriorEnergyDice,
        },
      ],
    }),
  ],
})

export const GuardedMind = Abilities.defineAbility('fighter/guarded-mind', {
  name: 'Guarded Mind',
  prerequisites: [Traits.traitPrerequisite(PsiWarrior), Traits.traitPrerequisite(Level10)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Psychic damage.')],
  costs: [{ cost: 1, resource: PsiWarriorEnergyDice }],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.TurnStart },
      effects: [Actions.on(ActionRole.Self, [Actions.end({ filter: [Charmed, Frightened] })])],
    }),
  ],
})

export const BulwarkOfForce = Abilities.defineAbility('fighter/bulwark-of-force', {
  name: 'Bulwark of Force',
  prerequisites: [Traits.traitPrerequisite(PsiWarrior), Traits.traitPrerequisite(Level15)],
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
      description: 'This ends early if you are Incapacitated.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          count: NumericExpressions.max([1, IntelligenceModifier.variable]),
          targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy],
          effects: [
            Actions.condition('Half Cover', {
              duration: ActionDurations.minutes(1),
              effects: [Actions.bonus(PlayerCharacteristics.ArmorClass, 2), CharacterEffects.descriptive('+2 to Dexterity saving throws.')],
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Restore Bulwark of Force',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: PsiWarriorEnergyDice,
        },
      ],
    }),
  ],
})

export const TelekineticMaster = Abilities.defineAbility('fighter/telekinetic-master', {
  name: 'Telekinetic Master',
  prerequisites: [Traits.traitPrerequisite(PsiWarrior), Traits.traitPrerequisite(Level18)],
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
      name: 'Telekinesis',
      description:
        'You always have **Telekinesis** prepared and can cast it this way without a spell slot or components, using Intelligence. On each of your turns while you concentrate on it, including this one, you can make one attack with a weapon as a Bonus Action.',
      class: ActionClass.Action,
    }),
    Actions.action({
      name: 'Restore Telekinetic Master',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: PsiWarriorEnergyDice,
        },
      ],
    }),
  ],
})

export const AllFighterEntities = [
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
  WeaponMastery,
  FighterSubclass,
  SecondWind,
  TacticalMind,
  ActionSurge,
  TacticalShift,
  ExtraAttack,
  Indomitable,
  TacticalMaster,
  StudiedAttacks,
  CombatSuperiority,
  StudentOfWar,
  BattleMaster,
  KnowYourEnemy,
  Relentless,
  ImprovedCritical,
  Champion,
  RemarkableAthlete,
  HeroicWarrior,
  Survivor,
  EldritchKnightSpellcasting,
  EldritchKnight,
  WarBond,
  WarMagic,
  EldritchStrike,
  ArcaneCharge,
  ImprovedWarMagic,
  PsiWarriorEnergyDice,
  PsiWarrior,
  ProtectiveField,
  PsionicStrike,
  TelekineticThrust,
  TelekineticMovement,
  PsiPoweredLeap,
  GuardedMind,
  BulwarkOfForce,
  TelekineticMaster,
]
