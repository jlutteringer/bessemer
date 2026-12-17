import { AreaShape } from '@simulacrum/ruleset/targeting'
import { ResourceCostProps, ResourcePool } from '@simulacrum/ruleset/resource-pool'
import * as ResourcePools from '@simulacrum/ruleset/resource-pool'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { ArrayExpressions, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { CharacterEffects, Damage, Tags } from '@simulacrum/ruleset'
import * as ActionEconomy from '@simulacrum/ruleset-khydrian-drift/action-economy'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as Dnd4eActionEconomy from '@simulacrum/ruleset-dnd4e/action-economy'
import * as Pf2eActionEconomy from '@simulacrum/ruleset-pf2e/action-economy'
import * as Dnd4e from '@simulacrum/ruleset-dnd4e/characteristic'
import * as Pf2e from '@simulacrum/ruleset-pf2e/characteristic'
import { FocusPoints } from '@simulacrum/ruleset-pf2e/spellcasting'
import { Acid, Electric, Fire, Physical } from '@simulacrum/ruleset-khydrian-drift/damage-type'
import {
  AgilityAttackRating,
  AgilityPotency,
  ArmorClass,
  BrawnAttackRating,
  BrawnPotency,
  FortitudeDefense,
  IntelligenceAttackRating,
  IntelligencePotency,
  RangeBand,
  ReflexDefense,
} from '@simulacrum/ruleset-khydrian-drift/characteristic'
import { Blinded, Burning, Deafened, Poisoned, Primed, Prone, Stunned, Unconscious } from '@simulacrum/ruleset-khydrian-drift/condition'
import {
  ActionRelation,
  ActionRole,
  AbilityBaseProps,
  TriggerEvent,
  TurnBoundary,
  ModifyTarget,
  MovementType,
  action,
  trigger,
  test,
  attack,
  useAttack,
  select,
  zone,
  conjure,
  creature,
  ActionEffect,
  damage,
  gainResource,
  move,
  condition,
  choose,
  when,
  defineCondition,
  hasCondition,
  hasTag,
  ongoingDamage,
  modify,
  setCost,
  ActionCost,
  redirect,
  reroll,
  cancel,
  end,
  destroy,
  withAttack,
  AttackDamageDice,
  AttackDamage,
  AttackDamageType,
  TargetType,
  refund,
  creaturesWithin,
  isRelation,
  descriptive,
  amount,
  half,
  AnyNumber,
  UnlimitedRange,
  TouchRange,
  PreviousTargets,
  TestDamage,
  TestDie,
  ConditionStacks,
  removeStacks,
  testDuration,
  double,
  negative,
  bonus,
  PerDay,
  PerEncounter,
} from './action-model'
import * as ActionDurations from './action-durations'

const Band = {
  Low: amount({ dice: RandomExpressions.dice(1, 6), potencyMultiplier: 1 }),
  Medium: amount({ dice: RandomExpressions.dice(2, 6), potencyMultiplier: 2 }),
  High: amount({ dice: RandomExpressions.dice(3, 6), potencyMultiplier: 3 }),
}

// Placeholders for tags, conditions and damage types the 4e and PF2e rulesets don't define

const placeholderTag = (name: string) => Tags.defineActionTag(`scratch/${name.toLowerCase().replace(/ /g, '-')}`, { name })
const placeholderCreatureTag = (name: string) => Tags.defineCreatureTag(`scratch/${name.toLowerCase().replace(/ /g, '-')}`, { name })
const placeholderConditionTag = (name: string) => Tags.defineConditionTag(`scratch/${name.toLowerCase().replace(/ /g, '-')}`, { name })
const placeholderZoneTag = (name: string) => Tags.defineZoneTag(`scratch/${name.toLowerCase().replace(/ /g, '-')}`, { name })
const placeholderDurationTag = (name: string, props: { test?: string } = {}) =>
  ActionDurations.defineTag(`scratch/${name.toLowerCase().replace(/ /g, '-')}`, { name, ...props })
const placeholderTestTag = (name: string) => Tags.defineTestTag(`scratch/${name.toLowerCase().replace(/ /g, '-')}`, { name })
const placeholderDamageType = (name: string) => Damage.defineDamageType(`scratch/${name.toLowerCase()}`, { name })

const Weapon = placeholderTag('Weapon')
const LightBlade = placeholderTag('Light Blade')
const Crossbow = placeholderTag('Crossbow')
const Sling = placeholderTag('Sling')
const Melee = placeholderTag('Melee')
const Ranged = placeholderTag('Ranged')
const Flourish = placeholderTag('Flourish')
const Fortune = placeholderTag('Fortune')
const Concentrate = placeholderTag('Concentrate')
const Metamagic = placeholderTag('Metamagic')
const Manipulate = placeholderTag('Manipulate')
const Sanctified = placeholderTag('Sanctified')
const SpiritTrait = placeholderTag('Spirit')
const FireTrait = placeholderTag('Fire')
const Healing = placeholderTag('Healing')
const AttackTrait = placeholderTag('Attack')
const Secret = placeholderTag('Secret')
const Spellshape = placeholderTag('Spellshape')
const Composition = placeholderTag('Composition')
const Auditory = placeholderTag('Auditory')
const Linguistic = placeholderTag('Linguistic')
const Mental = placeholderTag('Mental')
const Incapacitation = placeholderTag('Incapacitation')
const Curse = placeholderTag('Curse')
const Morph = placeholderTag('Morph')
const Summon = placeholderTag('Summon')
const Animal = placeholderCreatureTag('Animal')
const VitalityTrait = placeholderTag('Vitality')
const Cantrip = placeholderTag('Cantrip')
const Spell = placeholderTag('Spell')
const SkillCheck = placeholderTestTag('Skill Check')
const SavingThrow = placeholderTestTag('Saving Throw')
const HealSpell = placeholderTag('Heal Spell')
const HarmSpell = placeholderTag('Harm Spell')
const placeholderResource = (name: string) =>
  ResourcePools.defineResourcePool(`scratch/${name.toLowerCase().replace(/ /g, '-')}`, { name, size: 0, refresh: [] })
const HitPoints = placeholderResource('Hit Points')
const TemporaryHitPoints = placeholderResource('Temporary Hit Points')
const Slowed = placeholderConditionTag('Slowed')
const Grabbed = placeholderConditionTag('Grabbed')
const Weakened = placeholderConditionTag('Weakened')
const Dazed = placeholderConditionTag('Dazed')
const PersistentBleed = placeholderConditionTag('Persistent Bleed')
const Undead = placeholderCreatureTag('Undead')
const Living = placeholderCreatureTag('Living')
const HeavilyObscured = placeholderZoneTag('Heavily Obscured')
const SaveEnds = placeholderDurationTag('Save Ends', { test: 'a saving throw' })
const SustainMinor = placeholderDurationTag('Sustain Minor')
const Cold = placeholderDamageType('Cold')
const Radiant = placeholderDamageType('Radiant')
const Psychic = placeholderDamageType('Psychic')
const Vitality = placeholderDamageType('Vitality')
const Bleed = placeholderDamageType('Bleed')
const Bludgeoning = placeholderDamageType('Bludgeoning')
const Piercing = placeholderDamageType('Piercing')
const Slashing = placeholderDamageType('Slashing')

const LivingBomb = defineCondition('scratch/living-bomb', (self) => ({
  name: 'Living Bomb',
  tags: [Burning],
  duration: ActionDurations.rounds(2),
  ongoingEffects: [damage(Band.Low, Fire)],
  endEffects: [
    when(hasCondition(Primed), [
      end(Primed),
      select({
        area: { type: AreaShape.Sphere, radius: 3 },
        targets: [ActionRelation.Ally, ActionRelation.Enemy],
        effects: [
          test({
            offense: IntelligenceAttackRating,
            defense: ReflexDefense,
            outcomes: { success: [damage(Band.High, Fire), condition(self)], failure: [damage(half(TestDamage), Fire)] },
          }),
        ],
      }),
    ]),
  ],
}))

export type Example = AbilityBaseProps & {
  name: string
  resource?: ResourcePool
  costs?: Array<ResourceCostProps>
}

const SpiritualGuardian = creature({
  name: 'Spiritual Guardian',
  characteristics: { [Pf2e.HitPoints.id]: 50 },
  effects: [
    CharacterEffects.descriptive(
      "It can lose Hit Points only when protecting a creature, and can't recover them. Creatures can move through its space but can't end their movement in it, and you and your allies can flank with it."
    ),
  ],
})

const SpiritualGuardianCommand: Array<ActionEffect> = [
  move(MovementType.Move, null, { destination: { within: 120, of: ActionRole.Self } }),
  choose([
    {
      label: 'Attack',
      effects: [
        select({
          range: 5,
          effects: [
            test({
              offense: Pf2e.SpellAttack,
              defense: Pf2e.ArmorClass,
              outcomes: {
                success: [damage(amount({ dice: RandomExpressions.dice(3, 8) }))],
                criticalSuccess: [damage(double(TestDamage))],
              },
            }),
            descriptive(
              "The damage type is the chosen weapon's (or spirit, if more detrimental). This attack uses and contributes to your multiple attack penalty."
            ),
          ],
        }),
      ],
    },
    {
      label: 'Protect',
      effects: [
        descriptive(
          'The guardian protects a creature of your choice: each time it would take damage while the guardian is adjacent, the guardian takes the first 10 damage instead, until you command the guardian to attack or protect another creature.'
        ),
      ],
    },
  ]),
]

export const Examples: Array<Example> = [
  {
    // Agility vs. Reflex against each creature in a 1-square sphere within medium range. Hit: Low acid damage, and the target is Corroded for 3
    // rounds, taking Low acid damage each round.
    name: 'Acid Splash',
    actions: [
      action({
        class: ActionClass.Action,
        potency: AgilityPotency,
        targeting: select({
          range: RangeBand.Medium,
          area: { type: AreaShape.Sphere, radius: 1 },
          effects: [
            test({
              offense: AgilityAttackRating,
              defense: ReflexDefense,
              outcomes: {
                success: [
                  damage(Band.Low, Acid),
                  condition('Corroded', { duration: ActionDurations.rounds(3), ongoingEffects: [damage(Band.Low, Acid)] }),
                ],
              },
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **1 Major Action**
  // **Target:** Each creature in a 1-square burst within 8 squares
  //   **Attack:** Agility vs. Reflex
  //   **Success:** Each target takes 1d6 + Agility Potency Acid damage.
  //     Each target is affected by Corroded for 3 rounds.
  //       Ongoing:
  //         The affected creature takes 1d6 + Agility Potency Acid damage.
  {
    // Brawn vs. AC against a creature within touch range. Hit: 1d6 + brawn potency physical damage.
    name: 'Dagger',
    actions: [
      attack({
        name: 'Attack with Dagger',
        tags: [Weapon, Melee],
        class: ActionClass.Action,
        range: TouchRange,
        offense: BrawnAttackRating,
        defense: ArmorClass,
        dice: RandomExpressions.dice(1, 6),
        damageType: Physical,
        potency: BrawnPotency,
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **Attack with Dagger** · 1 Major Action
  // **Target:** One creature within reach
  //   **Attack:** Brawn vs. Armor Class
  //   **Success:** The target takes 1d6 + Brawn Potency Physical damage.
  {
    // Throw at a point within medium range. Agility vs. Reflex against each creature in a 2-square sphere. Hit: Medium physical damage. Miss: half
    // damage.
    name: 'Impact Grenade',
    actions: [
      action({
        class: ActionClass.Action,
        potency: AgilityPotency,
        targeting: select({
          range: RangeBand.Medium,
          area: { type: AreaShape.Sphere, radius: 2 },
          effects: [
            test({
              offense: AgilityAttackRating,
              defense: ReflexDefense,
              outcomes: { success: [damage(Band.Medium, Physical)], failure: [damage(half(TestDamage), Physical)] },
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **1 Major Action**
  // **Target:** Each creature in a 2-square burst within 8 squares
  //   **Attack:** Agility vs. Reflex
  //   **Success:** Each target takes 2d6 + 2 × Agility Potency Physical damage.
  //   **Failure:** Each target takes half Physical damage.
  {
    // You or an adjacent ally regains Low healing (intelligence potency). No roll.
    name: 'Medkit',
    actions: [
      action({
        class: ActionClass.Action,
        potency: IntelligencePotency,
        targeting: select({
          range: TouchRange,
          targets: [ActionRelation.Origin, ActionRelation.Ally],
          effects: [gainResource(HitPoints, Band.Low)],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **1 Major Action**
  // **Target:** You or an ally within reach
  //   The target gains 1d6 + Intelligence Potency hit points.
  {
    // Agility vs. Fortitude against each creature in a 2-square sphere within medium range. Hit: Blinded, Deafened and Primed for 1 round.
    name: 'Flashbang',
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          range: RangeBand.Medium,
          area: { type: AreaShape.Sphere, radius: 2 },
          effects: [
            test({
              offense: AgilityAttackRating,
              defense: FortitudeDefense,
              outcomes: {
                success: [
                  condition(Blinded, { duration: ActionDurations.rounds(1) }),
                  condition(Deafened, { duration: ActionDurations.rounds(1) }),
                  condition(Primed, { duration: ActionDurations.rounds(1) }),
                ],
              },
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **1 Major Action**
  // **Target:** Each creature in a 2-square burst within 8 squares
  //   **Attack:** Agility vs. Fortitude
  //   **Success:** Each target is Blinded for 1 round.
  //     Each target is Deafened for 1 round.
  //     Each target is Primed for 1 round.
  {
    // A 3-square sphere of smoke within medium range lasts 3 rounds. The smoke is heavily obscured.
    name: 'Smoke Grenade',
    actions: [
      action({
        class: ActionClass.Action,
        targeting: zone({
          name: 'Smoke',
          range: RangeBand.Medium,
          area: { type: AreaShape.Sphere, radius: 3 },
          duration: ActionDurations.rounds(3),
          tags: [HeavilyObscured],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **1 Major Action**
  // Creates Smoke in a 3-square burst centered on a point within 8 squares for 3 rounds.
  //   Smoke is Heavily Obscured.
  {
    // Agility vs. Fortitude against each creature in a 2-square sphere within medium range. Hit: Low acid damage. The gas lingers for 3 rounds:
    // during your Sustain Phase, Agility vs. Fortitude against each creature inside it. Hit: Poisoned for 1 round.
    name: 'Gas Grenade',
    actions: [
      action({
        class: ActionClass.Action,
        potency: AgilityPotency,
        targeting: zone({
          name: 'Toxic Cloud',
          range: RangeBand.Medium,
          area: { type: AreaShape.Sphere, radius: 2 },
          duration: ActionDurations.rounds(3),
          immediateEffects: [test({ offense: AgilityAttackRating, defense: FortitudeDefense, outcomes: { success: [damage(Band.Low, Acid)] } })],
          ongoingEffects: [
            test({
              offense: AgilityAttackRating,
              defense: FortitudeDefense,
              outcomes: { success: [condition(Poisoned, { duration: ActionDurations.rounds(1) })] },
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **1 Major Action**
  // Creates Toxic Cloud in a 2-square burst centered on a point within 8 squares for 3 rounds.
  //   When it appears, against each creature in Toxic Cloud:
  //     **Attack:** Agility vs. Fortitude
  //     **Success:** Each of them takes 1d6 + Agility Potency Acid damage.
  //   Ongoing, against each creature in Toxic Cloud:
  //     **Attack:** Agility vs. Fortitude
  //     **Success:** Each of them is Poisoned for 1 round.
  {
    // Intelligence vs. Reflex against a creature within long range, then against up to three other creatures within medium range of it. Hit: High
    // electric damage. Miss: half damage.
    name: 'Chain Lightning',
    actions: [
      action({
        class: ActionClass.Action,
        potency: IntelligencePotency,
        targeting: select({
          range: RangeBand.Long,
          effects: [
            test({
              offense: IntelligenceAttackRating,
              defense: ReflexDefense,
              outcomes: { success: [damage(Band.High, Electric)], failure: [damage(half(TestDamage), Electric)] },
            }),
            select({
              range: RangeBand.Medium,
              count: 3,
              targets: [ActionRelation.Ally, ActionRelation.Enemy],
              effects: [
                test({
                  offense: IntelligenceAttackRating,
                  defense: ReflexDefense,
                  outcomes: { success: [damage(Band.High, Electric)], failure: [damage(half(TestDamage), Electric)] },
                }),
              ],
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **1 Major Action**
  // **Target:** One creature within 12 squares
  //   **Attack:** Intelligence vs. Reflex
  //   **Success:** The target takes 3d6 + 3 × Intelligence Potency Electric damage.
  //   **Failure:** The target takes half Electric damage.
  //   Then, against up to 3 creatures within 8 squares of the target:
  //     **Attack:** Intelligence vs. Reflex
  //     **Success:** Each of them takes 3d6 + 3 × Intelligence Potency Electric damage.
  //     **Failure:** Each of them takes half Electric damage.
  {
    // Intelligence vs. Fortitude against a creature within medium range. Hit: Burning (Low fire) for 2 rounds. When it ends on a Primed creature, the
    // creature detonates: Intelligence vs. Reflex against each creature in a 3-square sphere around it. Hit: High fire damage and they are affected
    // by Living Bomb. Miss: half damage.
    name: 'Living Bomb',
    actions: [
      action({
        class: ActionClass.Action,
        potency: IntelligencePotency,
        targeting: select({
          range: RangeBand.Medium,
          effects: [
            test({
              offense: IntelligenceAttackRating,
              defense: FortitudeDefense,
              outcomes: {
                success: [condition(LivingBomb)],
              },
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **1 Major Action**
  // **Target:** One creature within 8 squares
  //   **Attack:** Intelligence vs. Fortitude
  //   **Success:** The target is affected by Living Bomb for 2 rounds.
  //
  // **Living Bomb** · Condition (Burning) for 2 rounds
  //   Ongoing:
  //     The affected creature takes 1d6 + Intelligence Potency Fire damage.
  //   When it ends:
  //     If the affected creature is Primed:
  //       The affected creature's Primed ends.
  //       Then, against each creature in a 3-square burst around the affected creature:
  //         **Attack:** Intelligence vs. Reflex
  //         **Success:** Each of them takes 3d6 + 3 × Intelligence Potency Fire damage.
  //           Each of them is affected by Living Bomb for 2 rounds.
  //         **Failure:** Each of them takes half Fire damage.
  {
    // Choose a creature within medium range that is Primed and Burning. It detonates and immediately takes the damage from each of its Burning
    // conditions, then those conditions end.
    name: 'Combustion',
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          range: RangeBand.Medium,
          filter: [Primed, Burning],
          effects: [damage(ongoingDamage(Burning), Fire), end(Burning), end(Primed)],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MinorActions }],
  },
  // Rendered:
  // **1 Minor Action**
  // **Target:** One creature that is Primed and Burning within 8 squares
  //   The target takes Fire damage equal to the total ongoing damage of the target's Burning conditions.
  //   The target's Burning ends.
  //   The target's Primed ends.
  {
    // Choose three different creatures within long range. The first takes Medium damage, the second is Prone, the third is Slowed.
    name: 'Split Shot',
    actions: [
      action({
        class: ActionClass.Action,
        potency: AgilityPotency,
        targeting: [
          select({ range: RangeBand.Long, effects: [damage(Band.Medium, Physical)] }),
          select({ range: RangeBand.Long, previous: PreviousTargets.Exclude, effects: [condition(Prone)] }),
          select({ range: RangeBand.Long, previous: PreviousTargets.Exclude, effects: [condition(Slowed, { duration: ActionDurations.rounds(1) })] }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  },
  // Rendered:
  // **1 Major Action**
  // **Target:** One creature within 12 squares
  //   The target takes 2d6 + 2 × Agility Potency Physical damage.
  // Then, **Target:** One different creature within 12 squares
  //   The target is Prone.
  // Then, **Target:** One different creature within 12 squares
  //   The target is Slowed for 1 round.
  {
    // An ally within 6 squares makes a melee basic attack against a creature within its reach. Hit: the ally adds your Intelligence modifier to the
    // damage.
    name: "Commander's Strike (4e)",
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          range: 6,
          targets: [ActionRelation.Ally],
          effects: [useAttack({ tags: [Melee] }, { by: ActionRole.Target, damageBonus: Dnd4e.IntelligenceModifier.variable })],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** An ally within 6 squares
  //   The target makes a Melee attack, adding your Intelligence Modifier to its damage.
  {
    // Strength vs. AC. Hit: 3[W] + Strength modifier damage, and you can slide an ally adjacent to you 1 square. Until the end of the encounter,
    // immediately after you or an ally within 10 squares of you hits with an attack, that attacker can slide an ally adjacent to him or her 1 square.
    // Miss: Choose an ally within 10 squares of you. Until the end of the encounter, immediately after the ally hits with an attack, he or she can
    // slide an ally adjacent to him or her 1 square.
    name: 'White Raven Onslaught (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          effects: [
            useAttack(
              { tags: [Weapon] },
              {
                offense: Dnd4e.StrengthModifier,
                defense: Dnd4e.ArmorClass,
                potency: Dnd4e.StrengthModifier,
                dice: 3,
                outcomes: {
                  success: [
                    choose(
                      [
                        {
                          effects: [
                            select({ from: ActionRole.Self, range: 1, targets: [ActionRelation.Ally], effects: [move(MovementType.Slide, 1)] }),
                          ],
                        },
                      ],
                      { optional: true }
                    ),
                    select({
                      from: ActionRole.Self,
                      effects: [
                        condition('White Raven Onslaught', {
                          duration: ActionDurations.until(GameTimeUnit.Encounter),
                          triggers: [
                            trigger({
                              event: TriggerEvent.HitsWithAttack,
                              subject: { range: 10, targets: [ActionRelation.Origin, ActionRelation.Ally] },
                              targeting: choose(
                                [
                                  {
                                    effects: [
                                      select({
                                        from: ActionRole.Subject,
                                        range: 1,
                                        targets: [ActionRelation.Ally],
                                        effects: [move(MovementType.Slide, 1)],
                                      }),
                                    ],
                                  },
                                ],
                                { by: ActionRole.Subject, optional: true }
                              ),
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                  failure: [
                    select({
                      from: ActionRole.Self,
                      range: 10,
                      targets: [ActionRelation.Ally],
                      effects: [
                        condition('White Raven Onslaught', {
                          duration: ActionDurations.until(GameTimeUnit.Encounter),
                          triggers: [
                            trigger({
                              event: TriggerEvent.HitsWithAttack,
                              subject: ActionRole.Bearer,
                              targeting: choose(
                                [
                                  {
                                    effects: [
                                      select({
                                        from: ActionRole.Subject,
                                        range: 1,
                                        targets: [ActionRelation.Ally],
                                        effects: [move(MovementType.Slide, 1)],
                                      }),
                                    ],
                                  },
                                ],
                                { by: ActionRole.Subject, optional: true }
                              ),
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                },
              }
            ),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One creature within range
  //   You make a Weapon attack against the target.
  //   **Attack:** Strength Modifier vs. Armor Class
  //   **Success:** The target takes 3× ability damage dice + Strength Modifier damage. You can:
  //       Against an ally within 1 square:
  //         Slide that creature 1 square.
  //     You are affected by White Raven Onslaught until the end of the encounter.
  //       **Trigger:** You or an ally within 10 squares hits with an attack
  //       The triggering creature can:
  //         **Target:** An ally within 1 square of the triggering creature
  //           Slide the target 1 square.
  //   **Failure:** Against an ally within 10 squares:
  //       That creature is affected by White Raven Onslaught until the end of the encounter.
  //         **Trigger:** The affected creature hits with an attack
  //         The triggering creature can:
  //           **Target:** An ally within 1 square of the triggering creature
  //             Slide the target 1 square.
  {
    // Requirement: wielding a light blade. Dexterity vs. AC against one creature in melee. Hit: 1[W] + Dex damage. If the target attacks you before
    // the start of your next turn, you make your riposte against it as an immediate interrupt: Strength vs. AC, 1[W] + Str damage.
    name: 'Riposte Strike (4e)',
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          effects: [
            useAttack(
              { tags: [Weapon, LightBlade] },
              {
                offense: Dnd4e.DexterityModifier,
                defense: Dnd4e.ArmorClass,
                potency: Dnd4e.DexterityModifier,
                outcomes: {
                  success: [
                    condition('Riposte', {
                      duration: ActionDurations.rounds(1, { boundary: TurnBoundary.TurnStart }),
                      actions: [
                        action({
                          class: ActionClass.Interrupt,
                          costs: [{ cost: 1, resource: Dnd4eActionEconomy.ImmediateActions }],
                          trigger: { event: TriggerEvent.Attacks, object: ActionRole.Self },
                          targeting: select({
                            from: ActionRole.Subject,
                            effects: [
                              useAttack(
                                { tags: [Weapon, LightBlade] },
                                { offense: Dnd4e.StrengthModifier, defense: Dnd4e.ArmorClass, potency: Dnd4e.StrengthModifier }
                              ),
                              end(),
                            ],
                          }),
                        }),
                      ],
                    }),
                  ],
                },
              }
            ),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One creature within range
  //   You make a Weapon Light Blade attack against the target.
  //   **Attack:** Dexterity Modifier vs. Armor Class
  //   **Success:** The target takes ability damage dice + Dexterity Modifier damage. The target is affected by Riposte until the start of your next turn.
  //       **Interrupt** · 1 Immediate Action
  //       **Trigger:** The affected creature attacks you
  //       **Target:** The triggering creature
  //         You make a Weapon Light Blade attack against the triggering creature.
  //         **Attack:** Strength Modifier vs. Armor Class
  //         **Success:** The triggering creature takes ability damage dice + Strength Modifier damage.
  //         Riposte ends.
  {
    // Daily, Arcane, Implement, Psychic, Teleportation. Ranged 10. Target: one creature. Attack: Constitution vs. Will. Hit: 2d10 + Constitution
    // modifier psychic damage, and you teleport the target to an unoccupied square within 3 squares of you. Sustain Minor: Make a Constitution vs.
    // Will attack against the target. On a hit, you teleport the target to an unoccupied square within 3 squares of you. On a miss, the effect ends.
    name: 'Summons of Khirad (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        potency: Dnd4e.ConstitutionModifier,
        targeting: select({
          range: 10,
          effects: [
            test({
              offense: Dnd4e.ConstitutionModifier,
              defense: Dnd4e.Will,
              outcomes: {
                success: [
                  damage(amount({ dice: RandomExpressions.dice(2, 10), potencyMultiplier: 1 }), Psychic),
                  move(MovementType.Teleport, null, { destination: { within: 3, of: ActionRole.Self } }),
                  condition('Summons of Khirad', {
                    duration: [
                      ActionDurations.upkeep(
                        action({
                          name: 'Sustain',
                          class: ActionClass.Action,
                          costs: [{ cost: 1, resource: Dnd4eActionEconomy.MinorActions }],
                          targeting: select({
                            effects: [
                              test({
                                offense: Dnd4e.ConstitutionModifier,
                                defense: Dnd4e.Will,
                                outcomes: {
                                  success: [move(MovementType.Teleport, null, { destination: { within: 3, of: ActionRole.Self } })],
                                  failure: [end()],
                                },
                              }),
                            ],
                          }),
                        })
                      ),
                      ActionDurations.minutes(5),
                    ],
                  }),
                ],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One creature within 10 squares
  //   **Attack:** Constitution Modifier vs. Will
  //   **Success:** The target takes 2d10 + Constitution Modifier Psychic damage.
  //     Teleport the target to a space within 3 squares of you.
  //     The target is affected by Summons of Khirad until the end of your next turn, extended each time you use Sustain, for up to 5 minutes.
  //       **Sustain** · 1 Minor Action
  //       **Target:** The affected creature
  //         **Attack:** Constitution Modifier vs. Will
  //         **Success:** Teleport the affected creature to a space within 3 squares of you.
  //         **Failure:** Summons of Khirad ends.
  {
    // Daily, Arcane, Cold, Conjuration, Implement. Ranged 20. Effect: You conjure a 5-foot-tall hand of ice in an unoccupied square within range,
    // and the hand attacks. As a move action, you can move the hand up to 6 squares. Target: One creature adjacent to the hand. Attack: Intelligence
    // vs. Reflex. Hit: 2d8 + Intelligence modifier cold damage, and the hand grabs the target. If the target attempts to escape, the hand uses your
    // Fortitude or Reflex defense. Sustain Minor: A target grabbed by the hand takes 1d8 + Intelligence modifier cold damage when you sustain this
    // power. As a standard action, you can attack another target with the hand, but it must release a target it has grabbed.
    name: "Bigby's Icy Grasp (4e)",
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        potency: Dnd4e.IntelligenceModifier,
        targeting: zone({
          name: 'Icy Hand',
          range: 20,
          duration: [
            ActionDurations.upkeep(
              action({
                name: 'Sustain',
                class: ActionClass.Action,
                costs: [{ cost: 1, resource: Dnd4eActionEconomy.MinorActions }],
                targeting: select({
                  from: ActionRole.Bearer,
                  range: 1,
                  filter: [Grabbed],
                  effects: [damage(amount({ dice: RandomExpressions.dice(1, 8), potencyMultiplier: 1 }), Cold)],
                }),
              })
            ),
            ActionDurations.minutes(5),
          ],
          immediateEffects: [
            select({
              range: 1,
              effects: [
                test({
                  offense: Dnd4e.IntelligenceModifier,
                  defense: Dnd4e.Reflex,
                  outcomes: {
                    success: [
                      damage(amount({ dice: RandomExpressions.dice(2, 8), potencyMultiplier: 1 }), Cold),
                      condition(Grabbed, { duration: SustainMinor }),
                      descriptive('If the target attempts to escape, the hand uses your Fortitude or Reflex defense.'),
                    ],
                  },
                }),
              ],
            }),
          ],
          actions: [
            action({
              name: 'Move',
              class: ActionClass.Action,
              costs: [{ cost: 1, resource: Dnd4eActionEconomy.MoveActions }],
              targeting: select({ from: ActionRole.Bearer, effects: [move(MovementType.Move, 6)] }),
            }),
            action({
              name: 'Attack',
              class: ActionClass.Action,
              costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
              targeting: [
                select({ from: ActionRole.Bearer, range: 1, filter: [Grabbed], effects: [end(Grabbed)] }),
                select({
                  from: ActionRole.Bearer,
                  range: 1,
                  effects: [
                    test({
                      offense: Dnd4e.IntelligenceModifier,
                      defense: Dnd4e.Reflex,
                      outcomes: {
                        success: [
                          damage(amount({ dice: RandomExpressions.dice(2, 8), potencyMultiplier: 1 }), Cold),
                          condition(Grabbed, { duration: SustainMinor }),
                          descriptive('If the target attempts to escape, the hand uses your Fortitude or Reflex defense.'),
                        ],
                      },
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // Creates Icy Hand in a point within 20 squares until the end of your next turn, extended each time you use Sustain, for up to 5 minutes.
  //   Then, against one creature within 1 square of Icy Hand:
  //     **Attack:** Intelligence Modifier vs. Reflex
  //     **Success:** That creature takes 2d8 + Intelligence Modifier Cold damage.
  //       That creature is Grabbed (sustain minor).
  //       If the target attempts to escape, the hand uses your Fortitude or Reflex defense.
  //   **Move** · 1 Move Action
  //   **Target:** Icy Hand
  //     Move Icy Hand 6 squares.
  //   **Attack** · 1 Standard Action
  //   **Target:** One creature that is Grabbed within 1 square of Icy Hand
  //     The target's Grabbed ends.
  //   Then, **Target:** One creature within 1 square of Icy Hand
  //     **Attack:** Intelligence Modifier vs. Reflex
  //     **Success:** The target takes 2d8 + Intelligence Modifier Cold damage.
  //       The target is Grabbed (sustain minor).
  //       If the target attempts to escape, the hand uses your Fortitude or Reflex defense.
  //   **Sustain** · 1 Minor Action
  //   **Target:** One creature that is Grabbed within 1 square of Icy Hand
  //     The target takes 1d8 + Intelligence Modifier Cold damage.
  {
    // Daily, Divine. Immediate Interrupt. Close burst 1. Trigger: An adjacent ally is hit by a melee or a ranged attack. Effect: You are hit by the
    // attack instead.
    name: "Martyr's Blessing (4e)",
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.ImmediateActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Interrupt,
        trigger: { event: TriggerEvent.HitByAttack, subject: { range: 1, targets: [ActionRelation.Ally] }, source: { tags: [[Melee, Ranged]] } },
        targeting: select({ from: ActionRole.Self, effects: [redirect()] }),
      }),
    ],
  },
  // Rendered:
  // **Interrupt** · 1 Immediate Action
  // **Trigger:** An ally within 1 square is hit by an attack with a Melee or Ranged action
  // **Target:** Self
  //   The triggering attack targets you instead.
  {
    // Encounter, Martial, Weapon. Immediate Interrupt. Melee or Ranged weapon. Trigger: You or an ally is attacked by a creature. Target: The
    // attacking creature. Attack: Strength vs. AC (melee) or Dexterity vs. AC (ranged). Hit: 1[W] + Strength modifier damage (melee) or 1[W] +
    // Dexterity modifier damage (ranged). The target takes a penalty to its attack roll for the triggering attack equal to 3 + your Wisdom modifier.
    name: 'Disruptive Strike (4e)',
    resource: PerEncounter,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.ImmediateActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Interrupt,
        trigger: {
          event: TriggerEvent.Attacks,
          subject: { targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy] },
          object: { targets: [ActionRelation.Origin, ActionRelation.Ally] },
        },
        targeting: select({
          from: ActionRole.Subject,
          effects: [
            choose([
              {
                label: 'Melee',
                effects: [
                  useAttack(
                    { tags: [Melee] },
                    {
                      offense: Dnd4e.StrengthModifier,
                      defense: Dnd4e.ArmorClass,
                      potency: Dnd4e.StrengthModifier,
                      outcomes: { success: [modify(ModifyTarget.Roll, negative(NumericExpressions.sum([3, Dnd4e.WisdomModifier.variable])))] },
                    }
                  ),
                ],
              },
              {
                label: 'Ranged',
                effects: [
                  useAttack(
                    { tags: [Ranged] },
                    {
                      offense: Dnd4e.DexterityModifier,
                      defense: Dnd4e.ArmorClass,
                      potency: Dnd4e.DexterityModifier,
                      outcomes: { success: [modify(ModifyTarget.Roll, negative(NumericExpressions.sum([3, Dnd4e.WisdomModifier.variable])))] },
                    }
                  ),
                ],
              },
            ]),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Interrupt** · 1 Immediate Action
  // **Trigger:** A creature attacks you or an ally
  // **Target:** The triggering creature
  //   You choose one:
  //     - **Melee:** You make a Melee attack against the triggering creature.
  //       **Attack:** Strength Modifier vs. Armor Class
  //       **Success:** The triggering creature takes ability damage dice + Strength Modifier damage. The triggering roll is modified by −(3 + Wisdom Modifier).
  //     - **Ranged:** You make a Ranged attack against the triggering creature.
  //       **Attack:** Dexterity Modifier vs. Armor Class
  //       **Success:** The triggering creature takes ability damage dice + Dexterity Modifier damage. The triggering roll is modified by −(3 + Wisdom Modifier).
  {
    // Daily, Martial, Weapon. Standard Action. Melee or Ranged weapon. Target: One or two creatures. Attack: You can move your speed. At any point
    // during your move, you can make two Strength vs. AC attacks with a melee weapon or two Dexterity vs. AC attacks with a ranged weapon. Hit: 3[W] +
    // Strength modifier damage (melee) or 3[W] + Dexterity modifier damage (ranged) per attack. Miss: Half damage per attack.
    name: 'Attacks on the Run (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          from: ActionRole.Self,
          effects: [
            choose([{ effects: [move(MovementType.Stride, Dnd4e.Speed.variable)] }], { optional: true }),
            descriptive('You can make the attacks at any point during the move.'),
            choose([
              {
                label: 'Melee',
                effects: [
                  select({
                    count: 2,
                    repeats: true,
                    effects: [
                      useAttack(
                        { tags: [Melee] },
                        {
                          offense: Dnd4e.StrengthModifier,
                          defense: Dnd4e.ArmorClass,
                          potency: Dnd4e.StrengthModifier,
                          dice: 3,
                          outcomes: { failure: [damage(half(TestDamage))] },
                        }
                      ),
                    ],
                  }),
                ],
              },
              {
                label: 'Ranged',
                effects: [
                  select({
                    count: 2,
                    repeats: true,
                    effects: [
                      useAttack(
                        { tags: [Ranged] },
                        {
                          offense: Dnd4e.DexterityModifier,
                          defense: Dnd4e.ArmorClass,
                          potency: Dnd4e.DexterityModifier,
                          dice: 3,
                          outcomes: { failure: [damage(half(TestDamage))] },
                        }
                      ),
                    ],
                  }),
                ],
              },
            ]),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** Self
  //   You can stride your Speed squares.
  //   You can make the attacks at any point during the move.
  //   You choose one:
  //     - **Melee:** Against up to 2 creatures within range (the same creature can be chosen more than once):
  //         You make a Melee attack against each of them.
  //         **Attack:** Strength Modifier vs. Armor Class
  //         **Success:** Each of them takes 3× ability damage dice + Strength Modifier damage.
  //         **Failure:** Each of them takes half damage.
  //     - **Ranged:** Against up to 2 creatures within range (the same creature can be chosen more than once):
  //         You make a Ranged attack against each of them.
  //         **Attack:** Dexterity Modifier vs. Armor Class
  //         **Success:** Each of them takes 3× ability damage dice + Dexterity Modifier damage.
  //         **Failure:** Each of them takes half damage.
  {
    // Encounter, Martial, Weapon. Standard Action. Close burst 3. Target: Each enemy in burst you can see. Effect: Each target must shift 2 and end
    // adjacent to you, if possible. A target that can't end adjacent to you doesn't move. You can then attack any targets that are adjacent to you
    // (close burst 1). Attack: Strength vs. AC. Hit: 1[W] + Strength modifier damage.
    name: 'Come and Get It (4e)',
    resource: PerEncounter,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: [
          select({
            from: ActionRole.Self,
            area: { type: AreaShape.Sphere, radius: 3 },
            targets: [ActionRelation.Enemy],
            effects: [move(MovementType.Shift, 2, { destination: { within: 1, of: ActionRole.Self } })],
          }),
          select({
            from: ActionRole.Self,
            area: { type: AreaShape.Sphere, radius: 1 },
            count: AnyNumber,
            previous: PreviousTargets.Only,
            effects: [useAttack({ tags: [Melee] }, { offense: Dnd4e.StrengthModifier, defense: Dnd4e.ArmorClass, potency: Dnd4e.StrengthModifier })],
          }),
        ],
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** Each enemy in a 3-square burst around you
  //   Shift each target up to 2 squares, ending within 1 square of you.
  // Then, **Target:** Any number of the targets in a 1-square burst around you
  //   You make a Melee attack against each target.
  //   **Attack:** Strength Modifier vs. Armor Class
  //   **Success:** Each target takes ability damage dice + Strength Modifier damage.
  {
    // Daily, Martial, Weapon. Standard Action. Ranged weapon. Targets: Two creatures within 3 squares of each other. Attack: Dexterity vs. AC.
    // Make two attack rolls, take the higher result, and apply it to both targets. Hit: 2[W] + Dexterity modifier damage.
    name: 'Split the Tree (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          count: 1,
          effects: [
            useAttack(
              { tags: [Ranged] },
              {
                offense: Dnd4e.DexterityModifier,
                defense: Dnd4e.ArmorClass,
                potency: Dnd4e.DexterityModifier,
                dice: 2,
                roll: NumericExpressions.max([TestDie, TestDie]),
              }
            ),
            select({
              from: ActionRole.Target,
              range: 3,
              previous: PreviousTargets.Exclude,
              effects: [
                useAttack(
                  { tags: [Ranged] },
                  {
                    offense: Dnd4e.DexterityModifier,
                    defense: Dnd4e.ArmorClass,
                    potency: Dnd4e.DexterityModifier,
                    dice: 2,
                    roll: NumericExpressions.max([TestDie, TestDie]),
                  }
                ),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One creature within range
  //   You make a Ranged attack against the target.
  //   **Attack:** Dexterity Modifier vs. Armor Class, rolling twice and using the higher
  //   **Success:** The target takes 2× ability damage dice + Dexterity Modifier damage.
  //   Then, against one different creature within 3 squares of the target:
  //     You make a Ranged attack against that creature.
  //     **Attack:** Dexterity Modifier vs. Armor Class, rolling twice and using the higher
  //     **Success:** That creature takes 2× ability damage dice + Dexterity Modifier damage.
  {
    // Daily, Martial, Weapon. Standard Action. Melee or Ranged weapon. Requirement: You must be wielding a crossbow, a light blade, or a sling.
    // Target: One creature. Attack: Dexterity vs. AC. Hit: 3[W] + Dexterity modifier damage, and you slide the target 1 square.
    // Effect: Until the end of the encounter, each time you hit the target you slide it 1 square.
    name: 'Trick Strike (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          effects: [
            useAttack(
              { tags: [Weapon, [LightBlade, Crossbow, Sling]] },
              {
                offense: Dnd4e.DexterityModifier,
                defense: Dnd4e.ArmorClass,
                potency: Dnd4e.DexterityModifier,
                dice: 3,
                outcomes: { success: [move(MovementType.Slide, 1)] },
              }
            ),
            condition('Trick Strike', {
              duration: ActionDurations.until(GameTimeUnit.Encounter),
              triggers: [
                trigger({
                  event: TriggerEvent.HitByAttack,
                  subject: ActionRole.Bearer,
                  object: ActionRole.Self,
                  targeting: select({ from: ActionRole.Bearer, effects: [move(MovementType.Slide, 1)] }),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One creature within range
  //   You make a Weapon (Light Blade, Crossbow or Sling) attack against the target.
  //   **Attack:** Dexterity Modifier vs. Armor Class
  //   **Success:** The target takes 3× ability damage dice + Dexterity Modifier damage. Slide the target 1 square.
  //   The target is affected by Trick Strike until the end of the encounter.
  //     **Trigger:** The affected creature is hit by an attack from you
  //     Slide the affected creature 1 square.
  {
    // Daily, Arcane, Implement, Sleep. Standard Action. Area burst 2 within 20 squares. Target: Each creature in burst. Attack: Intelligence vs. Will.
    // Hit: The target is slowed (save ends). If the target fails its first saving throw against this power, the target becomes unconscious (save ends).
    // Miss: The target is slowed (save ends).
    name: 'Sleep (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          range: 20,
          area: { type: AreaShape.Sphere, radius: 2 },
          effects: [
            test({
              offense: Dnd4e.IntelligenceModifier,
              defense: Dnd4e.Will,
              outcomes: {
                success: [
                  condition(Slowed, {
                    duration: SaveEnds,
                    triggers: [
                      trigger({
                        event: TriggerEvent.FailsSave,
                        targeting: select({ effects: [condition(Unconscious, { duration: SaveEnds }), end()] }),
                      }),
                    ],
                  }),
                ],
                failure: [condition(Slowed, { duration: SaveEnds })],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** Each creature in a 2-square burst within 20 squares
  //   **Attack:** Intelligence Modifier vs. Will
  //   **Success:** Each target is Slowed (save ends).
  //       **Trigger:** The affected creature fails a saving throw against Slowed
  //       The affected creature is Unconscious (save ends).
  //       Slowed ends.
  //   **Failure:** Each target is Slowed (save ends).
  {
    // Daily, Arcane, Illusion. Minor Action. Personal. Effect: Three duplicate images of yourself appear in your space, and you gain a +6 power
    // bonus to AC. Each time an attack misses you, one of your duplicate images disappears and the bonus granted by this power decreases by 2. When
    // the bonus reaches 0, all your images are gone and the power ends. Otherwise, the effect lasts for 1 hour.
    name: 'Mirror Image (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.MinorActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          from: ActionRole.Self,
          effects: [
            condition('Mirror Image', {
              duration: ActionDurations.hours(1),
              stacks: 3,
              effects: [bonus(Dnd4e.ArmorClass, NumericExpressions.multiply([ConditionStacks, 2]))],
              triggers: [
                trigger({
                  event: TriggerEvent.MissedByAttack,
                  targeting: select({ effects: [removeStacks(1)] }),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Minor Action**
  // **Target:** Self
  //   You are affected by Mirror Image (3 stacks) for 1 hour. It ends early if it has no stacks left.
  //     +2 Armor Class per stack
  //     **Trigger:** An attack misses you
  //     Remove 1 stack from Mirror Image.
  {
    // Encounter, Charm, Divine, Implement. Standard Action. Ranged 10. Target: One creature. Attack: Wisdom vs. Will. Hit: The target is dazed until
    // the end of your next turn. In addition, you can choose to knock the target prone or slide the target a number of squares equal to 3 + your
    // Charisma modifier.
    name: 'Command (4e)',
    resource: PerEncounter,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          range: 10,
          effects: [
            test({
              offense: Dnd4e.WisdomModifier,
              defense: Dnd4e.Will,
              outcomes: {
                success: [
                  condition(Dazed, { duration: ActionDurations.rounds(1, { boundary: TurnBoundary.TurnEnd }) }),
                  choose(
                    [
                      { label: 'Prone', effects: [condition(Prone)] },
                      { label: 'Slide', effects: [move(MovementType.Slide, NumericExpressions.sum([3, Dnd4e.CharismaModifier.variable]))] },
                    ],
                    { optional: true }
                  ),
                ],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One creature within 10 squares
  //   **Attack:** Wisdom Modifier vs. Will
  //   **Success:** The target is Dazed until the end of your next turn.
  //     You can choose one:
  //       - **Prone:** The target is Prone.
  //       - **Slide:** Slide the target 3 + Charisma Modifier squares.
  {
    // At-Will, Divine, Implement, Radiant. Standard Action. Ranged 5. Target: One creature. Attack: Wisdom vs. Reflex. Hit: 1d6 + Wisdom modifier
    // radiant damage, and one ally you can see chooses either to gain temporary hit points equal to your Charisma modifier + one-half your level or to
    // make a saving throw. Increase damage to 2d6 + Wisdom modifier at 21st level.
    name: 'Sacred Flame (4e)',
    actions: [
      action({
        class: ActionClass.Action,
        potency: Dnd4e.WisdomModifier,
        targeting: select({
          range: 5,
          effects: [
            test({
              offense: Dnd4e.WisdomModifier,
              defense: Dnd4e.Reflex,
              outcomes: {
                success: [
                  damage(amount({ dice: RandomExpressions.dice(1, 6), potencyMultiplier: 1 }), Radiant),
                  select({
                    from: ActionRole.Self,
                    range: UnlimitedRange,
                    targets: [ActionRelation.Ally],
                    effects: [
                      choose(
                        [
                          {
                            label: 'Temporary hit points',
                            effects: [
                              gainResource(
                                TemporaryHitPoints,
                                amount({ bonus: NumericExpressions.sum([Dnd4e.CharismaModifier.variable, Dnd4e.HalfLevel]) })
                              ),
                            ],
                          },
                          { label: 'Saving throw', effects: [testDuration(SaveEnds)] },
                        ],
                        { by: ActionRole.Target }
                      ),
                    ],
                  }),
                ],
              },
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One creature within 5 squares
  //   **Attack:** Wisdom Modifier vs. Reflex
  //   **Success:** The target takes 1d6 + Wisdom Modifier Radiant damage.
  //     An ally chooses one:
  //       - **Temporary hit points:** It gains Charisma Modifier + one-half Level temporary hit points.
  //       - **Saving throw:** It makes a saving throw.
  {
    // Encounter, Divine. Standard Action. Ranged 10. Target: You or one creature. Effect: The target receives a +5 bonus to all defenses. The effect
    // lasts until the target attacks or until the end of your next turn.
    name: 'Sanctuary (4e)',
    resource: PerEncounter,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          range: 10,
          targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy],
          effects: [
            condition('Sanctuary', {
              duration: [ActionDurations.rounds(1, { boundary: TurnBoundary.TurnEnd }), ActionDurations.endsOn({ event: TriggerEvent.Attacks })],
              effects: [bonus(Dnd4e.ArmorClass, 5), bonus(Dnd4e.Fortitude, 5), bonus(Dnd4e.Reflex, 5), bonus(Dnd4e.Will, 5)],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** You or one creature within 10 squares
  //   The target is affected by Sanctuary until the end of your next turn or until it attacks a creature.
  //     +5 Armor Class
  //     +5 Fortitude
  //     +5 Reflex
  //     +5 Will
  {
    // Daily, Divine, Implement, Radiant. Standard Action. Close burst 1. Target: Each enemy in burst. Attack: Charisma vs. Will. Hit: 2d8 + Charisma
    // modifier radiant damage. Effect: The targets are weakened (save ends). Special: You cannot use this power if any allies are within 5 squares of
    // you.
    name: 'One Stands Alone (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        requirement: Expressions.equals([
          ArrayExpressions.length(ArrayExpressions.filter(creaturesWithin(ActionRole.Self, 5), (it) => isRelation(it, ActionRelation.Ally))),
          0,
        ]),
        potency: Dnd4e.CharismaModifier,
        targeting: select({
          from: ActionRole.Self,
          area: { type: AreaShape.Sphere, radius: 1 },
          targets: [ActionRelation.Enemy],
          effects: [
            test({
              offense: Dnd4e.CharismaModifier,
              defense: Dnd4e.Will,
              outcomes: { success: [damage(amount({ dice: RandomExpressions.dice(2, 8), potencyMultiplier: 1 }), Radiant)] },
            }),
            condition(Weakened, { duration: SaveEnds }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action** · Requirement: No ally is within 5 squares of you.
  // **Target:** Each enemy in a 1-square burst around you
  //   **Attack:** Charisma Modifier vs. Will
  //   **Success:** Each target takes 2d8 + Charisma Modifier Radiant damage.
  //   Each target is Weakened (save ends).
  {
    // At-Will, Divine, Weapon. Standard Action. Melee weapon. Target: One creature. Attack: Strength + 1 per enemy adjacent to you vs. AC. Hit: 1[W]
    // + Strength modifier damage. Increase damage to 2[W] + Strength modifier at 21st level.
    name: 'Valiant Strike (4e)',
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          effects: [
            useAttack(
              { tags: [Melee] },
              {
                offense: Dnd4e.StrengthModifier,
                defense: Dnd4e.ArmorClass,
                potency: Dnd4e.StrengthModifier,
                attackBonus: ArrayExpressions.length(
                  ArrayExpressions.filter(creaturesWithin(ActionRole.Self, 1), (it) => isRelation(it, ActionRelation.Enemy))
                ),
              }
            ),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One creature within range
  //   You make a Melee attack against the target.
  //   **Attack:** Strength Modifier vs. Armor Class, with a bonus to the attack roll equal to the number of enemies within 1 square of you
  //   **Success:** The target takes ability damage dice + Strength Modifier damage.
  {
    // Daily, Martial, Stance, Weapon. Minor Action. Personal. Effect: Any enemy that starts its turn adjacent to you takes 1[W] damage, as long as
    // you are able to make opportunity attacks.
    name: 'Rain of Steel (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.MinorActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          from: ActionRole.Self,
          effects: [
            condition('Rain of Steel', {
              duration: ActionDurations.until(GameTimeUnit.Encounter),
              effects: [CharacterEffects.descriptive('This is a stance. It ends when you take another stance.')],
              triggers: [
                trigger({
                  event: TriggerEvent.TurnStart,
                  subject: { range: 1, targets: [ActionRelation.Enemy] },
                  requirement: 'You are able to make opportunity attacks.',
                  targeting: select({
                    from: ActionRole.Subject,
                    effects: [withAttack({ tags: [Melee, Weapon] }, [damage(AttackDamageDice)])],
                  }),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Minor Action**
  // **Target:** Self
  //   You are affected by Rain of Steel until the end of the encounter.
  //     This is a stance. It ends when you take another stance.
  //     **Trigger:** An enemy within 1 square starts its turn · Requirement: You are able to make opportunity attacks.
  //     The triggering creature takes damage equal to the damage dice of your Melee Weapon attack.
  {
    // Daily. Arcane. Standard Action, Ranged 10. Target: One conjuration or zone. Attack: Intelligence vs. the Will defense of the creator of the conjuration or the zone. Hit: The conjuration or the zone is destroyed. All its effects end, including those that normally last until a target saves.
    name: 'Dispel Magic (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          range: 10,
          types: [TargetType.Conjuration, TargetType.Zone],
          effects: [
            test({
              offense: Dnd4e.IntelligenceModifier,
              defense: Dnd4e.Will,
              against: ActionRole.Creator,
              outcomes: { success: [destroy()] },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One conjuration or zone within 10 squares
  //   **Attack:** Intelligence Modifier vs. Will of its creator
  //   **Success:** The conjuration or zone is destroyed.
  {
    // Daily, Martial, Reliable, Weapon. Standard Action. Melee weapon. Target: One creature. Attack: Strength vs. AC. Hit: 3[W] + Strength modifier
    // damage. Reliable: if you miss, the power is not expended.
    name: 'Brute Strike (4e)',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          effects: [
            useAttack(
              { tags: [Melee, Weapon] },
              {
                offense: Dnd4e.StrengthModifier,
                defense: Dnd4e.ArmorClass,
                potency: Dnd4e.StrengthModifier,
                dice: 3,
                outcomes: { failure: [refund()] },
              }
            ),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Standard Action**
  // **Target:** One creature within range
  //   You make a Melee Weapon attack against the target.
  //   **Attack:** Strength Modifier vs. Armor Class
  //   **Success:** The target takes 3× ability damage dice + Strength Modifier damage.
  //   **Failure:** This use is not expended.
  {
    // Cleric, Divine. Cost: expend a harm or heal spell. Make a melee Strike and add the spell's damage to the Strike's damage. This is vitality damage
    // if you expended a heal spell or void damage if you expended a harm spell. The spell is expended with no effect if your Strike fails or hits a
    // creature that isn't damaged by that energy type.
    name: 'Channel Smite (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        targeting: select({
          effects: [
            withAttack(
              { tags: [[HealSpell, HarmSpell]] },
              [
                useAttack(
                  { tags: [Melee, Weapon] },
                  {
                    outcomes: {
                      success: [damage(AttackDamage, AttackDamageType)],
                      criticalSuccess: [damage(double(AttackDamage), AttackDamageType)],
                    },
                  }
                ),
              ],
              { expend: true }
            ),
          ],
        }),
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **2 Actions**
  // **Target:** One creature within range
  //   You expend a Heal Spell or Harm Spell attack.
  //   You make a Melee Weapon attack against the target.
  //   **Success:** The target takes extra damage equal to the damage of that Heal Spell or Harm Spell attack, of its damage type.
  //   **Critical Success:** The target takes extra damage equal to 2× the damage of that Heal Spell or Harm Spell attack, of its damage type.
  {
    // Barbarian, Fighter. Flourish. You Stride up to your Speed. During this Stride you can try to move through enemies' spaces: roll one Athletics
    // check and compare it to the Fortitude DC of each creature whose space you try to enter. On a success you move through its space; on a failure
    // your movement ends before you enter it. If you end within melee reach of at least one enemy, you can make a melee Strike against it.
    name: 'Barreling Charge (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Flourish],
        targeting: [
          select({
            from: ActionRole.Self,
            effects: [
              move(MovementType.Stride, Pf2e.Speed.variable),
              descriptive(
                "During this Stride you can try to move through enemies' spaces. Roll one Athletics check and compare it to the Fortitude DC of each enemy whose space you try to enter: on a success you move through its space, on a failure your movement ends before you enter it."
              ),
            ],
          }),
          select({
            targets: [ActionRelation.Enemy],
            effects: [choose([{ effects: [useAttack({ tags: [Melee, Weapon] })] }], { optional: true })],
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **2 Actions**
  // **Target:** Self
  //   You stride your Speed feet.
  //   During this Stride you can try to move through enemies' spaces. Roll one Athletics check and compare it to the Fortitude DC of each enemy whose space you try to enter: on a success you move through its space, on a failure your movement ends before you enter it.
  // Then, **Target:** One enemy within range
  //   You can make a Melee Weapon attack against the target.
  {
    // Fortune, Halfling. Frequency: once per day. Trigger: You fail a skill check or saving throw. Effect: You can reroll the triggering check, but you
    // must use the new result, even if it's worse than your first roll.
    name: 'Halfling Luck (PF2e)',
    resource: PerDay,
    costs: [{ cost: 1 }],
    actions: [
      action({
        class: ActionClass.Free,
        tags: [Fortune],
        trigger: { event: TriggerEvent.FailsTest, tests: [SkillCheck, SavingThrow] },
        targeting: select({ from: ActionRole.Self, effects: [reroll()] }),
      }),
    ],
  },
  // Rendered:
  // **Free Action**
  // **Trigger:** You fail a skill check or saving throw
  // **Target:** Self
  //   Reroll the triggering roll and use the new result.
  {
    // General. Trigger: While you have your shield raised, you would take physical damage (bludgeoning, piercing, or slashing) from an attack.
    // Effect: Your shield prevents you from taking an amount of damage up to the shield's Hardness. You and the shield each take any remaining damage,
    // possibly breaking or destroying the shield.
    name: 'Shield Block (PF2e)',
    actions: [
      action({
        class: ActionClass.Reaction,
        trigger: {
          event: TriggerEvent.HitByAttack,
          damageTypes: [Bludgeoning, Piercing, Slashing],
          requirement: 'Your shield is raised.',
        },
        targeting: select({
          from: ActionRole.Self,
          effects: [
            descriptive(
              'Your shield prevents you from taking an amount of damage up to its Hardness. You and the shield each take any remaining damage, possibly breaking or destroying the shield.'
            ),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: Pf2eActionEconomy.Reactions }],
  },
  // Rendered:
  // **Reaction** · 1 Reaction
  // **Trigger:** You are hit by an attack that deals bludgeoning, piercing or slashing damage · Requirement: Your shield is raised.
  // **Target:** Self
  //   Your shield prevents you from taking an amount of damage up to its Hardness. You and the shield each take any remaining damage, possibly breaking or destroying the shield.
  {
    // Bard, Sorcerer, Wizard. Concentrate, Metamagic. Frequency: once per day. If your next action is to cast a cantrip or a spell that is at least 2
    // ranks lower than the highest-rank spell slot you have, reduce the number of actions to cast it by 1 (minimum 1 action).
    name: 'Quickened Casting (PF2e)',
    resource: PerDay,
    costs: [{ cost: 1 }],
    actions: [
      action({
        class: ActionClass.Free,
        tags: [Concentrate, Metamagic],
        targeting: select({
          from: ActionRole.Self,
          effects: [
            condition('Quickened Casting', {
              duration: ActionDurations.endsOn({ event: TriggerEvent.UsesAction }),
              triggers: [
                trigger({
                  event: TriggerEvent.UsesAction,
                  source: { tags: [[Cantrip, Spell]] },
                  requirement: 'If it is not a cantrip, it is at least 2 ranks lower than your highest-rank spell slot.',
                  targeting: select({
                    from: ActionRole.Self,
                    effects: [setCost(Pf2eActionEconomy.Actions, NumericExpressions.max([1, NumericExpressions.sum([ActionCost, -1])]))],
                  }),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Free Action**
  // **Target:** Self
  //   You are affected by Quickened Casting until you use an action.
  //     **Trigger:** You use a Cantrip or Spell action · Requirement: If it is not a cantrip, it is at least 2 ranks lower than your highest-rank spell slot.
  //     The triggering action costs 1 fewer Action (minimum 1).
  {
    // Concentrate, Manipulate, Sanctified, Spirit. Range 120 feet. Duration: sustained up to 1 minute. A Medium guardian made of magical force
    // appears in an unoccupied space in range. It has 50 Hit Points that it can't recover and can lose only when protecting a creature. When you
    // Cast the Spell and each time you Sustain it, you can have the guardian move to any unoccupied space within 120 feet of you and either attack
    // or protect. Attack: the guardian makes a melee spell attack against an adjacent creature, dealing 3d8 damage on a hit (double on a critical
    // hit), of the chosen weapon's damage type (or spirit, if more detrimental). This attack uses and contributes to your multiple attack penalty.
    // Protect: the guardian protects a creature of your choice; each time that creature would take damage while the guardian is adjacent to it,
    // the guardian takes the first 10 damage instead. This lasts until you command the guardian to attack or protect another creature, or it is
    // destroyed. Heightened (+2): damage +1d8, Hit Points +20.
    name: 'Spiritual Guardian (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate, Sanctified, SpiritTrait],
        targeting: conjure({
          creature: SpiritualGuardian,
          range: 120,
          duration: [
            ActionDurations.minutes(1),
            ActionDurations.upkeep(
              action({
                name: 'Sustain',
                class: ActionClass.Action,
                costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }],
                targeting: select({ from: ActionRole.Bearer, effects: SpiritualGuardianCommand }),
              })
            ),
          ],
          onCreate: SpiritualGuardianCommand,
        }),
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **2 Actions**
  // Conjures Spiritual Guardian in an unoccupied space within 120 feet until the end of your next turn, extended each time you use Sustain, for up to 1 minute.
  //   Spiritual Guardian has 50 Hit Points.
  //   It can lose Hit Points only when protecting a creature, and can't recover them. Creatures can move through its space but can't end their movement in it, and you and your allies can flank with it.
  //   When it appears:
  //     Move Spiritual Guardian to a space within 120 feet of you.
  //     You choose one:
  //       - **Attack:** Against one creature within 5 feet of Spiritual Guardian:
  //           **Attack:** Spell Attack vs. Armor Class
  //           **Success:** That creature takes 3d8 damage.
  //           **Critical Success:** That creature takes double damage.
  //           The damage type is the chosen weapon's (or spirit, if more detrimental). This attack uses and contributes to your multiple attack penalty.
  //       - **Protect:** The guardian protects a creature of your choice: each time it would take damage while the guardian is adjacent, the guardian takes the first 10 damage instead, until you command the guardian to attack or protect another creature.
  //   **Sustain** · 1 Action
  //   **Target:** Spiritual Guardian
  //     Move Spiritual Guardian to a space within 120 feet of you.
  //     You choose one:
  //       - **Attack:** Against one creature within 5 feet of Spiritual Guardian:
  //           **Attack:** Spell Attack vs. Armor Class
  //           **Success:** That creature takes 3d8 damage.
  //           **Critical Success:** That creature takes double damage.
  //           The damage type is the chosen weapon's (or spirit, if more detrimental). This attack uses and contributes to your multiple attack penalty.
  //       - **Protect:** The guardian protects a creature of your choice: each time it would take damage while the guardian is adjacent, the guardian takes the first 10 damage instead, until you command the guardian to attack or protect another creature.
  {
    // Concentrate, Fire, Manipulate. Range 30 feet; Area one 5-foot square; Defense Reflex; sustained up to 1 minute. You create a fire that burns
    // without fuel and moves to your commands. The flame deals 3d6 fire damage to each creature in the square in which it appears, with a basic
    // Reflex save. When you Sustain this spell, you can levitate the flame up to 10 feet. It then deals damage to each creature whose space it shared
    // at any point during its flight. This uses the same damage and save, and you roll the damage once each time you Sustain. A given creature can
    // take damage from floating flame only once per round. Heightened (+1): the damage increases by 1d6.
    name: 'Floating Flame (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Concentrate, FireTrait, Manipulate],
        targeting: zone({
          name: 'Floating Flame',
          range: 30,
          area: { type: AreaShape.Cube, size: 5 },
          duration: [
            ActionDurations.minutes(1),
            ActionDurations.upkeep(
              action({
                name: 'Sustain',
                class: ActionClass.Action,
                costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }],
                targeting: select({
                  from: ActionRole.Bearer,
                  effects: [
                    move(MovementType.Move, 10),
                    descriptive(
                      'Each creature whose space it shared during its flight takes the same damage with the same save; roll the damage once each time you Sustain. A creature can take damage from Floating Flame only once per round.'
                    ),
                  ],
                }),
              })
            ),
          ],
          immediateEffects: [
            test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Reflex,
              defenderRolls: true,
              outcomes: {
                criticalSuccess: [damage(double(TestDamage), Fire)],
                success: [damage(amount({ dice: RandomExpressions.dice(3, 6) }), Fire)],
                failure: [damage(half(TestDamage), Fire)],
              },
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **2 Actions**
  // Creates Floating Flame in a 5-foot cube centered on a point within 30 feet until the end of your next turn, extended each time you use Sustain, for up to 1 minute.
  //   When it appears, against each creature in Floating Flame:
  //     **Reflex save** against your Spell DC
  //     **Success:** Each of them takes half Fire damage.
  //     **Failure:** Each of them takes 3d6 Fire damage.
  //     **Critical Failure:** Each of them takes double Fire damage.
  //   **Sustain** · 1 Action
  //   **Target:** Floating Flame
  //     Move Floating Flame 10 feet.
  //     Each creature whose space it shared during its flight takes the same damage with the same save; roll the damage once each time you Sustain. A creature can take damage from Floating Flame only once per round.
  {
    // Healing, Manipulate, Vitality. Target: 1 willing living creature or 1 undead creature. You channel vital energy to heal the living or damage
    // the undead. If the target is a willing living creature, you restore 1d8 Hit Points. If the target is undead, you deal that amount of vitality
    // damage to it, and it gets a basic Fortitude save. 1 action: the spell has a range of touch. 2 actions (concentrate): the spell has a range of
    // 30 feet; if you're healing a living creature, increase the Hit Points restored by 8. 3 actions (concentrate): you disperse vital energy in a
    // 30-foot emanation; this targets all living and undead creatures in the burst. Heightened (+1): the healing or damage increases by 1d8, and the
    // extra healing for the 2-action version increases by 8.
    name: 'Heal (PF2e)',
    actions: [
      attack({
        name: '1 action (damage)',
        class: ActionClass.Action,
        costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }],
        tags: [HealSpell, Healing, Manipulate, VitalityTrait],
        range: TouchRange,
        offense: Pf2e.SpellDC,
        defense: Pf2e.Fortitude,
        defenderRolls: true,
        dice: RandomExpressions.dice(1, 8),
        damageType: Vitality,
        outcomes: {
          criticalSuccess: [damage(double(TestDamage), Vitality)],
          failure: [damage(half(TestDamage), Vitality)],
        },
      }),
      action({
        name: '1 action (healing)',
        class: ActionClass.Action,
        tags: [Healing, Manipulate, VitalityTrait],
        costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }],
        targeting: select({
          range: TouchRange,
          filter: [Living],
          effects: [gainResource(HitPoints, amount({ dice: RandomExpressions.dice(1, 8) }))],
        }),
      }),
      attack({
        name: '2 actions (damage)',
        class: ActionClass.Action,
        costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
        tags: [HealSpell, Healing, Manipulate, VitalityTrait, Concentrate],
        range: 30,
        offense: Pf2e.SpellDC,
        defense: Pf2e.Fortitude,
        defenderRolls: true,
        dice: RandomExpressions.dice(1, 8),
        damageType: Vitality,
        outcomes: {
          criticalSuccess: [damage(double(TestDamage), Vitality)],
          failure: [damage(half(TestDamage), Vitality)],
        },
      }),
      action({
        name: '2 actions (healing)',
        class: ActionClass.Action,
        tags: [Healing, Manipulate, VitalityTrait, Concentrate],
        costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
        targeting: select({
          range: 30,
          filter: [Living],
          effects: [gainResource(HitPoints, amount({ dice: RandomExpressions.dice(1, 8), bonus: 8 }))],
        }),
      }),
      action({
        name: '3 actions',
        class: ActionClass.Action,
        tags: [Healing, Manipulate, VitalityTrait, Concentrate],
        costs: [{ cost: 3, resource: Pf2eActionEconomy.Actions }],
        targeting: select({
          from: ActionRole.Self,
          area: { type: AreaShape.Sphere, radius: 30 },
          effects: [
            when(
              hasTag(Undead),
              [
                test({
                  offense: Pf2e.SpellDC,
                  defense: Pf2e.Fortitude,
                  defenderRolls: true,
                  outcomes: {
                    criticalSuccess: [damage(double(TestDamage), Vitality)],
                    success: [damage(amount({ dice: RandomExpressions.dice(1, 8) }), Vitality)],
                    failure: [damage(half(TestDamage), Vitality)],
                  },
                }),
              ],
              { otherwise: [when(hasTag(Living), [gainResource(HitPoints, amount({ dice: RandomExpressions.dice(1, 8) }))])] }
            ),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 action (damage)** · 1 Action
  // **Target:** One creature within reach
  //   **Fortitude save** against your Spell DC
  //   **Success:** The target takes half Vitality damage.
  //   **Failure:** The target takes 1d8 Vitality damage.
  //   **Critical Failure:** The target takes double Vitality damage.
  //
  // **1 action (healing)** · 1 Action
  // **Target:** One creature that is Living within reach
  //   The target gains 1d8 hit points.
  //
  // **2 actions (damage)** · 2 Actions
  // **Target:** One creature within 30 feet
  //   **Fortitude save** against your Spell DC
  //   **Success:** The target takes half Vitality damage.
  //   **Failure:** The target takes 1d8 Vitality damage.
  //   **Critical Failure:** The target takes double Vitality damage.
  //
  // **2 actions (healing)** · 2 Actions
  // **Target:** One creature that is Living within 30 feet
  //   The target gains 1d8 + 8 hit points.
  //
  // **3 actions** · 3 Actions
  // **Target:** Each creature in a 30-foot burst around you
  //   If a target is Undead:
  //     **Fortitude save** against your Spell DC
  //     **Success:** Each target takes half Vitality damage.
  //     **Failure:** Each target takes 1d8 Vitality damage.
  //     **Critical Failure:** Each target takes double Vitality damage.
  //   Otherwise:
  //     If a target is Living, it gains 1d8 hit points.
  {
    // Attack, Concentrate, Fire, Manipulate. Range 60 feet; Target 1 or more creatures; Defense AC. You fire a ray of heat and flame. Make a spell
    // attack roll against a single creature. On a hit, the target takes 2d6 fire damage, and on a critical hit, double damage. For each additional
    // action you use when Casting the Spell, you can fire an additional ray at a different target, to a maximum of three rays for 3 actions. These
    // attacks each increase your multiple attack penalty, but you don't increase it until after all the spell attack rolls. With 2 or more actions,
    // the damage increases to 4d6 fire damage on a hit. Heightened (+1): +1d6 per target for the 1-action version, +2d6 for the 2- and 3-action
    // versions.
    name: 'Blazing Bolt (PF2e)',
    actions: [1, 2, 3].map((count) =>
      action({
        class: ActionClass.Action,
        tags: [AttackTrait, Concentrate, FireTrait, Manipulate],
        costs: [{ cost: count, resource: Pf2eActionEconomy.Actions }],
        targeting: select({
          range: 60,
          count,
          effects: [
            test({
              offense: Pf2e.SpellAttack,
              defense: Pf2e.ArmorClass,
              outcomes: {
                criticalSuccess: [damage(double(TestDamage), Fire)],
                success: [damage(amount({ dice: RandomExpressions.dice(count === 1 ? 2 : 4, 6) }), Fire)],
              },
            }),
            descriptive("Each ray increases your multiple attack penalty, but not until after all of this spell's attack rolls."),
          ],
        }),
      })
    ),
  },
  // Rendered:
  // **1 Action**
  // **Target:** One creature within 60 feet
  //   **Attack:** Spell Attack vs. Armor Class
  //   **Success:** The target takes 2d6 Fire damage.
  //   **Critical Success:** The target takes double Fire damage.
  //   Each ray increases your multiple attack penalty, but not until after all of this spell's attack rolls.
  //
  // **2 Actions**
  // **Target:** Up to 2 creatures within 60 feet
  //   **Attack:** Spell Attack vs. Armor Class
  //   **Success:** Each target takes 4d6 Fire damage.
  //   **Critical Success:** Each target takes double Fire damage.
  //   Each ray increases your multiple attack penalty, but not until after all of this spell's attack rolls.
  //
  // **3 Actions**
  // **Target:** Up to 3 creatures within 60 feet
  //   **Attack:** Spell Attack vs. Armor Class
  //   **Success:** Each target takes 4d6 Fire damage.
  //   **Critical Success:** Each target takes double Fire damage.
  //   Each ray increases your multiple attack penalty, but not until after all of this spell's attack rolls.
  {
    // Barbarian, Fighter, Flourish. You make a wide, arcing swing. Make a melee Strike and compare the attack roll result to the AC of up to two
    // foes, each of whom must be within your melee reach and adjacent to each other. Roll damage only once and apply it to each creature you hit.
    // A Swipe counts as two attacks for your multiple attack penalty. If you're using a weapon with the sweep trait, its modifier applies to all
    // your Swipe attacks.
    name: 'Swipe (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Flourish],
        targeting: select({
          count: 2,
          targets: [ActionRelation.Enemy],
          effects: [
            descriptive(
              "The targets must be adjacent to each other. Roll the attack once and compare it to each target's AC, and roll damage once for every target you hit."
            ),
            useAttack({ tags: [Melee, Weapon] }),
            descriptive(
              'Swipe counts as two attacks for your multiple attack penalty. With a sweep weapon, its modifier applies to all your Swipe attacks.'
            ),
          ],
        }),
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **2 Actions**
  // **Target:** Up to 2 enemies within range
  //   The targets must be adjacent to each other. Roll the attack once and compare it to each target's AC, and roll damage once for every target you hit.
  //   You make a Melee Weapon attack against each target.
  //   Swipe counts as two attacks for your multiple attack penalty. With a sweep weapon, its modifier applies to all your Swipe attacks.
  {
    // Fighter. Requirements: You are wielding two melee weapons, each in a different hand. Make two Strikes, one with each of your two melee weapons,
    // each using your current multiple attack penalty. Both Strikes must have the same target. If the second Strike is made with a weapon that
    // doesn't have the agile trait, it takes a –2 penalty. If both attacks hit, combine their damage, and then add any other applicable effects
    // from both weapons. You add any precision damage only once, to the attack of your choice. Combine the damage from both Strikes and apply
    // resistances and weaknesses only once. This counts as two attacks when calculating your multiple attack penalty.
    name: 'Double Slice (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        requirement: 'You are wielding two melee weapons, each in a different hand.',
        targeting: select({
          effects: [
            useAttack({ tags: [Melee, Weapon] }),
            useAttack({ tags: [Melee, Weapon] }),
            descriptive(
              'Use a different weapon for each Strike, both at your current multiple attack penalty; the second takes a –2 penalty unless its weapon is agile. If both hit, combine their damage (precision damage only once) and apply resistances and weaknesses once. This counts as two attacks for your multiple attack penalty.'
            ),
          ],
        }),
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **2 Actions** · Requirement: You are wielding two melee weapons, each in a different hand.
  // **Target:** One creature within range
  //   You make a Melee Weapon attack against the target.
  //   You make a Melee Weapon attack against the target.
  //   Use a different weapon for each Strike, both at your current multiple attack penalty; the second takes a –2 penalty unless its weapon is agile. If both hit, combine their damage (precision damage only once) and apply resistances and weaknesses once. This counts as two attacks for your multiple attack penalty.
  {
    // Witch, Wizard. Trigger: A creature Casts a Spell that you have prepared. When a foe Casts a Spell and you can see its manifestations, you can
    // use your magic to disrupt it. You expend a prepared spell to counter the triggering creature's casting of that same spell. You lose your
    // spell slot as if you had cast the triggering spell. You then attempt to counteract the triggering spell. Special: this feat has the trait
    // corresponding to the tradition of spells you cast.
    name: 'Counterspell (PF2e)',
    actions: [
      action({
        class: ActionClass.Reaction,
        trigger: {
          event: TriggerEvent.UsesAction,
          subject: { targets: [ActionRelation.Enemy] },
          source: { tags: [Spell] },
          requirement: 'You have the triggering spell prepared and can see its manifestations.',
        },
        targeting: select({
          from: ActionRole.Self,
          effects: [
            descriptive(
              'Expend your prepared copy of the triggering spell, losing the slot as if you had cast it. Then attempt to counteract the triggering spell; if you succeed, it has no effect.'
            ),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: Pf2eActionEconomy.Reactions }],
  },
  // Rendered:
  // **Reaction** · 1 Reaction
  // **Trigger:** An enemy uses a Spell action · Requirement: You have the triggering spell prepared and can see its manifestations.
  // **Target:** Self
  //   Expend your prepared copy of the triggering spell, losing the slot as if you had cast it. Then attempt to counteract the triggering spell; if you succeed, it has no effect.
  {
    // General, Secret, Skill. Prerequisites: trained in Arcana, Nature, Occultism, or Religion. Trigger: A creature within line of sight casts a
    // spell that you don't have prepared or in your spell repertoire, or a trap or similar object casts such a spell. You must be aware of the
    // casting. If you are trained in the appropriate skill for the spell's tradition and it's a common spell of 2nd rank or lower, you automatically
    // identify it (you still roll to attempt to get a critical success, but can't get a worse result than success). The highest rank you
    // automatically identify increases to 4 if you're an expert, 6 if you're a master, and 10 if you're legendary. The GM rolls a secret Arcana,
    // Nature, Occultism, or Religion check, whichever corresponds to the tradition of the spell being cast. If you're not trained in the skill, you
    // can't get a result better than failure. Critical Success: You correctly recognize the spell and gain a +1 circumstance bonus to your saving
    // throw or your AC against it. Success: You correctly recognize the spell. Failure: You fail to recognize the spell. Critical Failure: You
    // misidentify the spell as another spell entirely, of the GM's choice.
    name: 'Recognize Spell (PF2e)',
    actions: [
      action({
        class: ActionClass.Reaction,
        tags: [Secret],
        trigger: {
          event: TriggerEvent.UsesAction,
          subject: { targets: [ActionRelation.Ally, ActionRelation.Enemy] },
          source: { tags: [Spell] },
          requirement: "You are aware of the casting and don't have the spell prepared or in your repertoire.",
        },
        targeting: select({
          from: ActionRole.Self,
          effects: [
            descriptive(
              "The GM rolls the check for the spell's tradition (Arcana, Nature, Occultism or Religion) in secret. Trained in it, a common spell of 2nd rank or lower (4th expert, 6th master, 10th legendary) can't do worse than success; untrained, it can't do better than failure."
            ),
            test({
              offense: Pf2e.Arcana,
              defense: Pf2e.SpellDC,
              outcomes: {
                criticalSuccess: [descriptive('You recognize the spell and gain a +1 circumstance bonus to your saving throw or AC against it.')],
                success: [descriptive('You recognize the spell.')],
                failure: [descriptive('You fail to recognize the spell.')],
                criticalFailure: [descriptive("You misidentify the spell as another spell entirely, of the GM's choice.")],
              },
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: Pf2eActionEconomy.Reactions }],
  },
  // Rendered:
  // **Reaction** · 1 Reaction
  // **Trigger:** A creature uses a Spell action · Requirement: You are aware of the casting and don't have the spell prepared or in your repertoire.
  // **Target:** Self
  //   The GM rolls the check for the spell's tradition (Arcana, Nature, Occultism or Religion) in secret. Trained in it, a common spell of 2nd rank or lower (4th expert, 6th master, 10th legendary) can't do worse than success; untrained, it can't do better than failure.
  //   **Attack:** Arcana vs. Spell DC
  //   **Success:** You recognize the spell.
  //   **Failure:** You fail to recognize the spell.
  //   **Critical Success:** You recognize the spell and gain a +1 circumstance bonus to your saving throw or AC against it.
  //   **Critical Failure:** You misidentify the spell as another spell entirely, of the GM's choice.
  {
    // Uncommon, Bard, Concentrate, Focus, Spellshape. You add a flourish to your composition to extend its benefits. If your next action is to cast
    // a cantrip composition with a duration of 1 round, attempt a Performance check. The DC is usually a standard-difficulty DC of a level equal to
    // the highest-level target of your composition, but the GM can assign a different DC based on the circumstances. Critical Success: The
    // composition lasts 4 rounds. Success: The composition lasts 3 rounds. Failure: The composition lasts 1 round, but you don't spend the Focus
    // Point for casting this spell.
    name: 'Lingering Composition (PF2e)',
    actions: [
      action({
        class: ActionClass.Free,
        tags: [Concentrate, Spellshape],
        costs: [{ cost: 1, resource: FocusPoints }],
        targeting: select({
          from: ActionRole.Self,
          effects: [
            condition('Lingering Composition', {
              duration: ActionDurations.endsOn({ event: TriggerEvent.UsesAction }),
              triggers: [
                trigger({
                  event: TriggerEvent.UsesAction,
                  source: { tags: [Cantrip, Composition] },
                  requirement: 'The composition has a duration of 1 round.',
                  targeting: select({
                    from: ActionRole.Self,
                    effects: [
                      descriptive('The DC is usually a standard-difficulty DC of a level equal to the highest-level target of your composition.'),
                      test({
                        offense: Pf2e.Performance,
                        defense: Pf2e.Will,
                        outcomes: {
                          criticalSuccess: [descriptive('The composition lasts 4 rounds.')],
                          success: [descriptive('The composition lasts 3 rounds.')],
                          failure: [descriptive("The composition lasts 1 round, but you don't spend the Focus Point for Lingering Composition.")],
                        },
                      }),
                    ],
                  }),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Free Action** · 1 Focus Point
  // **Target:** Self
  //   You are affected by Lingering Composition until you use an action.
  //     **Trigger:** You use a Cantrip Composition action · Requirement: The composition has a duration of 1 round.
  //     The DC is usually a standard-difficulty DC of a level equal to the highest-level target of your composition.
  //     **Attack:** Performance vs. Will
  //     **Success:** The composition lasts 3 rounds.
  //     **Failure:** The composition lasts 1 round, but you don't spend the Focus Point for Lingering Composition.
  //     **Critical Success:** The composition lasts 4 rounds.
  {
    // Auditory, Concentrate, Linguistic, Manipulate, Mental. Range 30 feet; Target 1 creature; Defense Will; Duration until the end of the target's
    // next turn. You shout a command that's hard to ignore. You can command the target to approach you, run away (as if it had the fleeing
    // condition), release what it's holding, drop prone, or stand in place. It can't Delay or take any reactions until it has obeyed your command.
    // Success: The creature is unaffected. Failure: The creature must spend the first action on its next turn to obey your command. Critical
    // Failure: The target must use all its actions on its next turn to obey your command. Heightened (5th): You can target up to 10 creatures.
    name: 'Command (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Auditory, Concentrate, Linguistic, Manipulate, Mental],
        targeting: select({
          range: 30,
          effects: [
            descriptive(
              "Command the target to approach you, run away (as if fleeing), release what it's holding, drop prone, or stand in place. It can't Delay or take any reactions until it has obeyed."
            ),
            test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Will,
              defenderRolls: true,
              outcomes: {
                failure: [descriptive('The target is unaffected.')],
                success: [descriptive('The target must spend the first action on its next turn to obey your command.')],
                criticalSuccess: [descriptive('The target must use all its actions on its next turn to obey your command.')],
              },
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **2 Actions**
  // **Target:** One creature within 30 feet
  //   Command the target to approach you, run away (as if fleeing), release what it's holding, drop prone, or stand in place. It can't Delay or take any reactions until it has obeyed.
  //   **Will save** against your Spell DC
  //   **Success:** The target is unaffected.
  //   **Failure:** The target must spend the first action on its next turn to obey your command.
  //   **Critical Failure:** The target must use all its actions on its next turn to obey your command.
  {
    // Concentrate, Manipulate. Range 30 feet; Area 4 contiguous 5-foot squares or Target 1 object of 1 Bulk or less; Duration 1 minute. You conjure
    // grease, choosing an area or target. Area: All solid ground in the area is covered with grease. Each creature standing on the greasy surface must
    // succeed at a Reflex save or an Acrobatics check against your spell DC or fall prone. Creatures using an action to move onto the greasy surface
    // during the spell's duration must attempt either a Reflex save or an Acrobatics check to Balance. A creature that Steps or Crawls doesn't have
    // to attempt a check or save. Target: If you Cast the Spell on an unattended object, anyone trying to pick up the object must succeed at an
    // Acrobatics check or Reflex save against your spell DC to do so. If you target an attended object, the creature that has the object must
    // attempt an Acrobatics check or Reflex save. On a failure, the holder or wielder takes a –2 circumstance penalty to all checks that involve using
    // the object; on a critical failure, the holder or wielder releases the item. The object lands in an adjacent square of the GM's choice. If you
    // Cast this Spell on a worn object, the wearer gains a +2 circumstance bonus to Fortitude saves against attempts to grapple them.
    name: 'Grease (PF2e)',
    actions: [
      action({
        name: 'Area',
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate],
        targeting: zone({
          name: 'Grease',
          range: 30,
          area: { type: AreaShape.Cube, size: 10 },
          duration: ActionDurations.minutes(1),
          immediateEffects: [
            descriptive('Any 4 contiguous 5-foot squares. A creature can use Acrobatics instead of its Reflex save.'),
            test({
              offense: Pf2e.SpellDC,
              defenderRolls: true,
              defense: Pf2e.Reflex,
              outcomes: { success: [condition(Prone)] },
            }),
          ],
          ongoingEffects: [
            descriptive(
              "A creature that uses an action to move onto the grease must attempt a Reflex save or an Acrobatics check to Balance. A creature that Steps or Crawls doesn't."
            ),
          ],
        }),
      }),
      action({
        name: 'Object',
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate],
        targeting: select({
          range: 30,
          types: [TargetType.Object],
          effects: [
            descriptive(
              "It must be 1 Bulk or less, and lasts 1 minute. Unattended: anyone trying to pick it up must succeed at an Acrobatics check or Reflex save against your spell DC. Attended: the creature that has it attempts an Acrobatics check or Reflex save; on a failure it takes a –2 circumstance penalty to checks using the object, and on a critical failure it releases the object into an adjacent square of the GM's choice. Worn: the wearer gains a +2 circumstance bonus to Fortitude saves against being grappled."
            ),
          ],
        }),
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **Area** · 2 Actions
  // Creates Grease in a 10-foot cube centered on a point within 30 feet for 1 minute.
  //   When it appears, against each creature in Grease:
  //     Any 4 contiguous 5-foot squares. A creature can use Acrobatics instead of its Reflex save.
  //     **Reflex save** against your Spell DC
  //     **Failure:** Each of them is Prone.
  //   Ongoing, against each creature in Grease:
  //     A creature that uses an action to move onto the grease must attempt a Reflex save or an Acrobatics check to Balance. A creature that Steps or Crawls doesn't.
  //
  // **Object** · 2 Actions
  // **Target:** One object within 30 feet
  //   It must be 1 Bulk or less, and lasts 1 minute. Unattended: anyone trying to pick it up must succeed at an Acrobatics check or Reflex save against your spell DC. Attended: the creature that has it attempts an Acrobatics check or Reflex save; on a failure it takes a –2 circumstance penalty to checks using the object, and on a critical failure it releases the object into an adjacent square of the GM's choice. Worn: the wearer gains a +2 circumstance bonus to Fortitude saves against being grappled.
  {
    // Concentrate, Incapacitation, Manipulate. Range 30 feet; Target 1 creature that isn't on its home plane; Defense Will. You send the target back
    // to its home plane. The target must attempt a Will save. You can spend an extra action while Casting this Spell and add a cost to the spell to
    // give the creature a –2 circumstance penalty to its save. The cost must be a specially gathered object that is anathema to the creature. This
    // spell fails if you aren't on your home plane when you cast it. Critical Success: The target resists being banished and you are stunned 1.
    // Success: The target resists being banished. Failure: The target is banished. Critical Failure: The target is banished and can't return by any
    // means to the plane it's banished from for 1 week. Heightened (9th): You can target up to 10 creatures. The extra cost affects targets to which
    // it is anathema.
    name: 'Banishment (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Concentrate, Incapacitation, Manipulate],
        costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
        requirement: "The target isn't on its home plane, and you are on yours.",
        targeting: select({
          range: 30,
          effects: [
            test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Will,
              defenderRolls: true,
              outcomes: {
                criticalFailure: [select({ from: ActionRole.Self, effects: [condition(Stunned, { duration: ActionDurations.rounds(1) })] })],
                failure: [descriptive('The target resists being banished.')],
                success: [descriptive('The target is banished.')],
                criticalSuccess: [descriptive("The target is banished and can't return by any means to the plane it's banished from for 1 week.")],
              },
            }),
          ],
        }),
      }),
      action({
        name: 'With anathema',
        class: ActionClass.Action,
        tags: [Concentrate, Incapacitation, Manipulate],
        costs: [{ cost: 3, resource: Pf2eActionEconomy.Actions }],
        requirement: "The target isn't on its home plane, and you are on yours. A specially gathered object that is anathema to the target.",
        targeting: select({
          range: 30,
          effects: [
            descriptive('The target takes a –2 circumstance penalty to its save.'),
            test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Will,
              defenderRolls: true,
              outcomes: {
                criticalFailure: [select({ from: ActionRole.Self, effects: [condition(Stunned, { duration: ActionDurations.rounds(1) })] })],
                failure: [descriptive('The target resists being banished.')],
                success: [descriptive('The target is banished.')],
                criticalSuccess: [descriptive("The target is banished and can't return by any means to the plane it's banished from for 1 week.")],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **2 Actions** · Requirement: The target isn't on its home plane, and you are on yours.
  // **Target:** One creature within 30 feet
  //   **Will save** against your Spell DC
  //   **Success:** The target resists being banished.
  //   **Failure:** The target is banished.
  //   **Critical Success:** You are Stunned for 1 round.
  //   **Critical Failure:** The target is banished and can't return by any means to the plane it's banished from for 1 week.
  //
  // **With anathema** · 3 Actions · Requirement: The target isn't on its home plane, and you are on yours. A specially gathered object that is anathema to the target.
  // **Target:** One creature within 30 feet
  //   The target takes a –2 circumstance penalty to its save.
  //   **Will save** against your Spell DC
  //   **Success:** The target resists being banished.
  //   **Failure:** The target is banished.
  //   **Critical Success:** You are Stunned for 1 round.
  //   **Critical Failure:** The target is banished and can't return by any means to the plane it's banished from for 1 week.
  {
    // General, Healing, Manipulate, Skill. Prerequisites: trained in Medicine. Requirements: You're holding or wearing a healer's toolkit. You can patch
    // up wounds, even in combat. Attempt a Medicine check with the same DC as for Treat Wounds and restore the corresponding amount of HP; this
    // doesn't remove the wounded condition. As with Treat Wounds, you can attempt checks against higher DCs if you have the minimum proficiency rank.
    // The target is then immune to your Battle Medicine for 1 day. This does not make them immune to, or otherwise count as, Treat Wounds.
    name: 'Battle Medicine (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Healing, Manipulate],
        requirement: "You're holding or wearing a healer's toolkit.",
        targeting: select({
          range: 5,
          targets: [ActionRelation.Origin, ActionRelation.Ally],
          effects: [
            descriptive(
              "The DC is Treat Wounds' (DC 15, or a higher DC with the proficiency for it, which adds HP). This doesn't remove the wounded condition."
            ),
            test({
              offense: Pf2e.Medicine,
              defense: Pf2e.ClassDC,
              outcomes: {
                criticalSuccess: [gainResource(HitPoints, amount({ dice: RandomExpressions.dice(4, 8) }))],
                success: [gainResource(HitPoints, amount({ dice: RandomExpressions.dice(2, 8) }))],
                criticalFailure: [damage(amount({ dice: RandomExpressions.dice(1, 8) }))],
              },
            }),
            descriptive("The target is immune to your Battle Medicine for 1 day. This doesn't count as Treat Wounds."),
          ],
        }),
      }),
    ],
    costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **1 Action** · Requirement: You're holding or wearing a healer's toolkit.
  // **Target:** You or an ally within 5 feet
  //   The DC is Treat Wounds' (DC 15, or a higher DC with the proficiency for it, which adds HP). This doesn't remove the wounded condition.
  //   **Attack:** Medicine vs. Class DC
  //   **Success:** The target gains 2d8 hit points.
  //   **Critical Success:** The target gains 4d8 hit points.
  //   **Critical Failure:** The target takes 1d8 damage.
  //   The target is immune to your Battle Medicine for 1 day. This doesn't count as Treat Wounds.
  {
    // Curse. Trigger: A creature deals piercing, slashing, or persistent bleed damage to you. Requirements: You can bleed. Range 30 feet; Target the
    // triggering creature; Defense Will; Duration varies. You curse the target, punishing it for having the audacity to spill your blood. The target
    // takes 2d6 persistent bleed damage and must attempt a Will save. Critical Success: The target is unaffected. Success: The target takes half the
    // persistent bleed damage. Failure: The target takes the full persistent bleed damage. Until the bleeding stops, the target has weakness 1 to
    // piercing and slashing damage. Critical Failure: As failure, but the target takes double the persistent bleed damage. Heightened (+2): The
    // persistent bleed damage increases by 2d6.
    name: 'Blood Vendetta (PF2e)',
    actions: [
      action({
        class: ActionClass.Reaction,
        tags: [Curse],
        trigger: { event: TriggerEvent.TakesDamage, damageTypes: [Piercing, Slashing, Bleed], requirement: 'You can bleed.' },
        costs: [{ cost: 1, resource: Pf2eActionEconomy.Reactions }],
        targeting: select({
          from: ActionRole.Object,
          effects: [
            test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Will,
              defenderRolls: true,
              outcomes: {
                criticalSuccess: [
                  condition(PersistentBleed, {
                    ongoingEffects: [damage(double(amount({ dice: RandomExpressions.dice(2, 6) })), Bleed)],
                    effects: [CharacterEffects.descriptive('Until the bleeding stops, the target has weakness 1 to piercing and slashing damage.')],
                  }),
                ],
                success: [
                  condition(PersistentBleed, {
                    ongoingEffects: [damage(amount({ dice: RandomExpressions.dice(2, 6) }), Bleed)],
                    effects: [CharacterEffects.descriptive('Until the bleeding stops, the target has weakness 1 to piercing and slashing damage.')],
                  }),
                ],
                failure: [condition(PersistentBleed, { ongoingEffects: [damage(half(amount({ dice: RandomExpressions.dice(2, 6) })), Bleed)] })],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Reaction** · 1 Reaction
  // **Trigger:** You take piercing, slashing or bleed damage · Requirement: You can bleed.
  // **Target:** The creature that dealt the damage
  //   **Will save** against your Spell DC
  //   **Success:** The creature that dealt the damage is Persistent Bleed.
  //       Ongoing:
  //         The affected creature takes half of 2d6 Bleed damage.
  //   **Failure:** The creature that dealt the damage is Persistent Bleed.
  //       Until the bleeding stops, the target has weakness 1 to piercing and slashing damage.
  //       Ongoing:
  //         The affected creature takes 2d6 Bleed damage.
  //   **Critical Failure:** The creature that dealt the damage is Persistent Bleed.
  //       Until the bleeding stops, the target has weakness 1 to piercing and slashing damage.
  //       Ongoing:
  //         The affected creature takes 2× 2d6 Bleed damage.
  {
    // Concentrate, Healing, Manipulate, Spirit. Range 30 feet; Target 1 willing creature; Duration 10 minutes. You form a spiritual link with another
    // creature, taking in its pain. When you Cast this Spell and at the start of each of your turns, if the target is below maximum Hit Points, it
    // regains 2 Hit Points (or the difference between its current and maximum Hit Points, if that's lower). You lose as many Hit Points as the target
    // regained. This is a spiritual transfer, so no effects apply that would increase the Hit Points the target regains or decrease the Hit Points you
    // lose. This transfer also ignores any temporary Hit Points you or the target have. Since this effect doesn't involve vitality or void energy,
    // spirit link works even if you or the target is undead. While the duration persists, you gain no benefit from regeneration or fast healing. You
    // can Dismiss this spell, and if you're ever at 0 Hit Points, spirit link ends automatically. Heightened (+1): The number of Hit Points
    // transferred each time increases by 2.
    name: 'Spirit Link (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Concentrate, Healing, Manipulate, SpiritTrait],
        targeting: select({
          range: 30,
          effects: [
            descriptive(
              'The target must be willing. If it is below maximum Hit Points, it regains 2 Hit Points (or up to its maximum, if that is fewer), and you lose as many. Nothing increases what it regains or decreases what you lose, and temporary Hit Points are ignored.'
            ),
            condition('Spirit Link', {
              duration: ActionDurations.minutes(10),
              effects: [
                CharacterEffects.descriptive(
                  "It works even if you or the target is undead. While it lasts, you gain no benefit from regeneration or fast healing. You can Dismiss it, and it ends if you're ever at 0 Hit Points."
                ),
              ],
              triggers: [
                trigger({
                  event: TriggerEvent.TurnStart,
                  subject: ActionRole.Self,
                  targeting: select({
                    effects: [
                      descriptive(
                        'If the affected creature is below maximum Hit Points, it regains 2 Hit Points (or up to its maximum), and you lose as many.'
                      ),
                    ],
                  }),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **2 Actions**
  // **Target:** One creature within 30 feet
  //   The target must be willing. If it is below maximum Hit Points, it regains 2 Hit Points (or up to its maximum, if that is fewer), and you lose as many. Nothing increases what it regains or decreases what you lose, and temporary Hit Points are ignored.
  //   The target is affected by Spirit Link for 10 minutes.
  //     It works even if you or the target is undead. While it lasts, you gain no benefit from regeneration or fast healing. You can Dismiss it, and it ends if you're ever at 0 Hit Points.
  //     **Trigger:** You start your turn
  //     If the affected creature is below maximum Hit Points, it regains 2 Hit Points (or up to its maximum), and you lose as many.
  {
    // Uncommon, Concentrate, Druid, Focus, Manipulate, Morph. Duration 1 minute. You transform just a part of your body. Choose any one effect that
    // matches an untamed order feat you have. Untamed Form: your hands transform into claws, an agile, finesse unarmed attack dealing 1d6 slashing
    // damage; you can still hold and use items, but must have a hand free to attack with it. Insect Shape: your mouth becomes jaws, an unarmed attack
    // dealing 1d8 piercing damage. Elemental Shape: resistance 5 to critical hits and precision damage. Plant Shape: your reach increases to 10 feet
    // (15 feet with a reach weapon). Soaring Shape: you must cast untamed shift using 2 actions; you gain a fly Speed of 30 feet. Heightened (6th):
    // choose up to two effects; claws also deal 2d6 persistent bleed and jaws 2d6 persistent poison on a hit. Heightened (10th): up to three effects;
    // 4d6 persistent bleed and poison.
    name: 'Untamed Shift (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate, Morph],
        costs: [
          { cost: 1, resource: Pf2eActionEconomy.Actions },
          { cost: 1, resource: FocusPoints },
        ],
        targeting: select({
          from: ActionRole.Self,
          effects: [
            descriptive('Choose one effect that matches an untamed order feat you have. It lasts 1 minute.'),
            choose([
              {
                label: 'Untamed Form',
                effects: [
                  descriptive(
                    'Your hands become claws: an agile, finesse unarmed attack dealing 1d6 slashing damage. You can still hold and use items, but need a free hand to attack with one.'
                  ),
                ],
              },
              { label: 'Insect Shape', effects: [descriptive('Your mouth becomes jaws: an unarmed attack dealing 1d8 piercing damage.')] },
              { label: 'Elemental Shape', effects: [descriptive('You gain resistance 5 to critical hits and precision damage.')] },
              { label: 'Plant Shape', effects: [descriptive('Your reach increases to 10 feet (15 feet with a reach weapon).')] },
            ]),
          ],
        }),
      }),
      action({
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate, Morph],
        costs: [
          { cost: 2, resource: Pf2eActionEconomy.Actions },
          { cost: 1, resource: FocusPoints },
        ],
        targeting: select({
          from: ActionRole.Self,
          effects: [
            descriptive('Choose one effect that matches an untamed order feat you have. It lasts 1 minute.'),
            choose([
              {
                label: 'Untamed Form',
                effects: [
                  descriptive(
                    'Your hands become claws: an agile, finesse unarmed attack dealing 1d6 slashing damage. You can still hold and use items, but need a free hand to attack with one.'
                  ),
                ],
              },
              { label: 'Insect Shape', effects: [descriptive('Your mouth becomes jaws: an unarmed attack dealing 1d8 piercing damage.')] },
              { label: 'Elemental Shape', effects: [descriptive('You gain resistance 5 to critical hits and precision damage.')] },
              { label: 'Plant Shape', effects: [descriptive('Your reach increases to 10 feet (15 feet with a reach weapon).')] },
              { label: 'Soaring Shape', effects: [descriptive('You grow wings and gain a fly Speed of 30 feet.')] },
            ]),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 Action** · 1 Focus Point
  // **Target:** Self
  //   Choose one effect that matches an untamed order feat you have. It lasts 1 minute.
  //   You choose one:
  //     - **Untamed Form:** Your hands become claws: an agile, finesse unarmed attack dealing 1d6 slashing damage. You can still hold and use items, but need a free hand to attack with one.
  //     - **Insect Shape:** Your mouth becomes jaws: an unarmed attack dealing 1d8 piercing damage.
  //     - **Elemental Shape:** You gain resistance 5 to critical hits and precision damage.
  //     - **Plant Shape:** Your reach increases to 10 feet (15 feet with a reach weapon).
  //
  // **2 Actions** · 1 Focus Point
  // **Target:** Self
  //   Choose one effect that matches an untamed order feat you have. It lasts 1 minute.
  //   You choose one:
  //     - **Untamed Form:** Your hands become claws: an agile, finesse unarmed attack dealing 1d6 slashing damage. You can still hold and use items, but need a free hand to attack with one.
  //     - **Insect Shape:** Your mouth becomes jaws: an unarmed attack dealing 1d8 piercing damage.
  //     - **Elemental Shape:** You gain resistance 5 to critical hits and precision damage.
  //     - **Plant Shape:** Your reach increases to 10 feet (15 feet with a reach weapon).
  //     - **Soaring Shape:** You grow wings and gain a fly Speed of 30 feet.
  {
    // Concentrate, Manipulate, Summon. Range 30 feet; Duration sustained up to 1 minute. You summon a creature that has the animal trait and whose
    // level is –1 to fight for you. Heightened: level 1 (2nd), 2 (3rd), 3 (4th), 5 (5th), 7 (6th), 9 (7th), 11 (8th), 13 (9th), 15 (10th).
    name: 'Summon Animal (PF2e)',
    actions: [
      action({
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate, Summon],
        targeting: conjure({
          creature: creature({
            name: 'Summoned Animal',
            tags: [Animal],
            effects: [
              CharacterEffects.descriptive(
                'Any creature with the animal trait of level –1 (heightened: 1 at 2nd rank, 2 at 3rd, 3 at 4th, 5 at 5th, 7 at 6th, 9 at 7th, 11 at 8th, 13 at 9th, 15 at 10th). It fights for you.'
              ),
            ],
          }),
          range: 30,
          duration: [
            ActionDurations.minutes(1),
            ActionDurations.upkeep(
              action({ name: 'Sustain', class: ActionClass.Action, costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }], targeting: [] })
            ),
          ],
        }),
      }),
    ],
    costs: [{ cost: 3, resource: Pf2eActionEconomy.Actions }],
  },
  // Rendered:
  // **3 Actions**
  // Conjures Summoned Animal in an unoccupied space within 30 feet until the end of your next turn, extended each time you use Sustain, for up to 1 minute.
  //   Any creature with the animal trait of level –1 (heightened: 1 at 2nd rank, 2 at 3rd, 3 at 4th, 5 at 5th, 7 at 6th, 9 at 7th, 11 at 8th, 13 at 9th, 15 at 10th). It fights for you.
  //   **Sustain** · 1 Action
]
