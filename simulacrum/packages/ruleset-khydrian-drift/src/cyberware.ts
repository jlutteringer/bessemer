import { Patches } from '@bessemer/cornerstone'
import { Abilities, Actions, Attributes, CharacterEffects, Tags, Traits } from '@simulacrum/ruleset'
import { ActionRelation, ActionRole, MovementType } from '@simulacrum/ruleset/action'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-khydrian-drift/action-economy'
import { CyberwareLoadout, WeaponLoadout } from '@simulacrum/ruleset-khydrian-drift/loadout'
import { ModularCybernetics } from '@simulacrum/ruleset-khydrian-drift/archetype/archetype-cybernetics'
import { Physical } from '@simulacrum/ruleset-khydrian-drift/damage-type'
import {
  BrawnAttackRating,
  BrawnPotency,
  DamageBand,
  FortitudeDefense,
  MovementSpeed,
  RangeBand,
  StaminaCost,
} from '@simulacrum/ruleset-khydrian-drift/characteristic'
import { Stamina } from '@simulacrum/ruleset-khydrian-drift/resource-pool'
import { Melee, OneHanded, Ranged } from '@simulacrum/ruleset-khydrian-drift/weapon'

export const Cyberware = Tags.defineAbilityTag('cyberware', { name: 'Cyberware' })

export const OcularImplants = Abilities.defineAbility('cyberware/ocular-implants', {
  name: 'Ocular Implants',
  tags: [Cyberware],
  loadout: CyberwareLoadout,
  prerequisites: [Traits.traitPrerequisite(ModularCybernetics)],
})

export const MyomerArmature = Abilities.defineAbility('cyberware/myomer-armature', {
  name: 'Myomer Armature',
  tags: [Cyberware],
  loadout: CyberwareLoadout,
  prerequisites: [Traits.traitPrerequisite(ModularCybernetics)],
})

export const KineticLimbs = Abilities.defineAbility('cyberware/kinetic-limbs', {
  name: 'Kinetic Limbs',
  tags: [Cyberware],
  loadout: CyberwareLoadout,
  prerequisites: [Traits.traitPrerequisite(ModularCybernetics)],
  effects: [CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.sum(1)))],
  actions: [
    Actions.action({
      name: 'Piston Leap',
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      potency: BrawnPotency,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.move(MovementType.Move, RangeBand.Medium),
          Actions.descriptive('This movement is a leap that passes over creatures and obstacles.'),
        ]),
        Actions.select({
          area: { type: AreaShape.Sphere, radius: 1 },
          targets: [ActionRelation.Ally, ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: BrawnAttackRating,
              defense: FortitudeDefense,
              outcomes: { success: [Actions.damage(DamageBand.Medium, Physical), Actions.move(MovementType.Push, 1)] },
            }),
          ],
        }),
      ],
    }),
  ],
})

export const ConcealedWeapon = Abilities.defineAbility('cyberware/concealed-weapon', {
  name: 'Concealed Weapon',
  tags: [Cyberware],
  loadout: CyberwareLoadout,
  prerequisites: [Traits.traitPrerequisite(ModularCybernetics)],
  effects: [
    CharacterEffects.gainLoadoutSlot(WeaponLoadout, { filter: { tags: [OneHanded] } }),
    CharacterEffects.descriptive("One of your equipped One-Handed weapons is hidden inside your body. A search can't reveal it."),
  ],
  actions: [
    Actions.action({
      name: 'Ambush',
      class: ActionClass.Action,
      costs: [
        { cost: 1, resource: ActionEconomy.MajorActions },
        { cost: StaminaCost.Medium, resource: Stamina },
      ],
      requirement: "You attack with your concealed weapon, and the target hasn't taken a turn in this combat.",
      effects: [
        Actions.select({
          range: Actions.AttackRange,
          effects: [Actions.useAttack({ tags: [[Melee, Ranged]] }, { outcomes: { success: [Actions.damage(DamageBand.Medium)] } })],
        }),
      ],
    }),
  ],
})

export const AllCyberware = [OcularImplants, MyomerArmature, KineticLimbs, ConcealedWeapon]
