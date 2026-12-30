import { toLines } from './fixtures/rich-text'
import { Maths } from '@bessemer/cornerstone'
import { ArmorClass, Prone, Unconscious } from './fixtures/khydrian-drift'
import {
  Cold,
  Crossbow,
  Dazed,
  Grabbed,
  LightBlade,
  Melee,
  Psychic,
  Radiant,
  Ranged,
  SaveEnds,
  Sling,
  Slowed,
  SustainMinor,
  TemporaryHitPoints,
  Weakened,
  Weapon,
} from './fixtures/placeholders'
import { ArrayExpressions, Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { Abilities, ActionDurations, Actions, CharacterEffects } from '@simulacrum/ruleset'
import {
  ActionRelation,
  ActionRole,
  AttackDamageDice,
  ConditionStacks,
  ModifyTarget,
  MovementType,
  PerDay,
  PerEncounter,
  PreviousTargets,
  TargetType,
  TestDamage,
  TestDie,
  TriggerEvent,
  TurnBoundary,
} from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit } from '@simulacrum/ruleset/types'
import { TestRuleset } from './fixtures/dnd4e'
import * as Dnd4e from './fixtures/dnd4e'
import * as Dnd4eActionEconomy from './fixtures/dnd4e'

test("Commander's Strike", () => {
  const ability = Abilities.defineAbility('test/commander-s-strike', {
    // An ally within 6 squares makes a melee basic attack against a creature within its reach. Hit: the ally adds your Intelligence modifier to the
    // damage.
    name: "Commander's Strike",
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: 6,
            targets: [ActionRelation.Ally],
            effects: [Actions.useAttack({ tags: [Melee] }, { by: ActionRole.Target, damageBonus: Dnd4e.IntelligenceModifier.variable })],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** An ally within 6 squares',
      '  The target makes a Melee attack, adding your Intelligence Modifier to its damage.',
    ].join('\n')
  )
})

