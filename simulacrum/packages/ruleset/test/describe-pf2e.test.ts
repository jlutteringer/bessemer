import { toLines } from './fixtures/rich-text'
import { ArmorClass, Fire, Prone, Stunned } from './fixtures/khydrian-drift'
import { FocusPoints, TestRuleset } from './fixtures/pf2e'
import {
  Animal,
  AttackTrait,
  Auditory,
  Bleed,
  Bludgeoning,
  Cantrip,
  Composition,
  Concentrate,
  Curse,
  FireTrait,
  Flourish,
  Fortune,
  HarmSpell,
  HealSpell,
  Healing,
  HitPoints,
  Incapacitation,
  Linguistic,
  Living,
  Manipulate,
  Melee,
  Mental,
  Metamagic,
  Morph,
  PersistentBleed,
  Piercing,
  Sanctified,
  SavingThrow,
  Secret,
  SkillCheck,
  Slashing,
  Spell,
  Spellshape,
  SpiritTrait,
  Summon,
  Undead,
  Vitality,
  VitalityTrait,
  Weapon,
} from './fixtures/placeholders'
import { Patches } from '@bessemer/cornerstone'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { Abilities, ActionDurations, Actions, Attributes, CharacterEffects, CharacterValues, Creatures } from '@simulacrum/ruleset'
import { ResourcePoolDefinition } from '@simulacrum/ruleset/resource-pool'
import {
  ActionCost,
  ActionEffect,
  ActionRelation,
  ActionRole,
  AttackDamage,
  AttackDamageType,
  MovementType,
  PerDay,
  TargetType,
  TestDamage,
  TouchRange,
  TriggerEvent,
} from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as Pf2e from './fixtures/pf2e'
import * as Pf2eActionEconomy from './fixtures/pf2e'

const SpiritualGuardian = Creatures.buildCreatureRecord({
  name: 'Spiritual Guardian',
  characteristics: { [Pf2e.HitPoints.id]: 50 },
  effects: [
    CharacterEffects.descriptive(
      "It can lose Hit Points only when protecting a creature, and can't recover them. Creatures can move through its space but can't end their movement in it, and you and your allies can flank with it."
    ),
  ],
})

const SpiritualGuardianCommand: Array<ActionEffect> = [
  Actions.move(MovementType.Move, null, { destination: { within: 120, of: ActionRole.Self } }),
  Actions.choose([
    {
      label: 'Attack',
      effects: [
        Actions.select({
          range: 5,
          effects: [
            Actions.test({
              offense: Pf2e.SpellAttack,
              defense: Pf2e.ArmorClass,
              outcomes: {
                success: [Actions.damage(Actions.amount({ dice: RandomExpressions.dice(3, 8) }))],
                criticalSuccess: [Actions.damage(Actions.double(TestDamage))],
              },
            }),
            Actions.descriptive(
              "The damage type is the chosen weapon's (or spirit, if more detrimental). This attack uses and contributes to your multiple attack penalty."
            ),
          ],
        }),
      ],
    },
    {
      label: 'Protect',
      effects: [
        Actions.descriptive(
          'The guardian protects a creature of your choice: each time it would take damage while the guardian is adjacent, the guardian takes the first 10 damage instead, until you command the guardian to attack or protect another creature.'
        ),
      ],
    },
  ]),
]

test('Channel Smite', () => {
  const ability = Abilities.defineAbility('test/channel-smite', {
    // Cleric, Divine. Cost: expend a harm or heal spell. Make a melee Strike and add the spell's damage to the Strike's damage. This is vitality damage
    // if you expended a heal spell or void damage if you expended a harm spell. The spell is expended with no effect if your Strike fails or hits a
    // creature that isn't damaged by that energy type.
    name: 'Channel Smite',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: Actions.AttackRange,
            effects: [
              Actions.withAttack(
                { tags: [[HealSpell, HarmSpell]] },
                [
                  Actions.useAttack(
                    { tags: [Melee, Weapon] },
                    {
                      outcomes: {
                        success: [Actions.damage(AttackDamage, AttackDamageType)],
                        criticalSuccess: [Actions.damage(Actions.double(AttackDamage), AttackDamageType)],
                      },
                    }
                  ),
                ],
                { expend: true }
              ),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**2 Actions**',
      '**Target:** One creature within range',
      '  You expend a Heal Spell or Harm Spell attack.',
      '  You make a Melee Weapon attack against the target.',
      '  **Success:** The target takes extra damage equal to the damage of that Heal Spell or Harm Spell attack, of its damage type.',
      '  **Critical Success:** The target takes extra damage equal to 2× the damage of that Heal Spell or Harm Spell attack, of its damage type.',
    ].join('\n')
  )
})

test('Barreling Charge', () => {
  const ability = Abilities.defineAbility('test/barreling-charge', {
    // Barbarian, Fighter. Flourish. You Stride up to your Speed. During this Stride you can try to move through enemies' spaces: roll one Athletics
    // check and compare it to the Fortitude DC of each creature whose space you try to enter. On a success you move through its space; on a failure
    // your movement ends before you enter it. If you end within melee reach of at least one enemy, you can make a melee Strike against it.
    name: 'Barreling Charge',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Flourish],
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.move(MovementType.Stride, Pf2e.Speed.variable),
            Actions.descriptive(
              "During this Stride you can try to move through enemies' spaces. Roll one Athletics check and compare it to the Fortitude DC of each enemy whose space you try to enter: on a success you move through its space, on a failure your movement ends before you enter it."
            ),
          ]),
          Actions.select({
            range: Actions.AttackRange,
            targets: [ActionRelation.Enemy],
            effects: [Actions.choose([{ effects: [Actions.useAttack({ tags: [Melee, Weapon] })] }], { optional: true })],
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**2 Actions**',
      '**Target:** Self',
      '  You stride your Speed feet.',
      "  During this Stride you can try to move through enemies' spaces. Roll one Athletics check and compare it to the Fortitude DC of each enemy whose space you try to enter: on a success you move through its space, on a failure your movement ends before you enter it.",
      'Then, **Target:** One enemy within range',
      '  You can make a Melee Weapon attack against the target.',
    ].join('\n')
  )
})

