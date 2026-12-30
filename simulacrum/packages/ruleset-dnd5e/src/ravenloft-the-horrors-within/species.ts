import {
  Abilities,
  ActionDurations,
  Actions,
  Attributes,
  CharacterEffects,
  CharacterOptions,
  CharacterValues,
  ResourcePools,
  Traits,
} from '@simulacrum/ruleset'
import { Patches } from '@bessemer/cornerstone'
import { Expressions, RandomExpressions } from '@bessemer/cornerstone/expression'
import { AbilityPatchProps } from '@simulacrum/ruleset/ability'
import { ActionRelation, ActionRole, ModifyTarget, TriggerEvent } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { AreaShape } from '@simulacrum/ruleset/targeting'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { Melee, UnarmedAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Piercing } from '@simulacrum/ruleset-dnd5e/damage-type'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'
import * as SkillProficiencies from '@simulacrum/ruleset-dnd5e/tag/skill-proficiency'
import { Darkvision, SelectSmallOrMedium, SelectSpellcastingAbility, Species } from '@simulacrum/ruleset-dnd5e/tag/species'
import { AbilityCheck } from '@simulacrum/ruleset-dnd5e/test-tag'

const { ArmorClass, ConstitutionModifier, ConstitutionSaveDC, MeleeAttack, MovementSpeed, ProficiencyBonus, WisdomSave } = PlayerCharacteristics

const oncePerLongRest = { size: 1, refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }] }

const proficiencyBonusPerLongRest = {
  size: ProficiencyBonus.variable,
  refresh: [{ period: GameTimeUnit.LongRest, amount: RelativeAmount.All }],
}

const bonusActionUse = [{ cost: 1, resource: ActionEconomy.BonusActions }, { cost: 1 }]

// ---------------------------------------------------------------------------------------------------------------------
// Dhampir

export const SpiderClimb = Abilities.defineAbility('species/dhampir/spider-climb', {
  name: 'Spider Climb',
  universal: false,
  effects: [CharacterEffects.descriptive('You have a **Climb Speed** equal to your Speed.')],
})

export const Dhampir = Traits.defineTrait('species/dhampir', {
  name: 'Dhampir',
  description:
    "People caught between the living and the dead, with a vampire's grace, fangs, and thirst.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 4–7 feet tall) or Small (about 2–4 feet tall) · **Speed:** 35 feet, Climb equal to your Speed\n\n**Traits:** Darkvision (60 feet), Spider Climb (improves at level 3), Trace of Undeath, Vampiric Bite",
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.modifyCharacteristic(MovementSpeed, Attributes.modifier(Patches.sum(5))),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainAbility(SpiderClimb),
    CharacterEffects.conditional(Expressions.greaterThanOrEqual(CharacterValues.Level, 3), [
      CharacterEffects.modifyAbility(
        SpiderClimb,
        Attributes.modifier(
          Patches.patch<AbilityPatchProps>({
            effects: Patches.concatenate([
              CharacterEffects.descriptive('You can move up, down, and across vertical surfaces and along ceilings, leaving your hands free.'),
            ]),
          })
        )
      ),
    ]),
  ],
})

export const TraceOfUndeath = Abilities.defineAbility('species/dhampir/trace-of-undeath', {
  name: 'Trace of Undeath',
  prerequisites: [Traits.traitPrerequisite(Dhampir)],
  effects: [CharacterEffects.descriptive('You have Resistance to **Necrotic** damage.')],
})

const onBite = {
  event: TriggerEvent.HitsWithAttack,
  requirement: "You bite a creature that isn't a Construct or an Undead and deal the bite's Piercing damage to it.",
}

