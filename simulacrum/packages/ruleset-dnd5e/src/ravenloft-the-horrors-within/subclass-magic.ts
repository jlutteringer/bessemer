import { Abilities, ActionDurations, Actions, CharacterEffects, Creatures, Loadout, Traits, Attributes } from '@simulacrum/ruleset'
import { Maths, Patches } from '@bessemer/cornerstone'
import { Expression, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRelation, ActionRole, MovementType, TriggerEvent, TurnBoundary, TestDamage } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { DamageType } from '@simulacrum/ruleset/damage'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { Melee } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import * as Bard from '@simulacrum/ruleset-dnd5e/class/class-bard'
import * as Cleric from '@simulacrum/ruleset-dnd5e/class/class-cleric'
import * as Sorcerer from '@simulacrum/ruleset-dnd5e/class/class-sorcerer'
import * as Warlock from '@simulacrum/ruleset-dnd5e/class/class-warlock'
import { Blinded, Charmed, Deafened, Frightened, Invisible, Paralyzed, Poisoned, Prone, Stunned } from '@simulacrum/ruleset-dnd5e/condition'
import { Acid, Fire, Force, Lightning, Necrotic, Psychic, Radiant, Thunder } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Artificer from '@simulacrum/ruleset-dnd5e/eberron-forge-of-the-artificer/class-artificer'
import { TemporaryHitPointResourcePool, HitPointResourcePool } from '@simulacrum/ruleset-dnd5e/resource-pool'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import { AlchemistsSupplies } from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import { SorceryPoints } from '@simulacrum/ruleset-dnd5e/tag/metamagic'
import { FarDarkvision } from '@simulacrum/ruleset-dnd5e/tag/species'
import { PlayingCards } from '@simulacrum/ruleset-dnd5e/tag/tool'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { BonusActions, Reactions } from '@simulacrum/ruleset-dnd5e/action-economy'
import { Concentration } from '@simulacrum/ruleset-dnd5e/duration'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'

const {
  BardLevel,
  CharismaModifier,
  ClericLevel,
  ConstitutionSave,
  DexteritySave,
  IntelligenceModifier,
  StrengthSave,
  WarlockLevel,
  WisdomModifier,
  WisdomSave,
} = PlayerCharacteristics

const oncePerLongRest = {
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
}

const MovingThroughCreatures =
  'You can move through creatures and objects as if they were Difficult Terrain, and take **1d10 Force** damage if you end your turn inside one.'

// ---------------------------------------------------------------------------------------------------------------------
// College of Spirits (Bard)

const inspirationUse = { cost: 1, resource: Bard.BardicInspiration.resource }

const BardicInspirationDie = Expressions.descriptive(
  '1 Bardic Inspiration die',
  NumericExpressions.sum([
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, 0])])]),
        NumericExpressions.multiply([-1, NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -4])])])]),
      ]),
      6
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -4])])]),
        NumericExpressions.multiply([-1, NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -9])])])]),
      ]),
      8
    ),
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -9])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -14])])]),
        ]),
      ]),
      10
    ),
    RandomExpressions.dice(NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([BardLevel.variable, -14])])]), 12),
  ])
) as Expression<number>

export const Channeler = Traits.defineTrait('bard/channeler', {
  name: 'Channeler',
  effects: [
    CharacterEffects.descriptive('**Guiding Whispers:** you know the **Guidance** cantrip, which has a range of **60 feet** when you cast it.'),
    CharacterEffects.gainAbility(Spells.Guidance, null),
    CharacterEffects.modifyAbility(
      Spells.Guidance,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Guidance',
              description: '**Range:** Touch · **Components:** V, S\n\nThe target must be willing. Choose a skill when you cast the spell.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
              ],
              effects: [
                Actions.select({
                  range: 60,
                  targets: Spells.AnyCreature,
                  effects: [
                    Actions.condition('Guidance', {
                      duration: [Concentration, ActionDurations.minutes(1)],
                      effects: [CharacterEffects.descriptive('It adds 1d4 to any ability check using the chosen skill.')],
                    }),
                  ],
                }),
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.descriptive(
      '**Spiritual Focus:** you gain a Gaming Set (playing cards) and proficiency with it. You can use it, a Candle, an Ink Pen, or an Arcane Focus that is a crystal or an orb as a **Spellcasting Focus** for your Bard spells.'
    ),
    CharacterEffects.gainTrait(PlayingCards),
  ],
})

export const SpiritsFromBeyond = Abilities.defineAbility('bard/spirits-from-beyond', {
  name: 'Spirits from Beyond',
  universal: false,
  actions: [
    Actions.action({
      name: 'Channel a Random Spirit',
      description:
        "Roll your Bardic Inspiration die (this doesn't expend it) and channel the spirit with that number: 1. Beloved, 2. Sharpshooter, 3. Avenger, 4. Renegade, 5. Fortune Teller, 6. Wayfarer. It stays with you until you unleash it or finish a Short or Long Rest.",
      class: ActionClass.Free,
      requirement: 'You take a Bonus Action to give a creature a Bardic Inspiration die.',
    }),
    Actions.action({
      name: 'Controlled Channeling',
      description: 'You channel a spirit of your choice, whose number can be no higher than the highest number on your Bardic Inspiration die.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: BonusActions,
        },
        inspirationUse,
      ],
    }),
    Actions.action({
      name: 'Unleash Spirit',
      description: 'You must be able to see the target. The effect is that of one of the spirits you are channeling, which then departs.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      effects: [
        Actions.select({
          range: 30,
          targets: Spells.AnyCreature,
          effects: [
            Actions.choose([
              {
                label: '1. Beloved',
                effects: [Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([BardicInspirationDie, CharismaModifier.variable]))],
              },
              {
                label: '2. Sharpshooter',
                effects: [Actions.damage(NumericExpressions.sum([BardicInspirationDie, CharismaModifier.variable]), Force)],
              },
              {
                label: '3. Avenger',
                effects: [
                  Actions.condition('Avenger', {
                    duration: Spells.untilEndOfYourNextTurn,
                    triggers: [
                      Actions.trigger({
                        event: TriggerEvent.HitByAttack,
                        source: {
                          tags: [Melee],
                        },
                        effects: [Actions.on(ActionRole.Object, [Actions.damage(BardicInspirationDie, Force)])],
                      }),
                    ],
                  }),
                ],
              },
              {
                label: '4. Renegade',
                effects: [Actions.descriptive('It can immediately take a **Reaction** to teleport up to 30 feet to an unoccupied space it can see.')],
              },
              {
                label: '5. Fortune Teller',
                effects: [
                  Actions.condition('Fortune Teller', {
                    duration: Spells.untilStartOfYourNextTurn,
                    effects: [CharacterEffects.descriptive('Advantage on D20 Tests.')],
                  }),
                ],
              },
              {
                label: '6. Wayfarer',
                effects: [
                  Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.sum([BardicInspirationDie, BardLevel.variable])),
                  Actions.descriptive('Its Speed increases by 10 feet while it has these Temporary Hit Points.'),
                ],
              },
            ]),
          ],
        }),
      ],
    }),
  ],
})

