import { toLines } from './fixtures/rich-text'
import {
  Acid,
  AgilityAttackRating,
  AgilityPotency,
  ArmorClass,
  Band,
  Blinded,
  BrawnAttackRating,
  BrawnPotency,
  Burning,
  Deafened,
  DeferredDamage,
  Electric,
  Fire,
  FortitudeDefense,
  IntelligenceAttackRating,
  IntelligencePotency,
  LivingBomb,
  Physical,
  Poisoned,
  Primed,
  Prone,
  RangeBand,
  ReflexDefense,
  TestRuleset,
  Stunned,
} from './fixtures/khydrian-drift'
import { characteristic } from './fixtures/fixture'
import { HeavilyObscured, HitPoints, Living, Melee, Slowed, Weapon } from './fixtures/placeholders'
import { Expressions, NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { Patches } from '@bessemer/cornerstone'
import { CombinabilityType } from '@bessemer/cornerstone/combinable'
import { Abilities, ActionDurations, Actions, Attributes, CharacterEffects } from '@simulacrum/ruleset'
import {
  ActionRelation,
  ActionRole,
  ModifyTarget,
  PreviousTargets,
  TestDamage,
  TestDie,
  TouchRange,
  TriggerEvent,
  TriggeringDamage,
} from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import * as ActionEconomy from './fixtures/khydrian-drift'

test('Acid Splash', () => {
  const ability = Abilities.defineAbility('test/acid-splash', {
    // Agility vs. Reflex against each creature in a 1-square sphere within medium range. Hit: Low acid damage, and the target is Corroded for 3
    // rounds, taking Low acid damage each round.
    name: 'Acid Splash',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: AgilityPotency,
        effects: [
          Actions.select({
            range: RangeBand.Medium,
            area: { type: AreaShape.Sphere, radius: 1 },
            effects: [
              Actions.test({
                offense: AgilityAttackRating,
                defense: ReflexDefense,
                outcomes: {
                  success: [
                    Actions.damage(Band.Low, Acid),
                    Actions.condition('Corroded', { duration: ActionDurations.rounds(3), ongoingEffects: [Actions.damage(Band.Low, Acid)] }),
                  ],
                },
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Major Action**',
      '**Target:** Each creature in a 1-square burst within 8 squares',
      '  **Attack:** Agility vs. Reflex',
      '  **Success:** Each target takes 1d6 + Agility Potency Acid damage.',
      '    Each target is affected by Corroded for 3 rounds.',
      '      **Ongoing:** The affected creature takes 1d6 + Agility Potency Acid damage.',
    ].join('\n')
  )
})

test('Dagger', () => {
  const ability = Abilities.defineAbility('test/dagger', {
    // Brawn vs. AC against a creature within touch range. Hit: 1d6 + brawn potency physical damage.
    name: 'Dagger',
    actions: [
      Actions.attack({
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
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Attack with Dagger** · 1 Major Action',
      '**Target:** One creature within reach',
      '  **Attack:** Brawn vs. Armor Class',
      '  **Success:** The target takes 1d6 + Brawn Potency Physical damage.',
    ].join('\n')
  )
})

test('Impact Grenade', () => {
  const ability = Abilities.defineAbility('test/impact-grenade', {
    // Throw at a point within medium range. Agility vs. Reflex against each creature in a 2-square sphere. Hit: Medium physical damage. Miss: half
    // damage.
    name: 'Impact Grenade',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: AgilityPotency,
        effects: [
          Actions.select({
            range: RangeBand.Medium,
            area: { type: AreaShape.Sphere, radius: 2 },
            effects: [
              Actions.test({
                offense: AgilityAttackRating,
                defense: ReflexDefense,
                outcomes: { success: [Actions.damage(Band.Medium, Physical)], failure: [Actions.damage(Actions.half(TestDamage), Physical)] },
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Major Action**',
      '**Target:** Each creature in a 2-square burst within 8 squares',
      '  **Attack:** Agility vs. Reflex',
      '  **Success:** Each target takes 2d6 + 2 × Agility Potency Physical damage.',
      '  **Failure:** Each target takes half Physical damage.',
    ].join('\n')
  )
})

test('Medkit', () => {
  const ability = Abilities.defineAbility('test/medkit', {
    // You or an adjacent ally regains Low healing (intelligence potency). No roll.
    name: 'Medkit',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: IntelligencePotency,
        effects: [
          Actions.select({
            range: TouchRange,
            targets: [ActionRelation.Origin, ActionRelation.Ally],
            effects: [Actions.gainResource(HitPoints, Band.Low)],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    ['**1 Major Action**', '**Target:** You or an ally within reach', '  The target gains 1d6 + Intelligence Potency hit points.'].join('\n')
  )
})

test('Flashbang', () => {
  const ability = Abilities.defineAbility('test/flashbang', {
    // Agility vs. Fortitude against each creature in a 2-square sphere within medium range. Hit: Blinded, Deafened and Primed for 1 round.
    name: 'Flashbang',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: RangeBand.Medium,
            area: { type: AreaShape.Sphere, radius: 2 },
            effects: [
              Actions.test({
                offense: AgilityAttackRating,
                defense: FortitudeDefense,
                outcomes: {
                  success: [
                    Actions.condition(Blinded, { duration: ActionDurations.rounds(1) }),
                    Actions.condition(Deafened, { duration: ActionDurations.rounds(1) }),
                    Actions.condition(Primed, { duration: ActionDurations.rounds(1) }),
                  ],
                },
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Major Action**',
      '**Target:** Each creature in a 2-square burst within 8 squares',
      '  **Attack:** Agility vs. Fortitude',
      '  **Success:** Each target is Blinded for 1 round.',
      '    Each target is Deafened for 1 round.',
      '    Each target is Primed for 1 round.',
    ].join('\n')
  )
})

test('Smoke Grenade', () => {
  const ability = Abilities.defineAbility('test/smoke-grenade', {
    // A 3-square sphere of smoke within medium range lasts 3 rounds. The smoke is heavily obscured.
    name: 'Smoke Grenade',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.zone({
            name: 'Smoke',
            range: RangeBand.Medium,
            area: { type: AreaShape.Sphere, radius: 3 },
            duration: ActionDurations.rounds(3),
            tags: [HeavilyObscured],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Major Action**',
      'Creates Smoke in a 3-square burst centered on a point within 8 squares for 3 rounds.',
      '  Smoke is Heavily Obscured.',
    ].join('\n')
  )
})

test('Gas Grenade', () => {
  const ability = Abilities.defineAbility('test/gas-grenade', {
    // Agility vs. Fortitude against each creature in a 2-square sphere within medium range. Hit: Low acid damage. The gas lingers for 3 rounds:
    // during your Sustain Phase, Agility vs. Fortitude against each creature inside it. Hit: Poisoned for 1 round.
    name: 'Gas Grenade',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: AgilityPotency,
        effects: [
          Actions.zone({
            name: 'Toxic Cloud',
            range: RangeBand.Medium,
            area: { type: AreaShape.Sphere, radius: 2 },
            duration: ActionDurations.rounds(3),
            immediateEffects: [
              Actions.test({ offense: AgilityAttackRating, defense: FortitudeDefense, outcomes: { success: [Actions.damage(Band.Low, Acid)] } }),
            ],
            ongoingEffects: [
              Actions.test({
                offense: AgilityAttackRating,
                defense: FortitudeDefense,
                outcomes: { success: [Actions.condition(Poisoned, { duration: ActionDurations.rounds(1) })] },
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Major Action**',
      'Creates Toxic Cloud in a 2-square burst centered on a point within 8 squares for 3 rounds.',
      '  When it appears, against each creature in Toxic Cloud:',
      '    **Attack:** Agility vs. Fortitude',
      '    **Success:** Each of them takes 1d6 + Agility Potency Acid damage.',
      '  Ongoing, against each creature in Toxic Cloud:',
      '    **Attack:** Agility vs. Fortitude',
      '    **Success:** Each of them is Poisoned for 1 round.',
    ].join('\n')
  )
})

test('Chain Lightning', () => {
  const ability = Abilities.defineAbility('test/chain-lightning', {
    // Intelligence vs. Reflex against a creature within long range, then against up to three other creatures within medium range of it. Hit: High
    // electric damage. Miss: half damage.
    name: 'Chain Lightning',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: IntelligencePotency,
        effects: [
          Actions.select({
            range: RangeBand.Long,
            effects: [
              Actions.test({
                offense: IntelligenceAttackRating,
                defense: ReflexDefense,
                outcomes: { success: [Actions.damage(Band.High, Electric)], failure: [Actions.damage(Actions.half(TestDamage), Electric)] },
              }),
              Actions.select({
                range: RangeBand.Medium,
                count: 3,
                targets: [ActionRelation.Ally, ActionRelation.Enemy],
                effects: [
                  Actions.test({
                    offense: IntelligenceAttackRating,
                    defense: ReflexDefense,
                    outcomes: { success: [Actions.damage(Band.High, Electric)], failure: [Actions.damage(Actions.half(TestDamage), Electric)] },
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Major Action**',
      '**Target:** One creature within 12 squares',
      '  **Attack:** Intelligence vs. Reflex',
      '  **Success:** The target takes 3d6 + 3 × Intelligence Potency Electric damage.',
      '  **Failure:** The target takes half Electric damage.',
      '  Then, against up to 3 creatures within 8 squares of the target:',
      '    **Attack:** Intelligence vs. Reflex',
      '    **Success:** Each of them takes 3d6 + 3 × Intelligence Potency Electric damage.',
      '    **Failure:** Each of them takes half Electric damage.',
    ].join('\n')
  )
})

test('Living Bomb', () => {
  const ability = Abilities.defineAbility('test/living-bomb', {
    // Intelligence vs. Fortitude against a creature within medium range. Hit: Burning (Low fire) for 2 rounds. When it ends on a Primed creature, the
    // creature detonates: Intelligence vs. Reflex against each creature in a 3-square sphere around it. Hit: High fire damage and they are affected
    // by Living Bomb. Miss: half damage.
    name: 'Living Bomb',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: IntelligencePotency,
        effects: [
          Actions.select({
            range: RangeBand.Medium,
            effects: [
              Actions.test({
                offense: IntelligenceAttackRating,
                defense: FortitudeDefense,
                outcomes: {
                  success: [Actions.condition(LivingBomb)],
                },
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Major Action**',
      '**Target:** One creature within 8 squares',
      '  **Attack:** Intelligence vs. Fortitude',
      '  **Success:** The target is affected by Living Bomb for 2 rounds.',
      '**Living Bomb** · Condition (Burning) for 2 rounds',
      '  **Ongoing:** The affected creature takes 1d6 + Intelligence Potency Fire damage.',
      '  **When it ends:** If the affected creature is Primed:',
      "    The affected creature's Primed ends.",
      '    Then, against each creature in a 3-square burst around the affected creature:',
      '      **Attack:** Intelligence vs. Reflex',
      '      **Success:** Each of them takes 3d6 + 3 × Intelligence Potency Fire damage.',
      '        Each of them is affected by Living Bomb for 2 rounds.',
      '      **Failure:** Each of them takes half Fire damage.',
    ].join('\n')
  )
})

test('Combustion', () => {
  const ability = Abilities.defineAbility('test/combustion', {
    // Choose a creature within medium range that is Primed and Burning. It detonates and immediately takes the damage from each of its Burning
    // conditions, then those conditions end.
    name: 'Combustion',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: RangeBand.Medium,
            filter: [Primed, Burning],
            effects: [Actions.damage(Actions.ongoingDamage(Burning), Fire), Actions.end({ filter: [Burning] }), Actions.end({ filter: [Primed] })],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MinorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Minor Action**',
      '**Target:** One creature that is Primed and Burning within 8 squares',
      "  The target takes Fire damage equal to the total ongoing damage of the target's Burning conditions.",
      "  The target's Burning ends.",
      "  The target's Primed ends.",
    ].join('\n')
  )
})

test('Split Shot', () => {
  const ability = Abilities.defineAbility('test/split-shot', {
    // Choose three different creatures within long range. The first takes Medium damage, the second is Prone, the third is Slowed.
    name: 'Split Shot',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        potency: AgilityPotency,
        effects: [
          Actions.select({ range: RangeBand.Long, effects: [Actions.damage(Band.Medium, Physical)] }),
          Actions.select({ range: RangeBand.Long, previous: PreviousTargets.Exclude, effects: [Actions.condition(Prone)] }),
          Actions.select({
            range: RangeBand.Long,
            previous: PreviousTargets.Exclude,
            effects: [Actions.condition(Slowed, { duration: ActionDurations.rounds(1) })],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Major Action**',
      '**Target:** One creature within 12 squares',
      '  The target takes 2d6 + 2 × Agility Potency Physical damage.',
      'Then, **Target:** One different creature within 12 squares',
      '  The target is Prone.',
      'Then, **Target:** One different creature within 12 squares',
      '  The target is Slowed for 1 round.',
    ].join('\n')
  )
})

test('Time Dilation', () => {
  const releasedDamage = NumericExpressions.round(Actions.half(Actions.resourceAmount(DeferredDamage, ActionRole.Bearer)), 0, RoundingMode.Ceiling)
  const ability = Abilities.defineAbility('test/time-dilation', {
    // For 10 rounds, a friendly creature within long range has a pool of Deferred Damage, which starts empty. Damage it takes goes into the pool
    // instead. During your Sustain Phase it takes half the pool (rounded up), which leaves the pool. When the effect ends, it takes the rest.
    name: 'Time Dilation',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: RangeBand.Long,
            targets: [ActionRelation.Origin, ActionRelation.Ally],
            effects: [
              Actions.condition('Time Dilation', {
                duration: ActionDurations.rounds(10),
                effects: [CharacterEffects.gainResourcePool(DeferredDamage)],
                triggers: [
                  Actions.trigger({
                    event: TriggerEvent.TakesDamage,
                    subject: ActionRole.Bearer,
                    effects: [
                      Actions.modify(ModifyTarget.Damage, Actions.negative(TriggeringDamage)),
                      Actions.gainResource(DeferredDamage, TriggeringDamage),
                    ],
                  }),
                ],
                ongoingEffects: [Actions.damage(releasedDamage), Actions.loseResource(DeferredDamage, releasedDamage)],
                endEffects: [Actions.damage(Actions.resourceAmount(DeferredDamage, ActionRole.Bearer))],
              }),
            ],
          }),
        ],
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**1 Major Action**',
      '**Target:** You or an ally within 12 squares',
      '  The target is affected by Time Dilation for 10 rounds.',
      '    It has a Deferred Damage pool.',
      '    **Ongoing:** The affected creature takes damage equal to one-half its Deferred Damage, rounded up.',
      '      The affected creature loses deferred damage equal to one-half its Deferred Damage, rounded up.',
      '    **When it ends:** The affected creature takes damage equal to its Deferred Damage.',
      '    **Trigger:** The affected creature takes damage',
      '    The triggering damage is prevented.',
      '    The affected creature gains deferred damage equal to the triggering damage.',
    ].join('\n')
  )
})

test('Sniper Rifle', () => {
  const ability = Abilities.defineAbility('test/sniper-rifle', {
    // Agility vs. AC against a creature within extreme range, with disadvantage against targets within medium range. Hit: 1d12 + agility potency
    // physical damage.
    name: 'Sniper Rifle',
    actions: [
      Actions.attack({
        name: 'Attack with Sniper Rifle',
        class: ActionClass.Action,
        range: RangeBand.Extreme,
        roll: Expressions.conditional(
          Expressions.lessThanOrEqual(Actions.distance(), RangeBand.Medium),
          Expressions.descriptive('disadvantage', NumericExpressions.min([TestDie, TestDie])),
          TestDie
        ),
        offense: AgilityAttackRating,
        defense: ArmorClass,
        dice: RandomExpressions.dice(1, 12),
        damageType: Physical,
        potency: AgilityPotency,
      }),
    ],
    costs: [{ cost: 1, resource: ActionEconomy.MajorActions }],
  })

  expect(toLines(Abilities.describe(ability, TestRuleset)).join('\n')).toEqual(
    [
      '**Attack with Sniper Rifle** · 1 Major Action',
      '**Target:** One creature within 24 squares',
      '  **Attack:** Agility vs. Armor Class, with disadvantage if the target is within 8 squares',
      '  **Success:** The target takes 1d12 + Agility Potency Physical damage.',
    ].join('\n')
  )
})

test('Passive effects', () => {
  const effects = [
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.sum(3), { combinability: { type: CombinabilityType.Singleton, class: 'armor' } })
    ),
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.sum(-1), { condition: Expressions.lessThan(BrawnPotency.variable, 1) })
    ),
    CharacterEffects.modifyCharacteristic(
      characteristic('hit-points', 'Hit Points', 'hitPoints'),
      Attributes.modifier(Patches.sum(NumericExpressions.multiply([NumericExpressions.sum([8, BrawnPotency.variable]), AgilityPotency.variable])))
    ),
    CharacterEffects.modifyCharacteristic(ArmorClass, Attributes.modifier(Patches.sum(NumericExpressions.max([AgilityPotency.variable, 1])))),
    CharacterEffects.modifyCharacteristic(ArmorClass, Attributes.modifier(Patches.sum(NumericExpressions.min([AgilityPotency.variable, 5])))),
    CharacterEffects.modifyCharacteristic(
      ArmorClass,
      Attributes.modifier(Patches.set(NumericExpressions.max([BrawnPotency.variable, AgilityPotency.variable])))
    ),
    CharacterEffects.modifyActionEffect(Actions.damageFilter({ damageTypes: [Fire] }), Attributes.modifier(Actions.increasePotency(1))),
    CharacterEffects.modifyActionEffect(Actions.conditionFilter({ conditions: [Burning] }), Attributes.modifier(Actions.extendDuration(1))),
  ]

  expect(effects.flatMap((it) => toLines(CharacterEffects.describe(it, TestRuleset)))).toEqual([
    '+3 armor bonus to Armor Class',
    '−1 Armor Class while Brawn Potency is less than 1',
    'Adds (8 + Brawn Potency) × Agility Potency to Hit Points',
    'Adds Agility Potency (minimum 1) to Armor Class',
    'Adds Agility Potency (maximum 5) to Armor Class',
    'Armor Class becomes the highest of Brawn Potency and Agility Potency',
    '+1 Potency for Fire damage',
    'Burning conditions last 1 round longer.',
  ])
})

test('Conditions, attack ratings and defenses link to their rules', () => {
  const ability = Abilities.defineAbility('test/links', {
    name: 'Links',
    actions: [
      Actions.action({
        class: ActionClass.Action,
        effects: [
          Actions.select({
            range: 8,
            filter: [Burning],
            effects: [
              Actions.test({
                offense: AgilityAttackRating,
                defense: ArmorClass,
                outcomes: { success: [Actions.condition(Stunned, { duration: ActionDurations.rounds(1) })] },
              }),
            ],
          }),
        ],
      }),
    ],
  })
  const ruleset = { ...TestRuleset, entities: [AgilityAttackRating, ArmorClass, Stunned] }

  expect(toLines(Actions.describeBody(ability.actions[0]!, ruleset))).toEqual([
    '**Target:** One creature that is Burning within 8 squares',
    '  **Attack:** [Agility](characteristic:agility-attack-rating) vs. [Armor Class](characteristic:armor-class)',
    '  **Success:** The target is [Stunned](condition-tag:stunned) for 1 round.',
  ])
})

test('A characteristic a condition sets belongs to the creature it is on', () => {
  const flightSpeed = characteristic('flight-speed', 'Flight Speed', 'flightSpeed')
  const movementSpeed = characteristic('movement-speed', 'Movement Speed', 'movementSpeed')
  const flying = Actions.condition('Flying', {
    duration: ActionDurations.rounds(10),
    effects: [CharacterEffects.modifyCharacteristic(flightSpeed, Attributes.modifier(Patches.set(movementSpeed.variable)))],
  })
  const ability = Abilities.defineAbility('test/fly', {
    name: 'Fly',
    actions: [
      Actions.action({ class: ActionClass.Action, effects: [Actions.select({ range: RangeBand.Touch, effects: [flying] })] }),
      Actions.action({ class: ActionClass.Action, effects: [flying] }),
    ],
  })

  expect(ability.actions.flatMap((it) => toLines(Actions.describeBody(it, TestRuleset)))).toEqual([
    '**Target:** One creature within 1 square',
    '  The target is affected by Flying for 10 rounds.',
    '    Its Flight Speed becomes its Movement Speed.',
    'You are affected by Flying for 10 rounds.',
    '  Your Flight Speed becomes your Movement Speed.',
  ])
})