export const VampiricBite = Abilities.defineAbility('species/dhampir/vampiric-bite', {
  name: 'Vampiric Bite',
  description:
    'Whenever you deal damage with your Unarmed Strike, you can bite with your fangs, dealing this damage instead of its normal damage. When you do so, you can empower yourself with either Drain or Strengthen.',
  prerequisites: [Traits.traitPrerequisite(Dhampir)],
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.attack({
      name: 'Bite',
      class: ActionClass.Action,
      costs: [
        {
          cost: 1,
          resource: ActionEconomy.Actions,
        },
      ],
      tags: [UnarmedAttack, Melee],
      range: 5,
      offense: MeleeAttack,
      defense: ArmorClass,
      dice: RandomExpressions.dice(1, 4),
      damageType: Piercing,
      potency: ConstitutionModifier,
    }),
    Actions.action({
      name: 'Drain',
      class: ActionClass.Free,
      trigger: onBite,
      effects: [Actions.descriptive('You regain Hit Points equal to the Piercing damage dealt.')],
    }),
    Actions.action({
      name: 'Strengthen',
      class: ActionClass.Free,
      trigger: onBite,
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Strengthened', {
            duration: ActionDurations.minutes(1),
            effects: [CharacterEffects.descriptive('The next ability check or attack roll you make has a bonus equal to the Piercing damage dealt.')],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Hexblood

export const HexMagicDisguiseSelf = ResourcePools.defineResourcePool('species/hexblood/disguise-self', {
  name: 'Disguise Self (Hexblood)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const HexMagicHex = ResourcePools.defineResourcePool('species/hexblood/hex', {
  name: 'Hex (Hexblood)',
  size: 1,
  refresh: [
    {
      period: GameTimeUnit.LongRest,
      amount: RelativeAmount.All,
    },
  ],
})

export const HexMagic = Traits.defineTrait('species/hexblood/hex-magic', {
  name: 'Hex Magic',
  description: 'You always have **Disguise Self** and **Hex** prepared. You can cast each once per Long Rest without a spell slot.',
  effects: [
    CharacterEffects.gainAbility(Spells.DisguiseSelf),
    CharacterEffects.gainResourcePool(HexMagicDisguiseSelf),
    CharacterEffects.modifyAbility(
      Spells.DisguiseSelf,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Disguise Self without a Spell Slot',
              description:
                'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
              class: 'Action',
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.Actions,
                },
                {
                  cost: 1,
                  resource: HexMagicDisguiseSelf,
                },
              ],
            }),
          ]),
        })
      )
    ),
    CharacterEffects.gainAbility(Spells.Hex),
    CharacterEffects.gainResourcePool(HexMagicHex),
    CharacterEffects.modifyAbility(
      Spells.Hex,
      Attributes.modifier(
        Patches.patch<AbilityPatchProps>({
          actions: Patches.concatenate([
            Actions.action({
              name: 'Hex without a Spell Slot',
              description:
                'The spell has its usual effects, at its lowest level. You can also cast it with any spell slots you have of a high enough level.',
              class: 'Action',
              costs: [
                {
                  cost: 1,
                  resource: ActionEconomy.BonusActions,
                },
                {
                  cost: 1,
                  resource: HexMagicHex,
                },
              ],
            }),
          ]),
        })
      )
    ),
  ],
})

export const Hexblood = Traits.defineTrait('species/hexblood', {
  name: 'Hexblood',
  description:
    'People infused with the eldritch magic of hags or the Feywild.\n\n**Creature Type:** Fey · **Size:** Medium (about 4–7 feet tall) or Small (about 2–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Darkvision (60 feet), Eerie Token, Hex Magic',
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainTrait(HexMagic),
    CharacterEffects.gainCharacterOption(SelectSpellcastingAbility),
  ],
})

const magicAction = [{ cost: 1, resource: ActionEconomy.Actions }]