export const CollegeOfSpirits = Traits.defineTrait('bard/college-of-spirits', {
  name: 'College of Spirits',
  description: 'Bards who call on **spirits from beyond the grave**, and let them act once more through tales and songs.',
  tags: [Bard.BardSubclass],
  effects: [
    CharacterEffects.gainTrait(Channeler),
    CharacterEffects.gainAbility(SpiritsFromBeyond),
    CharacterEffects.conditional(Traits.traitPrerequisite(Bard.Level5), [
      CharacterEffects.modifyAbility(
        SpiritsFromBeyond,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            actions: Patches.set([
              Actions.action({
                name: 'Channel a Random Spirit',
                description:
                  "Roll your Bardic Inspiration die (this doesn't expend it) and channel the spirit with that number: 1. Beloved, 2. Sharpshooter, 3. Avenger, 4. Renegade, 5. Fortune Teller, 6. Wayfarer, 7. Trickster, 8. Shade. It stays with you until you unleash it or finish a Short or Long Rest.",
                class: ActionClass.Free,
                requirement: 'You take a Bonus Action to give a creature a Bardic Inspiration die.',
              }),
              Actions.action({
                name: 'Controlled Channeling',
                description:
                  'You channel a spirit of your choice, whose number can be no higher than the highest number on your Bardic Inspiration die.',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: BonusActions,
                  },
                  inspirationUse,
                ],
              }),
              Actions.action({
                name: 'Unleash Spirit',
                description: 'You must be able to see the target. The effect is that of one of the spirits you are channeling, which then departs.',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.select({
                    range: 30,
                    targets: Spells.AnyCreature,
                    effects: [
                      Actions.choose([
                        {
                          label: '1. Beloved',
                          effects: [
                            Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([BardicInspirationDie, CharismaModifier.variable])),
                          ],
                        },
                        {
                          label: '2. Sharpshooter',
                          effects: [Actions.damage(NumericExpressions.sum([BardicInspirationDie, CharismaModifier.variable]), Force)],
                        },
                        {
                          label: '3. Avenger',
                          effects: [
                            Actions.condition('Avenger', {
                              duration: Spells.untilEndOfYourNextTurn,
                              triggers: [
                                Actions.trigger({
                                  event: TriggerEvent.HitByAttack,
                                  source: {
                                    tags: [Melee],
                                  },
                                  effects: [Actions.on(ActionRole.Object, [Actions.damage(BardicInspirationDie, Force)])],
                                }),
                              ],
                            }),
                          ],
                        },
                        {
                          label: '4. Renegade',
                          effects: [
                            Actions.descriptive(
                              'It can immediately take a **Reaction** to teleport up to 30 feet to an unoccupied space it can see.'
                            ),
                          ],
                        },
                        {
                          label: '5. Fortune Teller',
                          effects: [
                            Actions.condition('Fortune Teller', {
                              duration: Spells.untilStartOfYourNextTurn,
                              effects: [CharacterEffects.descriptive('Advantage on D20 Tests.')],
                            }),
                          ],
                        },
                        {
                          label: '6. Wayfarer',
                          effects: [
                            Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.sum([BardicInspirationDie, BardLevel.variable])),
                            Actions.descriptive('Its Speed increases by 10 feet while it has these Temporary Hit Points.'),
                          ],
                        },
                        {
                          label: '7. Trickster',
                          effects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: WisdomSave,
                              defenderRolls: true,
                              outcomes: {
                                success: [
                                  Actions.damage(
                                    Expressions.descriptive(
                                      '2 Bardic Inspiration dice',
                                      NumericExpressions.sum([BardicInspirationDie, BardicInspirationDie])
                                    ) as Expression<number>,
                                    Psychic
                                  ),
                                  Actions.condition(Charmed, {
                                    duration: Spells.untilStartOfYourNextTurn,
                                  }),
                                ],
                                failure: [Actions.damage(Actions.half(TestDamage))],
                              },
                            }),
                          ],
                        },
                        {
                          label: '8. Shade',
                          effects: [
                            Actions.condition(Invisible, {
                              duration: [
                                ActionDurations.rounds(1, {
                                  boundary: TurnBoundary.TurnEnd,
                                  of: ActionRole.Bearer,
                                }),
                                ActionDurations.endsOn({
                                  event: TriggerEvent.Attacks,
                                }),
                              ],
                              endEffects: [
                                Actions.select({
                                  from: ActionRole.Bearer,
                                  area: {
                                    type: AreaShape.Sphere,
                                    radius: 5,
                                  },
                                  effects: [
                                    Actions.test({
                                      offense: PlayerCharacteristics.SpellSaveDC,
                                      defense: ConstitutionSave,
                                      defenderRolls: true,
                                      outcomes: {
                                        success: [
                                          Actions.damage(
                                            Expressions.descriptive(
                                              '2 Bardic Inspiration dice',
                                              NumericExpressions.sum([BardicInspirationDie, BardicInspirationDie])
                                            ) as Expression<number>,
                                            Necrotic
                                          ),
                                        ],
                                        failure: [],
                                      },
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            Actions.descriptive('The condition also ends immediately after the target deals damage or casts a spell.'),
                          ],
                        },
                      ]),
                    ],
                  }),
                ],
              }),
            ]),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Bard.Level6), [CharacterEffects.gainAbility(Spells.SpiritGuardians, null)]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Bard.Level10), [
      CharacterEffects.modifyAbility(
        SpiritsFromBeyond,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            actions: Patches.set([
              Actions.action({
                name: 'Channel a Random Spirit',
                description:
                  "Roll your Bardic Inspiration die (this doesn't expend it) and channel the spirit with that number: 1. Beloved, 2. Sharpshooter, 3. Avenger, 4. Renegade, 5. Fortune Teller, 6. Wayfarer, 7. Trickster, 8. Shade, 9. Arsonist, 10. Coward. It stays with you until you unleash it or finish a Short or Long Rest.",
                class: ActionClass.Free,
                requirement: 'You take a Bonus Action to give a creature a Bardic Inspiration die.',
              }),
              Actions.action({
                name: 'Controlled Channeling',
                description:
                  'You channel a spirit of your choice, whose number can be no higher than the highest number on your Bardic Inspiration die.',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: BonusActions,
                  },
                  inspirationUse,
                ],
              }),
              Actions.action({
                name: 'Unleash Spirit',
                description: 'You must be able to see the target. The effect is that of one of the spirits you are channeling, which then departs.',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.select({
                    range: 30,
                    targets: Spells.AnyCreature,
                    effects: [
                      Actions.choose([
                        {
                          label: '1. Beloved',
                          effects: [
                            Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([BardicInspirationDie, CharismaModifier.variable])),
                          ],
                        },
                        {
                          label: '2. Sharpshooter',
                          effects: [Actions.damage(NumericExpressions.sum([BardicInspirationDie, CharismaModifier.variable]), Force)],
                        },
                        {
                          label: '3. Avenger',
                          effects: [
                            Actions.condition('Avenger', {
                              duration: Spells.untilEndOfYourNextTurn,
                              triggers: [
                                Actions.trigger({
                                  event: TriggerEvent.HitByAttack,
                                  source: {
                                    tags: [Melee],
                                  },
                                  effects: [Actions.on(ActionRole.Object, [Actions.damage(BardicInspirationDie, Force)])],
                                }),
                              ],
                            }),
                          ],
                        },
                        {
                          label: '4. Renegade',
                          effects: [
                            Actions.descriptive(
                              'It can immediately take a **Reaction** to teleport up to 30 feet to an unoccupied space it can see.'
                            ),
                          ],
                        },
                        {
                          label: '5. Fortune Teller',
                          effects: [
                            Actions.condition('Fortune Teller', {
                              duration: Spells.untilStartOfYourNextTurn,
                              effects: [CharacterEffects.descriptive('Advantage on D20 Tests.')],
                            }),
                          ],
                        },
                        {
                          label: '6. Wayfarer',
                          effects: [
                            Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.sum([BardicInspirationDie, BardLevel.variable])),
                            Actions.descriptive('Its Speed increases by 10 feet while it has these Temporary Hit Points.'),
                          ],
                        },
                        {
                          label: '7. Trickster',
                          effects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: WisdomSave,
                              defenderRolls: true,
                              outcomes: {
                                success: [
                                  Actions.damage(
                                    Expressions.descriptive(
                                      '2 Bardic Inspiration dice',
                                      NumericExpressions.sum([BardicInspirationDie, BardicInspirationDie])
                                    ) as Expression<number>,
                                    Psychic
                                  ),
                                  Actions.condition(Charmed, {
                                    duration: Spells.untilStartOfYourNextTurn,
                                  }),
                                ],
                                failure: [Actions.damage(Actions.half(TestDamage))],
                              },
                            }),
                          ],
                        },
                        {
                          label: '8. Shade',
                          effects: [
                            Actions.condition(Invisible, {
                              duration: [
                                ActionDurations.rounds(1, {
                                  boundary: TurnBoundary.TurnEnd,
                                  of: ActionRole.Bearer,
                                }),
                                ActionDurations.endsOn({
                                  event: TriggerEvent.Attacks,
                                }),
                              ],
                              endEffects: [
                                Actions.select({
                                  from: ActionRole.Bearer,
                                  area: {
                                    type: AreaShape.Sphere,
                                    radius: 5,
                                  },
                                  effects: [
                                    Actions.test({
                                      offense: PlayerCharacteristics.SpellSaveDC,
                                      defense: ConstitutionSave,
                                      defenderRolls: true,
                                      outcomes: {
                                        success: [
                                          Actions.damage(
                                            Expressions.descriptive(
                                              '2 Bardic Inspiration dice',
                                              NumericExpressions.sum([BardicInspirationDie, BardicInspirationDie])
                                            ) as Expression<number>,
                                            Necrotic
                                          ),
                                        ],
                                        failure: [],
                                      },
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            Actions.descriptive('The condition also ends immediately after the target deals damage or casts a spell.'),
                          ],
                        },
                        {
                          label: '9. Arsonist',
                          effects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: DexteritySave,
                              defenderRolls: true,
                              outcomes: {
                                success: [
                                  Actions.damage(
                                    Expressions.descriptive(
                                      '4 Bardic Inspiration dice',
                                      NumericExpressions.sum(
                                        Array.from(
                                          {
                                            length: 4,
                                          },
                                          () => BardicInspirationDie
                                        )
                                      )
                                    ) as Expression<number>,
                                    Fire
                                  ),
                                ],
                                failure: [Actions.damage(Actions.half(TestDamage))],
                              },
                            }),
                          ],
                        },
                        {
                          label: '10. Coward',
                          effects: [
                            Actions.descriptive('The target is affected along with the creatures you choose around it.'),
                            Actions.select({
                              from: ActionRole.Target,
                              area: {
                                type: AreaShape.Sphere,
                                radius: 30,
                              },
                              targets: [ActionRelation.Enemy],
                              effects: [
                                Actions.test({
                                  offense: PlayerCharacteristics.SpellSaveDC,
                                  defense: WisdomSave,
                                  defenderRolls: true,
                                  outcomes: {
                                    success: [
                                      Actions.condition(Frightened, {
                                        duration: Spells.untilStartOfYourNextTurn,
                                        effects: [
                                          CharacterEffects.descriptive(
                                            'Its Speed is halved (round down), and it can take either an action or a Bonus Action on its turn, not both.'
                                          ),
                                        ],
                                      }),
                                    ],
                                    failure: [],
                                  },
                                }),
                              ],
                            }),
                          ],
                        },
                      ]),
                    ],
                  }),
                ],
              }),
            ]),
          })
        )
      ),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Bard.Level15), [
      CharacterEffects.modifyAbility(
        SpiritsFromBeyond,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            actions: Patches.set([
              Actions.action({
                name: 'Channel a Random Spirit',
                description:
                  "Roll your Bardic Inspiration die (this doesn't expend it) and channel the spirit with that number: 1. Beloved, 2. Sharpshooter, 3. Avenger, 4. Renegade, 5. Fortune Teller, 6. Wayfarer, 7. Trickster, 8. Shade, 9. Arsonist, 10. Coward, 11. Brute, 12. Priest. It stays with you until you unleash it or finish a Short or Long Rest.",
                class: ActionClass.Free,
                requirement: 'You take a Bonus Action to give a creature a Bardic Inspiration die.',
              }),
              Actions.action({
                name: 'Controlled Channeling',
                description:
                  'You channel a spirit of your choice, whose number can be no higher than the highest number on your Bardic Inspiration die.',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: BonusActions,
                  },
                  inspirationUse,
                ],
              }),
              Actions.action({
                name: 'Unleash Spirit',
                description: 'You must be able to see the target. The effect is that of one of the spirits you are channeling, which then departs.',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                effects: [
                  Actions.select({
                    range: 30,
                    targets: Spells.AnyCreature,
                    effects: [
                      Actions.choose([
                        {
                          label: '1. Beloved',
                          effects: [
                            Actions.gainResource(HitPointResourcePool, NumericExpressions.sum([BardicInspirationDie, CharismaModifier.variable])),
                          ],
                        },
                        {
                          label: '2. Sharpshooter',
                          effects: [Actions.damage(NumericExpressions.sum([BardicInspirationDie, CharismaModifier.variable]), Force)],
                        },
                        {
                          label: '3. Avenger',
                          effects: [
                            Actions.condition('Avenger', {
                              duration: Spells.untilEndOfYourNextTurn,
                              triggers: [
                                Actions.trigger({
                                  event: TriggerEvent.HitByAttack,
                                  source: {
                                    tags: [Melee],
                                  },
                                  effects: [Actions.on(ActionRole.Object, [Actions.damage(BardicInspirationDie, Force)])],
                                }),
                              ],
                            }),
                          ],
                        },
                        {
                          label: '4. Renegade',
                          effects: [
                            Actions.descriptive(
                              'It can immediately take a **Reaction** to teleport up to 30 feet to an unoccupied space it can see.'
                            ),
                          ],
                        },
                        {
                          label: '5. Fortune Teller',
                          effects: [
                            Actions.condition('Fortune Teller', {
                              duration: Spells.untilStartOfYourNextTurn,
                              effects: [CharacterEffects.descriptive('Advantage on D20 Tests.')],
                            }),
                          ],
                        },
                        {
                          label: '6. Wayfarer',
                          effects: [
                            Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.sum([BardicInspirationDie, BardLevel.variable])),
                            Actions.descriptive('Its Speed increases by 10 feet while it has these Temporary Hit Points.'),
                          ],
                        },
                        {
                          label: '7. Trickster',
                          effects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: WisdomSave,
                              defenderRolls: true,
                              outcomes: {
                                success: [
                                  Actions.damage(
                                    Expressions.descriptive(
                                      '2 Bardic Inspiration dice',
                                      NumericExpressions.sum([BardicInspirationDie, BardicInspirationDie])
                                    ) as Expression<number>,
                                    Psychic
                                  ),
                                  Actions.condition(Charmed, {
                                    duration: Spells.untilStartOfYourNextTurn,
                                  }),
                                ],
                                failure: [Actions.damage(Actions.half(TestDamage))],
                              },
                            }),
                          ],
                        },
                        {
                          label: '8. Shade',
                          effects: [
                            Actions.condition(Invisible, {
                              duration: [
                                ActionDurations.rounds(1, {
                                  boundary: TurnBoundary.TurnEnd,
                                  of: ActionRole.Bearer,
                                }),
                                ActionDurations.endsOn({
                                  event: TriggerEvent.Attacks,
                                }),
                              ],
                              endEffects: [
                                Actions.select({
                                  from: ActionRole.Bearer,
                                  area: {
                                    type: AreaShape.Sphere,
                                    radius: 5,
                                  },
                                  effects: [
                                    Actions.test({
                                      offense: PlayerCharacteristics.SpellSaveDC,
                                      defense: ConstitutionSave,
                                      defenderRolls: true,
                                      outcomes: {
                                        success: [
                                          Actions.damage(
                                            Expressions.descriptive(
                                              '2 Bardic Inspiration dice',
                                              NumericExpressions.sum([BardicInspirationDie, BardicInspirationDie])
                                            ) as Expression<number>,
                                            Necrotic
                                          ),
                                        ],
                                        failure: [],
                                      },
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            Actions.descriptive('The condition also ends immediately after the target deals damage or casts a spell.'),
                          ],
                        },
                        {
                          label: '9. Arsonist',
                          effects: [
                            Actions.test({
                              offense: PlayerCharacteristics.SpellSaveDC,
                              defense: DexteritySave,
                              defenderRolls: true,
                              outcomes: {
                                success: [
                                  Actions.damage(
                                    Expressions.descriptive(
                                      '4 Bardic Inspiration dice',
                                      NumericExpressions.sum(
                                        Array.from(
                                          {
                                            length: 4,
                                          },
                                          () => BardicInspirationDie
                                        )
                                      )
                                    ) as Expression<number>,
                                    Fire
                                  ),
                                ],
                                failure: [Actions.damage(Actions.half(TestDamage))],
                              },
                            }),
                          ],
                        },
                        {
                          label: '10. Coward',
                          effects: [
                            Actions.descriptive('The target is affected along with the creatures you choose around it.'),
                            Actions.select({
                              from: ActionRole.Target,
                              area: {
                                type: AreaShape.Sphere,
                                radius: 30,
                              },
                              targets: [ActionRelation.Enemy],
                              effects: [
                                Actions.test({
                                  offense: PlayerCharacteristics.SpellSaveDC,
                                  defense: WisdomSave,
                                  defenderRolls: true,
                                  outcomes: {
                                    success: [
                                      Actions.condition(Frightened, {
                                        duration: Spells.untilStartOfYourNextTurn,
                                        effects: [
                                          CharacterEffects.descriptive(
                                            'Its Speed is halved (round down), and it can take either an action or a Bonus Action on its turn, not both.'
                                          ),
                                        ],
                                      }),
                                    ],
                                    failure: [],
                                  },
                                }),
                              ],
                            }),
                          ],
                        },
                        {
                          label: '11. Brute',
                          effects: [
                            Actions.select({
                              from: ActionRole.Target,
                              area: {
                                type: AreaShape.Sphere,
                                radius: 30,
                              },
                              targets: [ActionRelation.Enemy],
                              effects: [
                                Actions.test({
                                  offense: PlayerCharacteristics.SpellSaveDC,
                                  defense: StrengthSave,
                                  defenderRolls: true,
                                  outcomes: {
                                    success: [
                                      Actions.damage(
                                        Expressions.descriptive(
                                          '3 Bardic Inspiration dice',
                                          NumericExpressions.sum(
                                            Array.from(
                                              {
                                                length: 3,
                                              },
                                              () => BardicInspirationDie
                                            )
                                          )
                                        ) as Expression<number>,
                                        Thunder
                                      ),
                                      Actions.condition(Prone),
                                    ],
                                    failure: [Actions.damage(Actions.half(TestDamage))],
                                  },
                                }),
                              ],
                            }),
                          ],
                        },
                        {
                          label: '12. Priest',
                          effects: [
                            Actions.gainResource(
                              HitPointResourcePool,
                              Expressions.descriptive(
                                '2 Bardic Inspiration dice',
                                NumericExpressions.sum([BardicInspirationDie, BardicInspirationDie])
                              ) as Expression<number>
                            ),
                            Actions.end({
                              filter: [Blinded, Charmed, Deafened, Paralyzed, Poisoned, Stunned],
                              count: 1,
                            }),
                          ],
                        },
                      ]),
                    ],
                  }),
                ],
              }),
            ]),
          })
        )
      ),
    ]),
  ],
})