test('White Raven Onslaught', () => {
  const ability = Abilities.defineAbility('test/white-raven-onslaught', {
    // Strength vs. AC. Hit: 3[W] + Strength modifier damage, and you can slide an ally adjacent to you 1 square. Until the end of the encounter,
    // immediately after you or an ally within 10 squares of you hits with an attack, that attacker can slide an ally adjacent to him or her 1 square.
    // Miss: Choose an ally within 10 squares of you. Until the end of the encounter, immediately after the ally hits with an attack, he or she can
    // slide an ally adjacent to him or her 1 square.
    name: 'White Raven Onslaught',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: Actions.AttackRange,
            effects: [
              Actions.useAttack(
                { tags: [Weapon] },
                {
                  offense: Dnd4e.StrengthModifier,
                  defense: Dnd4e.ArmorClass,
                  potency: Dnd4e.StrengthModifier,
                  dice: 3,
                  outcomes: {
                    success: [
                      Actions.choose(
                        [
                          {
                            effects: [
                              Actions.select({
                                from: ActionRole.Self,
                                range: 1,
                                targets: [ActionRelation.Ally],
                                effects: [Actions.move(MovementType.Slide, 1)],
                              }),
                            ],
                          },
                        ],
                        { optional: true }
                      ),
                      Actions.on(ActionRole.Self, [
                        Actions.condition('White Raven Onslaught', {
                          duration: ActionDurations.until(GameTimeUnit.Encounter),
                          triggers: [
                            Actions.trigger({
                              event: TriggerEvent.HitsWithAttack,
                              subject: { range: 10, targets: [ActionRelation.Origin, ActionRelation.Ally] },
                              effects: [
                                Actions.choose(
                                  [
                                    {
                                      effects: [
                                        Actions.select({
                                          from: ActionRole.Subject,
                                          range: 1,
                                          targets: [ActionRelation.Ally],
                                          effects: [Actions.move(MovementType.Slide, 1)],
                                        }),
                                      ],
                                    },
                                  ],
                                  { by: ActionRole.Subject, optional: true }
                                ),
                              ],
                            }),
                          ],
                        }),
                      ]),
                    ],
                    failure: [
                      Actions.select({
                        from: ActionRole.Self,
                        range: 10,
                        targets: [ActionRelation.Ally],
                        effects: [
                          Actions.condition('White Raven Onslaught', {
                            duration: ActionDurations.until(GameTimeUnit.Encounter),
                            triggers: [
                              Actions.trigger({
                                event: TriggerEvent.HitsWithAttack,
                                subject: ActionRole.Bearer,
                                effects: [
                                  Actions.choose(
                                    [
                                      {
                                        effects: [
                                          Actions.select({
                                            from: ActionRole.Subject,
                                            range: 1,
                                            targets: [ActionRelation.Ally],
                                            effects: [Actions.move(MovementType.Slide, 1)],
                                          }),
                                        ],
                                      },
                                    ],
                                    { by: ActionRole.Subject, optional: true }
                                  ),
                                ],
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
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One creature within range',
      '  You make a Weapon attack against the target.',
      '  **Attack:** Strength Modifier vs. Armor Class',
      '  **Success:** The target takes 3× ability damage dice + Strength Modifier damage. You can:',
      '    Against an ally within 1 square:',
      '      Slide that creature 1 square.',
      '    You are affected by White Raven Onslaught until the end of the encounter.',
      '      **Trigger:** You or an ally within 10 squares hits with an attack',
      '      The triggering creature can:',
      '        **Target:** An ally within 1 square of the triggering creature',
      '          Slide the target 1 square.',
      '  **Failure:** Against an ally within 10 squares:',
      '    That creature is affected by White Raven Onslaught until the end of the encounter.',
      '      **Trigger:** The affected creature hits with an attack',
      '      The triggering creature can:',
      '        **Target:** An ally within 1 square of the triggering creature',
      '          Slide the target 1 square.',
    ].join('\n')
  )
})

test('Riposte Strike', () => {
  const ability = Abilities.defineAbility('test/riposte-strike', {
    // Requirement: wielding a light blade. Dexterity vs. AC against one creature in melee. Hit: 1[W] + Dex damage. If the target attacks you before
    // the start of your next turn, you make your riposte against it as an immediate interrupt: Strength vs. AC, 1[W] + Str damage.
    name: 'Riposte Strike',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: Actions.AttackRange,
            effects: [
              Actions.useAttack(
                { tags: [Weapon, LightBlade] },
                {
                  offense: Dnd4e.DexterityModifier,
                  defense: Dnd4e.ArmorClass,
                  potency: Dnd4e.DexterityModifier,
                  outcomes: {
                    success: [
                      Actions.condition('Riposte', {
                        duration: ActionDurations.rounds(1, { boundary: TurnBoundary.TurnStart }),
                        actions: [
                          Actions.action({
                            class: ActionClass.Interrupt,
                            costs: [{ cost: 1, resource: Dnd4eActionEconomy.ImmediateActions }],
                            trigger: { event: TriggerEvent.Attacks, object: ActionRole.Self },
                            effects: [
                              Actions.on(ActionRole.Subject, [
                                Actions.useAttack(
                                  { tags: [Weapon, LightBlade] },
                                  { offense: Dnd4e.StrengthModifier, defense: Dnd4e.ArmorClass, potency: Dnd4e.StrengthModifier }
                                ),
                                Actions.expire(),
                              ]),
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
        ],
      }),
    ],
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One creature within range',
      '  You make a Weapon Light Blade attack against the target.',
      '  **Attack:** Dexterity Modifier vs. Armor Class',
      '  **Success:** The target takes ability damage dice + Dexterity Modifier damage. The target is affected by Riposte until the start of your next turn.',
      '    **Interrupt** · 1 Immediate Action',
      '    **Trigger:** The affected creature attacks you',
      '    **Target:** The triggering creature',
      '      You make a Weapon Light Blade attack against the triggering creature.',
      '      **Attack:** Strength Modifier vs. Armor Class',
      '      **Success:** The triggering creature takes ability damage dice + Strength Modifier damage.',
      '      Riposte ends.',
    ].join('\n')
  )
})

test('Summons of Khirad', () => {
  const ability = Abilities.defineAbility('test/summons-of-khirad', {
    // Daily, Arcane, Implement, Psychic, Teleportation. Ranged 10. Target: one creature. Attack: Constitution vs. Will. Hit: 2d10 + Constitution
    // modifier psychic damage, and you teleport the target to an unoccupied square within 3 squares of you. Sustain Minor: Make a Constitution vs.
    // Will attack against the target. On a hit, you teleport the target to an unoccupied square within 3 squares of you. On a miss, the effect ends.
    name: 'Summons of Khirad',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: Dnd4e.ConstitutionModifier,
        effects: [
          Actions.select({
            range: 10,
            effects: [
              Actions.test({
                offense: Dnd4e.ConstitutionModifier,
                defense: Dnd4e.Will,
                outcomes: {
                  success: [
                    Actions.damage(Actions.amount({ dice: RandomExpressions.dice(2, 10), potencyMultiplier: 1 }), Psychic),
                    Actions.move(MovementType.Teleport, null, { destination: { within: 3, of: ActionRole.Self } }),
                    Actions.condition('Summons of Khirad', {
                      duration: [
                        ActionDurations.upkeep(
                          Actions.action({
                            name: 'Sustain',
                            class: ActionClass.Action,
                            costs: [{ cost: 1, resource: Dnd4eActionEconomy.MinorActions }],
                            effects: [
                              Actions.on(ActionRole.Bearer, [
                                Actions.test({
                                  offense: Dnd4e.ConstitutionModifier,
                                  defense: Dnd4e.Will,
                                  outcomes: {
                                    success: [Actions.move(MovementType.Teleport, null, { destination: { within: 3, of: ActionRole.Self } })],
                                    failure: [Actions.expire()],
                                  },
                                }),
                              ]),
                            ],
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
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One creature within 10 squares',
      '  **Attack:** Constitution Modifier vs. Will',
      '  **Success:** The target takes 2d10 + Constitution Modifier Psychic damage.',
      '    Teleport the target to a space within 3 squares of you.',
      '    The target is affected by Summons of Khirad until the end of your next turn, extended each time you use Sustain, for up to 5 minutes.',
      '      **Sustain** · 1 Minor Action',
      '      **Target:** The affected creature',
      '        **Attack:** Constitution Modifier vs. Will',
      '        **Success:** Teleport the affected creature to a space within 3 squares of you.',
      '        **Failure:** Summons of Khirad ends.',
    ].join('\n')
  )
})

test("Bigby's Icy Grasp", () => {
  const ability = Abilities.defineAbility('test/bigby-s-icy-grasp', {
    // Daily, Arcane, Cold, Conjuration, Implement. Ranged 20. Effect: You conjure a 5-foot-tall hand of ice in an unoccupied square within range,
    // and the hand attacks. As a move action, you can move the hand up to 6 squares. Target: One creature adjacent to the hand. Attack: Intelligence
    // vs. Reflex. Hit: 2d8 + Intelligence modifier cold damage, and the hand grabs the target. If the target attempts to escape, the hand uses your
    // Fortitude or Reflex defense. Sustain Minor: A target grabbed by the hand takes 1d8 + Intelligence modifier cold damage when you sustain this
    // power. As a standard action, you can attack another target with the hand, but it must release a target it has grabbed.
    name: "Bigby's Icy Grasp",
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: Dnd4e.IntelligenceModifier,
        effects: [
          Actions.zone({
            name: 'Icy Hand',
            range: 20,
            duration: [
              ActionDurations.upkeep(
                Actions.action({
                  name: 'Sustain',
                  class: ActionClass.Action,
                  costs: [{ cost: 1, resource: Dnd4eActionEconomy.MinorActions }],
                  effects: [
                    Actions.select({
                      from: ActionRole.Bearer,
                      range: 1,
                      filter: [Grabbed],
                      effects: [Actions.damage(Actions.amount({ dice: RandomExpressions.dice(1, 8), potencyMultiplier: 1 }), Cold)],
                    }),
                  ],
                })
              ),
              ActionDurations.minutes(5),
            ],
            immediateEffects: [
              Actions.select({
                range: 1,
                effects: [
                  Actions.test({
                    offense: Dnd4e.IntelligenceModifier,
                    defense: Dnd4e.Reflex,
                    outcomes: {
                      success: [
                        Actions.damage(Actions.amount({ dice: RandomExpressions.dice(2, 8), potencyMultiplier: 1 }), Cold),
                        Actions.condition(Grabbed, { duration: SustainMinor }),
                        Actions.descriptive('If the target attempts to escape, the hand uses your Fortitude or Reflex defense.'),
                      ],
                    },
                  }),
                ],
              }),
            ],
            actions: [
              Actions.action({
                name: 'Move',
                class: ActionClass.Action,
                costs: [{ cost: 1, resource: Dnd4eActionEconomy.MoveActions }],
                effects: [Actions.on(ActionRole.Bearer, [Actions.move(MovementType.Move, 6)])],
              }),
              Actions.action({
                name: 'Attack',
                class: ActionClass.Action,
                costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
                effects: [
                  Actions.select({ from: ActionRole.Bearer, range: 1, filter: [Grabbed], effects: [Actions.end({ filter: [Grabbed] })] }),
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 1,
                    effects: [
                      Actions.test({
                        offense: Dnd4e.IntelligenceModifier,
                        defense: Dnd4e.Reflex,
                        outcomes: {
                          success: [
                            Actions.damage(Actions.amount({ dice: RandomExpressions.dice(2, 8), potencyMultiplier: 1 }), Cold),
                            Actions.condition(Grabbed, { duration: SustainMinor }),
                            Actions.descriptive('If the target attempts to escape, the hand uses your Fortitude or Reflex defense.'),
                          ],
                        },
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      'Creates Icy Hand in a point within 20 squares until the end of your next turn, extended each time you use Sustain, for up to 5 minutes.',
      '  Then, against one creature within 1 square of Icy Hand:',
      '    **Attack:** Intelligence Modifier vs. Reflex',
      '    **Success:** That creature takes 2d8 + Intelligence Modifier Cold damage.',
      '      That creature is Grabbed (sustain minor).',
      '      If the target attempts to escape, the hand uses your Fortitude or Reflex defense.',
      '  **Move** · 1 Move Action',
      '  **Target:** Icy Hand',
      '    Move Icy Hand up to 6 squares.',
      '  **Attack** · 1 Standard Action',
      '  **Target:** One creature that is Grabbed within 1 square of Icy Hand',
      "    The target's Grabbed ends.",
      '  Then, **Target:** One creature within 1 square of Icy Hand',
      '    **Attack:** Intelligence Modifier vs. Reflex',
      '    **Success:** The target takes 2d8 + Intelligence Modifier Cold damage.',
      '      The target is Grabbed (sustain minor).',
      '      If the target attempts to escape, the hand uses your Fortitude or Reflex defense.',
      '  **Sustain** · 1 Minor Action',
      '  **Target:** One creature that is Grabbed within 1 square of Icy Hand',
      '    The target takes 1d8 + Intelligence Modifier Cold damage.',
    ].join('\n')
  )
})

test("Martyr's Blessing", () => {
  const ability = Abilities.defineAbility('test/martyr-s-blessing', {
    // Daily, Divine. Immediate Interrupt. Close burst 1. Trigger: An adjacent ally is hit by a melee or a ranged attack. Effect: You are hit by the
    // attack instead.
    name: "Martyr's Blessing",
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.ImmediateActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Interrupt,
        trigger: { event: TriggerEvent.HitByAttack, subject: { range: 1, targets: [ActionRelation.Ally] }, source: { tags: [[Melee, Ranged]] } },
        effects: [Actions.on(ActionRole.Self, [Actions.redirect()])],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Interrupt** · 1 Immediate Action',
      '**Trigger:** An ally within 1 square is hit by an attack with a Melee or Ranged action',
      '**Target:** Self',
      '  The triggering attack targets you instead.',
    ].join('\n')
  )
})

test('Disruptive Strike', () => {
  const ability = Abilities.defineAbility('test/disruptive-strike', {
    // Encounter, Martial, Weapon. Immediate Interrupt. Melee or Ranged weapon. Trigger: You or an ally is attacked by a creature. Target: The
    // attacking creature. Attack: Strength vs. AC (melee) or Dexterity vs. AC (ranged). Hit: 1[W] + Strength modifier damage (melee) or 1[W] +
    // Dexterity modifier damage (ranged). The target takes a penalty to its attack roll for the triggering attack equal to 3 + your Wisdom modifier.
    name: 'Disruptive Strike',
    resource: PerEncounter,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.ImmediateActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Interrupt,
        trigger: {
          event: TriggerEvent.Attacks,
          subject: { targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy] },
          object: { targets: [ActionRelation.Origin, ActionRelation.Ally] },
        },
        effects: [
          Actions.on(ActionRole.Subject, [
            Actions.choose([
              {
                label: 'Melee',
                effects: [
                  Actions.useAttack(
                    { tags: [Melee] },
                    {
                      offense: Dnd4e.StrengthModifier,
                      defense: Dnd4e.ArmorClass,
                      potency: Dnd4e.StrengthModifier,
                      outcomes: {
                        success: [Actions.modify(ModifyTarget.Roll, Actions.negative(NumericExpressions.sum([3, Dnd4e.WisdomModifier.variable])))],
                      },
                    }
                  ),
                ],
              },
              {
                label: 'Ranged',
                effects: [
                  Actions.useAttack(
                    { tags: [Ranged] },
                    {
                      offense: Dnd4e.DexterityModifier,
                      defense: Dnd4e.ArmorClass,
                      potency: Dnd4e.DexterityModifier,
                      outcomes: {
                        success: [Actions.modify(ModifyTarget.Roll, Actions.negative(NumericExpressions.sum([3, Dnd4e.WisdomModifier.variable])))],
                      },
                    }
                  ),
                ],
              },
            ]),
          ]),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Interrupt** · 1 Immediate Action',
      '**Trigger:** A creature attacks you or an ally',
      '**Target:** The triggering creature',
      '  You choose one:',
      '    **Melee:** You make a Melee attack against the triggering creature.',
      '      **Attack:** Strength Modifier vs. Armor Class',
      '      **Success:** The triggering creature takes ability damage dice + Strength Modifier damage. The triggering roll is modified by −(3 + Wisdom Modifier).',
      '    **Ranged:** You make a Ranged attack against the triggering creature.',
      '      **Attack:** Dexterity Modifier vs. Armor Class',
      '      **Success:** The triggering creature takes ability damage dice + Dexterity Modifier damage. The triggering roll is modified by −(3 + Wisdom Modifier).',
    ].join('\n')
  )
})

test('Attacks on the Run', () => {
  const ability = Abilities.defineAbility('test/attacks-on-the-run', {
    // Daily, Martial, Weapon. Standard Action. Melee or Ranged weapon. Target: One or two creatures. Attack: You can move your speed. At any point
    // during your move, you can make two Strength vs. AC attacks with a melee weapon or two Dexterity vs. AC attacks with a ranged weapon. Hit: 3[W] +
    // Strength modifier damage (melee) or 3[W] + Dexterity modifier damage (ranged) per attack. Miss: Half damage per attack.
    name: 'Attacks on the Run',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.choose([{ effects: [Actions.move(MovementType.Stride, Dnd4e.Speed.variable)] }], { optional: true }),
            Actions.descriptive('You can make the attacks at any point during the move.'),
            Actions.choose([
              {
                label: 'Melee',
                effects: [
                  Actions.select({
                    range: Actions.AttackRange,
                    count: 2,
                    repeats: true,
                    effects: [
                      Actions.useAttack(
                        { tags: [Melee] },
                        {
                          offense: Dnd4e.StrengthModifier,
                          defense: Dnd4e.ArmorClass,
                          potency: Dnd4e.StrengthModifier,
                          dice: 3,
                          outcomes: { failure: [Actions.damage(Actions.half(TestDamage))] },
                        }
                      ),
                    ],
                  }),
                ],
              },
              {
                label: 'Ranged',
                effects: [
                  Actions.select({
                    range: Actions.AttackRange,
                    count: 2,
                    repeats: true,
                    effects: [
                      Actions.useAttack(
                        { tags: [Ranged] },
                        {
                          offense: Dnd4e.DexterityModifier,
                          defense: Dnd4e.ArmorClass,
                          potency: Dnd4e.DexterityModifier,
                          dice: 3,
                          outcomes: { failure: [Actions.damage(Actions.half(TestDamage))] },
                        }
                      ),
                    ],
                  }),
                ],
              },
            ]),
          ]),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** Self',
      '  You can stride up to your Speed squares.',
      '  You can make the attacks at any point during the move.',
      '  You choose one:',
      '    **Melee:** Against up to 2 creatures within range (the same creature can be chosen more than once):',
      '      You make a Melee attack against each of them.',
      '      **Attack:** Strength Modifier vs. Armor Class',
      '      **Success:** Each of them takes 3× ability damage dice + Strength Modifier damage.',
      '      **Failure:** Each of them takes half damage.',
      '    **Ranged:** Against up to 2 creatures within range (the same creature can be chosen more than once):',
      '      You make a Ranged attack against each of them.',
      '      **Attack:** Dexterity Modifier vs. Armor Class',
      '      **Success:** Each of them takes 3× ability damage dice + Dexterity Modifier damage.',
      '      **Failure:** Each of them takes half damage.',
    ].join('\n')
  )
})

test('Come and Get It', () => {
  const ability = Abilities.defineAbility('test/come-and-get-it', {
    // Encounter, Martial, Weapon. Standard Action. Close burst 3. Target: Each enemy in burst you can see. Effect: Each target must shift 2 and end
    // adjacent to you, if possible. A target that can't end adjacent to you doesn't move. You can then attack any targets that are adjacent to you
    // (close burst 1). Attack: Strength vs. AC. Hit: 1[W] + Strength modifier damage.
    name: 'Come and Get It',
    resource: PerEncounter,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            from: ActionRole.Self,
            area: { type: AreaShape.Sphere, radius: 3 },
            targets: [ActionRelation.Enemy],
            effects: [Actions.move(MovementType.Shift, 2, { destination: { within: 1, of: ActionRole.Self } })],
          }),
          Actions.select({
            from: ActionRole.Self,
            area: { type: AreaShape.Sphere, radius: 1 },
            count: Maths.Infinity,
            previous: PreviousTargets.Only,
            effects: [
              Actions.useAttack({ tags: [Melee] }, { offense: Dnd4e.StrengthModifier, defense: Dnd4e.ArmorClass, potency: Dnd4e.StrengthModifier }),
            ],
          }),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** Each enemy in a 3-square burst around you',
      '  Shift each target up to 2 squares, ending within 1 square of you.',
      'Then, **Target:** Any number of the targets in a 1-square burst around you',
      '  You make a Melee attack against each target.',
      '  **Attack:** Strength Modifier vs. Armor Class',
      '  **Success:** Each target takes ability damage dice + Strength Modifier damage.',
    ].join('\n')
  )
})

test('Split the Tree', () => {
  const ability = Abilities.defineAbility('test/split-the-tree', {
    // Daily, Martial, Weapon. Standard Action. Ranged weapon. Targets: Two creatures within 3 squares of each other. Attack: Dexterity vs. AC.
    // Make two attack rolls, take the higher result, and apply it to both targets. Hit: 2[W] + Dexterity modifier damage.
    name: 'Split the Tree',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: Actions.AttackRange,
            count: 1,
            effects: [
              Actions.useAttack(
                { tags: [Ranged] },
                {
                  offense: Dnd4e.DexterityModifier,
                  defense: Dnd4e.ArmorClass,
                  potency: Dnd4e.DexterityModifier,
                  dice: 2,
                  roll: NumericExpressions.max([TestDie, TestDie]),
                }
              ),
              Actions.select({
                from: ActionRole.Target,
                range: 3,
                previous: PreviousTargets.Exclude,
                effects: [
                  Actions.useAttack(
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
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One creature within range',
      '  You make a Ranged attack against the target.',
      '  **Attack:** Dexterity Modifier vs. Armor Class, rolling twice and using the higher',
      '  **Success:** The target takes 2× ability damage dice + Dexterity Modifier damage.',
      '  Then, against one different creature within 3 squares of the target:',
      '    You make a Ranged attack against that creature.',
      '    **Attack:** Dexterity Modifier vs. Armor Class, rolling twice and using the higher',
      '    **Success:** That creature takes 2× ability damage dice + Dexterity Modifier damage.',
    ].join('\n')
  )
})

test('Trick Strike', () => {
  const ability = Abilities.defineAbility('test/trick-strike', {
    // Daily, Martial, Weapon. Standard Action. Melee or Ranged weapon. Requirement: You must be wielding a crossbow, a light blade, or a sling.
    // Target: One creature. Attack: Dexterity vs. AC. Hit: 3[W] + Dexterity modifier damage, and you slide the target 1 square.
    // Effect: Until the end of the encounter, each time you hit the target you slide it 1 square.
    name: 'Trick Strike',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: Actions.AttackRange,
            effects: [
              Actions.useAttack(
                { tags: [Weapon, [LightBlade, Crossbow, Sling]] },
                {
                  offense: Dnd4e.DexterityModifier,
                  defense: Dnd4e.ArmorClass,
                  potency: Dnd4e.DexterityModifier,
                  dice: 3,
                  outcomes: { success: [Actions.move(MovementType.Slide, 1)] },
                }
              ),
              Actions.condition('Trick Strike', {
                duration: ActionDurations.until(GameTimeUnit.Encounter),
                triggers: [
                  Actions.trigger({
                    event: TriggerEvent.HitByAttack,
                    subject: ActionRole.Bearer,
                    object: ActionRole.Self,
                    effects: [Actions.move(MovementType.Slide, 1)],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One creature within range',
      '  You make a Weapon (Light Blade, Crossbow or Sling) attack against the target.',
      '  **Attack:** Dexterity Modifier vs. Armor Class',
      '  **Success:** The target takes 3× ability damage dice + Dexterity Modifier damage. Slide the target 1 square.',
      '  The target is affected by Trick Strike until the end of the encounter.',
      '    **Trigger:** The affected creature is hit by an attack from you',
      '    Slide the affected creature 1 square.',
    ].join('\n')
  )
})

test('Sleep', () => {
  const ability = Abilities.defineAbility('test/sleep', {
    // Daily, Arcane, Implement, Sleep. Standard Action. Area burst 2 within 20 squares. Target: Each creature in burst. Attack: Intelligence vs. Will.
    // Hit: The target is slowed (save ends). If the target fails its first saving throw against this power, the target becomes unconscious (save ends).
    // Miss: The target is slowed (save ends).
    name: 'Sleep',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: 20,
            area: { type: AreaShape.Sphere, radius: 2 },
            effects: [
              Actions.test({
                offense: Dnd4e.IntelligenceModifier,
                defense: Dnd4e.Will,
                outcomes: {
                  success: [
                    Actions.condition(Slowed, {
                      duration: SaveEnds,
                      triggers: [
                        Actions.trigger({
                          event: TriggerEvent.FailsSave,
                          effects: [Actions.condition(Unconscious, { duration: SaveEnds }), Actions.expire()],
                        }),
                      ],
                    }),
                  ],
                  failure: [Actions.condition(Slowed, { duration: SaveEnds })],
                },
              }),
            ],
          }),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** Each creature in a 2-square burst within 20 squares',
      '  **Attack:** Intelligence Modifier vs. Will',
      '  **Success:** Each target is Slowed (save ends).',
      '    **Trigger:** The affected creature fails a saving throw against Slowed',
      '    The affected creature is Unconscious (save ends).',
      '    Slowed ends.',
      '  **Failure:** Each target is Slowed (save ends).',
    ].join('\n')
  )
})

test('Mirror Image', () => {
  const ability = Abilities.defineAbility('test/mirror-image', {
    // Daily, Arcane, Illusion. Minor Action. Personal. Effect: Three duplicate images of yourself appear in your space, and you gain a +6 power
    // bonus to AC. Each time an attack misses you, one of your duplicate images disappears and the bonus granted by this power decreases by 2. When
    // the bonus reaches 0, all your images are gone and the power ends. Otherwise, the effect lasts for 1 hour.
    name: 'Mirror Image',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.MinorActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.condition('Mirror Image', {
              duration: ActionDurations.hours(1),
              stacks: 3,
              effects: [Actions.bonus(Dnd4e.ArmorClass, NumericExpressions.multiply([ConditionStacks, 2]))],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.MissedByAttack,
                  effects: [Actions.removeStacks(1)],
                }),
              ],
            }),
          ]),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Minor Action**',
      '**Target:** Self',
      '  You are affected by Mirror Image (3 stacks) for 1 hour. It ends early if it has no stacks left.',
      '    +2 Armor Class per stack.',
      '    **Trigger:** An attack misses you',
      '    Remove 1 stack from Mirror Image.',
    ].join('\n')
  )
})

test('Command', () => {
  const ability = Abilities.defineAbility('test/command', {
    // Encounter, Charm, Divine, Implement. Standard Action. Ranged 10. Target: One creature. Attack: Wisdom vs. Will. Hit: The target is dazed until
    // the end of your next turn. In addition, you can choose to knock the target prone or slide the target a number of squares equal to 3 + your
    // Charisma modifier.
    name: 'Command',
    resource: PerEncounter,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: 10,
            effects: [
              Actions.test({
                offense: Dnd4e.WisdomModifier,
                defense: Dnd4e.Will,
                outcomes: {
                  success: [
                    Actions.condition(Dazed, { duration: ActionDurations.rounds(1, { boundary: TurnBoundary.TurnEnd }) }),
                    Actions.choose(
                      [
                        { label: 'Prone', effects: [Actions.condition(Prone)] },
                        { label: 'Slide', effects: [Actions.move(MovementType.Slide, NumericExpressions.sum([3, Dnd4e.CharismaModifier.variable]))] },
                      ],
                      { optional: true }
                    ),
                  ],
                },
              }),
            ],
          }),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One creature within 10 squares',
      '  **Attack:** Wisdom Modifier vs. Will',
      '  **Success:** The target is Dazed until the end of your next turn.',
      '    You can choose one:',
      '      **Prone:** The target is Prone.',
      '      **Slide:** Slide the target up to 3 + Charisma Modifier squares.',
    ].join('\n')
  )
})

test('Sacred Flame', () => {
  const ability = Abilities.defineAbility('test/sacred-flame', {
    // At-Will, Divine, Implement, Radiant. Standard Action. Ranged 5. Target: One creature. Attack: Wisdom vs. Reflex. Hit: 1d6 + Wisdom modifier
    // radiant damage, and one ally you can see chooses either to gain temporary hit points equal to your Charisma modifier + one-half your level or to
    // make a saving throw. Increase damage to 2d6 + Wisdom modifier at 21st level.
    name: 'Sacred Flame',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: Dnd4e.WisdomModifier,
        effects: [
          Actions.select({
            range: 5,
            effects: [
              Actions.test({
                offense: Dnd4e.WisdomModifier,
                defense: Dnd4e.Reflex,
                outcomes: {
                  success: [
                    Actions.damage(Actions.amount({ dice: RandomExpressions.dice(1, 6), potencyMultiplier: 1 }), Radiant),
                    Actions.select({
                      from: ActionRole.Self,
                      range: Maths.Infinity,
                      targets: [ActionRelation.Ally],
                      effects: [
                        Actions.choose(
                          [
                            {
                              label: 'Temporary hit points',
                              effects: [
                                Actions.gainResource(
                                  TemporaryHitPoints,
                                  Actions.amount({ bonus: NumericExpressions.sum([Dnd4e.CharismaModifier.variable, Dnd4e.HalfLevel]) })
                                ),
                              ],
                            },
                            { label: 'Saving throw', effects: [Actions.testDuration(SaveEnds)] },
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
        ],
      }),
    ],
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One creature within 5 squares',
      '  **Attack:** Wisdom Modifier vs. Reflex',
      '  **Success:** The target takes 1d6 + Wisdom Modifier Radiant damage.',
      '    An ally chooses one:',
      '      **Temporary hit points:** It gains Charisma Modifier + one-half Level temporary hit points.',
      '      **Saving throw:** It makes a saving throw.',
    ].join('\n')
  )
})

test('Sanctuary', () => {
  const ability = Abilities.defineAbility('test/sanctuary', {
    // Encounter, Divine. Standard Action. Ranged 10. Target: You or one creature. Effect: The target receives a +5 bonus to all defenses. The effect
    // lasts until the target attacks or until the end of your next turn.
    name: 'Sanctuary',
    resource: PerEncounter,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: 10,
            targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy],
            effects: [
              Actions.condition('Sanctuary', {
                duration: [ActionDurations.rounds(1, { boundary: TurnBoundary.TurnEnd }), ActionDurations.endsOn({ event: TriggerEvent.Attacks })],
                effects: [
                  Actions.bonus(Dnd4e.ArmorClass, 5),
                  Actions.bonus(Dnd4e.Fortitude, 5),
                  Actions.bonus(Dnd4e.Reflex, 5),
                  Actions.bonus(Dnd4e.Will, 5),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** You or one creature within 10 squares',
      '  The target is affected by Sanctuary until the end of your next turn or until it attacks a creature.',
      '    +5 Armor Class.',
      '    +5 Fortitude.',
      '    +5 Reflex.',
      '    +5 Will.',
    ].join('\n')
  )
})

test('One Stands Alone', () => {
  const ability = Abilities.defineAbility('test/one-stands-alone', {
    // Daily, Divine, Implement, Radiant. Standard Action. Close burst 1. Target: Each enemy in burst. Attack: Charisma vs. Will. Hit: 2d8 + Charisma
    // modifier radiant damage. Effect: The targets are weakened (save ends). Special: You cannot use this power if any allies are within 5 squares of
    // you.
    name: 'One Stands Alone',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        requirement: Expressions.equals([
          ArrayExpressions.length(
            ArrayExpressions.filter(Actions.creaturesWithin(ActionRole.Self, 5), (it) => Actions.isRelation(it, ActionRelation.Ally))
          ),
          0,
        ]),
        potency: Dnd4e.CharismaModifier,
        effects: [
          Actions.select({
            from: ActionRole.Self,
            area: { type: AreaShape.Sphere, radius: 1 },
            targets: [ActionRelation.Enemy],
            effects: [
              Actions.test({
                offense: Dnd4e.CharismaModifier,
                defense: Dnd4e.Will,
                outcomes: { success: [Actions.damage(Actions.amount({ dice: RandomExpressions.dice(2, 8), potencyMultiplier: 1 }), Radiant)] },
              }),
              Actions.condition(Weakened, { duration: SaveEnds }),
            ],
          }),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action** · Requirement: No ally is within 5 squares of you.',
      '**Target:** Each enemy in a 1-square burst around you',
      '  **Attack:** Charisma Modifier vs. Will',
      '  **Success:** Each target takes 2d8 + Charisma Modifier Radiant damage.',
      '  Each target is Weakened (save ends).',
    ].join('\n')
  )
})

test('Valiant Strike', () => {
  const ability = Abilities.defineAbility('test/valiant-strike', {
    // At-Will, Divine, Weapon. Standard Action. Melee weapon. Target: One creature. Attack: Strength + 1 per enemy adjacent to you vs. AC. Hit: 1[W]
    // + Strength modifier damage. Increase damage to 2[W] + Strength modifier at 21st level.
    name: 'Valiant Strike',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: Actions.AttackRange,
            effects: [
              Actions.useAttack(
                { tags: [Melee] },
                {
                  offense: Dnd4e.StrengthModifier,
                  defense: Dnd4e.ArmorClass,
                  potency: Dnd4e.StrengthModifier,
                  attackBonus: ArrayExpressions.length(
                    ArrayExpressions.filter(Actions.creaturesWithin(ActionRole.Self, 1), (it) => Actions.isRelation(it, ActionRelation.Enemy))
                  ),
                }
              ),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One creature within range',
      '  You make a Melee attack against the target.',
      '  **Attack:** Strength Modifier vs. Armor Class, with a bonus to the attack roll equal to the number of enemies within 1 square of you',
      '  **Success:** The target takes ability damage dice + Strength Modifier damage.',
    ].join('\n')
  )
})

test('Rain of Steel', () => {
  const ability = Abilities.defineAbility('test/rain-of-steel', {
    // Daily, Martial, Stance, Weapon. Minor Action. Personal. Effect: Any enemy that starts its turn adjacent to you takes 1[W] damage, as long as
    // you are able to make opportunity attacks.
    name: 'Rain of Steel',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.MinorActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.condition('Rain of Steel', {
              duration: ActionDurations.until(GameTimeUnit.Encounter),
              effects: [CharacterEffects.descriptive('This is a stance. It ends when you take another stance.')],
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.TurnStart,
                  subject: { range: 1, targets: [ActionRelation.Enemy] },
                  requirement: 'You are able to make opportunity attacks.',
                  effects: [Actions.on(ActionRole.Subject, [Actions.withAttack({ tags: [Melee, Weapon] }, [Actions.damage(AttackDamageDice)])])],
                }),
              ],
            }),
          ]),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Minor Action**',
      '**Target:** Self',
      '  You are affected by Rain of Steel until the end of the encounter.',
      '    This is a stance. It ends when you take another stance.',
      '    **Trigger:** An enemy within 1 square starts its turn · Requirement: You are able to make opportunity attacks.',
      '    The triggering creature takes damage equal to the damage dice of your Melee Weapon attack.',
    ].join('\n')
  )
})

test('Dispel Magic', () => {
  const ability = Abilities.defineAbility('test/dispel-magic', {
    // Daily. Arcane. Standard Action, Ranged 10. Target: One conjuration or zone. Attack: Intelligence vs. the Will defense of the creator of the conjuration or the zone. Hit: The conjuration or the zone is destroyed. All its effects end, including those that normally last until a target saves.
    name: 'Dispel Magic',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: 10,
            types: [TargetType.Conjuration, TargetType.Zone],
            effects: [
              Actions.test({
                offense: Dnd4e.IntelligenceModifier,
                defense: Dnd4e.Will,
                against: ActionRole.Creator,
                outcomes: { success: [Actions.destroy()] },
              }),
            ],
          }),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One conjuration or zone within 10 squares',
      '  **Attack:** Intelligence Modifier vs. Will of its creator',
      '  **Success:** The conjuration or zone is destroyed.',
    ].join('\n')
  )
})

test('Brute Strike', () => {
  const ability = Abilities.defineAbility('test/brute-strike', {
    // Daily, Martial, Reliable, Weapon. Standard Action. Melee weapon. Target: One creature. Attack: Strength vs. AC. Hit: 3[W] + Strength modifier
    // damage. Reliable: if you miss, the power is not expended.
    name: 'Brute Strike',
    resource: PerDay,
    costs: [{ cost: 1, resource: Dnd4eActionEconomy.StandardActions }, { cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: Actions.AttackRange,
            effects: [
              Actions.useAttack(
                { tags: [Melee, Weapon] },
                {
                  offense: Dnd4e.StrengthModifier,
                  defense: Dnd4e.ArmorClass,
                  potency: Dnd4e.StrengthModifier,
                  dice: 3,
                  outcomes: { failure: [Actions.refund()] },
                }
              ),
            ],
          }),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Standard Action**',
      '**Target:** One creature within range',
      '  You make a Melee Weapon attack against the target.',
      '  **Attack:** Strength Modifier vs. Armor Class',
      '  **Success:** The target takes 3× ability damage dice + Strength Modifier damage.',
      '  **Failure:** This use is not expended.',
    ].join('\n')
  )
})