export const EerieToken = Abilities.defineAbility('species/hexblood/eerie-token', {
  name: 'Eerie Token',
  prerequisites: [Traits.traitPrerequisite(Hexblood)],
  resource: oncePerLongRest,
  costs: bonusActionUse,
  actions: [
    Actions.action({
      name: 'Create Token',
      description:
        'You harmlessly remove a lock of hair, detach a nail, or the like, turning it into a magical token. It lasts until you finish a Long Rest, unless it is destroyed early.',
      class: ActionClass.Action,
    }),
    Actions.action({
      name: 'Distant Message',
      description: 'You send a telepathic message of 25 words or fewer to a creature holding or carrying the token.',
      class: ActionClass.Action,
      costs: magicAction,
      requirement: 'You are within 10 miles of the token.',
    }),
    Actions.action({
      name: 'Remote Viewing',
      class: ActionClass.Action,
      costs: magicAction,
      requirement: 'You are within 10 miles of the token.',
      effects: [
        Actions.on(ActionRole.Self, [
          Actions.condition('Remote Viewing', {
            duration: ActionDurations.minutes(1),
            effects: [
              CharacterEffects.descriptive('You see and hear from the token as if you were where it is.'),
              CharacterEffects.descriptive('This ends early if you have the Incapacitated condition or choose to end it (no action required).'),
            ],
            endEffects: [Actions.descriptive('The token is harmlessly destroyed.')],
          }),
        ]),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Lupin

export const SelectWerewolfInstinctsProficiency = CharacterOptions.selectTraitOption('species/lupin/select-werewolf-instincts-proficiency', {
  name: 'Werewolf Instincts',
  filter: { specificOptions: [SkillProficiencies.Perception, SkillProficiencies.Stealth, SkillProficiencies.Survival] },
})

export const Lupin = Traits.defineTrait('species/lupin', {
  name: 'Lupin',
  description:
    'Wolflike people with sharp claws, keen instincts, and an unearthly howl.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 4–7 feet tall) or Small (about 2–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Darkvision (60 feet), Feral Pounce, Howl, Werewolf Instincts (Perception, Stealth, or Survival)',
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainAbility(Darkvision),
    CharacterEffects.gainCharacterOption(SelectWerewolfInstinctsProficiency),
  ],
})

export const FeralPounce = Abilities.defineAbility('species/lupin/feral-pounce', {
  name: 'Feral Pounce',
  prerequisites: [Traits.traitPrerequisite(Lupin)],
  effects: [
    CharacterEffects.descriptive('Your Unarmed Strikes deal **Slashing** damage instead of Bludgeoning damage.'),
    CharacterEffects.descriptive(
      'When you hit a creature with an Unarmed Strike as part of the Attack action on your turn, you can use both the **Damage** and the **Shove** option. You can do so only once per turn.'
    ),
  ],
})

export const Howl = Abilities.defineAbility('species/lupin/howl', {
  name: 'Howl',
  prerequisites: [Traits.traitPrerequisite(Lupin)],
  resource: proficiencyBonusPerLongRest,
  costs: bonusActionUse,
  actions: [
    Actions.action({
      class: ActionClass.Action,
      effects: [
        Actions.select({
          area: { type: AreaShape.Sphere, radius: 15 },
          targets: [ActionRelation.Enemy],
          effects: [
            Actions.test({
              offense: ConstitutionSaveDC,
              defense: WisdomSave,
              defenderRolls: true,
              outcomes: {
                success: [
                  Actions.condition('Unnerved', {
                    duration: Spells.untilStartOfYourNextTurn,
                    effects: [CharacterEffects.descriptive('It has **Disadvantage** on attack rolls and saving throws.')],
                  }),
                ],
              },
            }),
          ],
        }),
      ],
    }),
  ],
})

// ---------------------------------------------------------------------------------------------------------------------
// Reborn

export const StrangeEnduranceCold = Traits.defineTrait('species/reborn/strange-endurance/cold', {
  name: 'Cold',
  effects: [CharacterEffects.descriptive('You have Resistance to **Cold** damage.')],
})

export const StrangeEnduranceNecrotic = Traits.defineTrait('species/reborn/strange-endurance/necrotic', {
  name: 'Necrotic',
  effects: [CharacterEffects.descriptive('You have Resistance to **Necrotic** damage.')],
})

export const StrangeEndurancePoison = Traits.defineTrait('species/reborn/strange-endurance/poison', {
  name: 'Poison',
  effects: [CharacterEffects.descriptive('You have Resistance to **Poison** damage.')],
})

export const SelectStrangeEndurance = CharacterOptions.selectTraitOption('species/reborn/select-strange-endurance', {
  name: 'Strange Endurance',
  filter: { specificOptions: [StrangeEnduranceCold, StrangeEnduranceNecrotic, StrangeEndurancePoison] },
})

export const SelectPastLifeProficiency = CharacterOptions.selectTraitOption('species/reborn/select-past-life-proficiency', {
  name: 'Knowledge from a Past Life',
  filter: { tags: [SkillProficiencies.SkillProficiency] },
})

export const Reborn = Traits.defineTrait('species/reborn', {
  name: 'Reborn',
  description:
    'People who died, or something close to it, and yet live on.\n\n**Creature Type:** Humanoid · **Size:** Medium (about 4–7 feet tall) or Small (about 2–4 feet tall) · **Speed:** 30 feet\n\n**Traits:** Escaped Death, Everlasting, Knowledge from a Past Life (one skill), Strange Endurance (Cold, Necrotic, or Poison)',
  tags: [Species],
  effects: [
    CharacterEffects.gainCharacterOption(SelectSmallOrMedium),
    CharacterEffects.gainCharacterOption(SelectPastLifeProficiency),
    CharacterEffects.gainCharacterOption(SelectStrangeEndurance),
  ],
})

export const EscapedDeath = Abilities.defineAbility('species/reborn/escaped-death', {
  name: 'Escaped Death',
  prerequisites: [Traits.traitPrerequisite(Reborn)],
  effects: [CharacterEffects.descriptive('You have **Advantage** on Death Saving Throws.')],
})

export const Everlasting = Abilities.defineAbility('species/reborn/everlasting', {
  name: 'Everlasting',
  prerequisites: [Traits.traitPrerequisite(Reborn)],
  effects: [
    CharacterEffects.descriptive("Dehydration, malnutrition, and suffocation don't give you Exhaustion levels."),
    CharacterEffects.descriptive("You don't need to sleep, and magic can't put you to sleep."),
    CharacterEffects.descriptive(
      'You can finish a Long Rest in **4 hours** if you spend them inactive and motionless. You stay conscious during it.'
    ),
  ],
})

export const KnowledgeFromAPastLife = Abilities.defineAbility('species/reborn/knowledge-from-a-past-life', {
  name: 'Knowledge from a Past Life',
  prerequisites: [Traits.traitPrerequisite(Reborn)],
  resource: proficiencyBonusPerLongRest,
  costs: [
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [AbilityCheck],
      },
      effects: [Actions.modify(ModifyTarget.Roll, RandomExpressions.dice(1, 6))],
    }),
  ],
})

export const AllRavenloftSpeciesEntities: Array<RulesetEntity> = [
  Dhampir,
  SpiderClimb,
  TraceOfUndeath,
  VampiricBite,
  Hexblood,
  EerieToken,
  HexMagic,
  HexMagicDisguiseSelf,
  HexMagicHex,
  Lupin,
  FeralPounce,
  Howl,
  Reborn,
  EscapedDeath,
  Everlasting,
  KnowledgeFromAPastLife,
  StrangeEnduranceCold,
  StrangeEnduranceNecrotic,
  StrangeEndurancePoison,
]