export const PowerFromBeyond = Abilities.defineAbility('bard/power-from-beyond', {
  name: 'Power from Beyond',
  prerequisites: [Traits.traitPrerequisite(CollegeOfSpirits), Traits.traitPrerequisite(Bard.Level6)],
  effects: [
    CharacterEffects.descriptive(
      'Once per turn, when you cast a Bard spell with a spell slot that deals damage or restores Hit Points, you can roll **1d6** and add it to one damage roll of the spell or to the total Hit Points restored.'
    ),
  ],
})

export const SpiritualManifestation = Abilities.defineAbility('bard/spiritual-manifestation', {
  name: 'Spiritual Manifestation',
  description: 'You always have the **Spirit Guardians** spell prepared.',
  prerequisites: [Traits.traitPrerequisite(CollegeOfSpirits), Traits.traitPrerequisite(Bard.Level6)],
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
      name: 'Spirit Guardians',
      description: 'You cast the spell without expending a spell slot.',
      class: ActionClass.Action,
    }),
  ],
})

export const SpiritualManifestationCover = Abilities.defineAbility('bard/spiritual-manifestation-cover', {
  name: 'Spiritual Manifestation (Cover)',
  prerequisites: [Traits.traitPrerequisite(CollegeOfSpirits), Traits.traitPrerequisite(Bard.Level6)],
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
      name: 'Modify Spirit Guardians',
      class: ActionClass.Free,
      requirement: 'You cast Spirit Guardians, with or without a spell slot.',
      effects: [Actions.descriptive("You and your allies have **Half Cover** while in the spell's Emanation.")],
    }),
  ],
})

