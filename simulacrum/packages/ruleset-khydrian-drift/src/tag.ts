import { Tags } from '@simulacrum/ruleset'

export const Class = Tags.defineTraitTag('class', { name: 'Class' })

export const Primary = Tags.defineTraitTag('primary', { name: 'Primary' })

export const Allied = Tags.defineCreatureTag('allied', {
  name: 'Allied',
  description: 'A creature that is friendly to you, including creatures on your side of a fight.',
})

export const Hostile = Tags.defineCreatureTag('hostile', {
  name: 'Hostile',
  description: 'A creature that is hostile to you, including creatures on the opposing side of a fight.',
})

export const HeavilyObscured = Tags.defineZoneTag('heavily-obscured', {
  name: 'Heavily Obscured',
  description:
    'A heavily obscured area, such as thick smoke or total darkness, blocks vision entirely. A creature inside it is effectively [blinded](condition-tag:blinded) when trying to see something within or beyond it.',
})
