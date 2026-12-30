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
import { Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRelation, ActionRole, ModifyTarget, MovementType, TestDamage, TouchRange, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Frightened, Prone } from '@simulacrum/ruleset-dnd5e/condition'
import { Acid, Cold, Fire, Lightning, Poison, Radiant, Thunder } from '@simulacrum/ruleset-dnd5e/damage-type'
import { TemporaryHitPointResourcePool, HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { Wizard } from '@simulacrum/ruleset-dnd5e/tag'
import { SelectOriginFeat } from '@simulacrum/ruleset-dnd5e/tag/feat'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { SpellcastingAbility } from '@simulacrum/ruleset-dnd5e/bonus-type'

const {
  CharismaModifier,
  CharismaSave,
  CharismaSaveDC,
  ConstitutionModifier,
  ConstitutionSaveDC,
  DexteritySave,
  HitPoints,
  IntelligenceModifier,
  MovementSpeed,
  ProficiencyBonus,
  WisdomModifier,
} = PlayerCharacteristics

const oncePerLongRest = { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] }

const proficiencyBonusPerLongRest = {
  size: ProficiencyBonus.variable,
  refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }],
}

const bonusActionUse = [{ cost: 1, resource: ActionEconomy.BonusActions }, { cost: 1 }]

const reactionUse = [{ cost: 1, resource: ActionEconomy.Reactions }, { cost: 1 }]

export const Species = Tags.defineTraitTag('species', { name: 'Species' })

export const SelectSpecies = CharacterOptions.selectTraitOption('species/select', {
  name: 'Species',
  filter: { tags: [Species] },
})

// ---------------------------------------------------------------------------------------------------------------------
// Shared by several species

export const Small = Traits.defineTrait('species/size/small', {
  name: 'Small',
  description: 'Your size is Small. You take up a space 5 feet square.',
  effects: [],
})

export const Medium = Traits.defineTrait('species/size/medium', {
  name: 'Medium',
  description: 'Your size is Medium. You take up a space 5 feet square.',
  effects: [],
})

export const SelectSmallOrMedium = CharacterOptions.selectTraitOption('species/select-small-or-medium', {
  name: 'Size',
  filter: { specificOptions: [Medium, Small] },
})

export const Darkvision = Abilities.defineAbility('species/darkvision', {
  name: 'Darkvision',
  universal: false,
  effects: [
    CharacterEffects.descriptive(
      'You can see in Dim Light within **60 feet** of you as if it were Bright Light, and in Darkness as if it were Dim Light. You discern colors in that Darkness only as shades of gray.'
    ),
  ],
})

export const FarDarkvision = Abilities.defineAbility('species/darkvision-120', {
  name: 'Darkvision',
  universal: false,
  effects: [
    CharacterEffects.descriptive(
      'You can see in Dim Light within **120 feet** of you as if it were Bright Light, and in Darkness as if it were Dim Light. You discern colors in that Darkness only as shades of gray.'
    ),
  ],
})

export const IntelligenceSpellcasting = Traits.defineTrait('species/spellcasting-ability/intelligence', {
  name: 'Intelligence',
  description: 'Intelligence is your spellcasting ability for the spells your species gives you.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(IntelligenceModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const WisdomSpellcasting = Traits.defineTrait('species/spellcasting-ability/wisdom', {
  name: 'Wisdom',
  description: 'Wisdom is your spellcasting ability for the spells your species gives you.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(WisdomModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const CharismaSpellcasting = Traits.defineTrait('species/spellcasting-ability/charisma', {
  name: 'Charisma',
  description: 'Charisma is your spellcasting ability for the spells your species gives you.',
  effects: [
    CharacterEffects.modifyCharacteristic(
      PlayerCharacteristics.SpellcastingModifier,
      Attributes.modifier(Patches.sum(CharismaModifier.variable), {
        combinability: SpellcastingAbility,
      })
    ),
  ],
})

export const SelectSpellcastingAbility = CharacterOptions.selectTraitOption('species/select-spellcasting-ability', {
  name: 'Species Spellcasting Ability',
  filter: { specificOptions: [IntelligenceSpellcasting, WisdomSpellcasting, CharismaSpellcasting] },
})

// ---------------------------------------------------------------------------------------------------------------------
// Aasimar

export const LightBearer = Traits.defineTrait('species/aasimar/light-bearer', {
  name: 'Light Bearer',
  description: 'You know the **Light** cantrip. Charisma is your spellcasting ability for it.',
  effects: [CharacterEffects.gainAbility(Spells.Light)],
})

export const Aasimar = Traits.defineTrait('species/aasimar', {
  name: 'Aasimar',
  description:
    'Mortals who carry a spark of the Upper Planes within their souls, able to fan that spark to bring light, ease wounds, and unleash the fury of the heavens.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 4–7 feet tall) or Small (about 2–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Celestial Resistance, Darkvision (60 feet), Healing Hands, Light Bearer, Celestial Revelation (level 3)',
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainTrait(LightBearer),
  ],
})

export const CelestialResistance = Abilities.defineAbility('species/aasimar/celestial-resistance', {
  name: 'Celestial Resistance',
  prerequisites: [Traits.traitPrerequisite(Aasimar)],
  effects: [CharacterEffects.descriptive('You have Resistance to **Necrotic** and **Radiant** damage.')],
})

const HealingHandsDice = Expressions.descriptive(
  'Xd4 (where X is your Proficiency Bonus)',
  RandomExpressions.dice(ProficiencyBonus.variable, 4)
) as Expression<number>

export const HealingHands = Abilities.defineAbility('species/aasimar/healing-hands', {
  name: 'Healing Hands',
  prerequisites: [Traits.traitPrerequisite(Aasimar)],
  resource: oncePerLongRest,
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
      name: 'Use Healing Hands',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: TouchRange,
          targets: Spells.AnyCreature,
          effects: [Actions.gainResource(HitPointResourcePool, HealingHandsDice)],
        }),
      ],
    }),
  ],
})