test('Halfling Luck', () => {
  const ability = Abilities.defineAbility('test/halfling-luck', {
    // Fortune, Halfling. Frequency: once per day. Trigger: You fail a skill check or saving throw. Effect: You can reroll the triggering check, but you
    // must use the new result, even if it's worse than your first roll.
    name: 'Halfling Luck',
    resource: PerDay,
    costs: [{ cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Free,
        tags: [Fortune],
        trigger: { event: TriggerEvent.FailsTest, tests: [SkillCheck, SavingThrow] },
        effects: [Actions.on(ActionRole.Self, [Actions.reroll()])],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Free Action**',
      '**Trigger:** You fail a skill check or saving throw',
      '**Target:** Self',
      '  Reroll the triggering roll and use the new result.',
    ].join('\n')
  )
})

test('Shield Block', () => {
  const ability = Abilities.defineAbility('test/shield-block', {
    // General. Trigger: While you have your shield raised, you would take physical damage (bludgeoning, piercing, or slashing) from an attack.
    // Effect: Your shield prevents you from taking an amount of damage up to the shield's Hardness. You and the shield each take any remaining damage,
    // possibly breaking or destroying the shield.
    name: 'Shield Block',
    actions: [
      Actions.action({
        class: ActionClass.Reaction,
        trigger: {
          event: TriggerEvent.HitByAttack,
          damageTypes: [Bludgeoning, Piercing, Slashing],
          requirement: 'Your shield is raised.',
        },
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.descriptive(
              'Your shield prevents you from taking an amount of damage up to its Hardness. You and the shield each take any remaining damage, possibly breaking or destroying the shield.'
            ),
          ]),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: Pf2eActionEconomy.Reactions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Reaction** · 1 Reaction',
      '**Trigger:** You are hit by an attack that deals bludgeoning, piercing or slashing damage · Requirement: Your shield is raised.',
      '**Target:** Self',
      '  Your shield prevents you from taking an amount of damage up to its Hardness. You and the shield each take any remaining damage, possibly breaking or destroying the shield.',
    ].join('\n')
  )
})

test('Quickened Casting', () => {
  const ability = Abilities.defineAbility('test/quickened-casting', {
    // Bard, Sorcerer, Wizard. Concentrate, Metamagic. Frequency: once per day. If your next action is to cast a cantrip or a spell that is at least 2
    // ranks lower than the highest-rank spell slot you have, reduce the number of actions to cast it by 1 (minimum 1 action).
    name: 'Quickened Casting',
    resource: PerDay,
    costs: [{ cost: 1 }],
    actions: [
      Actions.action({
        class: ActionClass.Free,
        tags: [Concentrate, Metamagic],
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.condition('Quickened Casting', {
              duration: ActionDurations.endsOn({ event: TriggerEvent.UsesAction }),
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.UsesAction,
                  source: { tags: [[Cantrip, Spell]] },
                  requirement: 'If it is not a cantrip, it is at least 2 ranks lower than your highest-rank spell slot.',
                  effects: [
                    Actions.on(ActionRole.Self, [
                      Actions.setCost(Pf2eActionEconomy.Actions, NumericExpressions.max([1, NumericExpressions.sum([ActionCost, -1])])),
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

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Free Action**',
      '**Target:** Self',
      '  You are affected by Quickened Casting until you use an action.',
      '    **Trigger:** You use a Cantrip or Spell action · Requirement: If it is not a cantrip, it is at least 2 ranks lower than your highest-rank spell slot.',
      '    The triggering action costs 1 fewer Action (minimum 1).',
    ].join('\n')
  )
})

test('Spiritual Guardian', () => {
  const ability = Abilities.defineAbility('test/spiritual-guardian', {
    // Concentrate, Manipulate, Sanctified, Spirit. Range 120 feet. Duration: sustained up to 1 minute. A Medium guardian made of magical force
    // appears in an unoccupied space in range. It has 50 Hit Points that it can't recover and can lose only when protecting a creature. When you
    // Cast the Spell and each time you Sustain it, you can have the guardian move to any unoccupied space within 120 feet of you and either attack
    // or protect. Attack: the guardian makes a melee spell attack against an adjacent creature, dealing 3d8 damage on a hit (double on a critical
    // hit), of the chosen weapon's damage type (or spirit, if more detrimental). This attack uses and contributes to your multiple attack penalty.
    // Protect: the guardian protects a creature of your choice; each time that creature would take damage while the guardian is adjacent to it,
    // the guardian takes the first 10 damage instead. This lasts until you command the guardian to attack or protect another creature, or it is
    // destroyed. Heightened (+2): damage +1d8, Hit Points +20.
    name: 'Spiritual Guardian',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate, Sanctified, SpiritTrait],
        effects: [
          Actions.conjure({
            creature: SpiritualGuardian,
            range: 120,
            duration: [
              ActionDurations.minutes(1),
              ActionDurations.upkeep(
                Actions.action({
                  name: 'Sustain',
                  class: ActionClass.Action,
                  costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }],
                  effects: [Actions.on(ActionRole.Bearer, SpiritualGuardianCommand)],
                })
              ),
            ],
            onCreate: SpiritualGuardianCommand,
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**2 Actions**',
      'Conjures Spiritual Guardian in an unoccupied space within 120 feet until the end of your next turn, extended each time you use Sustain, for up to 1 minute.',
      '  Spiritual Guardian has 50 Hit Points.',
      "  It can lose Hit Points only when protecting a creature, and can't recover them. Creatures can move through its space but can't end their movement in it, and you and your allies can flank with it.",
      '  When it appears:',
      '    Move Spiritual Guardian to a space within 120 feet of you.',
      '    You choose one:',
      '      **Attack:** Against one creature within 5 feet of Spiritual Guardian:',
      '        **Attack:** Spell Attack vs. Armor Class',
      '        **Success:** That creature takes 3d8 damage.',
      '        **Critical Success:** That creature takes double damage.',
      "        The damage type is the chosen weapon's (or spirit, if more detrimental). This attack uses and contributes to your multiple attack penalty.",
      '      **Protect:** The guardian protects a creature of your choice: each time it would take damage while the guardian is adjacent, the guardian takes the first 10 damage instead, until you command the guardian to attack or protect another creature.',
      '  **Sustain** · 1 Action',
      '  **Target:** Spiritual Guardian',
      '    Move Spiritual Guardian to a space within 120 feet of you.',
      '    You choose one:',
      '      **Attack:** Against one creature within 5 feet of Spiritual Guardian:',
      '        **Attack:** Spell Attack vs. Armor Class',
      '        **Success:** That creature takes 3d8 damage.',
      '        **Critical Success:** That creature takes double damage.',
      "        The damage type is the chosen weapon's (or spirit, if more detrimental). This attack uses and contributes to your multiple attack penalty.",
      '      **Protect:** The guardian protects a creature of your choice: each time it would take damage while the guardian is adjacent, the guardian takes the first 10 damage instead, until you command the guardian to attack or protect another creature.',
    ].join('\n')
  )
})

test('Floating Flame', () => {
  const ability = Abilities.defineAbility('test/floating-flame', {
    // Concentrate, Fire, Manipulate. Range 30 feet; Area one 5-foot square; Defense Reflex; sustained up to 1 minute. You create a fire that burns
    // without fuel and moves to your commands. The flame deals 3d6 fire damage to each creature in the square in which it appears, with a basic
    // Reflex save. When you Sustain this spell, you can levitate the flame up to 10 feet. It then deals damage to each creature whose space it shared
    // at any point during its flight. This uses the same damage and save, and you roll the damage once each time you Sustain. A given creature can
    // take damage from floating flame only once per round. Heightened (+1): the damage increases by 1d6.
    name: 'Floating Flame',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Concentrate, FireTrait, Manipulate],
        effects: [
          Actions.zone({
            name: 'Floating Flame',
            range: 30,
            area: { type: AreaShape.Cube, size: 5 },
            duration: [
              ActionDurations.minutes(1),
              ActionDurations.upkeep(
                Actions.action({
                  name: 'Sustain',
                  class: ActionClass.Action,
                  costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }],
                  effects: [
                    Actions.on(ActionRole.Bearer, [
                      Actions.move(MovementType.Move, 10),
                      Actions.descriptive(
                        'Each creature whose space it shared during its flight takes the same damage with the same save; roll the damage once each time you Sustain. A creature can take damage from Floating Flame only once per round.'
                      ),
                    ]),
                  ],
                })
              ),
            ],
            immediateEffects: [
              Actions.test({
                offense: Pf2e.SpellDC,
                defense: Pf2e.Reflex,
                defenderRolls: true,
                outcomes: {
                  criticalSuccess: [Actions.damage(Actions.double(TestDamage), Fire)],
                  success: [Actions.damage(Actions.amount({ dice: RandomExpressions.dice(3, 6) }), Fire)],
                  failure: [Actions.damage(Actions.half(TestDamage), Fire)],
                },
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**2 Actions**',
      'Creates Floating Flame in a 5-foot cube centered on a point within 30 feet until the end of your next turn, extended each time you use Sustain, for up to 1 minute.',
      '  When it appears, against each creature in Floating Flame:',
      '    **Reflex save** against your Spell DC',
      '    **Success:** Each of them takes half Fire damage.',
      '    **Failure:** Each of them takes 3d6 Fire damage.',
      '    **Critical Failure:** Each of them takes double Fire damage.',
      '  **Sustain** · 1 Action',
      '  **Target:** Floating Flame',
      '    Move Floating Flame 10 feet.',
      '    Each creature whose space it shared during its flight takes the same damage with the same save; roll the damage once each time you Sustain. A creature can take damage from Floating Flame only once per round.',
    ].join('\n')
  )
})

test('Heal', () => {
  const ability = Abilities.defineAbility('test/heal', {
    // Healing, Manipulate, Vitality. Target: 1 willing living creature or 1 undead creature. You channel vital energy to heal the living or damage
    // the undead. If the target is a willing living creature, you restore 1d8 Hit Points. If the target is undead, you deal that amount of vitality
    // damage to it, and it gets a basic Fortitude save. 1 action: the spell has a range of touch. 2 actions (concentrate): the spell has a range of
    // 30 feet; if you're healing a living creature, increase the Hit Points restored by 8. 3 actions (concentrate): you disperse vital energy in a
    // 30-foot emanation; this targets all living and undead creatures in the burst. Heightened (+1): the healing or damage increases by 1d8, and the
    // extra healing for the 2-action version increases by 8.
    name: 'Heal',
    actions: [
      Actions.attack({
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
          criticalSuccess: [Actions.damage(Actions.double(TestDamage), Vitality)],
          failure: [Actions.damage(Actions.half(TestDamage), Vitality)],
        },
      }),
      Actions.action({
        name: '1 action (healing)',
        class: ActionClass.Action,
        tags: [Healing, Manipulate, VitalityTrait],
        costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }],
        effects: [
          Actions.select({
            range: TouchRange,
            filter: [Living],
            effects: [Actions.gainResource(HitPoints, Actions.amount({ dice: RandomExpressions.dice(1, 8) }))],
          }),
        ],
      }),
      Actions.attack({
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
          criticalSuccess: [Actions.damage(Actions.double(TestDamage), Vitality)],
          failure: [Actions.damage(Actions.half(TestDamage), Vitality)],
        },
      }),
      Actions.action({
        name: '2 actions (healing)',
        class: ActionClass.Action,
        tags: [Healing, Manipulate, VitalityTrait, Concentrate],
        costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
        effects: [
          Actions.select({
            range: 30,
            filter: [Living],
            effects: [Actions.gainResource(HitPoints, Actions.amount({ dice: RandomExpressions.dice(1, 8), bonus: 8 }))],
          }),
        ],
      }),
      Actions.action({
        name: '3 actions',
        class: ActionClass.Action,
        tags: [Healing, Manipulate, VitalityTrait, Concentrate],
        costs: [{ cost: 3, resource: Pf2eActionEconomy.Actions }],
        effects: [
          Actions.select({
            from: ActionRole.Self,
            area: { type: AreaShape.Sphere, radius: 30 },
            effects: [
              Actions.when(
                Actions.hasTag(Undead),
                [
                  Actions.test({
                    offense: Pf2e.SpellDC,
                    defense: Pf2e.Fortitude,
                    defenderRolls: true,
                    outcomes: {
                      criticalSuccess: [Actions.damage(Actions.double(TestDamage), Vitality)],
                      success: [Actions.damage(Actions.amount({ dice: RandomExpressions.dice(1, 8) }), Vitality)],
                      failure: [Actions.damage(Actions.half(TestDamage), Vitality)],
                    },
                  }),
                ],
                {
                  otherwise: [
                    Actions.when(Actions.hasTag(Living), [Actions.gainResource(HitPoints, Actions.amount({ dice: RandomExpressions.dice(1, 8) }))]),
                  ],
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
      '**1 action (damage)** · 1 Action',
      '**Target:** One creature within reach',
      '  **Fortitude save** against your Spell DC',
      '  **Success:** The target takes half Vitality damage.',
      '  **Failure:** The target takes 1d8 Vitality damage.',
      '  **Critical Failure:** The target takes double Vitality damage.',
      '**1 action (healing)** · 1 Action',
      '**Target:** One creature that is Living within reach',
      '  The target gains 1d8 hit points.',
      '**2 actions (damage)** · 2 Actions',
      '**Target:** One creature within 30 feet',
      '  **Fortitude save** against your Spell DC',
      '  **Success:** The target takes half Vitality damage.',
      '  **Failure:** The target takes 1d8 Vitality damage.',
      '  **Critical Failure:** The target takes double Vitality damage.',
      '**2 actions (healing)** · 2 Actions',
      '**Target:** One creature that is Living within 30 feet',
      '  The target gains 1d8 + 8 hit points.',
      '**3 actions** · 3 Actions',
      '**Target:** Each creature in a 30-foot burst around you',
      '  If a target is Undead:',
      '    **Fortitude save** against your Spell DC',
      '    **Success:** Each target takes half Vitality damage.',
      '    **Failure:** Each target takes 1d8 Vitality damage.',
      '    **Critical Failure:** Each target takes double Vitality damage.',
      '  Otherwise:',
      '    If a target is Living, it gains 1d8 hit points.',
    ].join('\n')
  )
})

test('Blazing Bolt', () => {
  const ability = Abilities.defineAbility('test/blazing-bolt', {
    // Attack, Concentrate, Fire, Manipulate. Range 60 feet; Target 1 or more creatures; Defense AC. You fire a ray of heat and flame. Make a spell
    // attack roll against a single creature. On a hit, the target takes 2d6 fire damage, and on a critical hit, double damage. For each additional
    // action you use when Casting the Spell, you can fire an additional ray at a different target, to a maximum of three rays for 3 actions. These
    // attacks each increase your multiple attack penalty, but you don't increase it until after all the spell attack rolls. With 2 or more actions,
    // the damage increases to 4d6 fire damage on a hit. Heightened (+1): +1d6 per target for the 1-action version, +2d6 for the 2- and 3-action
    // versions.
    name: 'Blazing Bolt',
    actions: [1, 2, 3].map((count) =>
      Actions.action({
        class: ActionClass.Action,
        tags: [AttackTrait, Concentrate, FireTrait, Manipulate],
        costs: [{ cost: count, resource: Pf2eActionEconomy.Actions }],
        effects: [
          Actions.select({
            range: 60,
            count,
            effects: [
              Actions.test({
                offense: Pf2e.SpellAttack,
                defense: Pf2e.ArmorClass,
                outcomes: {
                  criticalSuccess: [Actions.damage(Actions.double(TestDamage), Fire)],
                  success: [Actions.damage(Actions.amount({ dice: RandomExpressions.dice(count === 1 ? 2 : 4, 6) }), Fire)],
                },
              }),
              Actions.descriptive("Each ray increases your multiple attack penalty, but not until after all of this spell's attack rolls."),
            ],
          }),
        ],
      })
    ),
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Action**',
      '**Target:** One creature within 60 feet',
      '  **Attack:** Spell Attack vs. Armor Class',
      '  **Success:** The target takes 2d6 Fire damage.',
      '  **Critical Success:** The target takes double Fire damage.',
      "  Each ray increases your multiple attack penalty, but not until after all of this spell's attack rolls.",
      '**2 Actions**',
      '**Target:** Up to 2 creatures within 60 feet',
      '  **Attack:** Spell Attack vs. Armor Class',
      '  **Success:** Each target takes 4d6 Fire damage.',
      '  **Critical Success:** Each target takes double Fire damage.',
      "  Each ray increases your multiple attack penalty, but not until after all of this spell's attack rolls.",
      '**3 Actions**',
      '**Target:** Up to 3 creatures within 60 feet',
      '  **Attack:** Spell Attack vs. Armor Class',
      '  **Success:** Each target takes 4d6 Fire damage.',
      '  **Critical Success:** Each target takes double Fire damage.',
      "  Each ray increases your multiple attack penalty, but not until after all of this spell's attack rolls.",
    ].join('\n')
  )
})

test('Swipe', () => {
  const ability = Abilities.defineAbility('test/swipe', {
    // Barbarian, Fighter, Flourish. You make a wide, arcing swing. Make a melee Strike and compare the attack roll result to the AC of up to two
    // foes, each of whom must be within your melee reach and adjacent to each other. Roll damage only once and apply it to each creature you hit.
    // A Swipe counts as two attacks for your multiple attack penalty. If you're using a weapon with the sweep trait, its modifier applies to all
    // your Swipe attacks.
    name: 'Swipe',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Flourish],
        effects: [
          Actions.select({
            range: Actions.AttackRange,
            count: 2,
            targets: [ActionRelation.Enemy],
            effects: [
              Actions.descriptive(
                "The targets must be adjacent to each other. Roll the attack once and compare it to each target's AC, and roll damage once for every target you hit."
              ),
              Actions.useAttack({ tags: [Melee, Weapon] }),
              Actions.descriptive(
                'Swipe counts as two attacks for your multiple attack penalty. With a sweep weapon, its modifier applies to all your Swipe attacks.'
              ),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**2 Actions**',
      '**Target:** Up to 2 enemies within range',
      "  The targets must be adjacent to each other. Roll the attack once and compare it to each target's AC, and roll damage once for every target you hit.",
      '  You make a Melee Weapon attack against each target.',
      '  Swipe counts as two attacks for your multiple attack penalty. With a sweep weapon, its modifier applies to all your Swipe attacks.',
    ].join('\n')
  )
})

test('Double Slice', () => {
  const ability = Abilities.defineAbility('test/double-slice', {
    // Fighter. Requirements: You are wielding two melee weapons, each in a different hand. Make two Strikes, one with each of your two melee weapons,
    // each using your current multiple attack penalty. Both Strikes must have the same target. If the second Strike is made with a weapon that
    // doesn't have the agile trait, it takes a –2 penalty. If both attacks hit, combine their damage, and then add any other applicable effects
    // from both weapons. You add any precision damage only once, to the attack of your choice. Combine the damage from both Strikes and apply
    // resistances and weaknesses only once. This counts as two attacks when calculating your multiple attack penalty.
    name: 'Double Slice',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        requirement: 'You are wielding two melee weapons, each in a different hand.',
        effects: [
          Actions.select({
            range: Actions.AttackRange,
            effects: [
              Actions.useAttack({ tags: [Melee, Weapon] }),
              Actions.useAttack({ tags: [Melee, Weapon] }),
              Actions.descriptive(
                'Use a different weapon for each Strike, both at your current multiple attack penalty; the second takes a –2 penalty unless its weapon is agile. If both hit, combine their damage (precision damage only once) and apply resistances and weaknesses once. This counts as two attacks for your multiple attack penalty.'
              ),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**2 Actions** · Requirement: You are wielding two melee weapons, each in a different hand.',
      '**Target:** One creature within range',
      '  You make a Melee Weapon attack against the target.',
      '  You make a Melee Weapon attack against the target.',
      '  Use a different weapon for each Strike, both at your current multiple attack penalty; the second takes a –2 penalty unless its weapon is agile. If both hit, combine their damage (precision damage only once) and apply resistances and weaknesses once. This counts as two attacks for your multiple attack penalty.',
    ].join('\n')
  )
})

test('Counterspell', () => {
  const ability = Abilities.defineAbility('test/counterspell', {
    // Witch, Wizard. Trigger: A creature Casts a Spell that you have prepared. When a foe Casts a Spell and you can see its manifestations, you can
    // use your magic to disrupt it. You expend a prepared spell to counter the triggering creature's casting of that same spell. You lose your
    // spell slot as if you had cast the triggering spell. You then attempt to counteract the triggering spell. Special: this feat has the trait
    // corresponding to the tradition of spells you cast.
    name: 'Counterspell',
    actions: [
      Actions.action({
        class: ActionClass.Reaction,
        trigger: {
          event: TriggerEvent.UsesAction,
          subject: { targets: [ActionRelation.Enemy] },
          source: { tags: [Spell] },
          requirement: 'You have the triggering spell prepared and can see its manifestations.',
        },
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.descriptive(
              'Expend your prepared copy of the triggering spell, losing the slot as if you had cast it. Then attempt to counteract the triggering spell; if you succeed, it has no effect.'
            ),
          ]),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: Pf2eActionEconomy.Reactions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Reaction** · 1 Reaction',
      '**Trigger:** An enemy uses a Spell action · Requirement: You have the triggering spell prepared and can see its manifestations.',
      '**Target:** Self',
      '  Expend your prepared copy of the triggering spell, losing the slot as if you had cast it. Then attempt to counteract the triggering spell; if you succeed, it has no effect.',
    ].join('\n')
  )
})

test('Recognize Spell', () => {
  const ability = Abilities.defineAbility('test/recognize-spell', {
    // General, Secret, Skill. Prerequisites: trained in Arcana, Nature, Occultism, or Religion. Trigger: A creature within line of sight casts a
    // spell that you don't have prepared or in your spell repertoire, or a trap or similar object casts such a spell. You must be aware of the
    // casting. If you are trained in the appropriate skill for the spell's tradition and it's a common spell of 2nd rank or lower, you automatically
    // identify it (you still roll to attempt to get a critical success, but can't get a worse result than success). The highest rank you
    // automatically identify increases to 4 if you're an expert, 6 if you're a master, and 10 if you're legendary. The GM rolls a secret Arcana,
    // Nature, Occultism, or Religion check, whichever corresponds to the tradition of the spell being cast. If you're not trained in the skill, you
    // can't get a result better than failure. Critical Success: You correctly recognize the spell and gain a +1 circumstance bonus to your saving
    // throw or your AC against it. Success: You correctly recognize the spell. Failure: You fail to recognize the spell. Critical Failure: You
    // misidentify the spell as another spell entirely, of the GM's choice.
    name: 'Recognize Spell',
    actions: [
      Actions.action({
        class: ActionClass.Reaction,
        tags: [Secret],
        trigger: {
          event: TriggerEvent.UsesAction,
          subject: { targets: [ActionRelation.Ally, ActionRelation.Enemy] },
          source: { tags: [Spell] },
          requirement: "You are aware of the casting and don't have the spell prepared or in your repertoire.",
        },
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.descriptive(
              "The GM rolls the check for the spell's tradition (Arcana, Nature, Occultism or Religion) in secret. Trained in it, a common spell of 2nd rank or lower (4th expert, 6th master, 10th legendary) can't do worse than success; untrained, it can't do better than failure."
            ),
            Actions.test({
              offense: Pf2e.Arcana,
              defense: Pf2e.SpellDC,
              outcomes: {
                criticalSuccess: [
                  Actions.descriptive('You recognize the spell and gain a +1 circumstance bonus to your saving throw or AC against it.'),
                ],
                success: [Actions.descriptive('You recognize the spell.')],
                failure: [Actions.descriptive('You fail to recognize the spell.')],
                criticalFailure: [Actions.descriptive("You misidentify the spell as another spell entirely, of the GM's choice.")],
              },
            }),
          ]),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: Pf2eActionEconomy.Reactions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Reaction** · 1 Reaction',
      "**Trigger:** A creature uses a Spell action · Requirement: You are aware of the casting and don't have the spell prepared or in your repertoire.",
      '**Target:** Self',
      "  The GM rolls the check for the spell's tradition (Arcana, Nature, Occultism or Religion) in secret. Trained in it, a common spell of 2nd rank or lower (4th expert, 6th master, 10th legendary) can't do worse than success; untrained, it can't do better than failure.",
      '  **Attack:** Arcana vs. Spell DC',
      '  **Success:** You recognize the spell.',
      '  **Failure:** You fail to recognize the spell.',
      '  **Critical Success:** You recognize the spell and gain a +1 circumstance bonus to your saving throw or AC against it.',
      "  **Critical Failure:** You misidentify the spell as another spell entirely, of the GM's choice.",
    ].join('\n')
  )
})

test('Lingering Composition', () => {
  const ability = Abilities.defineAbility('test/lingering-composition', {
    // Uncommon, Bard, Concentrate, Focus, Spellshape. You add a flourish to your composition to extend its benefits. If your next action is to cast
    // a cantrip composition with a duration of 1 round, attempt a Performance check. The DC is usually a standard-difficulty DC of a level equal to
    // the highest-level target of your composition, but the GM can assign a different DC based on the circumstances. Critical Success: The
    // composition lasts 4 rounds. Success: The composition lasts 3 rounds. Failure: The composition lasts 1 round, but you don't spend the Focus
    // Point for casting this spell.
    name: 'Lingering Composition',
    actions: [
      Actions.action({
        class: ActionClass.Free,
        tags: [Concentrate, Spellshape],
        costs: [{ cost: 1, resource: FocusPoints }],
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.condition('Lingering Composition', {
              duration: ActionDurations.endsOn({ event: TriggerEvent.UsesAction }),
              triggers: [
                Actions.trigger({
                  event: TriggerEvent.UsesAction,
                  source: { tags: [Cantrip, Composition] },
                  requirement: 'The composition has a duration of 1 round.',
                  effects: [
                    Actions.on(ActionRole.Self, [
                      Actions.descriptive(
                        'The DC is usually a standard-difficulty DC of a level equal to the highest-level target of your composition.'
                      ),
                      Actions.test({
                        offense: Pf2e.Performance,
                        defense: Pf2e.Will,
                        outcomes: {
                          criticalSuccess: [Actions.descriptive('The composition lasts 4 rounds.')],
                          success: [Actions.descriptive('The composition lasts 3 rounds.')],
                          failure: [
                            Actions.descriptive("The composition lasts 1 round, but you don't spend the Focus Point for Lingering Composition."),
                          ],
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

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Free Action** · 1 Focus Point',
      '**Target:** Self',
      '  You are affected by Lingering Composition until you use an action.',
      '    **Trigger:** You use a Cantrip Composition action · Requirement: The composition has a duration of 1 round.',
      '    The DC is usually a standard-difficulty DC of a level equal to the highest-level target of your composition.',
      '    **Attack:** Performance vs. Will',
      '    **Success:** The composition lasts 3 rounds.',
      "    **Failure:** The composition lasts 1 round, but you don't spend the Focus Point for Lingering Composition.",
      '    **Critical Success:** The composition lasts 4 rounds.',
    ].join('\n')
  )
})

test('Command', () => {
  const ability = Abilities.defineAbility('test/command', {
    // Auditory, Concentrate, Linguistic, Manipulate, Mental. Range 30 feet; Target 1 creature; Defense Will; Duration until the end of the target's
    // next turn. You shout a command that's hard to ignore. You can command the target to approach you, run away (as if it had the fleeing
    // condition), release what it's holding, drop prone, or stand in place. It can't Delay or take any reactions until it has obeyed your command.
    // Success: The creature is unaffected. Failure: The creature must spend the first action on its next turn to obey your command. Critical
    // Failure: The target must use all its actions on its next turn to obey your command. Heightened (5th): You can target up to 10 creatures.
    name: 'Command',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Auditory, Concentrate, Linguistic, Manipulate, Mental],
        effects: [
          Actions.select({
            range: 30,
            effects: [
              Actions.descriptive(
                "Command the target to approach you, run away (as if fleeing), release what it's holding, drop prone, or stand in place. It can't Delay or take any reactions until it has obeyed."
              ),
              Actions.test({
                offense: Pf2e.SpellDC,
                defense: Pf2e.Will,
                defenderRolls: true,
                outcomes: {
                  failure: [Actions.descriptive('The target is unaffected.')],
                  success: [Actions.descriptive('The target must spend the first action on its next turn to obey your command.')],
                  criticalSuccess: [Actions.descriptive('The target must use all its actions on its next turn to obey your command.')],
                },
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**2 Actions**',
      '**Target:** One creature within 30 feet',
      "  Command the target to approach you, run away (as if fleeing), release what it's holding, drop prone, or stand in place. It can't Delay or take any reactions until it has obeyed.",
      '  **Will save** against your Spell DC',
      '  **Success:** The target is unaffected.',
      '  **Failure:** The target must spend the first action on its next turn to obey your command.',
      '  **Critical Failure:** The target must use all its actions on its next turn to obey your command.',
    ].join('\n')
  )
})

test('Grease', () => {
  const ability = Abilities.defineAbility('test/grease', {
    // Concentrate, Manipulate. Range 30 feet; Area 4 contiguous 5-foot squares or Target 1 object of 1 Bulk or less; Duration 1 minute. You conjure
    // grease, choosing an area or target. Area: All solid ground in the area is covered with grease. Each creature standing on the greasy surface must
    // succeed at a Reflex save or an Acrobatics check against your spell DC or fall prone. Creatures using an action to move onto the greasy surface
    // during the spell's duration must attempt either a Reflex save or an Acrobatics check to Balance. A creature that Steps or Crawls doesn't have
    // to attempt a check or save. Target: If you Cast the Spell on an unattended object, anyone trying to pick up the object must succeed at an
    // Acrobatics check or Reflex save against your spell DC to do so. If you target an attended object, the creature that has the object must
    // attempt an Acrobatics check or Reflex save. On a failure, the holder or wielder takes a –2 circumstance penalty to all checks that involve using
    // the object; on a critical failure, the holder or wielder releases the item. The object lands in an adjacent square of the GM's choice. If you
    // Cast this Spell on a worn object, the wearer gains a +2 circumstance bonus to Fortitude saves against attempts to grapple them.
    name: 'Grease',
    actions: [
      Actions.action({
        name: 'Area',
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate],
        effects: [
          Actions.zone({
            name: 'Grease',
            range: 30,
            area: { type: AreaShape.Cube, size: 10 },
            duration: ActionDurations.minutes(1),
            immediateEffects: [
              Actions.descriptive('Any 4 contiguous 5-foot squares. A creature can use Acrobatics instead of its Reflex save.'),
              Actions.test({
                offense: Pf2e.SpellDC,
                defenderRolls: true,
                defense: Pf2e.Reflex,
                outcomes: { success: [Actions.condition(Prone)] },
              }),
            ],
            ongoingEffects: [
              Actions.descriptive(
                "A creature that uses an action to move onto the grease must attempt a Reflex save or an Acrobatics check to Balance. A creature that Steps or Crawls doesn't."
              ),
            ],
          }),
        ],
      }),
      Actions.action({
        name: 'Object',
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate],
        effects: [
          Actions.select({
            range: 30,
            types: [TargetType.Object],
            effects: [
              Actions.descriptive(
                "It must be 1 Bulk or less, and lasts 1 minute. Unattended: anyone trying to pick it up must succeed at an Acrobatics check or Reflex save against your spell DC. Attended: the creature that has it attempts an Acrobatics check or Reflex save; on a failure it takes a –2 circumstance penalty to checks using the object, and on a critical failure it releases the object into an adjacent square of the GM's choice. Worn: the wearer gains a +2 circumstance bonus to Fortitude saves against being grappled."
              ),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Area** · 2 Actions',
      'Creates Grease in a 10-foot cube centered on a point within 30 feet for 1 minute.',
      '  When it appears, against each creature in Grease:',
      '    Any 4 contiguous 5-foot squares. A creature can use Acrobatics instead of its Reflex save.',
      '    **Reflex save** against your Spell DC',
      '    **Failure:** Each of them is Prone.',
      '  Ongoing, against each creature in Grease:',
      "    A creature that uses an action to move onto the grease must attempt a Reflex save or an Acrobatics check to Balance. A creature that Steps or Crawls doesn't.",
      '**Object** · 2 Actions',
      '**Target:** One object within 30 feet',
      "  It must be 1 Bulk or less, and lasts 1 minute. Unattended: anyone trying to pick it up must succeed at an Acrobatics check or Reflex save against your spell DC. Attended: the creature that has it attempts an Acrobatics check or Reflex save; on a failure it takes a –2 circumstance penalty to checks using the object, and on a critical failure it releases the object into an adjacent square of the GM's choice. Worn: the wearer gains a +2 circumstance bonus to Fortitude saves against being grappled.",
    ].join('\n')
  )
})

test('Banishment', () => {
  const ability = Abilities.defineAbility('test/banishment', {
    // Concentrate, Incapacitation, Manipulate. Range 30 feet; Target 1 creature that isn't on its home plane; Defense Will. You send the target back
    // to its home plane. The target must attempt a Will save. You can spend an extra action while Casting this Spell and add a cost to the spell to
    // give the creature a –2 circumstance penalty to its save. The cost must be a specially gathered object that is anathema to the creature. This
    // spell fails if you aren't on your home plane when you cast it. Critical Success: The target resists being banished and you are stunned 1.
    // Success: The target resists being banished. Failure: The target is banished. Critical Failure: The target is banished and can't return by any
    // means to the plane it's banished from for 1 week. Heightened (9th): You can target up to 10 creatures. The extra cost affects targets to which
    // it is anathema.
    name: 'Banishment',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Concentrate, Incapacitation, Manipulate],
        costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
        requirement: "The target isn't on its home plane, and you are on yours.",
        effects: [
          Actions.select({
            range: 30,
            effects: [
              Actions.test({
                offense: Pf2e.SpellDC,
                defense: Pf2e.Will,
                defenderRolls: true,
                outcomes: {
                  criticalFailure: [Actions.on(ActionRole.Self, [Actions.condition(Stunned, { duration: ActionDurations.rounds(1) })])],
                  failure: [Actions.descriptive('The target resists being banished.')],
                  success: [Actions.descriptive('The target is banished.')],
                  criticalSuccess: [
                    Actions.descriptive("The target is banished and can't return by any means to the plane it's banished from for 1 week."),
                  ],
                },
              }),
            ],
          }),
        ],
      }),
      Actions.action({
        name: 'With anathema',
        class: ActionClass.Action,
        tags: [Concentrate, Incapacitation, Manipulate],
        costs: [{ cost: 3, resource: Pf2eActionEconomy.Actions }],
        requirement: "The target isn't on its home plane, and you are on yours. A specially gathered object that is anathema to the target.",
        effects: [
          Actions.select({
            range: 30,
            effects: [
              Actions.descriptive('The target takes a –2 circumstance penalty to its save.'),
              Actions.test({
                offense: Pf2e.SpellDC,
                defense: Pf2e.Will,
                defenderRolls: true,
                outcomes: {
                  criticalFailure: [Actions.on(ActionRole.Self, [Actions.condition(Stunned, { duration: ActionDurations.rounds(1) })])],
                  failure: [Actions.descriptive('The target resists being banished.')],
                  success: [Actions.descriptive('The target is banished.')],
                  criticalSuccess: [
                    Actions.descriptive("The target is banished and can't return by any means to the plane it's banished from for 1 week."),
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
      "**2 Actions** · Requirement: The target isn't on its home plane, and you are on yours.",
      '**Target:** One creature within 30 feet',
      '  **Will save** against your Spell DC',
      '  **Success:** The target resists being banished.',
      '  **Failure:** The target is banished.',
      '  **Critical Success:** You are Stunned for 1 round.',
      "  **Critical Failure:** The target is banished and can't return by any means to the plane it's banished from for 1 week.",
      "**With anathema** · 3 Actions · Requirement: The target isn't on its home plane, and you are on yours. A specially gathered object that is anathema to the target.",
      '**Target:** One creature within 30 feet',
      '  The target takes a –2 circumstance penalty to its save.',
      '  **Will save** against your Spell DC',
      '  **Success:** The target resists being banished.',
      '  **Failure:** The target is banished.',
      '  **Critical Success:** You are Stunned for 1 round.',
      "  **Critical Failure:** The target is banished and can't return by any means to the plane it's banished from for 1 week.",
    ].join('\n')
  )
})

test('Battle Medicine', () => {
  const ability = Abilities.defineAbility('test/battle-medicine', {
    // General, Healing, Manipulate, Skill. Prerequisites: trained in Medicine. Requirements: You're holding or wearing a healer's toolkit. You can patch
    // up wounds, even in combat. Attempt a Medicine check with the same DC as for Treat Wounds and restore the corresponding amount of HP; this
    // doesn't remove the wounded condition. As with Treat Wounds, you can attempt checks against higher DCs if you have the minimum proficiency rank.
    // The target is then immune to your Battle Medicine for 1 day. This does not make them immune to, or otherwise count as, Treat Wounds.
    name: 'Battle Medicine',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Healing, Manipulate],
        requirement: "You're holding or wearing a healer's toolkit.",
        effects: [
          Actions.select({
            range: 5,
            targets: [ActionRelation.Origin, ActionRelation.Ally],
            effects: [
              Actions.descriptive(
                "The DC is Treat Wounds' (DC 15, or a higher DC with the proficiency for it, which adds HP). This doesn't remove the wounded condition."
              ),
              Actions.test({
                offense: Pf2e.Medicine,
                defense: Pf2e.ClassDC,
                outcomes: {
                  criticalSuccess: [Actions.gainResource(HitPoints, Actions.amount({ dice: RandomExpressions.dice(4, 8) }))],
                  success: [Actions.gainResource(HitPoints, Actions.amount({ dice: RandomExpressions.dice(2, 8) }))],
                  criticalFailure: [Actions.damage(Actions.amount({ dice: RandomExpressions.dice(1, 8) }))],
                },
              }),
              Actions.descriptive("The target is immune to your Battle Medicine for 1 day. This doesn't count as Treat Wounds."),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      "**1 Action** · Requirement: You're holding or wearing a healer's toolkit.",
      '**Target:** You or an ally within 5 feet',
      "  The DC is Treat Wounds' (DC 15, or a higher DC with the proficiency for it, which adds HP). This doesn't remove the wounded condition.",
      '  **Attack:** Medicine vs. Class DC',
      '  **Success:** The target gains 2d8 hit points.',
      '  **Critical Success:** The target gains 4d8 hit points.',
      '  **Critical Failure:** The target takes 1d8 damage.',
      "  The target is immune to your Battle Medicine for 1 day. This doesn't count as Treat Wounds.",
    ].join('\n')
  )
})

test('Blood Vendetta', () => {
  const ability = Abilities.defineAbility('test/blood-vendetta', {
    // Curse. Trigger: A creature deals piercing, slashing, or persistent bleed damage to you. Requirements: You can bleed. Range 30 feet; Target the
    // triggering creature; Defense Will; Duration varies. You curse the target, punishing it for having the audacity to spill your blood. The target
    // takes 2d6 persistent bleed damage and must attempt a Will save. Critical Success: The target is unaffected. Success: The target takes half the
    // persistent bleed damage. Failure: The target takes the full persistent bleed damage. Until the bleeding stops, the target has weakness 1 to
    // piercing and slashing damage. Critical Failure: As failure, but the target takes double the persistent bleed damage. Heightened (+2): The
    // persistent bleed damage increases by 2d6.
    name: 'Blood Vendetta',
    actions: [
      Actions.action({
        class: ActionClass.Reaction,
        tags: [Curse],
        trigger: { event: TriggerEvent.TakesDamage, damageTypes: [Piercing, Slashing, Bleed], requirement: 'You can bleed.' },
        costs: [{ cost: 1, resource: Pf2eActionEconomy.Reactions }],
        effects: [
          Actions.on(ActionRole.Object, [
            Actions.test({
              offense: Pf2e.SpellDC,
              defense: Pf2e.Will,
              defenderRolls: true,
              outcomes: {
                criticalSuccess: [
                  Actions.condition(PersistentBleed, {
                    ongoingEffects: [Actions.damage(Actions.double(Actions.amount({ dice: RandomExpressions.dice(2, 6) })), Bleed)],
                    effects: [CharacterEffects.descriptive('Until the bleeding stops, the target has weakness 1 to piercing and slashing damage.')],
                  }),
                ],
                success: [
                  Actions.condition(PersistentBleed, {
                    ongoingEffects: [Actions.damage(Actions.amount({ dice: RandomExpressions.dice(2, 6) }), Bleed)],
                    effects: [CharacterEffects.descriptive('Until the bleeding stops, the target has weakness 1 to piercing and slashing damage.')],
                  }),
                ],
                failure: [
                  Actions.condition(PersistentBleed, {
                    ongoingEffects: [Actions.damage(Actions.half(Actions.amount({ dice: RandomExpressions.dice(2, 6) })), Bleed)],
                  }),
                ],
              },
            }),
          ]),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Reaction** · 1 Reaction',
      '**Trigger:** You take piercing, slashing or bleed damage · Requirement: You can bleed.',
      '**Target:** The creature that dealt the damage',
      '  **Will save** against your Spell DC',
      '  **Success:** The creature that dealt the damage is Persistent Bleed.',
      '    Ongoing:',
      '      The affected creature takes half of 2d6 Bleed damage.',
      '  **Failure:** The creature that dealt the damage is Persistent Bleed.',
      '    Until the bleeding stops, the target has weakness 1 to piercing and slashing damage.',
      '    Ongoing:',
      '      The affected creature takes 2d6 Bleed damage.',
      '  **Critical Failure:** The creature that dealt the damage is Persistent Bleed.',
      '    Until the bleeding stops, the target has weakness 1 to piercing and slashing damage.',
      '    Ongoing:',
      '      The affected creature takes 2× 2d6 Bleed damage.',
    ].join('\n')
  )
})

test('Spirit Link', () => {
  const ability = Abilities.defineAbility('test/spirit-link', {
    // Concentrate, Healing, Manipulate, Spirit. Range 30 feet; Target 1 willing creature; Duration 10 minutes. You form a spiritual link with another
    // creature, taking in its pain. When you Cast this Spell and at the start of each of your turns, if the target is below maximum Hit Points, it
    // regains 2 Hit Points (or the difference between its current and maximum Hit Points, if that's lower). You lose as many Hit Points as the target
    // regained. This is a spiritual transfer, so no effects apply that would increase the Hit Points the target regains or decrease the Hit Points you
    // lose. This transfer also ignores any temporary Hit Points you or the target have. Since this effect doesn't involve vitality or void energy,
    // spirit link works even if you or the target is undead. While the duration persists, you gain no benefit from regeneration or fast healing. You
    // can Dismiss this spell, and if you're ever at 0 Hit Points, spirit link ends automatically. Heightened (+1): The number of Hit Points
    // transferred each time increases by 2.
    name: 'Spirit Link',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Concentrate, Healing, Manipulate, SpiritTrait],
        effects: [
          Actions.select({
            range: 30,
            effects: [
              Actions.descriptive(
                'The target must be willing. If it is below maximum Hit Points, it regains 2 Hit Points (or up to its maximum, if that is fewer), and you lose as many. Nothing increases what it regains or decreases what you lose, and temporary Hit Points are ignored.'
              ),
              Actions.condition('Spirit Link', {
                duration: ActionDurations.minutes(10),
                effects: [
                  CharacterEffects.descriptive(
                    "It works even if you or the target is undead. While it lasts, you gain no benefit from regeneration or fast healing. You can Dismiss it, and it ends if you're ever at 0 Hit Points."
                  ),
                ],
                triggers: [
                  Actions.trigger({
                    event: TriggerEvent.TurnStart,
                    subject: ActionRole.Self,
                    effects: [
                      Actions.descriptive(
                        'If the affected creature is below maximum Hit Points, it regains 2 Hit Points (or up to its maximum), and you lose as many.'
                      ),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 2, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**2 Actions**',
      '**Target:** One creature within 30 feet',
      '  The target must be willing. If it is below maximum Hit Points, it regains 2 Hit Points (or up to its maximum, if that is fewer), and you lose as many. Nothing increases what it regains or decreases what you lose, and temporary Hit Points are ignored.',
      '  The target is affected by Spirit Link for 10 minutes.',
      "    It works even if you or the target is undead. While it lasts, you gain no benefit from regeneration or fast healing. You can Dismiss it, and it ends if you're ever at 0 Hit Points.",
      '    **Trigger:** You start your turn',
      '    If the affected creature is below maximum Hit Points, it regains 2 Hit Points (or up to its maximum), and you lose as many.',
    ].join('\n')
  )
})

test('Untamed Shift', () => {
  const ability = Abilities.defineAbility('test/untamed-shift', {
    // Uncommon, Concentrate, Druid, Focus, Manipulate, Morph. Duration 1 minute. You transform just a part of your body. Choose any one effect that
    // matches an untamed order feat you have. Untamed Form: your hands transform into claws, an agile, finesse unarmed attack dealing 1d6 slashing
    // damage; you can still hold and use items, but must have a hand free to attack with it. Insect Shape: your mouth becomes jaws, an unarmed attack
    // dealing 1d8 piercing damage. Elemental Shape: resistance 5 to critical hits and precision damage. Plant Shape: your reach increases to 10 feet
    // (15 feet with a reach weapon). Soaring Shape: you must cast untamed shift using 2 actions; you gain a fly Speed of 30 feet. Heightened (6th):
    // choose up to two effects; claws also deal 2d6 persistent bleed and jaws 2d6 persistent poison on a hit. Heightened (10th): up to three effects;
    // 4d6 persistent bleed and poison.
    name: 'Untamed Shift',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate, Morph],
        costs: [
          { cost: 1, resource: Pf2eActionEconomy.Actions },
          { cost: 1, resource: FocusPoints },
        ],
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.descriptive('Choose one effect that matches an untamed order feat you have. It lasts 1 minute.'),
            Actions.choose([
              {
                label: 'Untamed Form',
                effects: [
                  Actions.descriptive(
                    'Your hands become claws: an agile, finesse unarmed attack dealing 1d6 slashing damage. You can still hold and use items, but need a free hand to attack with one.'
                  ),
                ],
              },
              { label: 'Insect Shape', effects: [Actions.descriptive('Your mouth becomes jaws: an unarmed attack dealing 1d8 piercing damage.')] },
              { label: 'Elemental Shape', effects: [Actions.descriptive('You gain resistance 5 to critical hits and precision damage.')] },
              { label: 'Plant Shape', effects: [Actions.descriptive('Your reach increases to 10 feet (15 feet with a reach weapon).')] },
            ]),
          ]),
        ],
      }),
      Actions.action({
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate, Morph],
        costs: [
          { cost: 2, resource: Pf2eActionEconomy.Actions },
          { cost: 1, resource: FocusPoints },
        ],
        effects: [
          Actions.on(ActionRole.Self, [
            Actions.descriptive('Choose one effect that matches an untamed order feat you have. It lasts 1 minute.'),
            Actions.choose([
              {
                label: 'Untamed Form',
                effects: [
                  Actions.descriptive(
                    'Your hands become claws: an agile, finesse unarmed attack dealing 1d6 slashing damage. You can still hold and use items, but need a free hand to attack with one.'
                  ),
                ],
              },
              { label: 'Insect Shape', effects: [Actions.descriptive('Your mouth becomes jaws: an unarmed attack dealing 1d8 piercing damage.')] },
              { label: 'Elemental Shape', effects: [Actions.descriptive('You gain resistance 5 to critical hits and precision damage.')] },
              { label: 'Plant Shape', effects: [Actions.descriptive('Your reach increases to 10 feet (15 feet with a reach weapon).')] },
              { label: 'Soaring Shape', effects: [Actions.descriptive('You grow wings and gain a fly Speed of 30 feet.')] },
            ]),
          ]),
        ],
      }),
    ],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Action** · 1 Focus Point',
      '**Target:** Self',
      '  Choose one effect that matches an untamed order feat you have. It lasts 1 minute.',
      '  You choose one:',
      '    **Untamed Form:** Your hands become claws: an agile, finesse unarmed attack dealing 1d6 slashing damage. You can still hold and use items, but need a free hand to attack with one.',
      '    **Insect Shape:** Your mouth becomes jaws: an unarmed attack dealing 1d8 piercing damage.',
      '    **Elemental Shape:** You gain resistance 5 to critical hits and precision damage.',
      '    **Plant Shape:** Your reach increases to 10 feet (15 feet with a reach weapon).',
      '**2 Actions** · 1 Focus Point',
      '**Target:** Self',
      '  Choose one effect that matches an untamed order feat you have. It lasts 1 minute.',
      '  You choose one:',
      '    **Untamed Form:** Your hands become claws: an agile, finesse unarmed attack dealing 1d6 slashing damage. You can still hold and use items, but need a free hand to attack with one.',
      '    **Insect Shape:** Your mouth becomes jaws: an unarmed attack dealing 1d8 piercing damage.',
      '    **Elemental Shape:** You gain resistance 5 to critical hits and precision damage.',
      '    **Plant Shape:** Your reach increases to 10 feet (15 feet with a reach weapon).',
      '    **Soaring Shape:** You grow wings and gain a fly Speed of 30 feet.',
    ].join('\n')
  )
})

test('Summon Animal', () => {
  const ability = Abilities.defineAbility('test/summon-animal', {
    // Concentrate, Manipulate, Summon. Range 30 feet; Duration sustained up to 1 minute. You summon a creature that has the animal trait and whose
    // level is –1 to fight for you. Heightened: level 1 (2nd), 2 (3rd), 3 (4th), 5 (5th), 7 (6th), 9 (7th), 11 (8th), 13 (9th), 15 (10th).
    name: 'Summon Animal',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        tags: [Concentrate, Manipulate, Summon],
        effects: [
          Actions.conjure({
            creature: Creatures.buildCreatureRecord({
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
                Actions.action({ name: 'Sustain', class: ActionClass.Action, costs: [{ cost: 1, resource: Pf2eActionEconomy.Actions }], effects: [] })
              ),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 3, resource: Pf2eActionEconomy.Actions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**3 Actions**',
      'Conjures Summoned Animal in an unoccupied space within 30 feet until the end of your next turn, extended each time you use Sustain, for up to 1 minute.',
      '  Any creature with the animal trait of level –1 (heightened: 1 at 2nd rank, 2 at 3rd, 3 at 4th, 5 at 5th, 7 at 6th, 9 at 7th, 11 at 8th, 13 at 9th, 15 at 10th). It fights for you.',
      '  **Sustain** · 1 Action',
    ].join('\n')
  )
})

test('Conditional effects', () => {
  const repertoire = Expressions.contains(CharacterValues.Traits, ['trait:bard/spell-repertoire'])
  const conditions = [
    Expressions.greaterThanOrEqual(CharacterValues.Level, 4),
    Expressions.lessThan(CharacterValues.Level, 5),
    repertoire,
    Expressions.not(repertoire),
    Expressions.and([Expressions.greaterThanOrEqual(CharacterValues.Level, 4), Expressions.not(repertoire)]),
  ]

  expect(conditions.flatMap((it) => toLines(CharacterEffects.describeCondition(CharacterEffects.conditional(it, []), TestRuleset)))).toEqual([
    'While Level is at least 4',
    'While Level is less than 5',
    'With Spell Repertoire',
    'Without Spell Repertoire',
    'While Level is at least 4 and not (Traits include Spell Repertoire)',
  ])

  const focusPool = CharacterEffects.modifyResourcePool(
    FocusPoints,
    Attributes.modifier(Patches.patch<ResourcePoolDefinition>({ size: Patches.sum(1) }))
  )
  expect(toLines(CharacterEffects.describe(focusPool, TestRuleset))).toEqual(['+1 Focus Points'])
})