export const MysticalConnection = Abilities.defineAbility('bard/mystical-connection', {
  name: 'Mystical Connection',
  prerequisites: [Traits.traitPrerequisite(CollegeOfSpirits), Traits.traitPrerequisite(Bard.Level14)],
  effects: [
    CharacterEffects.descriptive(
      'When you roll to channel a random spirit with **Spirits from Beyond**, roll twice and choose which of the two spirits you channel. If both rolls are the same, you can choose any of the twelve spirits instead.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Grave Domain (Cleric)

const channelDivinity = { cost: 1, resource: Cleric.ChannelDivinityPool }

const NecroticOrRadiant = Expressions.descriptive('Necrotic or Radiant type (your choice)', Radiant) as Expression<DamageType>

export const GraveDomainSpells = Traits.defineTrait('cleric/grave-domain-spells', {
  name: 'Grave Domain Spells',
  description: "You always have your domain's spells prepared. They count as Cleric spells for you, but not against the number you can prepare.",
  effects: [
    CharacterEffects.gainAbility(Spells.DetectEvilAndGood, null),
    CharacterEffects.gainAbility(Spells.FalseLife, null),
    CharacterEffects.gainAbility(Spells.GentleRepose, null),
    CharacterEffects.gainAbility(Spells.RayOfEnfeeblement, null),
    CharacterEffects.gainAbility(Spells.SpareTheDying, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Cleric.Level5), [
      CharacterEffects.gainAbility(Spells.Revivify, null),
      CharacterEffects.gainAbility(Spells.VampiricTouch, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Cleric.Level7), [
      CharacterEffects.gainAbility(Spells.Blight, null),
      CharacterEffects.gainAbility(Spells.DeathWard, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Cleric.Level9), [
      CharacterEffects.gainAbility(Spells.DispelEvilAndGood, null),
      CharacterEffects.gainAbility(Spells.RaiseDead, null),
    ]),
  ],
})

export const GraveDomain = Traits.defineTrait('cleric/grave-domain', {
  name: 'Grave Domain',
  description: 'A guardian of the **line between life and death**, who eases the dying, curses foes, and lays the undead to rest.',
  tags: [Cleric.ClericSubclass],
  effects: [CharacterEffects.gainTrait(GraveDomainSpells)],
})

const PullOfDeathDie = Expressions.descriptive(
  '1d4 (1d6 at Cleric level 11)',
  NumericExpressions.sum([
    RandomExpressions.dice(
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ClericLevel.variable, 0])])]),
        NumericExpressions.multiply([
          -1,
          NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ClericLevel.variable, -10])])]),
        ]),
      ]),
      4
    ),
    RandomExpressions.dice(NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([ClericLevel.variable, -10])])]), 6),
  ])
) as Expression<number>

