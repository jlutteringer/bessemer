import { Abilities, Attributes, CharacterEffects, Actions, ActionDurations } from '@simulacrum/ruleset'
import { VitalityPoints } from '@simulacrum/ruleset-khydrian-drift/resource-pool'
import { Patches } from '@bessemer/cornerstone'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { Blinded, Burning, Deafened, Primed } from '@simulacrum/ruleset-khydrian-drift/condition'
import { Acid, Fire, Physical } from '@simulacrum/ruleset-khydrian-drift/damage-type'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ActionRelation } from '@simulacrum/ruleset/action'
import { HeavilyObscured } from '@simulacrum/ruleset-khydrian-drift/tag'
import * as ActionEconomy from '@simulacrum/ruleset-khydrian-drift/action-economy'
import { NumericExpressions } from '@bessemer/cornerstone/expression'
import {
  AgilityAttackRating,
  AgilityPotency,
  DamageBand,
  FlightSpeed,
  FortitudeDefense,
  IntelligencePotency,
  MovementSpeed,
  RangeBand,
  ReflexDefense,
} from '@simulacrum/ruleset-khydrian-drift/characteristic'
import { LargeTechHardpoint, MediumTechHardpoint, SmallTechHardpoint } from '@simulacrum/ruleset-khydrian-drift/loadout'

export const GrenadeBandolier = Abilities.defineAbility('hardpoint/grenade-bandolier', {
  name: 'Grenade Bandolier',
  loadout: SmallTechHardpoint,
  resource: { size: 3, refresh: [{ period: GameTimeUnit.Day, amount: RelativeAmount.All }] },
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }, { cost: 1 }],
  actions: [
    Actions.action({
      name: 'Impact Grenade',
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
              outcomes: {
                success: [Actions.damage(DamageBand.Medium, Physical)],
                failure: [Actions.damage(NumericExpressions.multiply([DamageBand.Medium, 0.5]), Physical)],
              },
            }),
          ],
        }),
      ],
    }),
    Actions.action({
      name: 'Flashbang',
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
    Actions.action({
      name: 'Smoke Grenade',
      description: 'A cloud of thick smoke fills the area.',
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
    Actions.action({
      name: 'Gas Grenade',
      description: 'A cloud of toxic gas fills the area.',
      class: ActionClass.Action,
      potency: AgilityPotency,
      effects: [
        Actions.zone({
          name: 'Toxic Cloud',
          range: RangeBand.Medium,
          area: { type: AreaShape.Sphere, radius: 2 },
          duration: ActionDurations.rounds(3),
          immediateEffects: [
            Actions.test({ offense: AgilityAttackRating, defense: FortitudeDefense, outcomes: { success: [Actions.damage(DamageBand.Low, Acid)] } }),
          ],
        }),
      ],
    }),
  ],
})

export const Medkit = Abilities.defineAbility('hardpoint/medkit', {
  name: 'Medkit',
  loadout: SmallTechHardpoint,
  resource: { size: 3, refresh: [{ period: GameTimeUnit.Day, amount: RelativeAmount.All }] },
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }, { cost: 1 }],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      potency: IntelligencePotency,
      effects: [
        Actions.select({
          range: Actions.TouchRange,
          targets: [ActionRelation.Origin, ActionRelation.Ally],
          effects: [Actions.gainResource(VitalityPoints, DamageBand.Low)],
        }),
      ],
    }),
  ],
})

export const GridIntegratedVisor = Abilities.defineAbility('hardpoint/grid-integrated-visor', {
  name: 'Grid Integrated Visor',
  loadout: SmallTechHardpoint,
})

export const InfraredVisor = Abilities.defineAbility('hardpoint/infrared-visor', {
  name: 'Infrared Visor',
  loadout: SmallTechHardpoint,
})

export const PlasteelExplosive = Abilities.defineAbility('hardpoint/plasteel-explosive', {
  name: 'Plasteel Explosive',
  loadout: SmallTechHardpoint,
})

export const DuelingBrace = Abilities.defineAbility('hardpoint/dueling-brace', {
  name: 'Dueling Brace',
  loadout: SmallTechHardpoint,
})

export const Rebreather = Abilities.defineAbility('hardpoint/rebreather', {
  name: 'Rebreather',
  loadout: SmallTechHardpoint,
})

export const CardioModule = Abilities.defineAbility('hardpoint/cardio-module', {
  name: 'Cardio Module',
  loadout: SmallTechHardpoint,
})

export const GravityBoots = Abilities.defineAbility('hardpoint/gravity-boots', {
  name: 'Gravity Boots',
  loadout: SmallTechHardpoint,
})

