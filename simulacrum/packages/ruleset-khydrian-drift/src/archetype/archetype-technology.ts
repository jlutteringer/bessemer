import { Maths } from '@bessemer/cornerstone'
import { Abilities, Attributes, CharacterEffects, Traits, Actions, ActionDurations } from '@simulacrum/ruleset'
import { ActionRelation, ActionRole, PreviousTargets } from '@simulacrum/ruleset/action'
import { NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { Burning, Primed, Stunned } from '@simulacrum/ruleset-khydrian-drift/condition'
import { Mechanical } from '@simulacrum/ruleset-khydrian-drift/creature-type'
import { Acid, Electric, Fire } from '@simulacrum/ruleset-khydrian-drift/damage-type'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-khydrian-drift/action-economy'
import { Allied, Primary } from '@simulacrum/ruleset-khydrian-drift/tag'
import { GeneralLoadoutSlot, LargeTechHardpoint, MediumTechHardpoint, SmallTechHardpoint } from '@simulacrum/ruleset-khydrian-drift/loadout'
import { Omnitool } from '@simulacrum/ruleset-khydrian-drift/tech-hardpoint'
import { Stamina } from '@simulacrum/ruleset-khydrian-drift/resource-pool'
import {
  ArmorClass,
  DamageBand,
  FortitudeDefense,
  IntelligenceAttackRating,
  IntelligencePotency,
  RangeBand,
  ReflexDefense,
  StaminaCost,
} from '@simulacrum/ruleset-khydrian-drift/characteristic'

export const FutureWarfare = Traits.defineTrait('technology/future-warfare', {
  name: 'Future Warfare',
  description:
    '*"And now nothing will be restrained from them, which they have imagined to do."*\n\nMegacorp research divisions treat the battlefield as a testing ground, and their prototypes leak onto the street within a product cycle. Future Warfare is the practice of mastering that bleeding-edge hardware before it\'s patched, recalled or replaced by the next model.',
  tags: [Primary],
  prerequisites: [],
  effects: [CharacterEffects.gainLoadoutSlot(SmallTechHardpoint), CharacterEffects.gainLoadoutSlot(MediumTechHardpoint)],
})

export const MountedSystems = Traits.defineTrait('technology/mounted-systems', {
  name: 'Mounted Systems',
  description:
    '*"Furbish the spears, and put on the brigandines."*\n\nChop shops along every freight corridor will weld a hardpoint mount to anything that walks in with cash, and corporate armorers do the same work with better tolerances and a non-disclosure agreement. Either way the result is the same: a second rig fixed to your frame, ready to take whatever module the next job calls for.',
  tags: [Primary],
  prerequisites: [Traits.traitPrerequisite(FutureWarfare)],
  effects: [
    CharacterEffects.gainLoadoutSlot(SmallTechHardpoint),
    CharacterEffects.gainLoadoutSlot(SmallTechHardpoint),
    CharacterEffects.gainLoadoutSlot(MediumTechHardpoint),
  ],
})

export const WeaponsPlatform = Traits.defineTrait('technology/weapons-platform', {
  name: 'Weapons Platform',
  tags: [Primary],
  prerequisites: [Traits.traitPrerequisite(MountedSystems)],
  effects: [CharacterEffects.gainLoadoutSlot(LargeTechHardpoint)],
})

export const LivingBombCondition = Actions.defineCondition('technology/living-bomb', (self) => ({
  name: 'Living Bomb',
  tags: [Burning],
  duration: ActionDurations.rounds(2),
  ongoingEffects: [Actions.damage(DamageBand.Low, Fire)],
  endEffects: [
    Actions.when(Actions.hasCondition(Primed), [
      Actions.end({ filter: [Primed] }),
      Actions.select({
        area: { type: AreaShape.Sphere, radius: 3 },
        targets: [ActionRelation.Ally, ActionRelation.Enemy],
        effects: [
          Actions.test({
            offense: IntelligenceAttackRating,
            defense: ReflexDefense,
            outcomes: {
              success: [Actions.damage(DamageBand.High, Fire), Actions.condition(self)],
              failure: [Actions.damage(NumericExpressions.multiply([DamageBand.High, 0.5]), Fire)],
            },
          }),
        ],
      }),
    ]),
  ],
}))

export const LivingBomb = Abilities.defineAbility('technology/living-bomb', {
  name: 'Living Bomb',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(FutureWarfare), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          range: RangeBand.Medium,
          effects: [
            Actions.test({
              offense: IntelligenceAttackRating,
              defense: FortitudeDefense,
              outcomes: {
                success: [Actions.condition(LivingBombCondition)],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const AcidSplash = Abilities.defineAbility('technology/acid-splash', {
  name: 'Acid Splash',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(FutureWarfare), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          range: RangeBand.Medium,
          effects: [
            Actions.test({
              offense: IntelligenceAttackRating,
              defense: ReflexDefense,
              outcomes: {
                success: [
                  Actions.condition(Burning, { duration: ActionDurations.rounds(2), ongoingEffects: [Actions.damage(DamageBand.Low, Acid)] }),
                  Actions.condition(Primed, { duration: ActionDurations.rounds(2) }),
                ],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Cauterize = Abilities.defineAbility('technology/cauterize', {
  name: 'Cauterize',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(FutureWarfare), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MinorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      effects: [
        Actions.select({
          range: RangeBand.Touch,
          filter: [Allied],
          effects: [
            Actions.damage(RandomExpressions.dice(2, 6), Fire),
            Actions.end({ count: Maths.Infinity, optional: true, by: ActionRole.Target }),
          ],
        }),
      ],
    }),
  ],
})

export const Combustion = Abilities.defineAbility('technology/combustion', {
  name: 'Combustion',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(FutureWarfare), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MinorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      effects: [
        Actions.select({
          range: RangeBand.Medium,
          filter: [Primed, Burning],
          effects: [Actions.damage(Actions.ongoingDamage(Burning)), Actions.end({ filter: [Burning] }), Actions.end({ filter: [Primed] })],
        }),
      ],
    }),
  ],
})

export const GoutOfFlame = Abilities.defineAbility('technology/gout-of-flame', {
  name: 'Gout of Flame',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(FutureWarfare), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          area: { type: AreaShape.Cone, length: 3 },
          effects: [
            Actions.test({
              offense: IntelligenceAttackRating,
              defense: ReflexDefense,
              outcomes: {
                success: [Actions.damage(DamageBand.Medium, Fire)],
                failure: [Actions.damage(NumericExpressions.multiply([DamageBand.Medium, 0.5]), Fire)],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Overload = Abilities.defineAbility('technology/overload', {
  name: 'Overload',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(FutureWarfare), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          range: RangeBand.Medium,
          effects: [
            Actions.test({
              offense: IntelligenceAttackRating,
              defense: FortitudeDefense,
              outcomes: { success: [Actions.damage(DamageBand.Low, Electric), Actions.condition(Stunned, { duration: ActionDurations.rounds(1) })] },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Mechanical Overload',
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          range: RangeBand.Medium,
          filter: [Mechanical],
          effects: [
            Actions.test({
              offense: IntelligenceAttackRating,
              defense: FortitudeDefense,
              outcomes: {
                success: [Actions.damage(DamageBand.Medium, Electric), Actions.condition(Stunned, { duration: ActionDurations.rounds(2) })],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ChainLightning = Abilities.defineAbility('technology/chain-lightning', {
  name: 'Chain Lightning',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(FutureWarfare), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.VeryHigh, resource: Stamina },
      ],
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          range: RangeBand.Long,
          effects: [
            Actions.test({
              offense: IntelligenceAttackRating,
              defense: ReflexDefense,
              outcomes: {
                success: [Actions.damage(DamageBand.High, Electric)],
                failure: [Actions.damage(NumericExpressions.multiply([DamageBand.High, 0.5]), Electric)],
              },
            }),
            Actions.select({
              range: RangeBand.Medium,
              count: 3,
              previous: PreviousTargets.Exclude,
              targets: [ActionRelation.Ally, ActionRelation.Enemy],
              effects: [
                Actions.test({
                  offense: IntelligenceAttackRating,
                  defense: ReflexDefense,
                  outcomes: {
                    success: [Actions.damage(DamageBand.High, Electric)],
                    failure: [Actions.damage(NumericExpressions.multiply([DamageBand.High, 0.5]), Electric)],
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

export const Incinerate = Abilities.defineAbility('technology/incinerate', {
  name: 'Incinerate',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(FutureWarfare), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          range: RangeBand.Medium,
          effects: [
            Actions.test({
              offense: IntelligenceAttackRating,
              defense: ReflexDefense,
              outcomes: {
                success: [
                  Actions.condition(Burning, { duration: ActionDurations.rounds(10), ongoingEffects: [Actions.damage(DamageBand.Low, Fire)] }),
                ],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const Arsonist = Traits.defineTrait('technology/arsonist', {
  name: 'Arsonist',
  tags: [Primary],
  prerequisites: [Traits.traitPrerequisite(FutureWarfare)],
  effects: [
    CharacterEffects.modifyActionEffect(Actions.damageFilter({ damageTypes: [Fire] }), Attributes.modifier(Actions.increasePotency(1))),
    CharacterEffects.modifyActionEffect(Actions.conditionFilter({ conditions: [Burning] }), Attributes.modifier(Actions.extendDuration(1))),
  ],
})

export const Stormlord = Traits.defineTrait('technology/stormlord', {
  name: 'Stormlord',
  tags: [Primary],
  prerequisites: [Traits.traitPrerequisite(FutureWarfare)],
  effects: [
    CharacterEffects.modifyActionEffect(Actions.damageFilter({ damageTypes: [Electric] }), Attributes.modifier(Actions.increasePotency(1))),
    CharacterEffects.descriptive(
      'When you deal [Electric](damage-type:electric) damage in an area, you can choose any creatures in the area to be unaffected.'
    ),
  ],
})

export const TacticalPayloads = Traits.defineTrait('technology/tactical-payloads', {
  name: 'Tactical Payloads',
  tags: [Primary],
  prerequisites: [Traits.traitPrerequisite(FutureWarfare)],
  effects: [],
})

export const ScorchingRay = Abilities.defineAbility('technology/scorching-ray', {
  name: 'Scorching Ray',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(TacticalPayloads), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.High, resource: Stamina },
      ],
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          range: RangeBand.Long,
          count: 3,
          repeats: true,
          effects: [
            Actions.test({ offense: IntelligenceAttackRating, defense: ArmorClass, outcomes: { success: [Actions.damage(DamageBand.Low, Fire)] } }),
          ],
        }),
      ],
    }),
  ],
})

export const LightningRail = Abilities.defineAbility('technology/lightning-rail', {
  name: 'Lightning Rail',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(FutureWarfare), Abilities.abilityPrerequisite(Omnitool)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.High, resource: Stamina },
      ],
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          area: { type: AreaShape.Line, length: 20, width: 1 },
          effects: [
            Actions.test({
              offense: IntelligenceAttackRating,
              defense: ReflexDefense,
              outcomes: {
                success: [Actions.damage(DamageBand.High, Electric)],
                failure: [Actions.damage(NumericExpressions.multiply([DamageBand.High, 0.5]), Electric)],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const AreaDenial = Traits.defineTrait('technology/area-denial', {
  name: 'Area Denial',
  tags: [Primary],
  prerequisites: [Traits.traitPrerequisite(TacticalPayloads)],
  effects: [],
})
