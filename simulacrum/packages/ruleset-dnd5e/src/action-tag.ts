import { Tags } from '@simulacrum/ruleset'

export const Melee = Tags.defineActionTag('melee', { name: 'Melee', description: 'An attack made against a creature within your reach.' })

export const Ranged = Tags.defineActionTag('ranged', {
  name: 'Ranged',
  description:
    "An attack made at a distance. The roll has Disadvantage while an enemy that can see you and isn't Incapacitated is within 5 feet of you.",
})

export const WeaponAttack = Tags.defineActionTag('weapon-attack', { name: 'Weapon', description: 'An attack made with a weapon.' })

export const UnarmedAttack = Tags.defineActionTag('unarmed-attack', { name: 'Unarmed', description: 'An attack made with an Unarmed Strike.' })

export const AllActionTags = [Melee, Ranged, WeaponAttack, UnarmedAttack]