export const CelestialRevelation = Abilities.defineAbility('species/aasimar/celestial-revelation', {
  name: 'Celestial Revelation',
  description: 'You transform, choosing one of the options each time. You can end the transformation early (no action required).',
  prerequisites: [Traits.traitPrerequisite(Aasimar), Expressions.greaterThanOrEqual(CharacterValues.Level, 3)],
  resource: oncePerLongRest,
  costs: bonusActionUse,
  actions: [
    Actions.action({
      name: 'Heavenly Wings',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Heavenly Wings', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('Two spectral wings give you a **Fly Speed** equal to your Speed.'),
              CharacterEffects.descriptive(
                'Once on each of your turns, when you deal damage to a target with an attack or a spell, you can deal extra **Radiant** damage to it equal to your Proficiency Bonus.'
              ),
            ],
            triggers: [],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Inner Radiance',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Inner Radiance', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive(
                'Light from your eyes and mouth sheds Bright Light in a 10-foot radius and Dim Light for 10 feet beyond that.'
              ),
              CharacterEffects.descriptive(
                'Once on each of your turns, when you deal damage to a target with an attack or a spell, you can deal extra **Radiant** damage to it equal to your Proficiency Bonus.'
              ),
            ],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.TurnEnd,
                effects: [
                  Actions.select({
                    area: {
                      type: AreaShape.Sphere,
                      radius: 10,
                    },
                    effects: [Actions.damage(ProficiencyBonus.variable, Radiant)],
                  }),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Necrotic Shroud',
      class: ActionClass.Action,
      description: 'Your eyes become pools of darkness and flightless wings sprout from your back.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Necrotic Shroud', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive(
                'Once on each of your turns, when you deal damage to a target with an attack or a spell, you can deal extra **Necrotic** damage to it equal to your Proficiency Bonus.'
              ),
            ],
            triggers: [],
          }),
        ]),
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 10,
          },
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: CharismaSaveDC,
              defense: CharismaSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Frightened, {
                    duration: Spells.untilEndOfYourNextTurn,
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

// ---------------------------------------------------------------------------------------------------------------------
// Dragonborn

export const DraconicAncestry = Tags.defineTraitTag('species/dragonborn/ancestry', { name: 'Draconic Ancestry' })

export const SelectDraconicAncestry = CharacterOptions.selectTraitOption('species/dragonborn/select-ancestry', {
  name: 'Draconic Ancestry',
  filter: { tags: [DraconicAncestry] },
})

export const AcidBreathWeapon = Abilities.defineAbility('species/dragonborn/breath-weapon/acid', {
  name: 'Breath Weapon (Acid)',
  description: 'When you take the Attack action on your turn, you can replace one of your attacks with an exhalation of magical energy.',
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Breath Weapon (Cone)',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Cone,
            length: 15,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Acid
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Breath Weapon (Line)',
      description: 'The Line is 30 feet long and 5 feet wide.',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Line,
            length: 30,
            width: 5,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Acid
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ColdBreathWeapon = Abilities.defineAbility('species/dragonborn/breath-weapon/cold', {
  name: 'Breath Weapon (Cold)',
  description: 'When you take the Attack action on your turn, you can replace one of your attacks with an exhalation of magical energy.',
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Breath Weapon (Cone)',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Cone,
            length: 15,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Cold
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Breath Weapon (Line)',
      description: 'The Line is 30 feet long and 5 feet wide.',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Line,
            length: 30,
            width: 5,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Cold
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const FireBreathWeapon = Abilities.defineAbility('species/dragonborn/breath-weapon/fire', {
  name: 'Breath Weapon (Fire)',
  description: 'When you take the Attack action on your turn, you can replace one of your attacks with an exhalation of magical energy.',
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Breath Weapon (Cone)',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Cone,
            length: 15,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Fire
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Breath Weapon (Line)',
      description: 'The Line is 30 feet long and 5 feet wide.',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Line,
            length: 30,
            width: 5,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Fire
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const LightningBreathWeapon = Abilities.defineAbility('species/dragonborn/breath-weapon/lightning', {
  name: 'Breath Weapon (Lightning)',
  description: 'When you take the Attack action on your turn, you can replace one of your attacks with an exhalation of magical energy.',
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Breath Weapon (Cone)',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Cone,
            length: 15,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Lightning
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Breath Weapon (Line)',
      description: 'The Line is 30 feet long and 5 feet wide.',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Line,
            length: 30,
            width: 5,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Lightning
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const PoisonBreathWeapon = Abilities.defineAbility('species/dragonborn/breath-weapon/poison', {
  name: 'Breath Weapon (Poison)',
  description: 'When you take the Attack action on your turn, you can replace one of your attacks with an exhalation of magical energy.',
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Breath Weapon (Cone)',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Cone,
            length: 15,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Poison
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Breath Weapon (Line)',
      description: 'The Line is 30 feet long and 5 feet wide.',
      class: ActionClass.Action,
      annotation: 'replaces one attack',
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Line,
            length: 30,
            width: 5,
          },
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: DexteritySave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.damage(
                    Expressions.descriptive(
                      '1d10 (2d10 at level 5, 3d10 at level 11, 4d10 at level 17)',
                      RandomExpressions.dice(Spells.CantripDice, 10)
                    ),
                    Poison
                  ),
                ],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const BlackAncestry = Traits.defineTrait('species/dragonborn/ancestry/black', {
  name: 'Black (Acid)',
  description: 'Your Breath Weapon deals **Acid** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(AcidBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Acid** damage.'),
  ],
})

export const BlueAncestry = Traits.defineTrait('species/dragonborn/ancestry/blue', {
  name: 'Blue (Lightning)',
  description: 'Your Breath Weapon deals **Lightning** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(LightningBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Lightning** damage.'),
  ],
})

export const BrassAncestry = Traits.defineTrait('species/dragonborn/ancestry/brass', {
  name: 'Brass (Fire)',
  description: 'Your Breath Weapon deals **Fire** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(FireBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Fire** damage.'),
  ],
})

export const BronzeAncestry = Traits.defineTrait('species/dragonborn/ancestry/bronze', {
  name: 'Bronze (Lightning)',
  description: 'Your Breath Weapon deals **Lightning** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(LightningBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Lightning** damage.'),
  ],
})

export const CopperAncestry = Traits.defineTrait('species/dragonborn/ancestry/copper', {
  name: 'Copper (Acid)',
  description: 'Your Breath Weapon deals **Acid** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(AcidBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Acid** damage.'),
  ],
})