export const CircleOfMortality = Abilities.defineAbility('cleric/circle-of-mortality', {
  name: 'Circle of Mortality',
  prerequisites: [Traits.traitPrerequisite(GraveDomain)],
  effects: [
    CharacterEffects.descriptive(
      '**Return to Life:** when you would roll dice to restore Hit Points to a creature that has 0 Hit Points with a spell or Channel Divinity, use the **highest number possible** for each die instead.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Pull of Death',
      description: 'You can use this once per turn. The target is the creature you damaged.',
      class: ActionClass.Free,
      requirement: 'You deal damage to a creature that is missing any Hit Points, by casting a spell or hitting with an attack roll.',
      effects: [
        Actions.select({
          range: Maths.Infinity,
          effects: [Actions.damage(PullOfDeathDie, Necrotic)],
        }),
      ],
    }),
    Actions.action({
      name: 'Spare the Dying',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: BonusActions,
        },
      ],
      effects: [
        Actions.select({
          range: Spells.SpareTheDyingRange,
          effects: [Actions.descriptive('It becomes Stable.')],
        }),
      ],
    }),
  ],
})

export const PathToTheGrave = Abilities.defineAbility('cleric/path-to-the-grave', {
  name: 'Path to the Grave',
  prerequisites: [Traits.traitPrerequisite(GraveDomain)],
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
    channelDivinity,
  ],
  actions: [
    Actions.action({
      description: 'You present your Holy Symbol and curse a creature you can see.',
      class: ActionClass.Action,
      effects: [
        Actions.select({
          range: 30,
          effects: [
            Actions.condition('Path to the Grave', {
              duration: Spells.untilStartOfYourNextTurn,
              effects: [CharacterEffects.descriptive('It has Disadvantage on attack rolls and saving throws.')],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.HitByAttack,
                  requirement: 'The attacker is you or an ally you can see, and you choose to end the curse (no action required).',
                  effects: [Actions.damage(ClericLevel.variable, NecroticOrRadiant), Actions.expire()],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const SentinelAtDeathsDoor = Abilities.defineAbility('cleric/sentinel-at-deaths-door', {
  name: "Sentinel at Death's Door",
  prerequisites: [Traits.traitPrerequisite(GraveDomain), Traits.traitPrerequisite(Cleric.Level6)],
  resource: {
    size: NumericExpressions.max([1, WisdomModifier.variable]),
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
      resource: Reactions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      trigger: {
        event: TriggerEvent.HitByAttack,
        subject: {
          targets: Spells.AnyCreature,
          range: 60,
        },
        requirement: 'The creature hit is you, or is Bloodied and one you can see.',
      },
      effects: [
        Actions.descriptive(
          "You halve the attack's damage (round down). If the hit is a Critical Hit, any effects triggered by a Critical Hit are canceled."
        ),
      ],
    }),
  ],
})

export const EnhancedNecromancy = Abilities.defineAbility('cleric/enhanced-necromancy', {
  name: 'Enhanced Necromancy',
  prerequisites: [Traits.traitPrerequisite(GraveDomain), Traits.traitPrerequisite(Cleric.Level17)],
  costs: [channelDivinity],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      requirement:
        'You cast a spell that is either from your Grave Domain Spells or a Necromancy spell of level 5 or lower that targets only one creature.',
      effects: [
        Actions.descriptive(
          'The spell can target a **second creature** within its range. If its Material components are consumed or have a cost, you must provide them for each target.'
        ),
      ],
    }),
  ],
})

export const KeeperOfSouls = Abilities.defineAbility('cleric/keeper-of-souls', {
  name: 'Keeper of Souls',
  prerequisites: [Traits.traitPrerequisite(GraveDomain), Traits.traitPrerequisite(Cleric.Level17)],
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
      name: 'Claim Vitality',
      description: 'A creature other than you must be one you can see.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
      requirement: "An enemy dies within 60 feet of you, and you don't have the Incapacitated condition.",
      effects: [
        Actions.select({
          range: 60,
          targets: Spells.AnyCreature,
          effects: [Actions.gainResource(HitPointResourcePool, Actions.double(ClericLevel.variable))],
        }),
      ],
    }),
    Actions.action({
      name: 'Restore Keeper of Souls',
      description: 'Expend a level 6+ spell slot to regain an expended use of this feature.',
      class: ActionClass.Free,
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Shadow Sorcery (Sorcerer)

export const ShadowSpells = Traits.defineTrait('sorcerer/shadow-spells', {
  name: 'Shadow Spells',
  description:
    'You always have certain spells prepared, with more at Sorcerer levels 5, 7, and 9. They count as Sorcerer spells, but not against the number you can prepare.',
  effects: [
    CharacterEffects.gainAbility(Spells.Bane, null),
    CharacterEffects.gainAbility(Spells.Darkness, null),
    CharacterEffects.gainAbility(Spells.InflictWounds, null),
    CharacterEffects.gainAbility(Spells.PassWithoutTrace, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Sorcerer.Level5), [
      CharacterEffects.gainAbility(Spells.HungerOfHadar, null),
      CharacterEffects.gainAbility(Spells.Nondetection, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Sorcerer.Level7), [
      CharacterEffects.gainAbility(Spells.GreaterInvisibility, null),
      CharacterEffects.gainAbility(Spells.PhantasmalKiller, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Sorcerer.Level9), [
      CharacterEffects.gainAbility(Spells.Contagion, null),
      CharacterEffects.gainAbility(Spells.Creation, null),
    ]),
  ],
})

export const EyesOfTheDark = Traits.defineTrait('sorcerer/eyes-of-the-dark', {
  name: 'Eyes of the Dark',
  effects: [
    CharacterEffects.gainAbility(FarDarkvision, null),
    CharacterEffects.descriptive('You have **Blindsight** with a range of 10 feet.'),
    CharacterEffects.descriptive('You can see normally through Darkness created by your spells.'),
  ],
})

export const ShadowSorcery = Traits.defineTrait('sorcerer/shadow-sorcery', {
  name: 'Shadow Sorcery',
  description: 'A sorcerer whose magic comes from the **Shadowfell**, whether by lineage, exposure, or a brush with death.',
  tags: [Sorcerer.SorcererSubclass],
  effects: [CharacterEffects.gainTrait(ShadowSpells), CharacterEffects.gainTrait(EyesOfTheDark)],
})

export const StrengthOfTheGrave = Abilities.defineAbility('sorcerer/strength-of-the-grave', {
  name: 'Strength of the Grave',
  prerequisites: [Traits.traitPrerequisite(ShadowSorcery)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description: 'The use is expended only if you succeed on the save.',
      class: ActionClass.Free,
      requirement: "Damage would reduce you to 0 Hit Points and doesn't kill you outright.",
      effects: [
        Actions.descriptive(
          'You make a **Charisma** saving throw (DC **5 + the damage taken**). On a success, your Hit Points instead change to your **Charisma modifier + your Sorcerer level**.'
        ),
      ],
    }),
  ],
})

export const BeastsOfIllOmen = Abilities.defineAbility('sorcerer/beasts-of-ill-omen', {
  name: 'Beasts of Ill Omen',
  prerequisites: [Traits.traitPrerequisite(ShadowSorcery), Traits.traitPrerequisite(Sorcerer.Level6)],
  effects: [
    CharacterEffects.descriptive(
      "Whenever you start casting **Summon Beast**, you can modify it so that it doesn't require Concentration. Its duration then becomes **1 minute** for that casting, and it ends early if you cast the spell again."
    ),
  ],
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
    {
      cost: 3,
      resource: SorceryPoints,
    },
  ],
  actions: [
    Actions.action({
      name: 'Summon Beast',
      description:
        'You cast the spell without a spell slot, preparing it, or Material components. The Beast looks like a creature of shadow, and your enemies have **Disadvantage** on saving throws against your spells while within 5 feet of it.',
      class: ActionClass.Action,
    }),
  ],
})

export const ShadowWalk = Abilities.defineAbility('sorcerer/shadow-walk', {
  name: 'Shadow Walk',
  prerequisites: [Traits.traitPrerequisite(ShadowSorcery), Traits.traitPrerequisite(Sorcerer.Level14)],
  costs: [
    {
      cost: 1,
      resource: BonusActions,
    },
  ],
  actions: [
    Actions.action({
      description: 'You appear in an unoccupied space you can see that is also in Dim Light or Darkness.',
      class: ActionClass.Action,
      requirement: 'You are in Dim Light or Darkness.',
      effects: [Actions.on(ActionRole.Self, [Actions.move(MovementType.Teleport, 120)])],
    }),
  ],
})

export const UmbralForm = Abilities.defineAbility('sorcerer/umbral-form', {
  name: 'Umbral Form',
  prerequisites: [Traits.traitPrerequisite(ShadowSorcery), Traits.traitPrerequisite(Sorcerer.Level18)],
  resource: oncePerLongRest,
  actions: [
    Actions.action({
      name: 'Adopt Umbral Form',
      description: 'You can end the form early (no action required).',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
        },
      ],
      requirement: 'You use Innate Sorcery.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Umbral Form', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('This ends early if your Innate Sorcery does.'),
              CharacterEffects.descriptive(`**Incorporeal Movement:** ${MovingThroughCreatures}`),
              CharacterEffects.descriptive('**Shadow Resilience:** you have Resistance to all damage except Force and Radiant.'),
            ],
          }),
        ]),
      ],
    }),
    Actions.action({
      name: 'Restore Umbral Form',
      description: 'You regain an expended use of this feature.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 6,
          resource: SorceryPoints,
        },
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Undead Patron (Warlock)

export const UndeadPatronSpells = Traits.defineTrait('warlock/undead-patron-spells', {
  name: 'Undead Spells',
  description:
    'Your patron ensures that you always have these spells prepared. They count as Warlock spells, but not against the number you can prepare.',
  effects: [
    CharacterEffects.gainAbility(Spells.Bane, null),
    CharacterEffects.gainAbility(Spells.BlindnessDeafness, null),
    CharacterEffects.gainAbility(Spells.PhantasmalForce, null),
    CharacterEffects.gainAbility(Spells.RayOfSickness, null),
    CharacterEffects.conditional(Traits.traitPrerequisite(Warlock.Level5), [
      CharacterEffects.gainAbility(Spells.SpeakWithDead, null),
      CharacterEffects.gainAbility(Spells.SummonUndead, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Warlock.Level7), [
      CharacterEffects.gainAbility(Spells.GreaterInvisibility, null),
      CharacterEffects.gainAbility(Spells.PhantasmalKiller, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Warlock.Level9), [
      CharacterEffects.gainAbility(Spells.AntilifeShell, null),
      CharacterEffects.gainAbility(Spells.Cloudkill, null),
    ]),
  ],
})

export const UndeadPatron = Traits.defineTrait('warlock/undead-patron', {
  name: 'Undead Patron',
  description: 'A pact with a **deathless being** such as a lich or vampire, whose dread power seeps into your own form.',
  tags: [Warlock.WarlockSubclass],
  effects: [CharacterEffects.gainTrait(UndeadPatronSpells)],
})

export const FormOfDread = Abilities.defineAbility('warlock/form-of-dread', {
  name: 'Form of Dread',
  prerequisites: [Traits.traitPrerequisite(UndeadPatron)],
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
      resource: BonusActions,
    },
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      description:
        'The form ends early if you have the [Incapacitated](condition-tag:incapacitated) condition or end it yourself (no action required).',
      class: ActionClass.Action,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.gainResource(TemporaryHitPointResourcePool, NumericExpressions.sum([RandomExpressions.dice(1, 10), WarlockLevel.variable])),
          Actions.end({
            filter: [Frightened],
          }),
          Actions.condition('Form of Dread', {
            duration: ActionDurations.minutes(1),
            effects: [CharacterEffects.descriptive('You have Immunity to the [Frightened](condition-tag:frightened) condition.')],
            triggers: [
              Actions.trigger({
                event: TriggerEvent.HitsWithAttack,
                requirement: "You haven't used this trigger yet this turn, and choose to.",
                effects: [
                  Actions.on(ActionRole.Object, [
                    Actions.test({
                      offense: PlayerCharacteristics.SpellSaveDC,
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
                  ]),
                ],
              }),
            ],
          }),
        ]),
      ],
    }),
  ],
})

