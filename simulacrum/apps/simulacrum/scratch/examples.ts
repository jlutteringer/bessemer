import { AreaShape } from '@simulacrum/ruleset/targeting'
import { ResourcePool } from '@simulacrum/ruleset/resource-pool'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { ArrayExpressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { CharacterEffects, Damage, Tags } from '@simulacrum/ruleset'
import * as ActionClasses from '@simulacrum/ruleset-khydrian-drift/action-class'
import * as Dnd4eActionClasses from '@simulacrum/ruleset-dnd4e/action-class'
import * as Pf2eActionClasses from '@simulacrum/ruleset-pf2e/action-class'
import * as Dnd4e from '@simulacrum/ruleset-dnd4e/characteristic'
import * as Pf2e from '@simulacrum/ruleset-pf2e/characteristic'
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
  ModifyTarget,
  MovementType,
  action,
  trigger,
  test,
  basic,
  useAction,
  useBasic,
  select,
  zone,
  damage,
  healing,
  move,
  condition,
  choose,
  when,
  defineCondition,
  hasCondition,
  hasTag,
  ongoingDamage,
  modify,
  redirect,
  reroll,
  cancel,
  end,
  refund,
  creaturesWithin,
  isRelation,
  descriptive,
  amount,
  half,
  AnyNumber,
  PreviousTargets,
  AttackDamage,
  TestDie,
  double,
  negative,
  bonus,
  PerDay,
  PerEncounter,
} from './action-model'
import * as ActionDurations from './action-durations'
import { TurnPoint } from './action-durations'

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
const placeholderDurationTag = (name: string) => ActionDurations.defineTag(`scratch/${name.toLowerCase().replace(/ /g, '-')}`, { name })
const placeholderDamageType = (name: string) => Damage.defineDamageType(`scratch/${name.toLowerCase()}`, { name })

const Weapon = placeholderTag('Weapon')
const LightBlade = placeholderTag('Light Blade')
const Melee = placeholderTag('Melee')
const Ranged = placeholderTag('Ranged')
const HealSpell = placeholderTag('Heal Spell')
const HarmSpell = placeholderTag('Harm Spell')
const Slowed = placeholderConditionTag('Slowed')
const Grabbed = placeholderConditionTag('Grabbed')
const Weakened = placeholderConditionTag('Weakened')
const PersistentBleed = placeholderConditionTag('Persistent Bleed')
const Undead = placeholderCreatureTag('Undead')
const HeavilyObscured = placeholderZoneTag('Heavily Obscured')
const SaveEnds = placeholderDurationTag('Save Ends')
const SustainMinor = placeholderDurationTag('Sustain Minor')
const Cold = placeholderDamageType('Cold')
const Radiant = placeholderDamageType('Radiant')
const Psychic = placeholderDamageType('Psychic')
const Vitality = placeholderDamageType('Vitality')
const Bleed = placeholderDamageType('Bleed')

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
            outcomes: { success: [damage(Band.High, Fire), condition(self)], failure: [damage(half(AttackDamage), Fire)] },
          }),
        ],
      }),
    ]),
  ],
}))

export type Example = AbilityBaseProps & {
  name: string
  resource?: ResourcePool
}