export const GoldAncestry = Traits.defineTrait('species/dragonborn/ancestry/gold', {
  name: 'Gold (Fire)',
  description: 'Your Breath Weapon deals **Fire** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(FireBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Fire** damage.'),
  ],
})

export const GreenAncestry = Traits.defineTrait('species/dragonborn/ancestry/green', {
  name: 'Green (Poison)',
  description: 'Your Breath Weapon deals **Poison** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(PoisonBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Poison** damage.'),
  ],
})

export const RedAncestry = Traits.defineTrait('species/dragonborn/ancestry/red', {
  name: 'Red (Fire)',
  description: 'Your Breath Weapon deals **Fire** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(FireBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Fire** damage.'),
  ],
})

export const SilverAncestry = Traits.defineTrait('species/dragonborn/ancestry/silver', {
  name: 'Silver (Cold)',
  description: 'Your Breath Weapon deals **Cold** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(ColdBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Cold** damage.'),
  ],
})

export const WhiteAncestry = Traits.defineTrait('species/dragonborn/ancestry/white', {
  name: 'White (Cold)',
  description: 'Your Breath Weapon deals **Cold** damage.',
  tags: [DraconicAncestry],
  effects: [
    CharacterEffects.gainAbility(ColdBreathWeapon),
    CharacterEffects.descriptive('**Damage Resistance:** You have Resistance to **Cold** damage.'),
  ],
})

export const Dragonborn = Traits.defineTrait('species/dragonborn', {
  name: 'Dragonborn',
  description:
    'Scaly, horned people who look like wingless, bipedal dragons. The dragon you descend from sets the damage type of your Breath Weapon and your Resistance.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 5–7 feet tall) · **Speed:** 30 feet\n\n**Traits:** Draconic Ancestry, Breath Weapon, Damage Resistance, Darkvision (60 feet), Draconic Flight (level 5)',
  tags: [Species],
  effects: [
    CharacterEffects.gainTrait(Medium),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainCharacterOption(SelectDraconicAncestry),
  ],
})

