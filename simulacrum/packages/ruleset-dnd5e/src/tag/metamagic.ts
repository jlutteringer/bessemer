import { Abilities, Actions, CharacterOptions, ResourcePools, Tags } from '@simulacrum/ruleset'
import { TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { AttackRoll } from '@simulacrum/ruleset-dnd5e/test-tag'

const { SorcererLevel } = PlayerCharacteristics

export const Metamagic = Tags.defineAbilityTag('metamagic', { name: 'Metamagic' })

export const SelectMetamagic = CharacterOptions.selectAbilityOption('metamagic/select', {
  name: 'Metamagic',
  filter: { tags: [Metamagic] },
})

export const SorceryPoints = ResourcePools.defineResourcePool('metamagic/sorcery-points', {
  name: 'Sorcery Points',
  description: 'You can never have more of these than your Sorcerer level.',
  size: SorcererLevel.variable,
  refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }],
})

const WithAnotherOption = 'You can use this on a spell even if you already used a different Metamagic option on it.'

export const CarefulSpell = Abilities.defineAbility('metamagic/careful-spell', {
  name: 'Careful Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description:
        'When you cast a spell that forces other creatures to make a saving throw, choose a number of them up to your Charisma modifier (minimum of one). They automatically succeed on their saves against the spell, and take no damage from it if a success would normally halve the damage.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SorceryPoints,
        },
      ],
      effects: [],
    }),
  ],
})

export const DistantSpell = Abilities.defineAbility('metamagic/distant-spell', {
  name: 'Distant Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description:
        'When you cast a spell with a range of at least 5 feet, double its range. If its range is Touch, the range becomes 30 feet instead.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SorceryPoints,
        },
      ],
      effects: [],
    }),
  ],
})

export const EmpoweredSpell = Abilities.defineAbility('metamagic/empowered-spell', {
  name: 'Empowered Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description: `When you roll damage for a spell, reroll a number of the damage dice up to your Charisma modifier (minimum of one). You must use the new rolls.\n\n${WithAnotherOption}`,
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SorceryPoints,
        },
      ],
      effects: [],
    }),
  ],
})

export const ExtendedSpell = Abilities.defineAbility('metamagic/extended-spell', {
  name: 'Extended Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description:
        'When you cast a spell with a duration of 1 minute or longer, double its duration, up to 24 hours. If it requires Concentration, you have Advantage on saving throws to maintain that Concentration.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SorceryPoints,
        },
      ],
      effects: [],
    }),
  ],
})

export const HeightenedSpell = Abilities.defineAbility('metamagic/heightened-spell', {
  name: 'Heightened Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description:
        'When you cast a spell that forces a creature to make a saving throw, one target of the spell has Disadvantage on its saves against it.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 2,
          resource: SorceryPoints,
        },
      ],
      effects: [],
    }),
  ],
})

export const QuickenedSpell = Abilities.defineAbility('metamagic/quickened-spell', {
  name: 'Quickened Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description:
        "When you cast a spell with a casting time of an action, its casting time becomes a Bonus Action for this casting. You can't do this if you have already cast a level 1+ spell on the current turn, and you can't cast a level 1+ spell later on the same turn.",
      class: ActionClass.Free,
      costs: [
        {
          cost: 2,
          resource: SorceryPoints,
        },
      ],
      effects: [],
    }),
  ],
})

export const SeekingSpell = Abilities.defineAbility('metamagic/seeking-spell', {
  name: 'Seeking Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description: WithAnotherOption,
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SorceryPoints,
        },
      ],
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [AttackRoll],
        requirement: 'The attack roll is for a spell.',
      },
      effects: [Actions.reroll()],
    }),
  ],
})

export const SubtleSpell = Abilities.defineAbility('metamagic/subtle-spell', {
  name: 'Subtle Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description:
        'When you cast a spell, it needs no Verbal, Somatic, or Material components, except Material components that it consumes or that have a specified cost.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SorceryPoints,
        },
      ],
      effects: [],
    }),
  ],
})

export const TransmutedSpell = Abilities.defineAbility('metamagic/transmuted-spell', {
  name: 'Transmuted Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description:
        'When you cast a spell that deals Acid, Cold, Fire, Lightning, Poison, or Thunder damage, change that damage type to another one of those types.',
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SorceryPoints,
        },
      ],
      effects: [],
    }),
  ],
})

export const TwinnedSpell = Abilities.defineAbility('metamagic/twinned-spell', {
  name: 'Twinned Spell',
  universal: false,
  tags: [Metamagic],
  actions: [
    Actions.action({
      description:
        "When you cast a spell that can target an additional creature when cast with a higher-level spell slot, such as Charm Person, increase the spell's effective level by 1.",
      class: ActionClass.Free,
      costs: [
        {
          cost: 1,
          resource: SorceryPoints,
        },
      ],
      effects: [],
    }),
  ],
})

export const AllMetamagics = [
  CarefulSpell,
  DistantSpell,
  EmpoweredSpell,
  ExtendedSpell,
  HeightenedSpell,
  QuickenedSpell,
  SeekingSpell,
  SubtleSpell,
  TransmutedSpell,
  TwinnedSpell,
]

export const AllMetamagicEntities = [Metamagic, SorceryPoints, ...AllMetamagics]
