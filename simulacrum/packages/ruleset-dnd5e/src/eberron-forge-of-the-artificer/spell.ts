import { ActionDurations, Actions, CharacterEffects, Creatures, Tags, Abilities } from '@simulacrum/ruleset'
import { NumericExpressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { ActionRole, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, Ranged } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Construct } from '@simulacrum/ruleset-dnd5e/creature-type'
import { Force } from '@simulacrum/ruleset-dnd5e/damage-type'
import { Conjuration } from '@simulacrum/ruleset-dnd5e/spell/spell-common'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'

const { ArmorClass, Charisma, Constitution, Dexterity, HitPoints, Intelligence, MovementSpeed, Strength, Wisdom } = PlayerCharacteristics

/** Only spells from supplements have this tag. The Artificer's spells from the base ruleset are listed in class-artificer. */
export const Artificer = Tags.defineAbilityTag('artificer', { name: 'Artificer' })

export const HomunculusServant = Abilities.defineAbility('spell/homunculus-servant', {
  name: 'Homunculus Servant',
  universal: false,
  tags: [Spells.Spell, Spells.Rank2, Conjuration, Artificer, Spells.Ritual],
  actions: [
    Actions.action({
      name: 'Homunculus Servant',
      description:
        "**Components:** V, S, M (a gem worth 100+ GP) · **Duration:** Instantaneous\n\nYou choose what the homunculus looks like. It replaces any homunculus you already have from this spell.\n\nThe creature is an ally to you and your allies. It shares your Initiative count, takes its turn right after yours, and obeys your commands (no action required). Without any, it takes the Dodge action and moves only to avoid danger.\n\n**Higher-Level Slot:** The homunculus's Hit Points increase by 5, and its Force Strike damage and Magic Bond bonus by 1, per slot level above 2.",
      class: ActionClass.Activity,
      costs: [],
      annotation: '1 hour',
      effects: [
        Actions.conjure({
          range: 10,
          duration: ActionDurations.unlimited(),
          creature: Creatures.buildCreatureRecord({
            name: 'the homunculus',
            tags: [Construct],
            characteristics: {
              [ArmorClass.id]: 13,
              [HitPoints.id]: 15,
              [MovementSpeed.id]: 20,
              [Strength.id]: 4,
              [Dexterity.id]: 15,
              [Constitution.id]: 12,
              [Intelligence.id]: 10,
              [Wisdom.id]: 10,
              [Charisma.id]: 7,
            },
            effects: [
              CharacterEffects.descriptive(
                "Tiny Construct, Neutral. It has a Fly Speed of 30 feet and a number of d4 Hit Dice equal to the spell's level. Immunity to Poison damage and the Exhaustion and Poisoned conditions. Darkvision 60 feet, Passive Perception 10. Telepathy 1 mile, with you only. Its Proficiency Bonus equals yours."
              ),
              CharacterEffects.descriptive(
                "Evasion: when a Dexterity saving throw would let it take only half damage, it takes no damage on a success and half on a failure. It can't use this while Incapacitated."
              ),
              CharacterEffects.descriptive('Magic Bond: it adds 2 to its ability checks and saving throws.'),
            ],
            actions: [
              Actions.action({
                name: 'Force Strike (Melee)',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                tags: [Melee],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 5,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 6), 2]), Force)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Force Strike (Ranged)',
                class: ActionClass.Action,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Actions,
                  },
                ],
                tags: [Ranged],
                effects: [
                  Actions.select({
                    from: ActionRole.Bearer,
                    range: 30,
                    effects: [
                      Actions.test({
                        offense: PlayerCharacteristics.SpellAttack,
                        defense: PlayerCharacteristics.ArmorClass,
                        outcomes: {
                          success: [Actions.damage(NumericExpressions.sum([RandomExpressions.dice(1, 6), 2]), Force)],
                          failure: [],
                        },
                      }),
                    ],
                  }),
                ],
              }),
              Actions.action({
                name: 'Channel Magic',
                class: ActionClass.Reaction,
                costs: [
                  {
                    cost: 1,
                    resource: ActionEconomy.Reactions,
                  },
                ],
                trigger: {
                  event: TriggerEvent.UsesAction,
                  subject: ActionRole.Creator,
                  requirement: 'It is to cast a spell with a range of Touch, and the homunculus is within 120 feet of you.',
                },
                effects: [Actions.descriptive('The homunculus delivers the spell through its own touch.')],
              }),
            ],
          }),
        }),
      ],
    }),
  ],
})

export const AllEberronSpellEntities = [Artificer, HomunculusServant]