export const DraconicFlight = Abilities.defineAbility('species/dragonborn/draconic-flight', {
  name: 'Draconic Flight',
  prerequisites: [Traits.traitPrerequisite(Dragonborn), Expressions.greaterThanOrEqual(CharacterValues.Level, 5)],
  resource: oncePerLongRest,
  costs: bonusActionUse,
  actions: [
    Actions.action({
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Draconic Flight', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive(
                'Spectral wings of the same energy as your Breath Weapon give you a **Fly Speed** equal to your Speed. They vanish early if you retract them (no action required) or have the Incapacitated condition.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Dwarf

export const DwarvenToughness = Traits.defineTrait('species/dwarf/dwarven-toughness', {
  name: 'Dwarven Toughness',
  effects: [CharacterEffects.modifyCharacteristic(HitPoints, Attributes.modifier(Patches.sum(CharacterValues.Level)))],
})

export const Dwarf = Traits.defineTrait('species/dwarf', {
  name: 'Dwarf',
  description:
    'Squat and often bearded folk raised from the earth, resilient as the mountains, with an affinity for stone, metal, and life underground.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 4–5 feet tall) · **Speed:** 30 feet\n\n**Traits:** Darkvision (120 feet), Dwarven Resilience, Dwarven Toughness, Stonecunning',
  tags: [Species],
  effects: [CharacterEffects.gainTrait(Medium), CharacterEffects.gainAbility(FarDarkvision), CharacterEffects.gainTrait(DwarvenToughness)],
})

export const DwarvenResilience = Abilities.defineAbility('species/dwarf/dwarven-resilience', {
  name: 'Dwarven Resilience',
  prerequisites: [Traits.traitPrerequisite(Dwarf)],
  effects: [
    CharacterEffects.descriptive('You have Resistance to **Poison** damage.'),
    CharacterEffects.descriptive('You have **Advantage** on saving throws you make to avoid or end the Poisoned condition.'),
  ],
})

export const Stonecunning = Abilities.defineAbility('species/dwarf/stonecunning', {
  name: 'Stonecunning',
  prerequisites: [Traits.traitPrerequisite(Dwarf)],
  resource: proficiencyBonusPerLongRest,
  costs: bonusActionUse,
  actions: [
    Actions.action({
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Stonecunning', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive(
                'You have **Tremorsense** with a range of 60 feet. You must be on or touching a stone surface, natural or worked, to use it.'
              ),
            ],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Elf

export const ElvenLineage = Tags.defineTraitTag('species/elf/lineage', { name: 'Elven Lineage' })

export const SelectElvenLineage = CharacterOptions.selectTraitOption('species/elf/select-lineage', {
  name: 'Elven Lineage',
  filter: { tags: [ElvenLineage] },
})

export const DrowLevel3Spell = ResourcePools.defineResourcePool('species/elf/drow/level-3-spell', {
  name: 'Faerie Fire (Drow)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const DrowLevel5Spell = ResourcePools.defineResourcePool('species/elf/drow/level-5-spell', {
  name: 'Darkness (Drow)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const Drow = Traits.defineTrait('species/elf/drow', {
  name: 'Drow',
  description:
    'Elves shaped by the magic of the Underdark. The range of your Darkvision increases to 120 feet, and you know the **Dancing Lights** cantrip.\n\nYou always have **Faerie Fire** prepared from character level 3, and **Darkness** from level 5. You can cast each once per Long Rest without a spell slot.',
  tags: [ElvenLineage],
  effects: [
    CharacterEffects.modifyAbility(
      Darkvision,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          effects: Patches.set([
            CharacterEffects.descriptive(
              'You can see in Dim Light within **120 feet** of you as if it were Bright Light, and in Darkness as if it were Dim Light. You discern colors in that Darkness only as shades of gray.'
            ),
          ]),
        })
      )
    ),
    CharacterEffects.gainAbility(Spells.DancingLights),
    CharacterEffects.progression(CharacterValues.Level, {
      3: [
        CharacterEffects.gainAbility(Spells.FaerieFire),
        CharacterEffects.gainResourcePool(DrowLevel3Spell),
        CharacterEffects.modifyAbility(
          Spells.FaerieFire,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Faerie Fire without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: DrowLevel3Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
      5: [
        CharacterEffects.gainAbility(Spells.Darkness),
        CharacterEffects.gainResourcePool(DrowLevel5Spell),
        CharacterEffects.modifyAbility(
          Spells.Darkness,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Darkness without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: DrowLevel5Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
    }),
  ],
})

// An option, although it can change on a Long Rest: granting every Wizard cantrip to a loadout would hide them from a Sorcerer's or Warlock's own options
export const SelectHighElfCantrip = CharacterOptions.selectAbilityOption('species/elf/high-elf/select-cantrip', {
  name: 'High Elf Cantrip',
  filter: {
    tags: [Spells.Spell, [Spells.Cantrip], [Wizard]],
  },
  loadout: null,
})

export const HighElfLevel3Spell = ResourcePools.defineResourcePool('species/elf/high-elf/level-3-spell', {
  name: 'Detect Magic (High Elf)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const HighElfLevel5Spell = ResourcePools.defineResourcePool('species/elf/high-elf/level-5-spell', {
  name: 'Misty Step (High Elf)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const HighElf = Traits.defineTrait('species/elf/high-elf', {
  name: 'High Elf',
  description:
    'Elves infused with the magic of crossings between the Feywild and the Material Plane. You know a Wizard cantrip, **Prestidigitation** to begin with. Whenever you finish a Long Rest, you can replace it with a different Wizard cantrip.\n\nYou always have **Detect Magic** prepared from character level 3, and **Misty Step** from level 5. You can cast each once per Long Rest without a spell slot.',
  tags: [ElvenLineage],
  effects: [
    CharacterEffects.gainCharacterOption(SelectHighElfCantrip),
    CharacterEffects.progression(CharacterValues.Level, {
      3: [
        CharacterEffects.gainAbility(Spells.DetectMagic),
        CharacterEffects.gainResourcePool(HighElfLevel3Spell),
        CharacterEffects.modifyAbility(
          Spells.DetectMagic,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Detect Magic without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: HighElfLevel3Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
      5: [
        CharacterEffects.gainAbility(Spells.MistyStep),
        CharacterEffects.gainResourcePool(HighElfLevel5Spell),
        CharacterEffects.modifyAbility(
          Spells.MistyStep,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Misty Step without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.BonusActions,
                    },
                    {
                      cost: 1,
                      resource: HighElfLevel5Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
    }),
  ],
})

export const WoodElfLevel3Spell = ResourcePools.defineResourcePool('species/elf/wood-elf/level-3-spell', {
  name: 'Longstrider (Wood Elf)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const WoodElfLevel5Spell = ResourcePools.defineResourcePool('species/elf/wood-elf/level-5-spell', {
  name: 'Pass without Trace (Wood Elf)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const WoodElf = Traits.defineTrait('species/elf/wood-elf', {
  name: 'Wood Elf',
  description:
    'Elves who carry the magic of primeval forests within themselves. Your Speed increases to 35 feet, and you know the **Druidcraft** cantrip.\n\nYou always have **Longstrider** prepared from character level 3, and **Pass without Trace** from level 5. You can cast each once per Long Rest without a spell slot.',
  tags: [ElvenLineage],
  effects: [
    CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Spells.Druidcraft),
    CharacterEffects.progression(CharacterValues.Level, {
      3: [
        CharacterEffects.gainAbility(Spells.Longstrider),
        CharacterEffects.gainResourcePool(WoodElfLevel3Spell),
        CharacterEffects.modifyAbility(
          Spells.Longstrider,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Longstrider without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: WoodElfLevel3Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
      5: [
        CharacterEffects.gainAbility(Spells.PassWithoutTrace),
        CharacterEffects.gainResourcePool(WoodElfLevel5Spell),
        CharacterEffects.modifyAbility(
          Spells.PassWithoutTrace,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Pass without Trace without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: WoodElfLevel5Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
    }),
  ],
})

export const SelectKeenSensesProficiency = CharacterOptions.selectTraitOption('species/elf/select-keen-senses-proficiency', {
  name: 'Keen Senses',
  filter: { specificOptions: [SkillProficiencies.Insight, SkillProficiencies.Perception, SkillProficiencies.Survival] },
})

export const Elf = Traits.defineTrait('species/elf', {
  name: 'Elf',
  description:
    'Long-lived, pointy-eared people of Feywild descent, changed over millennia by the magic of the places they settled.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 5–6 feet tall) · **Speed:** 30 feet\n\n**Traits:** Darkvision (60 feet), Elven Lineage, Fey Ancestry, Keen Senses (Insight, Perception, or Survival), Trance',
  tags: [Species],
  effects: [
    CharacterEffects.gainTrait(Medium),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainCharacterOption(SelectElvenLineage),
    CharacterEffects.gainCharacterOption(SelectSpellcastingAbility),
    CharacterEffects.gainCharacterOption(SelectKeenSensesProficiency),
  ],
})

export const FeyAncestry = Abilities.defineAbility('species/elf/fey-ancestry', {
  name: 'Fey Ancestry',
  prerequisites: [Traits.traitPrerequisite(Elf)],
  effects: [CharacterEffects.descriptive('You have **Advantage** on saving throws you make to avoid or end the Charmed condition.')],
})

export const Trance = Abilities.defineAbility('species/elf/trance', {
  name: 'Trance',
  prerequisites: [Traits.traitPrerequisite(Elf)],
  effects: [
    CharacterEffects.descriptive("You don't need to sleep, and magic can't put you to sleep."),
    CharacterEffects.descriptive(
      'You can finish a Long Rest in **4 hours** if you spend them in a trancelike meditation. You stay conscious during it.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Gnome

export const GnomishLineage = Tags.defineTraitTag('species/gnome/lineage', { name: 'Gnomish Lineage' })

export const SelectGnomishLineage = CharacterOptions.selectTraitOption('species/gnome/select-lineage', {
  name: 'Gnomish Lineage',
  filter: { tags: [GnomishLineage] },
})

export const ForestGnomeSpeakWithAnimals = ResourcePools.defineResourcePool('species/gnome/speak-with-animals', {
  name: 'Speak with Animals (Forest Gnome)',
  size: ProficiencyBonus.variable,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const ForestGnome = Traits.defineTrait('species/gnome/forest-gnome', {
  name: 'Forest Gnome',
  description:
    'You know the **Minor Illusion** cantrip. You always have **Speak with Animals** prepared, and can cast it without a spell slot a number of times equal to your Proficiency Bonus per Long Rest.',
  tags: [GnomishLineage],
  effects: [
    CharacterEffects.gainAbility(Spells.MinorIllusion),
    CharacterEffects.gainAbility(Spells.SpeakWithAnimals),
    CharacterEffects.gainResourcePool(ForestGnomeSpeakWithAnimals),
    CharacterEffects.modifyAbility(
      Spells.SpeakWithAnimals,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Speak with Animals without a Spell Slot',
              description:
                'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
              class: 'Action',
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
                {
                  cost: 1,
                  resource: ForestGnomeSpeakWithAnimals,
                },
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const ClockworkDevice = Abilities.defineAbility('species/gnome/clockwork-device', {
  name: 'Clockwork Device',
  universal: false,
  actions: [
    Actions.action({
      name: 'Create Clockwork Device',
      description:
        "You cast Prestidigitation to create a Tiny clockwork device (AC 5, 1 HP), such as a toy, fire starter, or music box. Choose one of the spell's effects when you create it, settling any options within that effect, such as whether it ignites or extinguishes fire. You or another creature can take a **Bonus Action** to touch the device and produce that effect.\n\nYou can have three devices at a time. Each falls apart after 8 hours, or when you dismantle it with a touch as a **Utilize** action.",
      class: ActionClass.Activity,
      annotation: '10 minutes',
    }),
  ],
})

export const RockGnome = Traits.defineTrait('species/gnome/rock-gnome', {
  name: 'Rock Gnome',
  description: 'You know the **Mending** and **Prestidigitation** cantrips, and can create tiny clockwork devices with the latter.',
  tags: [GnomishLineage],
  effects: [
    CharacterEffects.gainAbility(Spells.Mending),
    CharacterEffects.gainAbility(Spells.Prestidigitation),
    CharacterEffects.gainAbility(ClockworkDevice),
  ],
})

export const Gnome = Traits.defineTrait('species/gnome', {
  name: 'Gnome',
  description:
    'Petite, clever folk with big eyes and pointed ears, created by gods of invention, illusions, and life underground.\n\n**Creature Type:** Humanoid · **Size:** Small (about 3–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Darkvision (60 feet), Gnomish Cunning, Gnomish Lineage',
  tags: [Species],
  effects: [
    CharacterEffects.gainTrait(Small),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainCharacterOption(SelectGnomishLineage),
    CharacterEffects.gainCharacterOption(SelectSpellcastingAbility),
  ],
})

export const GnomishCunning = Abilities.defineAbility('species/gnome/gnomish-cunning', {
  name: 'Gnomish Cunning',
  prerequisites: [Traits.traitPrerequisite(Gnome)],
  effects: [CharacterEffects.descriptive('You have **Advantage** on Intelligence, Wisdom, and Charisma saving throws.')],
})

// ---------------------------------------------------------------------------------------------------------------------
// Goliath

export const GiantAncestry = Tags.defineTraitTag('species/goliath/ancestry', { name: 'Giant Ancestry' })

export const SelectGiantAncestry = CharacterOptions.selectTraitOption('species/goliath/select-ancestry', {
  name: 'Giant Ancestry',
  filter: { tags: [GiantAncestry] },
})

const onDamagingHit = { event: TriggerEvent.HitsWithAttack, requirement: 'The attack deals damage to the target.' }

export const CloudsJaunt = Abilities.defineAbility('species/goliath/clouds-jaunt', {
  name: "Cloud's Jaunt",
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: bonusActionUse,
  actions: [
    Actions.action({
      description: 'You must be able to see the unoccupied space you teleport to.',
      class: ActionClass.Action,
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 30)])],
    }),
  ],
})

export const FiresBurn = Abilities.defineAbility('species/goliath/fires-burn', {
  name: "Fire's Burn",
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: onDamagingHit,
      effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(1, 10), Fire)])],
    }),
  ],
})

export const FrostsChill = Abilities.defineAbility('species/goliath/frosts-chill', {
  name: "Frost's Chill",
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: onDamagingHit,
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.damage(RandomExpressions.dice(1, 6), Cold),
          Actions.condition('Chilled', {
            duration: Spells.untilStartOfYourNextTurn,
            effects: [Actions.bonus(MovementSpeed, -10)],
          }),
        ]),
      ],
    }),
  ],
})

export const HillsTumble = Abilities.defineAbility('species/goliath/hills-tumble', {
  name: "Hill's Tumble",
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.HitsWithAttack, requirement: 'The target is a Large or smaller creature, and the attack deals damage to it.' },
      effects: [Actions.on(ActionRole.Object, [Actions.condition(Prone)])],
    }),
  ],
})

export const StonesEndurance = Abilities.defineAbility('species/goliath/stones-endurance', {
  name: "Stone's Endurance",
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: reactionUse,
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TakesDamage,
      },
      effects: [
        Actions.modify(ModifyTarget.Damage, Actions.negative(NumericExpressions.sum([RandomExpressions.dice(1, 12), ConstitutionModifier.variable]))),
      ],
    }),
  ],
})

export const StormsThunder = Abilities.defineAbility('species/goliath/storms-thunder', {
  name: "Storm's Thunder",
  universal: false,
  resource: proficiencyBonusPerLongRest,
  costs: reactionUse,
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.TakesDamage,
        requirement: 'A creature within 60 feet of you dealt the damage.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(RandomExpressions.dice(1, 8), Thunder)])],
    }),
  ],
})

