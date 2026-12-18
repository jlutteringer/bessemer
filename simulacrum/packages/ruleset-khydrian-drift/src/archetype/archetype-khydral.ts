import { Abilities, Attributes, CharacterEffects, Traits, Actions, ActionDurations } from '@simulacrum/ruleset'
import { ActionRelation, ActionRole, ModifyTarget, TriggerEvent, TriggeringDamage } from '@simulacrum/ruleset/action'
import { NumericExpressions } from '@bessemer/cornerstone/expression'
import { RoundingMode } from '@bessemer/cornerstone/math'
import { Patches } from '@bessemer/cornerstone'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-khydrian-drift/action-economy'
import { Primary } from '@simulacrum/ruleset-khydrian-drift/tag'
import { GeneralLoadoutSlot } from '@simulacrum/ruleset-khydrian-drift/loadout'
import { DeferredDamage, Stamina } from '@simulacrum/ruleset-khydrian-drift/resource-pool'
import { FlightSpeed, MovementSpeed, StaminaCost, RangeBand } from '@simulacrum/ruleset-khydrian-drift/characteristic'
import { LightArmor } from '@simulacrum/ruleset-khydrian-drift/armor'

export const KhydralSensitivity = Traits.defineTrait('khydral/sensitivity', {
  name: 'Khydral Sensitivity',
  description:
    '*"For now we see through a glass, darkly; but then face to face."*\n\nThose with khydral sensitivity perceive the force only dimly, like a voice heard through a dream. They might sense danger a heartbeat early or feel the air thicken before something goes wrong, without ever knowing why. The gift lies dormant until it is trained, and only then does that faint impression begin to sharpen into something they can grasp.',
  tags: [Primary],
  prerequisites: [],
  effects: [],
})

export const KhydralInitiate = Traits.defineTrait('khydral/initiate', {
  name: 'Khydral Initiate',
  tags: [Primary],
  prerequisites: [Traits.traitPrerequisite(KhydralSensitivity)],
  effects: [],
})

export const CloakOfTheMagi = Abilities.defineAbility('khydral/cloak-of-the-magi', {
  name: 'Cloak of the Magi',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(KhydralInitiate)],
  effects: [...LightArmor.effects, CharacterEffects.descriptive('You gain the benefits of [Light Armor](ability:armor/light).')],
})

export const Fly = Abilities.defineAbility('khydral/fly', {
  name: 'Fly',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(KhydralInitiate)],
  actions: [
    Actions.action({
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      targeting: Actions.select({
        range: RangeBand.Touch,
        effects: [
          Actions.condition('Flying', {
            duration: ActionDurations.rounds(10),
            effects: [CharacterEffects.modifyCharacteristic(FlightSpeed, Attributes.modifier(Patches.set(MovementSpeed.variable)))],
            endEffects: [Actions.descriptive('If it is still airborne, it falls.')],
          }),
        ],
      }),
    }),
  ],
})

export const KhydralAdept = Traits.defineTrait('khydral/adept', {
  name: 'Khydral Adept',
  tags: [Primary],
  prerequisites: [Traits.traitPrerequisite(KhydralInitiate)],
  effects: [],
})

const ReleasedDamage = NumericExpressions.round(Actions.half(Actions.resourceAmount(DeferredDamage, ActionRole.Bearer)), 0, RoundingMode.Ceiling)

export const TimeDilation = Abilities.defineAbility('khydral/time-dilation', {
  name: 'Time Dilation',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(KhydralAdept)],
  actions: [
    Actions.action({
      name: 'Time Dilation',
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.High, resource: Stamina },
      ],
      targeting: Actions.select({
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
                targeting: Actions.select({
                  from: ActionRole.Bearer,
                  effects: [
                    Actions.modify(ModifyTarget.Damage, Actions.negative(TriggeringDamage)),
                    Actions.gainResource(DeferredDamage, TriggeringDamage),
                  ],
                }),
              }),
            ],
            ongoingEffects: [Actions.damage(ReleasedDamage), Actions.loseResource(DeferredDamage, ReleasedDamage)],
            endEffects: [Actions.damage(Actions.resourceAmount(DeferredDamage, ActionRole.Bearer))],
          }),
        ],
      }),
    }),
  ],
})

export const KhydralMastery = Traits.defineTrait('khydral/mastery', {
  name: 'Khydral Mastery',
  tags: [Primary],
  prerequisites: [Traits.traitPrerequisite(KhydralAdept)],
  effects: [],
})

export const Rewind = Abilities.defineAbility('khydral/rewind', {
  name: 'Rewind',
  loadout: GeneralLoadoutSlot,
  prerequisites: [Traits.traitPrerequisite(KhydralMastery)],
  actions: [
    Actions.action({
      name: 'Rewind',
      class: ActionClass.Reaction,
      costs: [
        { cost: 1, resource: ActionEconomy.Reactions },
        { cost: StaminaCost.High, resource: Stamina },
      ],
      trigger: {
        event: TriggerEvent.HitByAttack,
        subject: { targets: [ActionRelation.Origin, ActionRelation.Ally, ActionRelation.Enemy], range: RangeBand.Long },
      },
      targeting: Actions.select({ from: ActionRole.Subject, effects: [Actions.cancel()] }),
    }),
  ],
})