export const GraveTouched = Abilities.defineAbility('warlock/grave-touched', {
  name: 'Grave Touched',
  prerequisites: [Traits.traitPrerequisite(UndeadPatron), Traits.traitPrerequisite(Warlock.Level6)],
  effects: [
    CharacterEffects.descriptive(
      '**Arcane Necrosis:** Necrotic damage from your attacks, Warlock spells, and Warlock features ignores Resistance. Once per turn, when you cast a spell that deals damage, you can change its damage type to Necrotic.'
    ),
    CharacterEffects.descriptive(
      '**Dreaded Necrosis:** once per turn while in your Form of Dread, when you hit with an attack roll and deal Necrotic damage, you can roll **one additional damage die** for the Necrotic damage.'
    ),
    CharacterEffects.descriptive(
      "**Undead Endurance:** dehydration, malnutrition, and suffocation don't give you Exhaustion levels. You don't need to sleep, and magic can't put you to sleep."
    ),
  ],
})

export const NecroticResilience = Abilities.defineAbility('warlock/necrotic-resilience', {
  name: 'Necrotic Resilience',
  prerequisites: [Traits.traitPrerequisite(UndeadPatron), Traits.traitPrerequisite(Warlock.Level10)],
  effects: [CharacterEffects.descriptive('You have **Resistance** to Necrotic damage, or **Immunity** to it while in your Form of Dread.')],
})

export const UnholyResuscitation = Abilities.defineAbility('warlock/unholy-resuscitation', {
  name: 'Unholy Resuscitation',
  prerequisites: [Traits.traitPrerequisite(UndeadPatron), Traits.traitPrerequisite(Warlock.Level10)],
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
      requirement: "You drop to 0 Hit Points and aren't killed outright.",
      effects: [
        Actions.select({
          area: {
            type: AreaShape.Sphere,
            radius: 30,
          },
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: ConstitutionSave,
              defenderRolls: true,
              outcomes: {
                success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(2, 10), CharismaModifier.variable]), Necrotic)],
                failure: [Actions.damage(Actions.half(TestDamage))],
              },
            }),
          ],
        }),
        Actions.on(ActionRole.Self, [
          Actions.descriptive('Your Hit Points change to **twice your Warlock level**, and you gain 1 [Exhaustion](condition-tag:exhaustion) level.'),
        ]),
      ],
    }),
  ],
})