export const CloudGiantAncestry = Traits.defineTrait('species/goliath/ancestry/cloud', {
  name: 'Cloud Giant',
  description: "**Cloud's Jaunt:** teleport up to 30 feet as a Bonus Action.",
  tags: [GiantAncestry],
  effects: [CharacterEffects.gainAbility(CloudsJaunt)],
})

export const FireGiantAncestry = Traits.defineTrait('species/goliath/ancestry/fire', {
  name: 'Fire Giant',
  description: "**Fire's Burn:** deal extra Fire damage when you hit.",
  tags: [GiantAncestry],
  effects: [CharacterEffects.gainAbility(FiresBurn)],
})

export const FrostGiantAncestry = Traits.defineTrait('species/goliath/ancestry/frost', {
  name: 'Frost Giant',
  description: "**Frost's Chill:** deal extra Cold damage and slow the target when you hit.",
  tags: [GiantAncestry],
  effects: [CharacterEffects.gainAbility(FrostsChill)],
})

export const HillGiantAncestry = Traits.defineTrait('species/goliath/ancestry/hill', {
  name: 'Hill Giant',
  description: "**Hill's Tumble:** knock a Large or smaller creature Prone when you hit it.",
  tags: [GiantAncestry],
  effects: [CharacterEffects.gainAbility(HillsTumble)],
})

