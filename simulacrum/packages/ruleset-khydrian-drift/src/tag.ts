import { Tags } from '@simulacrum/ruleset'

export const Class = Tags.defineTraitTag('class', { name: 'Class' })

export const CommandoClass = Tags.defineTraitTag('class/commando', { name: 'Commando' })
export const ImmortalClass = Tags.defineTraitTag('class/immortal', { name: 'Immortal' })
export const OperatorClass = Tags.defineTraitTag('class/operator', { name: 'Operator' })
export const ScoundrelClass = Tags.defineTraitTag('class/scoundrel', { name: 'Scoundrel' })
export const WarbladeClass = Tags.defineTraitTag('class/warblade', { name: 'Warblade' })

export const AllClassTags = [CommandoClass, ImmortalClass, OperatorClass, ScoundrelClass, WarbladeClass]

export const CombatArchetype = Tags.defineTraitTag('archetype/combat', { name: 'Combat' })
export const CyberneticsArchetype = Tags.defineTraitTag('archetype/cybernetics', { name: 'Cybernetics' })
export const KhydralArchetype = Tags.defineTraitTag('archetype/khydral', { name: 'Khydral' })
export const TechnologyArchetype = Tags.defineTraitTag('archetype/technology', { name: 'Technology' })

export const AllArchetypeTags = [CombatArchetype, CyberneticsArchetype, KhydralArchetype, TechnologyArchetype]

export const Hostile = Tags.defineCreatureTag('hostile', {
  name: 'Hostile',
  description: 'A creature that is hostile to you, including creatures on the opposing side of a fight.',
})

export const HeavilyObscured = Tags.defineZoneTag('heavily-obscured', {
  name: 'Heavily Obscured',
  description:
    'A heavily obscured area, such as thick smoke or total darkness, blocks vision entirely. A creature inside it is effectively [blinded](condition-tag:blinded) when trying to see something within or beyond it.',
})
