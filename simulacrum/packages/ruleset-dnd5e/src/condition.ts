import { Tags } from '@simulacrum/ruleset'

export const Blinded = Tags.defineConditionTag('blinded', {
  name: 'Blinded',
  description:
    "You can't see.\n\n- You automatically fail any ability check that depends on sight.\n- Attack rolls against you have Advantage, and yours have Disadvantage.",
})

export const Charmed = Tags.defineConditionTag('charmed', {
  name: 'Charmed',
  description:
    "Another creature, the charmer, has won you over.\n\n- You can't attack the charmer or target it with damaging abilities or magical effects.\n- The charmer has Advantage on ability checks to interact with you socially.",
})

export const Deafened = Tags.defineConditionTag('deafened', {
  name: 'Deafened',
  description: "You can't hear.\n\n- You automatically fail any ability check that depends on hearing.",
})

export const Exhaustion = Tags.defineConditionTag('exhaustion', {
  name: 'Exhaustion',
  description:
    'Exhaustion is cumulative: each time you receive it, you gain 1 Exhaustion level.\n\n- Your D20 Tests are reduced by 2 × your Exhaustion level.\n- Your Speed is reduced by 5 feet × your Exhaustion level.\n- You die at Exhaustion level 6.\n- Finishing a Long Rest removes 1 level, and the condition ends at level 0.',
})

export const Frightened = Tags.defineConditionTag('frightened', {
  name: 'Frightened',
  description:
    "You are afraid of a particular source.\n\n- You have Disadvantage on ability checks and attack rolls while the source is within line of sight.\n- You can't willingly move closer to the source.",
})

export const Grappled = Tags.defineConditionTag('grappled', {
  name: 'Grappled',
  description:
    "Another creature, the grappler, is holding you.\n\n- Your Speed is 0 and can't increase.\n- You have Disadvantage on attack rolls against any target other than the grappler.\n- The grappler can drag or carry you as it moves. Each foot costs it 1 extra foot unless you are Tiny or at least two sizes smaller than it.",
})

export const Incapacitated = Tags.defineConditionTag('incapacitated', {
  name: 'Incapacitated',
  description:
    "You are unable to act.\n\n- You can't take actions, Bonus Actions, or Reactions.\n- Your Concentration is broken.\n- You can't speak.\n- If you are Incapacitated when you roll Initiative, the roll has Disadvantage.",
})

export const Invisible = Tags.defineConditionTag('invisible', {
  name: 'Invisible',
  description:
    "You can't be seen.\n\n- If you are Invisible when you roll Initiative, the roll has Advantage.\n- Effects that require their target to be seen don't affect you unless their creator can somehow see you. Your equipment is hidden too.\n- Attack rolls against you have Disadvantage, and yours have Advantage, except with creatures that can somehow see you.",
})

export const Paralyzed = Tags.defineConditionTag('paralyzed', {
  name: 'Paralyzed',
  description:
    "You can't move or act.\n\n- You are [Incapacitated](condition-tag:incapacitated).\n- Your Speed is 0 and can't increase.\n- You automatically fail Strength and Dexterity saving throws.\n- Attack rolls against you have Advantage, and any hit from within 5 feet is a Critical Hit.",
})

export const Petrified = Tags.defineConditionTag('petrified', {
  name: 'Petrified',
  description:
    "You and the nonmagical objects you carry are turned into a solid, inanimate substance such as stone. You weigh ten times as much and stop aging.\n\n- You are [Incapacitated](condition-tag:incapacitated).\n- Your Speed is 0 and can't increase.\n- Attack rolls against you have Advantage.\n- You automatically fail Strength and Dexterity saving throws.\n- You have Resistance to all damage and Immunity to the [Poisoned](condition-tag:poisoned) condition.",
})

export const Poisoned = Tags.defineConditionTag('poisoned', {
  name: 'Poisoned',
  description: 'You are sickened by a toxin.\n\n- You have Disadvantage on attack rolls and ability checks.',
})

export const Prone = Tags.defineConditionTag('prone', {
  name: 'Prone',
  description:
    "You are lying on the ground.\n\n- You can only crawl, or spend movement equal to half your Speed to stand up, which ends the condition. You can't stand if your Speed is 0.\n- You have Disadvantage on attack rolls.\n- Attack rolls against you have Advantage from within 5 feet and Disadvantage from farther away.",
})

export const Restrained = Tags.defineConditionTag('restrained', {
  name: 'Restrained',
  description:
    "You are held fast.\n\n- Your Speed is 0 and can't increase.\n- Attack rolls against you have Advantage, and yours have Disadvantage.\n- You have Disadvantage on Dexterity saving throws.",
})

export const Stunned = Tags.defineConditionTag('stunned', {
  name: 'Stunned',
  description:
    'You are reeling and defenseless.\n\n- You are [Incapacitated](condition-tag:incapacitated).\n- You automatically fail Strength and Dexterity saving throws.\n- Attack rolls against you have Advantage.',
})

export const Unconscious = Tags.defineConditionTag('unconscious', {
  name: 'Unconscious',
  description:
    "You are unaware of your surroundings.\n\n- You are [Incapacitated](condition-tag:incapacitated) and [Prone](condition-tag:prone), and you drop whatever you're holding. You stay Prone when this condition ends.\n- Your Speed is 0 and can't increase.\n- Attack rolls against you have Advantage, and any hit from within 5 feet is a Critical Hit.\n- You automatically fail Strength and Dexterity saving throws.",
})

export const AllConditions = [
  Blinded,
  Charmed,
  Deafened,
  Exhaustion,
  Frightened,
  Grappled,
  Incapacitated,
  Invisible,
  Paralyzed,
  Petrified,
  Poisoned,
  Prone,
  Restrained,
  Stunned,
  Unconscious,
]