export const StoneGiantAncestry = Traits.defineTrait('species/goliath/ancestry/stone', {
  name: 'Stone Giant',
  description: "**Stone's Endurance:** reduce damage you take as a Reaction.",
  tags: [GiantAncestry],
  effects: [CharacterEffects.gainAbility(StonesEndurance)],
})

export const StormGiantAncestry = Traits.defineTrait('species/goliath/ancestry/storm', {
  name: 'Storm Giant',
  description: "**Storm's Thunder:** deal Thunder damage to a creature that damages you, as a Reaction.",
  tags: [GiantAncestry],
  effects: [CharacterEffects.gainAbility(StormsThunder)],
})

export const Goliath = Traits.defineTrait('species/goliath', {
  name: 'Goliath',
  description:
    'Towering descendants of giants, each bearing a supernatural boon from their ancestors.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 7–8 feet tall) · **Speed:** 35 feet\n\n**Traits:** Giant Ancestry, Large Form (level 5), Powerful Build',
  tags: [Species],
  effects: [
    CharacterEffects.gainTrait(Medium),
    CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainCharacterOption(SelectGiantAncestry),
  ],
})

export const LargeForm = Abilities.defineAbility('species/goliath/large-form', {
  name: 'Large Form',
  prerequisites: [Traits.traitPrerequisite(Goliath), Expressions.greaterThanOrEqual(CharacterValues.Level, 5)],
  resource: oncePerLongRest,
  costs: bonusActionUse,
  actions: [
    Actions.action({
      description: 'You need to be in a big enough space. You can end the transformation early (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Large Form', {
            duration: ActionDurations.minutes(10),
            effects: [
              CharacterEffects.descriptive('Your size is **Large**, and you have **Advantage** on Strength checks.'),
              Actions.bonus(MovementSpeed, 10),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const PowerfulBuild = Abilities.defineAbility('species/goliath/powerful-build', {
  name: 'Powerful Build',
  prerequisites: [Traits.traitPrerequisite(Goliath)],
  effects: [
    CharacterEffects.descriptive('You have **Advantage** on any saving throw you make to end the Grappled condition.'),
    CharacterEffects.descriptive('You count as one size larger when determining your carrying capacity.'),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Halfling

export const Halfling = Traits.defineTrait('species/halfling', {
  name: 'Halfling',
  description:
    'Small folk who value home and hearth, blessed with bravery and uncanny luck.\n\n**Creature Type:** Humanoid · **Size:** Small (about 2–3 feet tall) · **Speed:** 30 feet\n\n**Traits:** Brave, Halfling Nimbleness, Luck, Naturally Stealthy',
  tags: [Species],
  effects: [CharacterEffects.gainTrait(Small)],
})

export const Brave = Abilities.defineAbility('species/halfling/brave', {
  name: 'Brave',
  prerequisites: [Traits.traitPrerequisite(Halfling)],
  effects: [CharacterEffects.descriptive('You have **Advantage** on saving throws you make to avoid or end the Frightened condition.')],
})

export const HalflingNimbleness = Abilities.defineAbility('species/halfling/halfling-nimbleness', {
  name: 'Halfling Nimbleness',
  prerequisites: [Traits.traitPrerequisite(Halfling)],
  effects: [CharacterEffects.descriptive("You can move through the space of any creature that is a size larger than you, but you can't stop there.")],
})

export const Luck = Abilities.defineAbility('species/halfling/luck', {
  name: 'Luck',
  prerequisites: [Traits.traitPrerequisite(Halfling)],
  effects: [CharacterEffects.descriptive('When you roll a **1** on the d20 of a D20 Test, you can reroll the die, and you must use the new roll.')],
})

export const NaturallyStealthy = Abilities.defineAbility('species/halfling/naturally-stealthy', {
  name: 'Naturally Stealthy',
  prerequisites: [Traits.traitPrerequisite(Halfling)],
  effects: [
    CharacterEffects.descriptive('You can take the **Hide** action even when only a creature at least one size larger than you obscures you.'),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Human

export const SelectSkillfulProficiency = CharacterOptions.selectTraitOption('species/human/select-skillful-proficiency', {
  name: 'Skillful',
  filter: {
    tags: [SkillProficiencies.SkillProficiency],
  },
})

export const Human = Traits.defineTrait('species/human', {
  name: 'Human',
  description:
    'The most widespread and varied of peoples, ambitious and resourceful in the years they are given.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 4–7 feet tall) or Small (about 2–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Resourceful, Skillful (one skill), Versatile (one Origin feat; Skilled is recommended)',
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainCharacterOption(SelectSkillfulProficiency),
    CharacterEffects.gainCharacterOption(SelectOriginFeat),
  ],
})

export const Resourceful = Abilities.defineAbility('species/human/resourceful', {
  name: 'Resourceful',
  prerequisites: [Traits.traitPrerequisite(Human)],
  effects: [CharacterEffects.descriptive('You gain **Heroic Inspiration** whenever you finish a Long Rest.')],
})

// ---------------------------------------------------------------------------------------------------------------------
// Orc

export const Orc = Traits.defineTrait('species/orc', {
  name: 'Orc',
  description:
    'Tall, broad wanderers gifted with endurance, determination, and sight in the dark.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 6–7 feet tall) · **Speed:** 30 feet\n\n**Traits:** Adrenaline Rush, Darkvision (120 feet), Relentless Endurance',
  tags: [Species],
  effects: [CharacterEffects.gainTrait(Medium), CharacterEffects.gainAbility(FarDarkvision)],
})

export const AdrenalineRush = Abilities.defineAbility('species/orc/adrenaline-rush', {
  name: 'Adrenaline Rush',
  prerequisites: [Traits.traitPrerequisite(Orc)],
  resource: {
    size: ProficiencyBonus.variable,
    refresh: [
      { period: GameTimeUnit.ShortRest, amount: RelativeAmount.All },
      { period: GameTimeUnit.LongRest, amount: RelativeAmount.All },
    ],
  },
  costs: bonusActionUse,
  actions: [
    Actions.action({
      description: 'You take the Dash action.',
      class: ActionClass.Action,
      effects: [Actions.on(ActionRole.Self, [Actions.gainResource(TemporaryHitPointResourcePool, ProficiencyBonus.variable)])],
    }),
  ],
})

export const RelentlessEndurance = Abilities.defineAbility('species/orc/relentless-endurance', {
  name: 'Relentless Endurance',
  prerequisites: [Traits.traitPrerequisite(Orc)],
  resource: oncePerLongRest,
  costs: [{ cost: 1 }],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: { event: TriggerEvent.TakesDamage, requirement: 'You are reduced to 0 Hit Points but not killed outright.' },
      effects: [Actions.descriptive('You drop to 1 Hit Point instead.')],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Tiefling

export const FiendishLegacy = Tags.defineTraitTag('species/tiefling/legacy', { name: 'Fiendish Legacy' })

export const SelectFiendishLegacy = CharacterOptions.selectTraitOption('species/tiefling/select-legacy', {
  name: 'Fiendish Legacy',
  filter: { tags: [FiendishLegacy] },
})

export const AbyssalLevel3Spell = ResourcePools.defineResourcePool('species/tiefling/abyssal/level-3-spell', {
  name: 'Ray of Sickness (Abyssal)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const AbyssalLevel5Spell = ResourcePools.defineResourcePool('species/tiefling/abyssal/level-5-spell', {
  name: 'Hold Person (Abyssal)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const Abyssal = Traits.defineTrait('species/tiefling/abyssal', {
  name: 'Abyssal',
  description:
    'You are tied to the Abyss, Pandemonium, or Carceri, most often by the blood of demons. You know the **Poison Spray** cantrip.\n\nYou always have **Ray of Sickness** prepared from character level 3, and **Hold Person** from level 5. You can cast each once per Long Rest without a spell slot.',
  tags: [FiendishLegacy],
  effects: [
    CharacterEffects.descriptive('You have Resistance to **Poison** damage.'),
    CharacterEffects.gainAbility(Spells.PoisonSpray),
    CharacterEffects.progression(CharacterValues.Level, {
      3: [
        CharacterEffects.gainAbility(Spells.RayOfSickness),
        CharacterEffects.gainResourcePool(AbyssalLevel3Spell),
        CharacterEffects.modifyAbility(
          Spells.RayOfSickness,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Ray of Sickness without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: AbyssalLevel3Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
      5: [
        CharacterEffects.gainAbility(Spells.HoldPerson),
        CharacterEffects.gainResourcePool(AbyssalLevel5Spell),
        CharacterEffects.modifyAbility(
          Spells.HoldPerson,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Hold Person without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: AbyssalLevel5Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
    }),
  ],
})

export const ChthonicLevel3Spell = ResourcePools.defineResourcePool('species/tiefling/chthonic/level-3-spell', {
  name: 'False Life (Chthonic)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const ChthonicLevel5Spell = ResourcePools.defineResourcePool('species/tiefling/chthonic/level-5-spell', {
  name: 'Ray of Enfeeblement (Chthonic)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const Chthonic = Traits.defineTrait('species/tiefling/chthonic', {
  name: 'Chthonic',
  description:
    'You are tied to Carceri, Gehenna, or Hades, perhaps through a night hag, a yugoloth, or a succubus. You know the **Chill Touch** cantrip.\n\nYou always have **False Life** prepared from character level 3, and **Ray of Enfeeblement** from level 5. You can cast each once per Long Rest without a spell slot.',
  tags: [FiendishLegacy],
  effects: [
    CharacterEffects.descriptive('You have Resistance to **Necrotic** damage.'),
    CharacterEffects.gainAbility(Spells.ChillTouch),
    CharacterEffects.progression(CharacterValues.Level, {
      3: [
        CharacterEffects.gainAbility(Spells.FalseLife),
        CharacterEffects.gainResourcePool(ChthonicLevel3Spell),
        CharacterEffects.modifyAbility(
          Spells.FalseLife,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'False Life without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: ChthonicLevel3Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
      5: [
        CharacterEffects.gainAbility(Spells.RayOfEnfeeblement),
        CharacterEffects.gainResourcePool(ChthonicLevel5Spell),
        CharacterEffects.modifyAbility(
          Spells.RayOfEnfeeblement,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Ray of Enfeeblement without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: ChthonicLevel5Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
    }),
  ],
})

export const InfernalLevel3Spell = ResourcePools.defineResourcePool('species/tiefling/infernal/level-3-spell', {
  name: 'Hellish Rebuke (Infernal)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const InfernalLevel5Spell = ResourcePools.defineResourcePool('species/tiefling/infernal/level-5-spell', {
  name: 'Darkness (Infernal)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const Infernal = Traits.defineTrait('species/tiefling/infernal', {
  name: 'Infernal',
  description:
    'You are tied to Gehenna, the Nine Hells, or Acheron, most often by the blood of devils. You know the **Fire Bolt** cantrip.\n\nYou always have **Hellish Rebuke** prepared from character level 3, and **Darkness** from level 5. You can cast each once per Long Rest without a spell slot.',
  tags: [FiendishLegacy],
  effects: [
    CharacterEffects.descriptive('You have Resistance to **Fire** damage.'),
    CharacterEffects.gainAbility(Spells.FireBolt),
    CharacterEffects.progression(CharacterValues.Level, {
      3: [
        CharacterEffects.gainAbility(Spells.HellishRebuke),
        CharacterEffects.gainResourcePool(InfernalLevel3Spell),
        CharacterEffects.modifyAbility(
          Spells.HellishRebuke,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Hellish Rebuke without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Reaction',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Reactions,
                    },
                    {
                      cost: 1,
                      resource: InfernalLevel3Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
      5: [
        CharacterEffects.gainAbility(Spells.Darkness),
        CharacterEffects.gainResourcePool(InfernalLevel5Spell),
        CharacterEffects.modifyAbility(
          Spells.Darkness,
          Attributes.modifier(
            Patches.patch<AbilityPatchProps>({
              actions: Patches.concatenate([
                Actions.action({
                  name: 'Darkness without a Spell Slot',
                  description:
                    'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
                  class: 'Action',
                  costs: [
                    {
                      cost: 1,
                      resource: ActionEconomy.Actions,
                    },
                    {
                      cost: 1,
                      resource: InfernalLevel5Spell,
                    },
                  ],
                }),
              ]),
            })
          )
        ),
      ],
    }),
  ],
})

export const OtherworldlyPresence = Traits.defineTrait('species/tiefling/otherworldly-presence', {
  name: 'Otherworldly Presence',
  description: 'You know the **Thaumaturgy** cantrip, which uses the same spellcasting ability as your Fiendish Legacy.',
  effects: [CharacterEffects.gainAbility(Spells.Thaumaturgy)],
})

export const Tiefling = Traits.defineTrait('species/tiefling', {
  name: 'Tiefling',
  description:
    'Mortals linked by blood to a devil, a demon, or some other Fiend, whose legacy brings power but no hold on their moral outlook.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 4–7 feet tall) or Small (about 3–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Darkvision (60 feet), Fiendish Legacy, Otherworldly Presence',
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainCharacterOption(SelectFiendishLegacy),
    CharacterEffects.gainCharacterOption(SelectSpellcastingAbility),
    CharacterEffects.gainTrait(OtherworldlyPresence),
  ],
})

export const AllSpeciesEntities = [
  Species,
  Small,
  Medium,
  Darkvision,
  FarDarkvision,
  IntelligenceSpellcasting,
  WisdomSpellcasting,
  CharismaSpellcasting,
  Aasimar,
  CelestialResistance,
  HealingHands,
  LightBearer,
  CelestialRevelation,
  Dragonborn,
  DraconicAncestry,
  BlackAncestry,
  BlueAncestry,
  BrassAncestry,
  BronzeAncestry,
  CopperAncestry,
  GoldAncestry,
  GreenAncestry,
  RedAncestry,
  SilverAncestry,
  WhiteAncestry,
  AcidBreathWeapon,
  ColdBreathWeapon,
  FireBreathWeapon,
  LightningBreathWeapon,
  PoisonBreathWeapon,
  DraconicFlight,
  Dwarf,
  DwarvenResilience,
  DwarvenToughness,
  Stonecunning,
  Elf,
  ElvenLineage,
  Drow,
  DrowLevel3Spell,
  DrowLevel5Spell,
  HighElf,
  HighElfLevel3Spell,
  HighElfLevel5Spell,
  WoodElf,
  WoodElfLevel3Spell,
  WoodElfLevel5Spell,
  FeyAncestry,
  Trance,
  Gnome,
  GnomishCunning,
  GnomishLineage,
  ForestGnome,
  ForestGnomeSpeakWithAnimals,
  RockGnome,
  ClockworkDevice,
  Goliath,
  GiantAncestry,
  CloudGiantAncestry,
  FireGiantAncestry,
  FrostGiantAncestry,
  HillGiantAncestry,
  StoneGiantAncestry,
  StormGiantAncestry,
  CloudsJaunt,
  FiresBurn,
  FrostsChill,
  HillsTumble,
  StonesEndurance,
  StormsThunder,
  LargeForm,
  PowerfulBuild,
  Halfling,
  Brave,
  HalflingNimbleness,
  Luck,
  NaturallyStealthy,
  Human,
  Resourceful,
  Orc,
  AdrenalineRush,
  RelentlessEndurance,
  Tiefling,
  FiendishLegacy,
  Abyssal,
  AbyssalLevel3Spell,
  AbyssalLevel5Spell,
  Chthonic,
  ChthonicLevel3Spell,
  ChthonicLevel5Spell,
  Infernal,
  InfernalLevel3Spell,
  InfernalLevel5Spell,
  OtherworldlyPresence,
]