export const OpticalSight = Abilities.defineAbility('hardpoint/optical-sight', {
  name: 'Optical Sight',
  loadout: SmallTechHardpoint,
})

export const ExtraAmmunition = Abilities.defineAbility('hardpoint/extra-ammunition', {
  name: 'Extra Ammunition',
  loadout: SmallTechHardpoint,
})

export const GrenadeLauncher = Abilities.defineAbility('hardpoint/grenade-launcher', {
  name: 'Grenade Launcher',
  loadout: MediumTechHardpoint,
})

export const GrapplingHookLauncher = Abilities.defineAbility('hardpoint/grappling-hook-launcher', {
  name: 'Grappling Hook Launcher',
  loadout: MediumTechHardpoint,
})

export const JetBoots = Abilities.defineAbility('hardpoint/jet-boots', {
  name: 'Jet Boots',
  loadout: MediumTechHardpoint,
})

export const Omnitool = Abilities.defineAbility('hardpoint/omnitool', {
  name: 'Omnitool',
  description:
    'A compact fabrication rig that synthesizes the compounds and charges your tech abilities draw on. Tech abilities require an equipped Omnitool.',
  loadout: MediumTechHardpoint,
})

export const Flamethrower = Abilities.defineAbility('hardpoint/flamethrower', {
  name: 'Flamethrower',
  loadout: MediumTechHardpoint,
  resource: { size: 3, refresh: [{ period: GameTimeUnit.Day, amount: RelativeAmount.All }] },
  costs: [{ cost: 1, resource: ActionEconomy.MajorActions }, { cost: 1 }],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      potency: AgilityPotency,
      effects: [
        Actions.select({
          area: { type: AreaShape.Cone, length: 3 },
          effects: [
            Actions.test({
              offense: AgilityAttackRating,
              defense: ReflexDefense,
              outcomes: {
                success: [
                  Actions.condition(Burning, { duration: ActionDurations.rounds(2), ongoingEffects: [Actions.damage(DamageBand.Low, Fire)] }),
                ],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const EmpLauncher = Abilities.defineAbility('hardpoint/emp-launcher', {
  name: 'EMP Launcher',
  loadout: MediumTechHardpoint,
})

export const NetLauncher = Abilities.defineAbility('hardpoint/net-launcher', {
  name: 'Net Launcher',
  loadout: MediumTechHardpoint,
})

export const AimStabilizer = Abilities.defineAbility('hardpoint/aim-stabilizer', {
  name: 'Aim Stabilizer',
  loadout: MediumTechHardpoint,
})

export const EraduStrengthAmplifier = Abilities.defineAbility('hardpoint/eradu-strength-amplifier', {
  name: 'Eradu Strength Amplifier',
  loadout: MediumTechHardpoint,
})

export const EnvironmentalControlSystems = Abilities.defineAbility('hardpoint/environmental-control-systems', {
  name: 'Environmental Control Systems',
  loadout: MediumTechHardpoint,
})

export const Jetpack = Abilities.defineAbility('hardpoint/jetpack', {
  name: 'Jetpack',
  loadout: LargeTechHardpoint,
  effects: [
    CharacterEffects.modifyCharacteristic(FlightSpeed, Attributes.modifier(Patches.set(NumericExpressions.sum([MovementSpeed.variable, 1])))),
  ],
})

export const ShieldGenerator = Abilities.defineAbility('hardpoint/shield-generator', {
  name: 'Shield Generator',
  loadout: LargeTechHardpoint,
})

export const JavelinMissileSystem = Abilities.defineAbility('hardpoint/javelin-missile-system', {
  name: 'Javelin Missile System',
  loadout: LargeTechHardpoint,
})

export const SentryDronePackage = Abilities.defineAbility('hardpoint/sentry-drone-package', {
  name: 'Sentry Drone Package',
  loadout: LargeTechHardpoint,
})

export const AllHardpoints = [
  GrenadeBandolier,
  Medkit,
  InfraredVisor,
  PlasteelExplosive,
  DuelingBrace,
  Rebreather,
  CardioModule,
  GravityBoots,
  OpticalSight,
  GridIntegratedVisor,
  ExtraAmmunition,
  GrenadeLauncher,
  GrapplingHookLauncher,
  JetBoots,
  Omnitool,
  Flamethrower,
  EmpLauncher,
  NetLauncher,
  AimStabilizer,
  EraduStrengthAmplifier,
  EnvironmentalControlSystems,
  Jetpack,
  ShieldGenerator,
  JavelinMissileSystem,
  SentryDronePackage,
]