export const Examples: Array<Example> = [
  {
    // Agility vs. Reflex against each creature in a 1-square sphere within medium range. Hit: Low acid damage, and the target is Corroded for 3
    // rounds, taking Low acid damage each round.
    name: 'Acid Splash',
    actions: [
      action({
        class: ActionClasses.MajorAction,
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
  },
  // Rendered:
  // **Major Action**
  // **Target:** each creature in a 1-square burst within 8 squares
  // **Attack:** Agility vs. Reflex
  // **Success:** Each target takes 1d6 + Agility Potency Acid damage.
  //   Each target is affected by Corroded for 3 rounds.
  //     Ongoing:
  //       The affected creature takes 1d6 + Agility Potency Acid damage.
  {
    // Brawn vs. AC against a creature within touch range. Hit: 1d6 + brawn potency physical damage.
    name: 'Dagger',
    actions: [
      basic({
        name: 'Attack with Dagger',
        tags: [Weapon, Melee],
        class: ActionClasses.MajorAction,
        range: RangeBand.Touch,
        offense: BrawnAttackRating,
        defense: ArmorClass,
        dice: RandomExpressions.dice(1, 6),
        damageType: Physical,
        potency: BrawnPotency,
      }),
    ],
  },
  // Rendered:
  // **Attack with Dagger · Major Action**
  // **Target:** one creature within 1 square
  // **Attack:** Brawn vs. Armor Class
  // **Success:** The target takes 1d6 + Brawn Potency Physical damage.
  {
    // Throw at a point within medium range. Agility vs. Reflex against each creature in a 2-square sphere. Hit: Medium physical damage. Miss: half
    // damage.
    name: 'Impact Grenade',
    actions: [
      action({
        class: ActionClasses.MajorAction,
        potency: AgilityPotency,
        targeting: select({
          range: RangeBand.Medium,
          area: { type: AreaShape.Sphere, radius: 2 },
          effects: [
            test({
              offense: AgilityAttackRating,
              defense: ReflexDefense,
              outcomes: { success: [damage(Band.Medium, Physical)], failure: [damage(half(AttackDamage), Physical)] },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Major Action**
  // **Target:** each creature in a 2-square burst within 8 squares
  // **Attack:** Agility vs. Reflex
  // **Success:** Each target takes 2d6 + 2 × Agility Potency Physical damage.
  // **Failure:** Each target takes half Physical damage.
  {
    // You or an adjacent ally regains Low healing (intelligence potency). No roll.
    name: 'Medkit',
    actions: [
      action({
        class: ActionClasses.MajorAction,
        potency: IntelligencePotency,
        targeting: select({ range: RangeBand.Touch, targets: [ActionRelation.Origin, ActionRelation.Ally], effects: [healing(Band.Low)] }),
      }),
    ],
  },
  // Rendered:
  // **Major Action**
  // **Target:** you or an ally within 1 square
  // The target regains 1d6 + Intelligence Potency hit points.
  {
    // Agility vs. Fortitude against each creature in a 2-square sphere within medium range. Hit: Blinded, Deafened and Primed for 1 round.
    name: 'Flashbang',
    actions: [
      action({
        class: ActionClasses.MajorAction,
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
  },
  // Rendered:
  // **Major Action**
  // **Target:** each creature in a 2-square burst within 8 squares
  // **Attack:** Agility vs. Fortitude
  // **Success:** Each target is Blinded for 1 round.
  //   Each target is Deafened for 1 round.
  //   Each target is Primed for 1 round.
  {
    // A 3-square sphere of smoke within medium range lasts 3 rounds. The smoke is heavily obscured.
    name: 'Smoke Grenade',
    actions: [
      action({
        class: ActionClasses.MajorAction,
        targeting: zone({
          name: 'Smoke',
          range: RangeBand.Medium,
          area: { type: AreaShape.Sphere, radius: 3 },
          duration: ActionDurations.rounds(3),
          tags: [HeavilyObscured],
        }),
      }),
    ],
  },
  // Rendered:
  // **Major Action**
  // Creates Smoke in a 3-square burst centered on a point within 8 squares for 3 rounds.
  //   Smoke is Heavily Obscured.
  {
    // Agility vs. Fortitude against each creature in a 2-square sphere within medium range. Hit: Low acid damage. The gas lingers for 3 rounds:
    // during your Sustain Phase, Agility vs. Fortitude against each creature inside it. Hit: Poisoned for 1 round.
    name: 'Gas Grenade',
    actions: [
      action({
        class: ActionClasses.MajorAction,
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
  },
  // Rendered:
  // **Major Action**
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
        class: ActionClasses.MajorAction,
        potency: IntelligencePotency,
        targeting: select({
          range: RangeBand.Long,
          effects: [
            test({
              offense: IntelligenceAttackRating,
              defense: ReflexDefense,
              outcomes: { success: [damage(Band.High, Electric)], failure: [damage(half(AttackDamage), Electric)] },
            }),
            select({
              range: RangeBand.Medium,
              count: 3,
              targets: [ActionRelation.Ally, ActionRelation.Enemy],
              effects: [
                test({
                  offense: IntelligenceAttackRating,
                  defense: ReflexDefense,
                  outcomes: { success: [damage(Band.High, Electric)], failure: [damage(half(AttackDamage), Electric)] },
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Major Action**
  // **Target:** one creature within 12 squares
  // **Attack:** Intelligence vs. Reflex
  // **Success:** The target takes 3d6 + 3 × Intelligence Potency Electric damage.
  // **Failure:** The target takes half Electric damage.
  // Then, against up to 3 other creatures within 8 squares of the target:
  //   **Attack:** Intelligence vs. Reflex
  //   **Success:** Each of them takes 3d6 + 3 × Intelligence Potency Electric damage.
  //   **Failure:** Each of them takes half Electric damage.
  {
    // Intelligence vs. Fortitude against a creature within medium range. Hit: Burning (Low fire) for 2 rounds. When it ends on a Primed creature, the
    // creature detonates: Intelligence vs. Reflex against each creature in a 3-square sphere around it. Hit: High fire damage and they are affected
    // by Living Bomb. Miss: half damage.
    name: 'Living Bomb',
    actions: [
      action({
        class: ActionClasses.MajorAction,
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
  },
  // Rendered:
  // **Major Action**
  // **Target:** one creature within 8 squares
  // **Attack:** Intelligence vs. Fortitude
  // **Success:** The target is affected by Living Bomb for 2 rounds.
  //
  // **Living Bomb** · Condition (Burning) for 2 rounds
  //   Ongoing:
  //     The affected creature takes 1d6 + Intelligence Potency Fire damage.
  //   When it ends:
  //     If the affected creature is Primed:
  //       The affected creature's Primed ends.
  //       Then, against each other creature in a 3-square burst around the affected creature:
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
        class: ActionClasses.MinorAction,
        targeting: select({
          range: RangeBand.Medium,
          filter: [Primed, Burning],
          effects: [damage(ongoingDamage(Burning), Fire), end(Burning), end(Primed)],
        }),
      }),
    ],
  },
  // Rendered:
  // **Minor Action**
  // **Target:** one creature that is Primed and Burning within 8 squares
  // The target takes Fire damage equal to the total ongoing damage of the target's Burning conditions.
  // The target's Burning ends.
  // The target's Primed ends.
  {
    // Choose three different creatures within long range. The first takes Medium damage, the second is Prone, the third is Slowed.
    name: 'Split Shot',
    actions: [
      action({
        class: ActionClasses.MajorAction,
        potency: AgilityPotency,
        targeting: [
          select({ range: RangeBand.Long, effects: [damage(Band.Medium, Physical)] }),
          select({ range: RangeBand.Long, previous: PreviousTargets.Exclude, effects: [condition(Prone)] }),
          select({ range: RangeBand.Long, previous: PreviousTargets.Exclude, effects: [condition(Slowed, { duration: ActionDurations.rounds(1) })] }),
        ],
      }),
    ],
  },
  // Rendered:
  // **Major Action**
  // **Target:** one creature within 12 squares
  // The target takes 2d6 + 2 × Agility Potency Physical damage.
  // **Target:** one different creature within 12 squares
  // The target is Prone.
  // **Target:** one different creature within 12 squares
  // The target is Slowed for 1 round.
  {
    // An ally within 6 squares makes a melee basic attack against a creature within its reach. Hit: the ally adds your Intelligence modifier to the
    // damage.
    name: "Commander's Strike (4e)",
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          range: 6,
          targets: [ActionRelation.Ally],
          effects: [useBasic({ tags: [Melee] }, { by: ActionRole.Target, damageBonus: Dnd4e.IntelligenceModifier.variable })],
        }),
      }),
    ],
  },
  // Rendered:
  // **Standard Action**
  // **Target:** an ally within 6 squares
  // The target makes a Melee basic attack, adding your Intelligence Modifier to its damage.
  {
    // Strength vs. AC. Hit: 3[W] + Strength modifier damage, and you can slide an ally adjacent to you 1 square. Until the end of the encounter,
    // immediately after you or an ally within 10 squares of you hits with an attack, that attacker can slide an ally adjacent to him or her 1 square.
    // Miss: Choose an ally within 10 squares of you. Until the end of the encounter, immediately after the ally hits with an attack, he or she can
    // slide an ally adjacent to him or her 1 square.
    name: 'White Raven Onslaught (4e)',
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          effects: [
            useBasic(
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
                            select({ from: ActionRole.You, range: 1, targets: [ActionRelation.Ally], effects: [move(MovementType.Slide, 1)] }),
                          ],
                        },
                      ],
                      { optional: true }
                    ),
                    select({
                      from: ActionRole.You,
                      effects: [
                        condition('White Raven Onslaught', {
                          duration: ActionDurations.until(GameTimeUnit.Encounter),
                          triggers: [
                            trigger({
                              event: TriggerEvent.Hits,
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
                      from: ActionRole.You,
                      range: 10,
                      targets: [ActionRelation.Ally],
                      effects: [
                        condition('White Raven Onslaught', {
                          duration: ActionDurations.until(GameTimeUnit.Encounter),
                          triggers: [
                            trigger({
                              event: TriggerEvent.Hits,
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
  // **Standard Action**
  // **Target:** one creature within range
  // You make a Weapon basic attack against the target.
  // **Attack:** Strength Modifier vs. Armor Class
  // **Success:** The target takes 3× ability damage dice + Strength Modifier damage. You can:
  //     Against an ally within 1 square:
  //       Slide that creature 1 square.
  //   You are affected by White Raven Onslaught until the end of the encounter.
  //     **Trigger:** you or an ally within 10 squares hits with an attack
  //     The triggering creature can:
  //       **Target:** an ally within 1 square of the triggering creature
  //       Slide the target 1 square.
  // **Failure:** Against an ally within 10 squares:
  //     That creature is affected by White Raven Onslaught until the end of the encounter.
  //       **Trigger:** the affected creature hits with an attack
  //       The triggering creature can:
  //         **Target:** an ally within 1 square of the triggering creature
  //         Slide the target 1 square.
  {
    // Requirement: wielding a light blade. Dexterity vs. AC against one creature in melee. Hit: 1[W] + Dex damage. If the target attacks you before
    // the start of your next turn, you make your riposte against it as an immediate interrupt: Strength vs. AC, 1[W] + Str damage.
    name: 'Riposte Strike (4e)',
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          effects: [
            useBasic(
              { tags: [Weapon, LightBlade] },
              {
                offense: Dnd4e.DexterityModifier,
                defense: Dnd4e.ArmorClass,
                potency: Dnd4e.DexterityModifier,
                outcomes: {
                  success: [
                    condition('Riposte', {
                      duration: ActionDurations.rounds(1, { point: TurnPoint.Start }),
                      actions: [
                        action({
                          class: Dnd4eActionClasses.ImmediateInterrupt,
                          trigger: { event: TriggerEvent.Attacks, object: ActionRole.You },
                          targeting: select({
                            from: ActionRole.Subject,
                            effects: [
                              useBasic(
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
  },
  // Rendered:
  // **Standard Action**
  // **Target:** one creature within range
  // You make a Weapon Light Blade basic attack against the target.
  // **Attack:** Dexterity Modifier vs. Armor Class
  // **Success:** The target takes ability damage dice + Dexterity Modifier damage. The target is affected by Riposte until the start of your next turn.
  //     **Immediate Interrupt**
  //     **Trigger:** the affected creature attacks you
  //     **Target:** the triggering creature
  //     You make a Weapon Light Blade basic attack against the triggering creature.
  //     **Attack:** Strength Modifier vs. Armor Class
  //     **Success:** The triggering creature takes ability damage dice + Strength Modifier damage.
  //     Riposte ends.
  {
    // Daily, Arcane, Implement, Psychic, Teleportation. Ranged 10. Target: one creature. Attack: Constitution vs. Will. Hit: 2d10 + Constitution
    // modifier psychic damage, and you teleport the target to an unoccupied square within 3 squares of you. Sustain Minor: Make a Constitution vs.
    // Will attack against the target. On a hit, you teleport the target to an unoccupied square within 3 squares of you. On a miss, the effect ends.
    name: 'Summons of Khirad (4e)',
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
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
                  move(MovementType.Teleport, null, { destination: { within: 3, of: ActionRole.You } }),
                  condition('Summons of Khirad', {
                    duration: [
                      ActionDurations.upkeep(
                        action({
                          name: 'Sustain',
                          class: Dnd4eActionClasses.MinorAction,
                          targeting: select({
                            effects: [
                              test({
                                offense: Dnd4e.ConstitutionModifier,
                                defense: Dnd4e.Will,
                                outcomes: {
                                  success: [move(MovementType.Teleport, null, { destination: { within: 3, of: ActionRole.You } })],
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
  // **Standard Action**
  // **Target:** one creature within 10 squares
  // **Attack:** Constitution Modifier vs. Will
  // **Success:** The target takes 2d10 + Constitution Modifier Psychic damage.
  //   Teleport the target to a space within 3 squares of you.
  //   The target is affected by Summons of Khirad until the end of your next turn, extended each time you use Sustain, for up to 5 minutes.
  //     **Sustain · Minor Action**
  //     **Target:** the affected creature
  //     **Attack:** Constitution Modifier vs. Will
  //     **Success:** Teleport the target to a space within 3 squares of you.
  //     **Failure:** Summons of Khirad ends.
  {
    // Daily, Arcane, Cold, Conjuration, Implement. Ranged 20. Effect: You conjure a 5-foot-tall hand of ice in an unoccupied square within range,
    // and the hand attacks. As a move action, you can move the hand up to 6 squares. Target: One creature adjacent to the hand. Attack: Intelligence
    // vs. Reflex. Hit: 2d8 + Intelligence modifier cold damage, and the hand grabs the target. If the target attempts to escape, the hand uses your
    // Fortitude or Reflex defense. Sustain Minor: A target grabbed by the hand takes 1d8 + Intelligence modifier cold damage when you sustain this
    // power. As a standard action, you can attack another target with the hand, but it must release a target it has grabbed.
    name: "Bigby's Icy Grasp (4e)",
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        potency: Dnd4e.IntelligenceModifier,
        targeting: zone({
          name: 'Icy Hand',
          range: 20,
          duration: [
            ActionDurations.upkeep(
              action({
                name: 'Sustain',
                class: Dnd4eActionClasses.MinorAction,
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
              class: Dnd4eActionClasses.MoveAction,
              targeting: select({ from: ActionRole.Bearer, effects: [move(MovementType.Move, 6)] }),
            }),
            action({
              name: 'Attack',
              class: Dnd4eActionClasses.StandardAction,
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
  // **Standard Action**
  // Creates Icy Hand in a point within 20 squares until the end of your next turn, extended each time you use Sustain, for up to 5 minutes.
  //   Then, against one creature within 1 square of Icy Hand:
  //     **Attack:** Intelligence Modifier vs. Reflex
  //     **Success:** That creature takes 2d8 + Intelligence Modifier Cold damage.
  //       That creature is Grabbed (sustain minor).
  //       If the target attempts to escape, the hand uses your Fortitude or Reflex defense.
  //   **Move · Move Action**
  //   **Target:** Icy Hand
  //   Move Icy Hand 6 squares.
  //   **Attack · Standard Action**
  //   **Target:** one creature that is Grabbed within 1 square of Icy Hand
  //   The target's Grabbed ends.
  //   **Target:** one creature within 1 square of Icy Hand
  //   **Attack:** Intelligence Modifier vs. Reflex
  //   **Success:** The target takes 2d8 + Intelligence Modifier Cold damage.
  //     The target is Grabbed (sustain minor).
  //     If the target attempts to escape, the hand uses your Fortitude or Reflex defense.
  //   **Sustain · Minor Action**
  //   **Target:** one creature that is Grabbed within 1 square of Icy Hand
  //   The target takes 1d8 + Intelligence Modifier Cold damage.
  {
    // Daily, Divine. Immediate Interrupt. Close burst 1. Trigger: An adjacent ally is hit by a melee or a ranged attack. Effect: You are hit by the
    // attack instead.
    name: "Martyr's Blessing (4e)",
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.ImmediateInterrupt,
        trigger: { event: TriggerEvent.Hit, subject: { range: 1, targets: [ActionRelation.Ally] }, source: { tags: [[Melee, Ranged]] } },
        targeting: select({ from: ActionRole.You, effects: [redirect()] }),
      }),
    ],
  },
  // Rendered:
  // **Immediate Interrupt**
  // **Trigger:** an ally within 1 square is hit by an attack with a Melee or Ranged action
  // **Target:** you
  // The triggering attack targets you instead.
  {
    // Encounter, Martial, Weapon. Immediate Interrupt. Melee or Ranged weapon. Trigger: You or an ally is attacked by a creature. Target: The
    // attacking creature. Attack: Strength vs. AC (melee) or Dexterity vs. AC (ranged). Hit: 1[W] + Strength modifier damage (melee) or 1[W] +
    // Dexterity modifier damage (ranged). The target takes a penalty to its attack roll for the triggering attack equal to 3 + your Wisdom modifier.
    name: 'Disruptive Strike (4e)',
    resource: PerEncounter,
    actions: [
      action({
        class: Dnd4eActionClasses.ImmediateInterrupt,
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
                  useBasic(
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
                  useBasic(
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
  // **Immediate Interrupt**
  // **Trigger:** a creature attacks you or an ally
  // **Target:** the triggering creature
  // You choose one:
  //   - **Melee:** You make a Melee basic attack against the triggering creature.
  //     **Attack:** Strength Modifier vs. Armor Class
  //     **Success:** The triggering creature takes ability damage dice + Strength Modifier damage. The triggering roll is modified by −(3 + Wisdom Modifier).
  //   - **Ranged:** You make a Ranged basic attack against the triggering creature.
  //     **Attack:** Dexterity Modifier vs. Armor Class
  //     **Success:** The triggering creature takes ability damage dice + Dexterity Modifier damage. The triggering roll is modified by −(3 + Wisdom Modifier).
  {
    // Daily, Martial, Weapon. Standard Action. Melee or Ranged weapon. Target: One or two creatures. Attack: You can move your speed. At any point
    // during your move, you can make two Strength vs. AC attacks with a melee weapon or two Dexterity vs. AC attacks with a ranged weapon. Hit: 3[W] +
    // Strength modifier damage (melee) or 3[W] + Dexterity modifier damage (ranged) per attack. Miss: Half damage per attack.
    name: 'Attacks on the Run (4e)',
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          from: ActionRole.You,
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
                      useBasic(
                        { tags: [Melee] },
                        {
                          offense: Dnd4e.StrengthModifier,
                          defense: Dnd4e.ArmorClass,
                          potency: Dnd4e.StrengthModifier,
                          dice: 3,
                          outcomes: { failure: [damage(half(AttackDamage))] },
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
                      useBasic(
                        { tags: [Ranged] },
                        {
                          offense: Dnd4e.DexterityModifier,
                          defense: Dnd4e.ArmorClass,
                          potency: Dnd4e.DexterityModifier,
                          dice: 3,
                          outcomes: { failure: [damage(half(AttackDamage))] },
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
  // **Standard Action**
  // **Target:** you
  // You can stride your Speed squares.
  // You can make the attacks at any point during the move.
  // You choose one:
  //   - **Melee:** Against up to 2 creatures within range (the same creature can be chosen more than once):
  //       You make a Melee basic attack against each of them.
  //       **Attack:** Strength Modifier vs. Armor Class
  //       **Success:** Each of them takes 3× ability damage dice + Strength Modifier damage.
  //       **Failure:** Each of them takes half damage.
  //   - **Ranged:** Against up to 2 creatures within range (the same creature can be chosen more than once):
  //       You make a Ranged basic attack against each of them.
  //       **Attack:** Dexterity Modifier vs. Armor Class
  //       **Success:** Each of them takes 3× ability damage dice + Dexterity Modifier damage.
  //       **Failure:** Each of them takes half damage.
  {
    // Encounter, Martial, Weapon. Standard Action. Close burst 3. Target: Each enemy in burst you can see. Effect: Each target must shift 2 and end
    // adjacent to you, if possible. A target that can't end adjacent to you doesn't move. You can then attack any targets that are adjacent to you
    // (close burst 1). Attack: Strength vs. AC. Hit: 1[W] + Strength modifier damage.
    name: 'Come and Get It (4e)',
    resource: PerEncounter,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: [
          select({
            from: ActionRole.You,
            area: { type: AreaShape.Sphere, radius: 3 },
            targets: [ActionRelation.Enemy],
            effects: [move(MovementType.Shift, 2, { destination: { within: 1, of: ActionRole.You } })],
          }),
          select({
            from: ActionRole.You,
            area: { type: AreaShape.Sphere, radius: 1 },
            count: AnyNumber,
            previous: PreviousTargets.Only,
            effects: [useBasic({ tags: [Melee] }, { offense: Dnd4e.StrengthModifier, defense: Dnd4e.ArmorClass, potency: Dnd4e.StrengthModifier })],
          }),
        ],
      }),
    ],
  },
  // Rendered:
  // **Standard Action**
  // **Target:** each enemy in a 3-square burst around you
  // Shift each target up to 2 squares, ending within 1 square of you.
  // **Target:** any number of the targets in a 1-square burst around you
  // You make a Melee basic attack against each target.
  // **Attack:** Strength Modifier vs. Armor Class
  // **Success:** Each target takes ability damage dice + Strength Modifier damage.
  {
    // Daily, Martial, Weapon. Standard Action. Ranged weapon. Targets: Two creatures within 3 squares of each other. Attack: Dexterity vs. AC.
    // Make two attack rolls, take the higher result, and apply it to both targets. Hit: 2[W] + Dexterity modifier damage.
    name: 'Split the Tree (4e)',
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          count: 1,
          effects: [
            useBasic(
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
                useBasic(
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
  // **Standard Action**
  // **Target:** one creature within range
  // You make a Ranged basic attack against the target.
  // **Attack:** Dexterity Modifier vs. Armor Class, rolling twice and using the higher
  // **Success:** The target takes 2× ability damage dice + Dexterity Modifier damage.
  // Then, against one different creature within 3 squares of the target:
  //   You make a Ranged basic attack against that creature.
  //   **Attack:** Dexterity Modifier vs. Armor Class, rolling twice and using the higher
  //   **Success:** That creature takes 2× ability damage dice + Dexterity Modifier damage.
  {
    // Primary attack: Dexterity vs. AC. Miss: make a secondary attack against the same target: Dexterity vs. AC, half damage.
    name: 'Trick Strike (4e)',
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          effects: [
            useBasic(
              { tags: [Weapon] },
              {
                offense: Dnd4e.DexterityModifier,
                defense: Dnd4e.ArmorClass,
                potency: Dnd4e.DexterityModifier,
                outcomes: {
                  failure: [
                    useBasic(
                      { tags: [Weapon] },
                      { offense: Dnd4e.DexterityModifier, defense: Dnd4e.ArmorClass, potency: Dnd4e.DexterityModifier, factor: 0.5 }
                    ),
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
  // **Standard Action**
  // **Target:** one creature within range
  // You make a Weapon basic attack against the target.
  // **Attack:** Dexterity Modifier vs. Armor Class
  // **Success:** The target takes ability damage dice + Dexterity Modifier damage.
  // **Failure:** You make a Weapon basic attack against the target.
  //   **Attack:** Dexterity Modifier vs. Armor Class
  //   **Success:** The target takes half of (ability damage dice + Dexterity Modifier) damage.
  {
    // Area burst 2 within 20 squares. Intelligence vs. Will. Hit: the target is slowed (save ends). If the target fails its first saving throw, it
    // becomes unconscious (save ends). Miss: the target is slowed (save ends).
    name: 'Sleep (4e)',
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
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
                        event: TriggerEvent.FailedSave,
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
  // **Standard Action**
  // **Target:** each creature in a 2-square burst within 20 squares
  // **Attack:** Intelligence Modifier vs. Will
  // **Success:** Each target is Slowed (save ends).
  //     **Trigger:** the affected creature fails a saving throw against Slowed
  //     **Target:** the affected creature
  //     The target is Unconscious (save ends).
  //     Slowed ends.
  // **Failure:** Each target is Slowed (save ends).
  {
    // You gain a +6 bonus to AC until the end of the encounter. Each time an attack misses you, the bonus decreases by 2.
    name: 'Mirror Image (4e)',
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.MinorAction,
        targeting: select({
          from: ActionRole.You,
          effects: [
            condition('Mirror Image', {
              duration: ActionDurations.until(GameTimeUnit.Encounter),
              effects: [bonus(Dnd4e.ArmorClass, 6)],
              triggers: [
                trigger({
                  event: TriggerEvent.Missed,
                  targeting: select({ effects: [descriptive('The bonus decreases by 2. When it reaches 0, Mirror Image ends.')] }),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Minor Action**
  // **Target:** you
  // You are affected by Mirror Image until the end of the encounter.
  //   +6 Armor Class
  //   **Trigger:** an attack misses the affected creature
  //   **Target:** the affected creature
  //   The bonus decreases by 2. When it reaches 0, Mirror Image ends.
  {
    // Wisdom vs. Will. Hit: choose one: the target is knocked prone, or you slide it 3 squares.
    name: 'Command (4e)',
    resource: PerEncounter,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          range: 10,
          effects: [
            test({
              offense: Dnd4e.WisdomModifier,
              defense: Dnd4e.Will,
              outcomes: {
                success: [
                  choose([
                    { label: 'Prone', effects: [condition(Prone)] },
                    { label: 'Slide', effects: [move(MovementType.Slide, 3)] },
                  ]),
                ],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Standard Action**
  // **Target:** one creature within 10 squares
  // **Attack:** Wisdom Modifier vs. Will
  // **Success:** You choose one:
  //     - **Prone:** The target is Prone.
  //     - **Slide:** Slide the target 3 squares.
  {
    // Wisdom vs. Reflex. Hit: 1d6 + Wis radiant damage, and one ally you can see chooses either to gain temporary hit points equal to your Charisma
    // modifier or to make a saving throw.
    name: 'Sacred Flame (4e)',
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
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
                    from: ActionRole.You,
                    range: 10,
                    targets: [ActionRelation.Ally],
                    effects: [
                      choose(
                        [
                          {
                            label: 'Temporary hit points',
                            effects: [healing(amount({ bonus: Dnd4e.CharismaModifier.variable }), { temporary: true })],
                          },
                          { label: 'Saving throw', effects: [descriptive('The ally makes a saving throw.')] },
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
  },
  // Rendered:
  // **Standard Action**
  // **Target:** one creature within 5 squares
  // **Attack:** Wisdom Modifier vs. Reflex
  // **Success:** The target takes 1d6 + Wisdom Modifier Radiant damage.
  //   Then, against an ally within 10 squares:
  //     The target chooses one:
  //       - **Temporary hit points:** That creature gains Charisma Modifier temporary hit points.
  //       - **Saving throw:** The ally makes a saving throw.
  {
    // The target gains a +5 bonus to all defenses until it attacks or until the end of your next turn.
    name: 'Sanctuary (4e)',
    resource: PerEncounter,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          range: 5,
          targets: [ActionRelation.Ally],
          effects: [
            condition('Sanctuary', {
              duration: [ActionDurations.rounds(1, { point: TurnPoint.End }), ActionDurations.endsOn({ event: TriggerEvent.Attacks })],
              effects: [bonus(Dnd4e.ArmorClass, 5), bonus(Dnd4e.Fortitude, 5), bonus(Dnd4e.Reflex, 5), bonus(Dnd4e.Will, 5)],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Standard Action**
  // **Target:** an ally within 5 squares
  // The target is affected by Sanctuary until the end of your next turn or until it attacks a creature.
  //   +5 Armor Class
  //   +5 Fortitude
  //   +5 Reflex
  //   +5 Will
  {
    // Close burst 1, each enemy in the burst. Charisma vs. Will. Hit: 2d8 + Cha radiant damage. Effect: the targets are weakened (save ends). You
    // can't use this power if any ally is within 5 squares of you.
    name: 'One Stands Alone (4e)',
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        requirement: 'No ally is within 5 squares of you.',
        potency: Dnd4e.CharismaModifier,
        targeting: select({
          from: ActionRole.You,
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
  // **Standard Action** · Requirement: No ally is within 5 squares of you.
  // **Target:** each enemy in a 1-square burst around you
  // **Attack:** Charisma Modifier vs. Will
  // **Success:** Each target takes 2d8 + Charisma Modifier Radiant damage.
  // Each target is Weakened (save ends).
  {
    // Strength vs. AC, with a +1 bonus to the attack roll for each enemy adjacent to you. Hit: 2[W] + Str damage.
    name: 'Valiant Strike (4e)',
    resource: PerEncounter,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          effects: [
            useBasic(
              { tags: [Weapon] },
              {
                offense: Dnd4e.StrengthModifier,
                defense: Dnd4e.ArmorClass,
                potency: Dnd4e.StrengthModifier,
                dice: 2,
                attackBonus: ArrayExpressions.length(
                  ArrayExpressions.filter(creaturesWithin(ActionRole.You, 1), (it) => isRelation(it, ActionRelation.Enemy))
                ),
              }
            ),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Standard Action**
  // **Target:** one creature within range
  // You make a Weapon basic attack against the target.
  // **Attack:** Strength Modifier vs. Armor Class, with a bonus to the attack roll equal to the number of creatures within 1 of you that are enemy
  // **Success:** The target takes 2× ability damage dice + Strength Modifier damage.
  {
    // Stance. Until the stance ends, any enemy that starts its turn adjacent to you takes 1[W] damage, as long as you are able to make opportunity
    // attacks.
    name: 'Rain of Steel (4e)',
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.MinorAction,
        targeting: select({
          from: ActionRole.You,
          effects: [
            condition('Rain of Steel', {
              duration: ActionDurations.until(GameTimeUnit.Encounter),
              effects: [CharacterEffects.descriptive('This is a stance. It ends when you take another stance.')],
              triggers: [
                trigger({
                  event: TriggerEvent.StartOfTurn,
                  subject: { range: 1, targets: [ActionRelation.Enemy] },
                  targeting: select({
                    from: ActionRole.Subject,
                    effects: [descriptive('The target takes 1[W] damage, as long as you are able to make opportunity attacks.')],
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
  // **Minor Action**
  // **Target:** you
  // You are affected by Rain of Steel until the end of the encounter.
  //   This is a stance. It ends when you take another stance.
  //   **Trigger:** an enemy within 1 square starts its turn
  //   **Target:** the triggering creature
  //   The target takes 1[W] damage, as long as you are able to make opportunity attacks.
  {
    // Targets one conjuration or zone. Intelligence vs. the Will of its creator. Hit: the conjuration or zone is destroyed.
    name: 'Dispel Magic (4e)',
    resource: PerEncounter,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          range: 10,
          effects: [
            descriptive(
              'Target one conjuration or zone. Make an Intelligence attack against the Will of its creator. **Hit:** the conjuration or zone is destroyed.'
            ),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Standard Action**
  // **Target:** one creature within 10 squares
  // Target one conjuration or zone. Make an Intelligence attack against the Will of its creator. **Hit:** the conjuration or zone is destroyed.
  {
    // Reliable. Strength vs. AC. Hit: 3[W] + Str damage. If you miss, the power is not expended.
    name: 'Brute Strike (4e)',
    resource: PerDay,
    actions: [
      action({
        class: Dnd4eActionClasses.StandardAction,
        targeting: select({
          effects: [
            useBasic(
              { tags: [Weapon] },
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
  // **Standard Action**
  // **Target:** one creature within range
  // You make a Weapon basic attack against the target.
  // **Attack:** Strength Modifier vs. Armor Class
  // **Success:** The target takes 3× ability damage dice + Strength Modifier damage.
  // **Failure:** This use is not expended.
  {
    // Expend a heal or harm spell. Make a melee Strike. Hit: cast the 1-action version of the spell on the target, which automatically fails its save
    // (critically fails on a critical hit). Miss: the spell is lost.
    name: 'Channel Smite (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.TwoActions,
        requirement: 'Expend a heal or harm spell.',
        targeting: select({
          effects: [
            useBasic(
              { tags: [Weapon, Melee] },
              {
                outcomes: {
                  success: [
                    useAction(
                      { tags: [[HealSpell, HarmSpell]] },
                      {
                        outcomes: {
                          success: [
                            descriptive(
                              'Cast the 1-action version of the expended spell on the target. It automatically fails its save, or critically fails on a critical hit.'
                            ),
                          ],
                        },
                      }
                    ),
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
  // **Two Actions ◆◆** · Requirement: Expend a heal or harm spell.
  // **Target:** one creature within range
  // You make a Weapon Melee basic attack against the target.
  // **Success:** You make a Heal Spell or Harm Spell action against the target.
  //   **Success:** Cast the 1-action version of the expended spell on the target. It automatically fails its save, or critically fails on a critical hit.
  {
    // Stride up to twice your speed. Roll one Athletics check and compare it to the Fortitude DC of each creature whose space you move through; on a
    // success you pass through. Then Strike.
    name: 'Barreling Charge (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.TwoActions,
        targeting: [
          select({
            from: ActionRole.You,
            effects: [
              move(MovementType.Stride, NumericExpressions.multiply([Pf2e.Speed.variable, 2])),
              select({
                from: ActionRole.You,
                effects: [
                  descriptive('Roll one Athletics check and compare it to the Fortitude DC of each creature whose space you move through.'),
                  test({
                    offense: Pf2e.Athletics,
                    defense: Pf2e.Fortitude,
                    outcomes: { success: [descriptive('You move through its space.')] },
                  }),
                ],
              }),
            ],
          }),
          select({ effects: [useBasic({ tags: [Weapon, Melee] })] }),
        ],
      }),
    ],
  },
  // Rendered:
  // **Two Actions ◆◆**
  // **Target:** you
  // You stride Speed × 2 feet.
  // Roll one Athletics check and compare it to the Fortitude DC of each creature whose space you move through.
  // **Attack:** Athletics vs. Fortitude
  // **Success:** You move through its space.
  // **Target:** one creature within range
  // You make a Weapon Melee basic attack against the target.
  {
    // Free action, once per day. Trigger: you fail a check. Reroll it and use the new result.
    name: 'Halfling Luck (PF2e)',
    resource: PerDay,
    actions: [
      action({
        class: Pf2eActionClasses.FreeAction,
        trigger: { event: TriggerEvent.FailsCheck },
        targeting: select({ from: ActionRole.You, effects: [reroll()] }),
      }),
    ],
  },
  // Rendered:
  // **Free Action ◇**
  // **Trigger:** you fails a check
  // **Target:** you
  // Reroll the triggering roll and use the new result.
  {
    // Reaction. Trigger: you would take physical damage while your shield is raised. Reduce the damage by the shield's Hardness; you and the shield
    // each take the rest.
    name: 'Shield Block (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.Reaction,
        trigger: { event: TriggerEvent.Damaged },
        requirement: 'Your shield is raised.',
        targeting: select({
          from: ActionRole.You,
          effects: [descriptive("Reduce the damage by your shield's Hardness. You and your shield each take any remaining damage.")],
        }),
      }),
    ],
  },
  // Rendered:
  // **Reaction ⟲** · Requirement: Your shield is raised.
  // **Trigger:** you takes damage
  // **Target:** you
  // Reduce the damage by your shield's Hardness. You and your shield each take any remaining damage.
  {
    // Free action, once per day. Your next spell this turn costs 1 fewer action, if it is a cantrip or at least 2 ranks below your highest rank.
    name: 'Quickened Casting (PF2e)',
    resource: PerDay,
    actions: [
      action({
        class: Pf2eActionClasses.FreeAction,
        targeting: select({
          from: ActionRole.You,
          effects: [
            // FLAG: needs a spell-cast trigger. TriggerEvent.Casts was removed because not every ruleset has spells.
            descriptive('Your next spell this turn costs 1 fewer action, if it is a cantrip or at least 2 ranks below your highest rank.'),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Free Action ◇**
  // **Target:** you
  // Your next spell this turn costs 1 fewer action, if it is a cantrip or at least 2 ranks below your highest rank.
  {
    // Summon a guardian with 50 HP within 120 feet. When you cast it and each time you Sustain it, move it up to 20 feet and choose: Attack (spell
    // attack against an adjacent creature, counts toward your multiple attack penalty) or Protect (it takes up to 10 damage instead of an adjacent
    // ally). Sustained up to 1 minute.
    name: 'Spiritual Guardian (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.TwoActions,
        targeting: zone({
          name: 'Spiritual Guardian',
          range: 120,
          duration: [
            ActionDurations.minutes(1),
            ActionDurations.upkeep(
              action({
                name: 'Sustain',
                class: Pf2eActionClasses.SingleAction,
                targeting: select({
                  from: ActionRole.Bearer,
                  effects: [
                    move(MovementType.Move, 20),
                    choose([
                      {
                        label: 'Attack',
                        effects: [
                          select({
                            range: 1,
                            effects: [
                              test({
                                offense: Pf2e.SpellAttack,
                                defense: Pf2e.ArmorClass,
                                outcomes: { success: [descriptive('Force damage, per the spell.')] },
                              }),
                            ],
                          }),
                        ],
                      },
                      {
                        label: 'Protect',
                        effects: [descriptive('Until your next turn, the guardian takes up to 10 damage instead of an adjacent ally.')],
                      },
                    ]),
                  ],
                }),
              })
            ),
          ],
          immediateEffects: [
            descriptive(
              'The guardian has 50 HP. When you cast this spell and each time you Sustain it, move the guardian up to 20 feet and choose Attack or Protect.'
            ),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Two Actions ◆◆**
  // Creates Spiritual Guardian in a point within 120 feet until the end of your next turn, extended each time you use Sustain, for up to 1 minute.
  //   When it appears, against each creature in Spiritual Guardian:
  //     The guardian has 50 HP. When you cast this spell and each time you Sustain it, move the guardian up to 20 feet and choose Attack or Protect.
  //   **Sustain · Single Action ◆**
  //   **Target:** Spiritual Guardian
  //   Move Spiritual Guardian 20 feet.
  //   You choose one:
  //     - **Attack:** Against one creature within 1 foot of Spiritual Guardian:
  //         **Attack:** Spell Attack vs. Armor Class
  //         **Success:** Force damage, per the spell.
  //     - **Protect:** Until your next turn, the guardian takes up to 10 damage instead of an adjacent ally.
  {
    // A 5-foot flame deals fire damage to creatures in its square (basic Reflex). Sustain: move it up to 10 feet, damaging each creature along its
    // path; a creature can be damaged only once per round. Sustained up to 1 minute.
    name: 'Floating Flame (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.TwoActions,
        targeting: zone({
          name: 'Floating Flame',
          range: 30,
          area: { type: AreaShape.Cube, size: 5 },
          duration: [
            ActionDurations.minutes(1),
            ActionDurations.upkeep(
              action({
                name: 'Sustain',
                class: Pf2eActionClasses.SingleAction,
                targeting: select({
                  from: ActionRole.Bearer,
                  effects: [
                    move(MovementType.Move, 10),
                    descriptive(
                      'Each creature it passes through takes the damage again (basic Reflex), but a creature can be damaged only once per round.'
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
                criticalSuccess: [damage(double(AttackDamage), Fire)],
                success: [damage(amount({ dice: RandomExpressions.dice(3, 6) }), Fire)],
                failure: [damage(half(AttackDamage), Fire)],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Two Actions ◆◆**
  // Creates Floating Flame in a 5-foot cube centered on a point within 30 feet until the end of your next turn, extended each time you use Sustain, for up to 1 minute.
  //   When it appears, against each creature in Floating Flame:
  //     **Reflex save** against your Spell DC
  //     **Success:** Each of them takes half Fire damage.
  //     **Failure:** Each of them takes 3d6 Fire damage.
  //     **Critical Failure:** Each of them takes double Fire damage.
  //   **Sustain · Single Action ◆**
  //   **Target:** Floating Flame
  //   Move Floating Flame 10 feet.
  //   Each creature it passes through takes the damage again (basic Reflex), but a creature can be damaged only once per round.
  {
    // 1 action: touch a willing living creature to restore 1d8 HP. 2 actions: range 30 feet, restore 1d8 + 8. 3 actions: every creature in a 30-foot
    // emanation. Undead targets instead take that much vitality damage (basic Fortitude).
    name: 'Heal (PF2e)',
    actions: [
      action({
        name: '1 action',
        class: Pf2eActionClasses.SingleAction,
        targeting: select({
          range: 1,
          effects: [
            when(
              hasTag(Undead),
              [
                test({
                  offense: Pf2e.SpellDC,
                  defense: Pf2e.Fortitude,
                  defenderRolls: true,
                  outcomes: {
                    criticalSuccess: [damage(double(AttackDamage), Vitality)],
                    success: [damage(amount({ dice: RandomExpressions.dice(1, 8) }), Vitality)],
                    failure: [damage(half(AttackDamage), Vitality)],
                  },
                }),
              ],
              { otherwise: [healing(amount({ dice: RandomExpressions.dice(1, 8) }))] }
            ),
          ],
        }),
      }),
      action({
        name: '2 actions',
        class: Pf2eActionClasses.TwoActions,
        targeting: select({
          range: 30,
          effects: [
            when(
              hasTag(Undead),
              [
                test({
                  offense: Pf2e.SpellDC,
                  defense: Pf2e.Fortitude,
                  defenderRolls: true,
                  outcomes: {
                    criticalSuccess: [damage(double(AttackDamage), Vitality)],
                    success: [damage(amount({ dice: RandomExpressions.dice(1, 8), bonus: 8 }), Vitality)],
                    failure: [damage(half(AttackDamage), Vitality)],
                  },
                }),
              ],
              { otherwise: [healing(amount({ dice: RandomExpressions.dice(1, 8), bonus: 8 }))] }
            ),
          ],
        }),
      }),
      action({
        name: '3 actions',
        class: Pf2eActionClasses.ThreeActions,
        targeting: select({
          from: ActionRole.You,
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
                    criticalSuccess: [damage(double(AttackDamage), Vitality)],
                    success: [damage(amount({ dice: RandomExpressions.dice(1, 8) }), Vitality)],
                    failure: [damage(half(AttackDamage), Vitality)],
                  },
                }),
              ],
              { otherwise: [healing(amount({ dice: RandomExpressions.dice(1, 8) }))] }
            ),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **1 action · Single Action ◆**
  // **Target:** one creature within 1 foot
  // If the target is Undead:
  //   **Fortitude save** against your Spell DC
  //   **Success:** The target takes half Vitality damage.
  //   **Failure:** The target takes 1d8 Vitality damage.
  //   **Critical Failure:** The target takes double Vitality damage.
  // Otherwise:
  //   The target regains 1d8 hit points.
  //
  // **2 actions · Two Actions ◆◆**
  // **Target:** one creature within 30 feet
  // If the target is Undead:
  //   **Fortitude save** against your Spell DC
  //   **Success:** The target takes half Vitality damage.
  //   **Failure:** The target takes 1d8 + 8 Vitality damage.
  //   **Critical Failure:** The target takes double Vitality damage.
  // Otherwise:
  //   The target regains 1d8 + 8 hit points.
  //
  // **3 actions · Three Actions ◆◆◆**
  // **Target:** each creature in a 30-foot burst around you
  // If a target is Undead:
  //   **Fortitude save** against your Spell DC
  //   **Success:** Each target takes half Vitality damage.
  //   **Failure:** Each target takes 1d8 Vitality damage.
  //   **Critical Failure:** Each target takes double Vitality damage.
  // Otherwise:
  //   Each target regains 1d8 hit points.
  {
    // One ray per action spent (1 to 3), each against a different creature, each with its own spell attack roll. The multiple attack penalty
    // increases only after all of the rays. At 2+ actions each ray deals more damage.
    name: 'Blazing Bolt (PF2e)',
    actions: [1, 2, 3].map((count) =>
      action({
        name: `${count} action${count === 1 ? '' : 's'}`,
        class: [Pf2eActionClasses.SingleAction, Pf2eActionClasses.TwoActions, Pf2eActionClasses.ThreeActions][count - 1]!,
        targeting: select({
          range: 60,
          count,
          effects: [
            test({
              offense: Pf2e.SpellAttack,
              defense: Pf2e.ArmorClass,
              outcomes: {
                criticalSuccess: [damage(double(AttackDamage), Fire)],
                success: [damage(amount({ dice: RandomExpressions.dice(count === 1 ? 2 : 4, 6) }), Fire)],
              },
            }),
          ],
        }),
      })
    ),
  },
  // Rendered:
  // **1 action · Single Action ◆**
  // **Target:** one creature within 60 feet
  // **Attack:** Spell Attack vs. Armor Class
  // **Success:** The target takes 2d6 Fire damage.
  // **Critical Success:** The target takes double Fire damage.
  //
  // **2 actions · Two Actions ◆◆**
  // **Target:** up to 2 creatures within 60 feet
  // **Attack:** Spell Attack vs. Armor Class
  // **Success:** Each target takes 4d6 Fire damage.
  // **Critical Success:** Each target takes double Fire damage.
  //
  // **3 actions · Three Actions ◆◆◆**
  // **Target:** up to 3 creatures within 60 feet
  // **Attack:** Spell Attack vs. Armor Class
  // **Success:** Each target takes 4d6 Fire damage.
  // **Critical Success:** Each target takes double Fire damage.
  {
    // One Strike against two adjacent foes, both within reach. Roll once and compare the result to each AC; roll damage once. Counts as two attacks
    // for your multiple attack penalty.
    name: 'Swipe (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.TwoActions,
        targeting: select({
          count: 2,
          targets: [ActionRelation.Enemy],
          effects: [descriptive("Roll once and compare the result to each target's AC."), useBasic({ tags: [Weapon, Melee] })],
        }),
      }),
    ],
  },
  // Rendered:
  // **Two Actions ◆◆**
  // **Target:** up to 2 creatures within range
  // Roll once and compare the result to each target's AC.
  // You make a Weapon Melee basic attack against each target.
  {
    // Make two Strikes, one with each weapon, both at your current multiple attack penalty. If both hit the same target, add the damage together
    // before applying resistances and weaknesses.
    name: 'Double Slice (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.TwoActions,
        requirement: 'You are wielding two melee weapons, each in a different hand.',
        targeting: [
          select({ effects: [useBasic({ tags: [Weapon, Melee] })] }),
          select({
            effects: [
              useBasic({ tags: [Weapon, Melee] }),
              descriptive(
                'Use your other weapon. If both Strikes hit the same target, combine their damage before applying resistances and weaknesses.'
              ),
            ],
          }),
        ],
      }),
    ],
  },
  // Rendered:
  // **Two Actions ◆◆** · Requirement: You are wielding two melee weapons, each in a different hand.
  // **Target:** one creature within range
  // You make a Weapon Melee basic attack against the target.
  // **Target:** one creature within range
  // You make a Weapon Melee basic attack against the target.
  // Use your other weapon. If both Strikes hit the same target, combine their damage before applying resistances and weaknesses.
  {
    // Reaction. Trigger: a creature casts a spell you have prepared. Expend your prepared copy and attempt to counteract the triggering spell.
    name: 'Counterspell (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.Reaction,
        // FLAG: needs a spell-cast trigger. TriggerEvent.Casts was removed because not every ruleset has spells.
        requirement: 'Expend your prepared copy of the triggering spell.',
        targeting: select({
          from: ActionRole.You,
          effects: [descriptive('Attempt to counteract the triggering spell. If you succeed, it has no effect.'), cancel()],
        }),
      }),
    ],
  },
  // Rendered:
  // **Reaction ⟲** · Requirement: Expend your prepared copy of the triggering spell.
  // **Target:** you
  // Attempt to counteract the triggering spell. If you succeed, it has no effect.
  // The triggering action has no effect.
  {
    // Reaction. The GM rolls your check in secret. Critical success / success: you identify the spell. Critical failure: you misidentify it as
    // another spell. Trained in the tradition: low-rank spells can't do worse than success.
    name: 'Recognize Spell (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.Reaction,
        // FLAG: needs a spell-cast trigger. TriggerEvent.Casts was removed because not every ruleset has spells.
        targeting: select({
          from: ActionRole.You,
          effects: [
            descriptive('The GM rolls this check in secret.'),
            test({
              offense: Pf2e.Arcana,
              defense: Pf2e.SpellDC,
              outcomes: {
                criticalSuccess: [descriptive('You identify the spell and gain a +1 bonus to your save or AC against it.')],
                success: [descriptive('You identify the spell.')],
                criticalFailure: [descriptive('You misidentify the spell as another spell entirely, of the GM’s choice.')],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Reaction ⟲**
  // **Target:** you
  // The GM rolls this check in secret.
  // **Attack:** Arcana vs. Spell DC
  // **Success:** You identify the spell.
  // **Critical Success:** You identify the spell and gain a +1 bonus to your save or AC against it.
  // **Critical Failure:** You misidentify the spell as another spell entirely, of the GM’s choice.
  {
    // Make a Performance check. The result sets how long your next composition cantrip lasts (4 rounds on a critical success, 3 on a success). On a
    // failure, the composition lasts 1 round and you don't spend the Focus Point.
    name: 'Lingering Composition (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.FreeAction,
        requirement: 'Spend 1 Focus Point.',
        targeting: select({
          from: ActionRole.You,
          effects: [
            test({
              offense: Pf2e.Performance,
              defense: Pf2e.Will,
              outcomes: {
                criticalSuccess: [descriptive('Your next composition cantrip lasts 4 rounds.')],
                success: [descriptive('Your next composition cantrip lasts 3 rounds.')],
                failure: [descriptive('Your next composition cantrip lasts 1 round.'), refund()],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Free Action ◇** · Requirement: Spend 1 Focus Point.
  // **Target:** you
  // **Attack:** Performance vs. Will
  // **Success:** Your next composition cantrip lasts 3 rounds.
  // **Failure:** Your next composition cantrip lasts 1 round.
  //   This use is not expended.
  // **Critical Success:** Your next composition cantrip lasts 4 rounds.
  {
    // Will save. Failure: the target spends its first action on its next turn obeying your command. Critical failure: it spends all its actions
    // obeying.
    name: 'Command (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.TwoActions,
        targeting: select({
          range: 30,
          effects: [
            test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Will,
              defenderRolls: true,
              outcomes: {
                success: [descriptive('The target spends its first action on its next turn obeying your command.')],
                criticalSuccess: [descriptive('The target spends all its actions on its next turn obeying your command.')],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Two Actions ◆◆**
  // **Target:** one creature within 30 feet
  // **Will save** against your Spell DC
  // **Failure:** The target spends its first action on its next turn obeying your command.
  // **Critical Failure:** The target spends all its actions on its next turn obeying your command.
  {
    // Choose a mode. Area: a 4-square area becomes slippery; creatures entering or starting there must succeed at a Reflex save or Acrobatics check
    // or fall prone. Object: an unattended object becomes slippery, or a held object's wielder must save or drop it.
    name: 'Grease (PF2e)',
    actions: [
      action({
        name: 'Area',
        class: Pf2eActionClasses.TwoActions,
        targeting: zone({
          name: 'Grease',
          range: 30,
          area: { type: AreaShape.Sphere, radius: 5 },
          duration: ActionDurations.minutes(1),
          ongoingEffects: [
            descriptive('The creature can use Acrobatics instead of its Reflex save.'),
            test({
              offense: Pf2e.SpellDC,
              defenderRolls: true,
              defense: Pf2e.Reflex,
              outcomes: { success: [condition(Prone)] },
            }),
          ],
        }),
      }),
      action({
        name: 'Object',
        class: Pf2eActionClasses.TwoActions,
        targeting: select({
          range: 30,
          effects: [
            descriptive(
              "Target one object of 1 Bulk or less. If it's unattended, it becomes slippery. If it's held, its wielder must succeed at a Reflex save or drop it."
            ),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Area · Two Actions ◆◆**
  // Creates Grease in a 5-foot burst centered on a point within 30 feet for 1 minute.
  //   Ongoing, against each creature in Grease:
  //     The creature can use Acrobatics instead of its Reflex save.
  //     **Reflex save** against your Spell DC
  //     **Failure:** Each of them is Prone.
  //
  // **Object · Two Actions ◆◆**
  // **Target:** one creature within 30 feet
  // Target one object of 1 Bulk or less. If it's unattended, it becomes slippery. If it's held, its wielder must succeed at a Reflex save or drop it.
  {
    // Will save. Failure: the target is banished. You can spend an extra action and a material cost to give the target a −2 penalty to its save.
    // Critical success: the target is unaffected and you are stunned 1.
    name: 'Banishment (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.TwoActions,
        targeting: select({
          range: 30,
          effects: [
            test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Will,
              defenderRolls: true,
              outcomes: {
                criticalFailure: [select({ from: ActionRole.You, effects: [condition(Stunned, { duration: ActionDurations.rounds(1) })] })],
                success: [descriptive('The target is banished to its home plane.')],
                criticalSuccess: [descriptive("The target is banished and can't return by any means for 1 week.")],
              },
            }),
          ],
        }),
      }),
      action({
        name: 'With material',
        class: Pf2eActionClasses.ThreeActions,
        requirement: 'A material component tied to the target.',
        targeting: select({
          range: 30,
          effects: [
            descriptive('The target takes a −2 status penalty to its save.'),
            test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Will,
              defenderRolls: true,
              outcomes: {
                criticalFailure: [select({ from: ActionRole.You, effects: [condition(Stunned, { duration: ActionDurations.rounds(1) })] })],
                success: [descriptive('The target is banished to its home plane.')],
                criticalSuccess: [descriptive("The target is banished and can't return by any means for 1 week.")],
              },
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Two Actions ◆◆**
  // **Target:** one creature within 30 feet
  // **Will save** against your Spell DC
  // **Failure:** The target is banished to its home plane.
  // **Critical Success:** You are Stunned for 1 round.
  // **Critical Failure:** The target is banished and can't return by any means for 1 week.
  //
  // **With material · Three Actions ◆◆◆** · Requirement: A material component tied to the target.
  // **Target:** one creature within 30 feet
  // The target takes a −2 status penalty to its save.
  // **Will save** against your Spell DC
  // **Failure:** The target is banished to its home plane.
  // **Critical Success:** You are Stunned for 1 round.
  // **Critical Failure:** The target is banished and can't return by any means for 1 week.
  {
    // Make a Medicine check to restore HP to an adjacent creature. The target is then immune to your Battle Medicine for 1 day.
    name: 'Battle Medicine (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.SingleAction,
        targeting: select({
          range: 1,
          targets: [ActionRelation.Origin, ActionRelation.Ally],
          effects: [
            test({
              offense: Pf2e.Medicine,
              defense: Pf2e.ClassDC,
              outcomes: {
                criticalSuccess: [healing(amount({ dice: RandomExpressions.dice(4, 8), bonus: 10 }))],
                success: [healing(amount({ dice: RandomExpressions.dice(2, 8) }))],
                criticalFailure: [damage(amount({ dice: RandomExpressions.dice(1, 8) }))],
              },
            }),
            descriptive('The target is immune to your Battle Medicine for 1 day.'),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Single Action ◆**
  // **Target:** you or an ally within 1 foot
  // **Attack:** Medicine vs. Class DC
  // **Success:** The target regains 2d8 hit points.
  // **Critical Success:** The target regains 4d8 + 10 hit points.
  // **Critical Failure:** The target takes 1d8 damage.
  // The target is immune to your Battle Medicine for 1 day.
  {
    // Reaction. Trigger: a creature deals piercing, slashing or persistent bleed damage to you. The triggering creature takes persistent bleed damage
    // (basic Will: half on a success, doubled on a critical failure). Failure also gives it weakness to piercing, slashing, and bludgeoning until the
    // bleed ends.
    name: 'Blood Vendetta (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.Reaction,
        trigger: { event: TriggerEvent.Damaged },
        requirement: 'Spend 1 Focus Point.',
        targeting: select({
          from: ActionRole.Object,
          effects: [
            test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Will,
              defenderRolls: true,
              outcomes: {
                criticalSuccess: [
                  condition(PersistentBleed, { ongoingEffects: [damage(double(amount({ dice: RandomExpressions.dice(2, 6) })), Bleed)] }),
                ],
                success: [
                  condition(PersistentBleed, {
                    ongoingEffects: [damage(amount({ dice: RandomExpressions.dice(2, 6) }), Bleed)],
                    effects: [
                      CharacterEffects.descriptive('The creature has weakness 1 to piercing, slashing and bludgeoning damage until the bleed ends.'),
                    ],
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
  // **Reaction ⟲** · Requirement: Spend 1 Focus Point.
  // **Trigger:** you takes damage
  // **Target:** the creature it targeted
  // **Will save** against your Spell DC
  // **Success:** The creature it targeted is Persistent Bleed.
  //     Ongoing:
  //       The affected creature takes half of 2d6 Bleed damage.
  // **Failure:** The creature it targeted is Persistent Bleed.
  //     The creature has weakness 1 to piercing, slashing and bludgeoning damage until the bleed ends.
  //     Ongoing:
  //       The affected creature takes 2d6 Bleed damage.
  // **Critical Failure:** The creature it targeted is Persistent Bleed.
  //     Ongoing:
  //       The affected creature takes double 2d6 Bleed damage.
  {
    // When you cast it and at the start of each of your turns, you lose up to 2 HP and the target regains the same amount. This ignores modifiers and
    // temporary HP.
    name: 'Spirit Link (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.TwoActions,
        targeting: select({
          range: 30,
          targets: [ActionRelation.Ally],
          effects: [
            descriptive('You lose up to 2 Hit Points and the target regains that many. This ignores modifiers and temporary Hit Points.'),
            condition('Spirit Link', {
              duration: ActionDurations.minutes(10),
              triggers: [
                trigger({
                  event: TriggerEvent.StartOfTurn,
                  subject: ActionRole.You,
                  targeting: select({ effects: [descriptive('You lose up to 2 Hit Points and the target regains that many.')] }),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Two Actions ◆◆**
  // **Target:** an ally within 30 feet
  // You lose up to 2 Hit Points and the target regains that many. This ignores modifiers and temporary Hit Points.
  // The target is affected by Spirit Link for 10 minutes.
  //   **Trigger:** you starts its turn
  //   **Target:** the affected creature
  //   You lose up to 2 Hit Points and the target regains that many.
  {
    // Choose one transformation from the options your feats grant; some options require the 2-action cast. Heightened, you can choose more at once (2
    // at 6th rank, 3 at 10th).
    name: 'Untamed Shift (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.SingleAction,
        targeting: select({
          from: ActionRole.You,
          effects: [
            descriptive(
              'Choose one transformation granted by your untamed order feats. Heightened (6th): choose two. Heightened (10th): choose three.'
            ),
          ],
        }),
      }),
      action({
        name: '2 actions',
        class: Pf2eActionClasses.TwoActions,
        targeting: select({
          from: ActionRole.You,
          effects: [descriptive('As the 1-action version, and you can also choose transformations that require the 2-action cast.')],
        }),
      }),
    ],
  },
  // Rendered:
  // **Single Action ◆**
  // **Target:** you
  // Choose one transformation granted by your untamed order feats. Heightened (6th): choose two. Heightened (10th): choose three.
  //
  // **2 actions · Two Actions ◆◆**
  // **Target:** you
  // As the 1-action version, and you can also choose transformations that require the 2-action cast.
  {
    // Summon an animal whose level is set by a table by spell rank (level −1 at rank 1, level 1 at rank 2, ...). Sustained up to 1 minute.
    name: 'Summon Animal (PF2e)',
    actions: [
      action({
        class: Pf2eActionClasses.ThreeActions,
        targeting: zone({
          name: 'Summoned Animal',
          range: 30,
          duration: [
            ActionDurations.minutes(1),
            ActionDurations.upkeep(action({ name: 'Sustain', class: Pf2eActionClasses.SingleAction, targeting: [] })),
          ],
          immediateEffects: [
            descriptive(
              'You summon a creature with the animal trait of level −1 (rank 1), 1 (rank 2), 2 (rank 3), 3 (rank 4) or 5 (rank 5). It lasts up to 1 minute.'
            ),
          ],
        }),
      }),
    ],
  },
  // Rendered:
  // **Three Actions ◆◆◆**
  // Creates Summoned Animal in a point within 30 feet until the end of your next turn, extended each time you use Sustain, for up to 1 minute.
  //   When it appears, against each creature in Summoned Animal:
  //     You summon a creature with the animal trait of level −1 (rank 1), 1 (rank 2), 2 (rank 3), 3 (rank 4) or 5 (rank 5). It lasts up to 1 minute.
  //   **Sustain · Single Action ◆**
]