export const SuperiorDread = Abilities.defineAbility('warlock/superior-dread', {
  name: 'Superior Dread',
  description: 'You have these benefits while in your **Form of Dread**.',
  prerequisites: [Traits.traitPrerequisite(UndeadPatron), Traits.traitPrerequisite(Warlock.Level14)],
  effects: [
    CharacterEffects.descriptive('**Dread Resistance:** you have Resistance to Bludgeoning, Piercing, and Slashing damage.'),
    CharacterEffects.descriptive(`**Ghostly Flight:** you have a Fly Speed equal to your Speed and can hover. ${MovingThroughCreatures}`),
    CharacterEffects.descriptive(
      '**Profane Casting:** you can cast Warlock spells of the Conjuration or Necromancy school without Verbal, Somatic, or Material components, except Material components that are consumed or have a cost.'
    ),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Reanimator (Artificer): the class comes from Eberron: Forge of the Artificer, so nobody can gain this subclass without that extension

export const ReanimatorSpells = Traits.defineTrait('artificer/reanimator-spells', {
  name: 'Reanimator Spells',
  description:
    'You always have these spells prepared.\n\n**Artificer level 3:** False Life, Spare the Dying, Witch Bolt\n\n**Artificer level 5:** Blindness/Deafness, Enhance Ability\n\n**Artificer level 9:** Animate Dead, Lightning Bolt\n\n**Artificer level 13:** Blight, Death Ward\n\n**Artificer level 17:** Antilife Shell, Raise Dead',
  effects: [
    CharacterEffects.conditional(Traits.traitPrerequisite(Artificer.Level3), [
      CharacterEffects.gainAbility(Spells.FalseLife, null),
      CharacterEffects.gainAbility(Spells.SpareTheDying, null),
      CharacterEffects.gainAbility(Spells.WitchBolt, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Artificer.Level5), [
      CharacterEffects.gainAbility(Spells.BlindnessDeafness, null),
      CharacterEffects.gainAbility(Spells.EnhanceAbility, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Artificer.Level9), [
      CharacterEffects.gainAbility(Spells.AnimateDead, null),
      CharacterEffects.gainAbility(Spells.LightningBolt, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Artificer.Level13), [
      CharacterEffects.gainAbility(Spells.Blight, null),
      CharacterEffects.gainAbility(Spells.DeathWard, null),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Artificer.Level17), [
      CharacterEffects.gainAbility(Spells.AntilifeShell, null),
      CharacterEffects.gainAbility(Spells.RaiseDead, null),
    ]),
  ],
})

export const ReanimatorsTools = Traits.defineTrait('artificer/reanimators-tools', {
  name: "Reanimator's Tools",
  description: "You gain proficiency with **Alchemist's Supplies**, or with another type of Artisan's Tools of your choice if you already have them.",
  effects: [CharacterEffects.gainTrait(AlchemistsSupplies)],
})

export const ReanimatedCompanion = Abilities.defineAbility('artificer/reanimated-companion', {
  name: 'Reanimated Companion',
  universal: false,
  resource: oncePerLongRest,
  effects: [
    CharacterEffects.descriptive('Your companion is Friendly to you and your allies and obeys you. You decide what it looks like.'),
    CharacterEffects.descriptive(
      'In combat, the companion acts during your turn. It can move and take its Reaction on its own, but takes only the Dodge action unless you command it. While you are Incapacitated, it acts on its own and can take any action.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Create Reanimated Companion',
      description:
        "You use Tinker's Tools or another type of Artisan's Tools with which you have proficiency. You can't do this while you have a companion.",
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
        {
          cost: 1,
        },
      ],
      effects: [
        Actions.conjure({
          range: 5,
          duration: ActionDurations.until(GameTimeUnit.LongRest),
          creature: Creatures.buildCreatureRecord({
            name: 'the companion',
            effects: [
              CharacterEffects.descriptive(
                "Its Armor Class, Hit Points, Speed, and the other numbers of its Dreadful Swipe action and Death Burst trait are in the book's Reanimated Companion stat block."
              ),
              CharacterEffects.descriptive('It drops to 0 Hit Points and dies, triggering its Death Burst, if you die.'),
            ],
          }),
        }),
      ],
    }),
    Actions.action({
      name: 'Create Reanimated Companion with a Spell Slot',
      description: 'You expend a spell slot to create a companion in the same way without using this feature up.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
    }),
    Actions.action({
      name: 'Command Reanimated Companion',
      description: 'You command the companion to take an action.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: BonusActions,
        },
      ],
    }),
    Actions.action({
      name: 'Dismiss Reanimated Companion',
      description: 'The companion collapses harmlessly, without triggering its Death Burst.',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
    }),
  ],
})

export const ImprovedReanimation = Traits.defineTrait('artificer/improved-reanimation', {
  name: 'Improved Reanimation',
  description: "Your Reanimated Companion's Death Burst deals 4d4 damage, and Necrotic damage it deals ignores Resistance.",
  effects: [
    CharacterEffects.modifyAbility(
      ReanimatedCompanion,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.set([
            Actions.action({
              name: 'Create Reanimated Companion',
              description:
                "You use Tinker's Tools or another type of Artisan's Tools with which you have proficiency. You can't do this while you have a companion.",
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
                {
                  cost: 1,
                  resource: ReanimatedCompanion.resource,
                },
              ],
              effects: [
                Actions.conjure({
                  range: 5,
                  duration: ActionDurations.until(GameTimeUnit.LongRest),
                  creature: Creatures.buildCreatureRecord({
                    name: 'the companion',
                    effects: [
                      CharacterEffects.descriptive(
                        "Its Armor Class, Hit Points, Speed, and the other numbers of its Dreadful Swipe action and Death Burst trait are in the book's Reanimated Companion stat block."
                      ),
                      CharacterEffects.descriptive('It drops to 0 Hit Points and dies, triggering its Death Burst, if you die.'),
                      CharacterEffects.descriptive('Its Death Burst deals **4d4** damage.'),
                      CharacterEffects.descriptive('Necrotic damage it deals ignores Resistance.'),
                    ],
                  }),
                }),
              ],
            }),
            Actions.action({
              name: 'Create Reanimated Companion with a Spell Slot',
              description: 'You expend a spell slot to create a companion in the same way without using this feature up.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
              ],
            }),
            Actions.action({
              name: 'Command Reanimated Companion',
              description: 'You command the companion to take an action.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: BonusActions,
                },
              ],
            }),
            Actions.action({
              name: 'Dismiss Reanimated Companion',
              description: 'The companion collapses harmlessly, without triggering its Death Burst.',
              class: ActionClass.Action,
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const StrangeModificationLoadout = Loadout.defineLoadoutType('artificer/strange-modification', { name: 'Strange Modifications' })

export const Reanimator = Traits.defineTrait('artificer/reanimator', {
  name: 'Reanimator',
  description: 'A specialist in **necromancy as a science**, who builds servants out of corpses and jolts the dying back to life.',
  tags: [Artificer.ArtificerSubclass],
  effects: [
    CharacterEffects.gainTrait(ReanimatorSpells),
    CharacterEffects.gainTrait(ReanimatorsTools),
    CharacterEffects.gainAbility(ReanimatedCompanion),
    CharacterEffects.conditional(Traits.traitPrerequisite(Artificer.Level5), [CharacterEffects.gainLoadoutSlot(StrangeModificationLoadout, {})]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Artificer.Level9), [
      CharacterEffects.gainTrait(ImprovedReanimation),
      CharacterEffects.gainLoadoutSlot(StrangeModificationLoadout, {}),
    ]),
    CharacterEffects.conditional(Traits.traitPrerequisite(Artificer.Level15), [CharacterEffects.gainLoadoutSlot(StrangeModificationLoadout, {})]),
  ],
})

const JoltDamage = Expressions.descriptive(
  '2d4 (3d4 at Artificer level 11, 4d4 at level 17)',
  RandomExpressions.dice(
    NumericExpressions.sum([
      2,
      NumericExpressions.sum([
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([Artificer.ArtificerLevel.variable, -10])])]),
        NumericExpressions.min([1, NumericExpressions.max([0, NumericExpressions.sum([Artificer.ArtificerLevel.variable, -16])])]),
      ]),
    ]),
    4
  )
) as Expression<number>

export const JoltToLife = Abilities.defineAbility('artificer/jolt-to-life', {
  name: 'Jolt to Life',
  prerequisites: [Traits.traitPrerequisite(Reanimator)],
  resource: {
    size: NumericExpressions.max([0, IntelligenceModifier.variable]),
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
      description: 'The target is that of the spell.',
      class: ActionClass.Free,
      requirement: 'You cast Spare the Dying.',
      effects: [
        Actions.select({
          range: Maths.Infinity,
          effects: [
            Actions.gainResource(HitPointResourcePool, Artificer.ArtificerLevel.variable),
            Actions.select({
              from: ActionRole.Target,
              area: {
                type: AreaShape.Sphere,
                radius: 10,
              },
              targets: [ActionRelation.Enemy],
              effects: [
                Actions.test({
                  offense: PlayerCharacteristics.SpellSaveDC,
                  defense: DexteritySave,
                  defenderRolls: true,
                  outcomes: {
                    success: [Actions.damage(JoltDamage, Lightning)],
                    failure: [Actions.damage(Actions.half(TestDamage))],
                  },
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ArcaneConduit = Abilities.defineAbility('artificer/strange-modification/arcane-conduit', {
  name: 'Arcane Conduit',
  description: 'You choose the modifications of your companion when you create it.',
  loadout: StrangeModificationLoadout,
  prerequisites: [Traits.traitPrerequisite(Reanimator), Traits.traitPrerequisite(Artificer.Level5)],
  effects: [
    CharacterEffects.descriptive("You can cast spells as though you were in the companion's space, but you must use your own senses."),
    CharacterEffects.descriptive(
      'Once per turn, when you cast an Artificer spell of the Evocation or Necromancy school and deal damage while the companion is within 120 feet of you, you can add your **Intelligence modifier** to one damage roll of the spell.'
    ),
  ],
})

export const Ferocity = Abilities.defineAbility('artificer/strange-modification/ferocity', {
  name: 'Ferocity',
  description: 'You choose the modifications of your companion when you create it.',
  loadout: StrangeModificationLoadout,
  prerequisites: [Traits.traitPrerequisite(Reanimator), Traits.traitPrerequisite(Artificer.Level5)],
  effects: [CharacterEffects.descriptive("The damage die of the companion's Dreadful Swipe becomes **1d6**.")],
})

export const Bloated = Abilities.defineAbility('artificer/strange-modification/bloated', {
  name: 'Bloated',
  description: 'You choose the modifications of your companion when you create it.',
  loadout: StrangeModificationLoadout,
  prerequisites: [Traits.traitPrerequisite(Reanimator), Traits.traitPrerequisite(Artificer.Level9)],
  effects: [
    CharacterEffects.descriptive(
      'The companion is **Large**. When it hits a Large or smaller creature with its Dreadful Swipe, it pushes that creature up to 10 feet away.'
    ),
    CharacterEffects.descriptive("You can add your **Intelligence modifier** to the damage of the companion's Death Burst."),
  ],
})

export const Gaunt = Abilities.defineAbility('artificer/strange-modification/gaunt', {
  name: 'Gaunt',
  description: 'You choose the modifications of your companion when you create it.',
  loadout: StrangeModificationLoadout,
  prerequisites: [Traits.traitPrerequisite(Reanimator), Traits.traitPrerequisite(Artificer.Level9)],
  effects: [
    CharacterEffects.descriptive(
      "The companion's Speed is **45 feet**, and it has a Climb Speed equal to its Speed. It can climb difficult surfaces, including along ceilings, without an ability check."
    ),
  ],
  actions: [
    Actions.action({
      name: 'Frightful Presence',
      class: ActionClass.Free,
      requirement: 'A creature of your choice starts its turn in a 10-foot Emanation originating from the companion.',
      effects: [
        Actions.select({
          range: Maths.Infinity,
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: PlayerCharacteristics.SpellSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition(Frightened, {
                    duration: ActionDurations.rounds(1, {
                      boundary: TurnBoundary.TurnStart,
                      of: ActionRole.Bearer,
                    }),
                  }),
                ],
                failure: [],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Moist = Abilities.defineAbility('artificer/strange-modification/moist', {
  name: 'Moist',
  description: 'You choose the modifications of your companion when you create it.',
  loadout: StrangeModificationLoadout,
  prerequisites: [Traits.traitPrerequisite(Reanimator), Traits.traitPrerequisite(Artificer.Level9)],
  effects: [
    CharacterEffects.descriptive(
      'The companion has a Swim Speed equal to its Speed, and can move through a space as narrow as 1 inch without spending extra movement.'
    ),
  ],
  actions: [
    Actions.action({
      name: 'Acidic Splash',
      description: 'The target is the attacker.',
      class: ActionClass.Free,
      requirement: 'A creature within 10 feet of the companion hits it with an attack roll.',
      effects: [
        Actions.select({
          range: Maths.Infinity,
          effects: [Actions.damage(IntelligenceModifier.variable, Acid)],
        }),
      ],
    }),
  ],
})

export const FacilitatedRevival = Abilities.defineAbility('artificer/facilitated-revival', {
  name: 'Facilitated Revival',
  prerequisites: [Traits.traitPrerequisite(Reanimator), Traits.traitPrerequisite(Artificer.Level15)],
  resource: oncePerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Raise Dead',
      description:
        "You cast the spell without a spell slot or Material components. You must use Tinker's Tools or another type of Artisan's Tools with which you have proficiency as the Spellcasting Focus.",
      class: ActionClass.Activity,
      annotation: '1 hour',
    }),
  ],
})

export const LifeTransfer = Abilities.defineAbility('artificer/life-transfer', {
  name: 'Life Transfer',
  prerequisites: [Traits.traitPrerequisite(Reanimator), Traits.traitPrerequisite(Artificer.Level15)],
  costs: [
    {
      cost: 1,
      resource: Reactions,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Reaction,
      requirement: 'You or your Reanimated Companion takes damage.',
      effects: [
        Actions.on(ActionRole.Self, [Actions.descriptive("You gain Hit Points equal to the companion's **current Hit Points**.")]),
        Actions.descriptive('The companion then drops to 0 Hit Points and dies, triggering its Death Burst.'),
      ],
    }),
  ],
})

export const AllRavenloftMagicSubclassEntities: Array<RulesetEntity> = [
  Channeler,
  CollegeOfSpirits,
  SpiritsFromBeyond,
  PowerFromBeyond,
  SpiritualManifestation,
  SpiritualManifestationCover,
  MysticalConnection,
  GraveDomainSpells,
  GraveDomain,
  CircleOfMortality,
  PathToTheGrave,
  SentinelAtDeathsDoor,
  EnhancedNecromancy,
  KeeperOfSouls,
  ShadowSpells,
  EyesOfTheDark,
  ShadowSorcery,
  StrengthOfTheGrave,
  BeastsOfIllOmen,
  ShadowWalk,
  UmbralForm,
  UndeadPatronSpells,
  UndeadPatron,
  FormOfDread,
  GraveTouched,
  NecroticResilience,
  UnholyResuscitation,
  SuperiorDread,
  ReanimatorSpells,
  ReanimatorsTools,
  Reanimator,
  JoltToLife,
  ReanimatedCompanion,
  ImprovedReanimation,
  StrangeModificationLoadout,
  ArcaneConduit,
  Ferocity,
  Bloated,
  Gaunt,
  Moist,
  FacilitatedRevival,
  LifeTransfer,
]
