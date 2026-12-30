import { Content } from '@simulacrum/ruleset'
import { ContentSection } from '@simulacrum/ruleset/content'
import {
  Dash,
  Disengage,
  Dodge,
  Help,
  Hide,
  Influence,
  Magic,
  OpportunityAttack,
  Ready,
  Search,
  Study,
  UnarmedStrike,
  Utilize,
} from '@simulacrum/ruleset-dnd5e/common'
import {
  Acid,
  Bludgeoning,
  Cold,
  Fire,
  Force,
  Lightning,
  Necrotic,
  Piercing,
  Poison,
  Psychic,
  Radiant,
  Slashing,
  Thunder,
} from '@simulacrum/ruleset-dnd5e/damage-type'

export const PlayingTheGameSection = Content.defineSection('playing-the-game', {
  content: {
    name: 'Playing the Game',
    description:
      'One player is the Dungeon Master (DM), who runs the world and its monsters. Everyone else plays an adventurer. This chapter covers the core rules; the [Rules Glossary](content:glossary) defines individual terms.',
  },
})

export const RhythmOfPlaySection = Content.defineSection('playing-the-game/rhythm-of-play', {
  parent: PlayingTheGameSection,
  content: {
    name: 'Rhythm of Play',
    description:
      "Play is made up of [Social Interaction](content:playing-the-game/social-interaction), [Exploration](content:playing-the-game/exploration), and [Combat](content:playing-the-game/combat), and always follows the same loop:\n\n1. **The DM describes a scene:** where the adventurers are and what is around them.\n2. **The players say what their characters do.** Outside combat, the DM makes sure everyone gets a chance to act. In combat, characters take turns.\n3. **The DM narrates the results.** If success isn't certain, the DM may call for a die roll first. The outcome sets up the next scene.",
  },
})

export const ExceptionsBeatGeneralRulesSection = Content.defineSection('playing-the-game/exceptions-beat-general-rules', {
  parent: RhythmOfPlaySection,
  content: {
    name: 'Exceptions Beat General Rules',
    description:
      'A general rule applies until something more specific contradicts it. When a class feature, feat, spell, magic item, or monster ability disagrees with a general rule, the exception wins.',
  },
})

export const RoundingSection = Content.defineSection('playing-the-game/rounding', {
  parent: RhythmOfPlaySection,
  content: {
    name: 'Rounding',
    description:
      'When you divide or multiply a number, round any fraction down, even if it is one-half or more. A few rules say to round up instead.',
  },
})

export const DiceSection = Content.defineSection('playing-the-game/dice', {
  parent: PlayingTheGameSection,
  content: {
    name: 'Dice',
    description:
      'Dice are named by their number of sides: d4, d6, d8, d10, d12, and d20. An expression such as 3d8 + 5 means to roll three eight-sided dice, total them, and add 5.\n\n- **d100:** roll two d10s, choosing beforehand which one gives the tens digit and which the ones. Two zeros count as 100.\n- **d3:** roll 1d6 and halve it, rounding up.\n- **Percentage chance:** roll d100. The event happens if the roll is equal to or lower than the chance.\n- **Random tables:** roll the die shown and read the row that contains the result.',
  },
})

export const TheSixAbilitiesSection = Content.defineSection('playing-the-game/the-six-abilities', {
  parent: PlayingTheGameSection,
  content: {
    name: 'The Six Abilities',
    description:
      'Every creature has six abilities:\n\n| Ability | Measures |\n| :--- | :--- |\n| [Strength](characteristic:strength) | Physical might |\n| [Dexterity](characteristic:dexterity) | Agility, reflexes, and balance |\n| [Constitution](characteristic:constitution) | Health and stamina |\n| [Intelligence](characteristic:intelligence) | Reasoning and memory |\n| [Wisdom](characteristic:wisdom) | Perceptiveness and mental fortitude |\n| [Charisma](characteristic:charisma) | Confidence, poise, and charm |',
  },
})

export const AbilityScoresSection = Content.defineSection('playing-the-game/ability-scores', {
  parent: TheSixAbilitiesSection,
  content: {
    name: 'Ability Scores',
    description:
      'An ability score normally ranges from 1 to 20 and can reach 30 for some monsters.\n\n| Score | Meaning |\n| :--- | :--- |\n| 1 | The normal minimum. An effect that reduces a score to 0 says what happens. |\n| 2–9 | Weak |\n| 10–11 | Human average |\n| 12–19 | Strong |\n| 20 | The highest an adventurer can reach, unless a feature says otherwise |\n| 21–29 | Extraordinary |\n| 30 | The absolute maximum |',
  },
})

export const AbilityModifiersSection = Content.defineSection('playing-the-game/ability-modifiers', {
  parent: TheSixAbilitiesSection,
  content: {
    name: 'Ability Modifiers',
    description:
      'Each score gives a modifier, which you add to every D20 Test you make with that ability.\n\n| Score | Modifier | Score | Modifier |\n| :--- | :--- | :--- | :--- |\n| 1 | −5 | 16–17 | +3 |\n| 2–3 | −4 | 18–19 | +4 |\n| 4–5 | −3 | 20–21 | +5 |\n| 6–7 | −2 | 22–23 | +6 |\n| 8–9 | −1 | 24–25 | +7 |\n| 10–11 | +0 | 26–27 | +8 |\n| 12–13 | +1 | 28–29 | +9 |\n| 14–15 | +2 | 30 | +10 |',
  },
})

export const D20TestsSection = Content.defineSection('playing-the-game/d20-tests', {
  parent: PlayingTheGameSection,
  content: {
    name: 'D20 Tests',
    description:
      'When an outcome is uncertain, you make a D20 Test: an ability check, a saving throw, or an attack roll. Anything that affects D20 Tests affects all three.\n\n1. **Roll 1d20.** With [Advantage or Disadvantage](content:playing-the-game/advantage-and-disadvantage), roll two and use one of them.\n2. **Add modifiers:** the relevant ability modifier, your [Proficiency Bonus](characteristic:proficiency-bonus) if you are proficient, and any bonuses or penalties from other rules.\n3. **Compare the total to the target number.** You succeed if it equals or beats the number. The target is a Difficulty Class (DC) for checks and saves, and an Armor Class (AC) for attack rolls. The DM sets target numbers and announces whether a roll succeeds.',
  },
})

export const AbilityChecksSection = Content.defineSection('playing-the-game/ability-checks', {
  parent: D20TestsSection,
  content: {
    name: 'Ability Checks',
    description:
      'An ability check tests talent and training against a challenge. The DM calls for one when an attempt other than an attack has a meaningful chance of failure. Checks are named for the ability they use.\n\n| Ability | Check to |\n| :--- | :--- |\n| Strength | Lift, push, pull, or break something |\n| Dexterity | Move nimbly, quickly, or quietly |\n| Constitution | Push your body past its normal limits |\n| Intelligence | Reason or remember |\n| Wisdom | Notice things around you or in how creatures behave |\n| Charisma | Influence, entertain, or deceive |\n\nAdd your Proficiency Bonus if the DM decides that a skill or tool you are proficient with applies. If a rule names a skill, as in a Strength (Athletics) check, proficiency in that skill counts. If it names several, proficiency in any one of them is enough.\n\nThe rules give the DC of some checks, but the DM has the final say.\n\n| Task | DC |\n| :--- | :--- |\n| Very easy | 5 |\n| Easy | 10 |\n| Medium | 15 |\n| Hard | 20 |\n| Very hard | 25 |\n| Nearly impossible | 30 |',
  },
})

export const SavingThrowsSection = Content.defineSection('playing-the-game/saving-throws', {
  parent: D20TestsSection,
  content: {
    name: 'Saving Throws',
    description:
      "A saving throw, or save, is an attempt to resist a threat. You make one only when a rule tells you to, and the effect that caused it says what happens. You can choose to fail without rolling. A target that lacks the ability score a save uses fails automatically.\n\n| Ability | Save to |\n| :--- | :--- |\n| Strength | Resist direct physical force |\n| Dexterity | Dodge out of harm's way |\n| Constitution | Endure a toxic hazard |\n| Intelligence | Recognize an illusion |\n| Wisdom | Resist a mental assault |\n| Charisma | Assert your identity |\n\nAdd your Proficiency Bonus if you are proficient in that kind of save. The effect or the DM sets the DC. For a spell, it depends on the caster's spellcasting ability and Proficiency Bonus.",
  },
})

export const AttackRollsSection = Content.defineSection('playing-the-game/attack-rolls', {
  parent: D20TestsSection,
  content: {
    name: 'Attack Rolls',
    description:
      "An attack roll hits if it equals or beats the target's Armor Class. The ability you use depends on the attack:\n\n- **Strength:** a melee attack with a weapon or an [Unarmed Strike](ability:common/unarmed-strike).\n- **Dexterity:** a ranged attack with a weapon.\n- **Your spellcasting ability:** a spell attack.\n\nSome features change this, such as the [Finesse](ability-tag:weapon/finesse) property, which allows Strength or Dexterity.\n\nAdd your Proficiency Bonus when you attack with a weapon you are proficient with or with a spell.",
  },
})

export const RollingA20OrA1Section = Content.defineSection('playing-the-game/rolling-a-20-or-a-1', {
  parent: AttackRollsSection,
  content: {
    name: 'Rolling a 20 or a 1',
    description:
      "A natural 20 on an attack roll always hits, whatever the target's AC, and is a [Critical Hit](content:playing-the-game/critical-hits). A natural 1 always misses.",
  },
})

export const ArmorClassSection = Content.defineSection('playing-the-game/armor-class', {
  parent: D20TestsSection,
  content: {
    name: 'Armor Class',
    description:
      'Armor Class shows how hard a creature is to hit. Everyone starts with the same calculation:\n\n**Base AC = 10 + Dexterity modifier**\n\nArmor, magic items, spells, and other effects can modify it. If several features give you a different base calculation, choose one; you can never use more than one at a time.',
  },
})

export const AdvantageAndDisadvantageSection = Content.defineSection('playing-the-game/advantage-and-disadvantage', {
  parent: D20TestsSection,
  content: {
    name: 'Advantage and Disadvantage',
    description:
      "With Advantage, roll two d20s and use the higher. With Disadvantage, roll two and use the lower. They come from abilities, actions, and circumstances the DM judges helpful or harmful.\n\n- **They don't stack.** However many sources of Advantage you have, you roll only two d20s. The same is true of Disadvantage.\n- **They cancel out.** If a roll has at least one source of each, it has neither, even if there are more of one than the other.\n- **Rerolls:** if you can reroll or replace the d20, you do so with only one of the two dice, chosen by you.",
  },
})

export const HeroicInspirationSection = Content.defineSection('playing-the-game/heroic-inspiration', {
  parent: D20TestsSection,
  content: {
    name: 'Heroic Inspiration',
    description:
      'If you have Heroic Inspiration, you can expend it to reroll any die immediately after rolling it. You must use the new roll.\n\nThe DM awards it for heroic, in-character, or entertaining play, and some features grant it. You can have only one at a time. If you gain another, it is lost unless you give it to a player character in your group who has none.',
  },
})

export const ProficiencySection = Content.defineSection('playing-the-game/proficiency', {
  parent: PlayingTheGameSection,
  content: {
    name: 'Proficiency',
    description:
      "Every creature has a Proficiency Bonus that reflects its training. You add it to D20 Tests that use a skill, saving throw, or item you are proficient with. It also applies to spell attacks and the save DC of your spells. A character's bonus depends on level, and a monster's on its [Challenge Rating](content:glossary/challenge-rating).\n\n| Level or CR | Bonus |\n| :--- | :--- |\n| Up to 4 | +2 |\n| 5–8 | +3 |\n| 9–12 | +4 |\n| 13–16 | +5 |\n| 17–20 | +6 |\n| 21–24 | +7 |\n| 25–28 | +8 |\n| 29–30 | +9 |\n\nYou can never add the bonus to the same number more than once. Some rules multiply or divide it first, as [Expertise](content:glossary/expertise) does. It can be multiplied only once and divided only once.",
  },
})

export const SkillsSection = Content.defineSection('playing-the-game/skills', {
  parent: ProficiencySection,
  content: {
    name: 'Skills',
    description:
      "A skill covers a category of things you might attempt with an ability check. Anyone can try, but only a proficient creature adds its Proficiency Bonus. The DM decides whether a skill is relevant.\n\n| Skill | Ability | Example uses |\n| :--- | :--- | :--- |\n| [Acrobatics](characteristic:skill/acrobatics) | Dexterity | Keep your footing or perform a stunt |\n| [Animal Handling](characteristic:skill/animal-handling) | Wisdom | Calm, train, or direct an animal |\n| [Arcana](characteristic:skill/arcana) | Intelligence | Recall lore about magic and the planes |\n| [Athletics](characteristic:skill/athletics) | Strength | Jump farther, stay afloat in rough water, or break something |\n| [Deception](characteristic:skill/deception) | Charisma | Lie convincingly or carry off a disguise |\n| [History](characteristic:skill/history) | Intelligence | Recall lore about past events, peoples, and cultures |\n| [Insight](characteristic:skill/insight) | Wisdom | Judge someone's mood and intentions |\n| [Intimidation](characteristic:skill/intimidation) | Charisma | Awe or threaten someone into compliance |\n| [Investigation](characteristic:skill/investigation) | Intelligence | Find obscure facts in books or work out how something functions |\n| [Medicine](characteristic:skill/medicine) | Wisdom | Diagnose an illness or a cause of death |\n| [Nature](characteristic:skill/nature) | Intelligence | Recall lore about terrain, plants, animals, and weather |\n| [Perception](characteristic:skill/perception) | Wisdom | Notice something easy to miss with any of your senses |\n| [Performance](characteristic:skill/performance) | Charisma | Act, tell a story, play music, or dance |\n| [Persuasion](characteristic:skill/persuasion) | Charisma | Win someone over honestly and graciously |\n| [Religion](characteristic:skill/religion) | Intelligence | Recall lore about gods, rites, and holy symbols |\n| [Sleight of Hand](characteristic:skill/sleight-of-hand) | Dexterity | Pick a pocket, palm an object, or do tricks |\n| [Stealth](characteristic:skill/stealth) | Dexterity | Move quietly and hide |\n| [Survival](characteristic:skill/survival) | Wisdom | Follow tracks, forage, find a trail, or avoid natural hazards |\n\nThe DM can let you use a skill with another ability. Frightening someone with a feat of strength, for example, might be a Strength (Intimidation) check, which still benefits from Intimidation proficiency.",
  },
})

export const SavingThrowProficienciesSection = Content.defineSection('playing-the-game/saving-throw-proficiencies', {
  parent: ProficiencySection,
  content: {
    name: 'Saving Throw Proficiencies',
    description:
      "Proficiency in a save adds your Proficiency Bonus to saves with that ability. Every class gives proficiency in at least two. A monster's are listed in its stat block.",
  },
})

export const EquipmentProficienciesSection = Content.defineSection('playing-the-game/equipment-proficiencies', {
  parent: ProficiencySection,
  content: {
    name: 'Equipment Proficiencies',
    description:
      '- **Weapons:** anyone can wield a weapon, but you add your Proficiency Bonus to attack rolls only with weapons you are proficient with.\n- **Tools:** add your Proficiency Bonus to any ability check that uses a tool you are proficient with. If you are also proficient in the skill the check uses, you have Advantage on it as well.',
  },
})

export const ActionsSection = Content.defineSection('playing-the-game/actions', {
  parent: PlayingTheGameSection,
  content: {
    name: 'Actions',
    description:
      'Most things you do besides moving and talking are actions. You take one action at a time, in or out of combat. Beyond the actions below, your features may give you others, and you can improvise: the DM decides whether it is possible and what D20 Test, if any, it takes.',
  },
})

export const AttackSection = Content.defineSection('playing-the-game/attack', {
  parent: ActionsSection,
  content: {
    name: 'Attack',
    description:
      "You make one attack roll with a weapon or an [Unarmed Strike](ability:common/unarmed-strike).\n\n- **Equipping and unequipping:** with each attack of this action, you can equip or unequip one weapon, before or after the attack. Equipping covers drawing a weapon or picking it up, and unequipping covers sheathing, stowing, or dropping it. You don't have to attack with a weapon you just equipped.\n- **Moving between attacks:** if a feature such as Extra Attack gives you several attacks with this action, you can use some or all of your movement between them.",
  },
})

export const UnarmedStrikeAndOpportunityAttackSection = Content.defineSection('playing-the-game/unarmed-strike-and-opportunity-attack', {
  parent: ActionsSection,
  content: {
    name: 'Unarmed Strike and Opportunity Attack',
    description:
      'Every creature can make these attacks. See also [Grappling](content:glossary/grappling) and [Opportunity Attacks](content:playing-the-game/opportunity-attacks).',
  },
})

export const AdditionalActionRulesSection = Content.defineSection('playing-the-game/additional-action-rules', {
  parent: ActionsSection,
  content: {
    name: 'Additional Action Rules',
    description:
      "**Dash with a special speed:** if you have a special speed, such as a Fly Speed or Swim Speed, you can Dash with it instead of your Speed. Choose each time you take the action.\n\n**Stabilizing with Help:** you can use the Help action to administer first aid to a creature with 0 Hit Points. See [Stabilizing a Character](content:playing-the-game/stabilizing-a-character).\n\n**Help and the DM:** the DM has the final say on whether your assistance is possible.\n\n**Hiding from sight:** while you Hide, you can tell whether a creature you can see is able to see you.\n\n**Influence and attitude:** a monster's [Attitude](content:glossary/attitude) can give the check Advantage or Disadvantage. The DM can set a waiting time other than 24 hours after a failed check. Which check applies depends on your approach:\n\n| Check | Approach |\n| :--- | :--- |\n| Charisma (Deception) | Deceiving a monster that understands you |\n| Charisma (Intimidation) | Intimidating a monster |\n| Charisma (Performance) | Amusing a monster |\n| Charisma (Persuasion) | Persuading a monster that understands you |\n| Wisdom (Animal Handling) | Gently coaxing a Beast or Monstrosity |\n\n**Readied actions:** when the trigger occurs, you can also choose to ignore it. Readying a spell uses up its slot and other resources at once, and if your Concentration breaks before you release the spell, it is wasted.\n\n**Areas of knowledge for Study:**\n\n| Skill | Areas |\n| :--- | :--- |\n| Arcana | Spells, magic items, eldritch symbols, magical traditions, the planes, and Aberrations, Constructs, Elementals, Fey, and Monstrosities |\n| History | Historic events and people, ancient civilizations, wars, and Giants and Humanoids |\n| Investigation | Traps, ciphers, riddles, and gadgetry |\n| Nature | Terrain, plants, weather, and Beasts, Dragons, Oozes, and Plants |\n| Religion | Deities, religious hierarchies and rites, holy symbols, cults, and Celestials, Fiends, and Undead |",
  },
})

export const BonusActionsSection = Content.defineSection('playing-the-game/bonus-actions', {
  parent: ActionsSection,
  content: {
    name: 'Bonus Actions',
    description:
      'You can take a Bonus Action only when a feature, spell, or other rule says you can do something as one. You get at most one on your turn, taken whenever you like unless its timing is specified. Anything that stops you from taking actions also stops you from taking a Bonus Action.',
  },
})

export const ReactionsSection = Content.defineSection('playing-the-game/reactions', {
  parent: ActionsSection,
  content: {
    name: 'Reactions',
    description:
      "A Reaction is an instant response to a trigger, on your turn or someone else's. After taking one, you can't take another until the start of your next turn.\n\nA Reaction happens right after its trigger unless its description says otherwise. If it interrupts another creature's turn, that creature continues its turn afterward. On your own turn, you can take a Reaction in addition to an action and a Bonus Action.",
  },
})

export const SocialInteractionSection = Content.defineSection('playing-the-game/social-interaction', {
  parent: PlayingTheGameSection,
  content: {
    name: 'Social Interaction',
    description:
      'When characters talk with nonplayer characters, the DM plays the NPCs. An NPC starts out Friendly, Indifferent, or Hostile toward you (see [Attitude](content:glossary/attitude)). The conversation develops in two ways.',
  },
})

export const RoleplayingSection = Content.defineSection('playing-the-game/roleplaying', {
  parent: SocialInteractionSection,
  content: {
    name: 'Roleplaying',
    description:
      "You decide how your character thinks, acts, and talks. You can speak in your character's voice or simply describe what your character says and does. The DM decides how an NPC reacts, based on its personality and your behavior. Offering something it wants, or appealing to its sympathies, fears, or goals, helps. Insulting it or its allies usually hurts.",
  },
})

export const SocialAbilityChecksSection = Content.defineSection('playing-the-game/social-ability-checks', {
  parent: SocialInteractionSection,
  content: {
    name: 'Social Ability Checks',
    description:
      "Roleplaying can change an NPC's attitude, but if the DM wants chance to play a part, you usually take the [Influence](ability:common/influence) action. Pick an approach that suits the group's skill proficiencies.",
  },
})

export const ExplorationSection = Content.defineSection('playing-the-game/exploration', {
  parent: PlayingTheGameSection,
  content: {
    name: 'Exploration',
    description:
      "These rules cover how adventurers deal with their surroundings.\n\nYour [equipment](content:equipment) often helps: a Ladder reaches high places, a Torch lights the way, [Thieves' Tools](trait:tool/thieves-tools) open locks, and Caltrops slow pursuers. Weapons can serve as tools too.",
  },
})

export const VisionAndLightSection = Content.defineSection('playing-the-game/vision-and-light', {
  parent: ExplorationSection,
  content: {
    name: 'Vision and Light',
    description: 'What you can see affects many tasks, such as noticing danger, hitting enemies, and targeting spells.',
  },
})

export const ObscuredAreasSection = Content.defineSection('playing-the-game/obscured-areas', {
  parent: VisionAndLightSection,
  content: {
    name: 'Obscured Areas',
    description:
      '- **Lightly Obscured** (Dim Light, patchy fog, moderate foliage): you have Disadvantage on Wisdom (Perception) checks that rely on sight.\n- **Heavily Obscured** (Darkness, heavy fog, dense foliage): you have the [Blinded](condition-tag:blinded) condition while trying to see something there.',
  },
})

export const LightSection = Content.defineSection('playing-the-game/light', {
  parent: VisionAndLightSection,
  content: {
    name: 'Light',
    description:
      '- **Bright Light** lets most creatures see normally. Daylight, even on a gloomy day, and torches, lanterns, and fires within their radius provide it.\n- **Dim Light** makes an area Lightly Obscured. It lies between Bright Light and Darkness, and also comes with twilight, dawn, or a full moon.\n- **Darkness** makes an area Heavily Obscured. You find it outdoors on most nights, in unlit dungeons, and in areas of magical Darkness.',
  },
})

export const SpecialSensesSection = Content.defineSection('playing-the-game/special-senses', {
  parent: VisionAndLightSection,
  content: {
    name: 'Special Senses',
    description:
      'Some creatures have [Blindsight](content:glossary/blindsight), [Darkvision](content:glossary/darkvision), [Tremorsense](content:glossary/tremorsense), or [Truesight](content:glossary/truesight).',
  },
})

export const HidingSection = Content.defineSection('playing-the-game/hiding', {
  parent: ExplorationSection,
  content: {
    name: 'Hiding',
    description: 'The DM decides when circumstances allow hiding. To try, take the [Hide](ability:common/hide) action.',
  },
})

export const InteractingWithObjectsSection = Content.defineSection('playing-the-game/interacting-with-objects', {
  parent: ExplorationSection,
  content: {
    name: 'Interacting with Objects',
    description:
      'Usually you just say what you do and the DM describes the result. These rules cover the exceptions. An object is a single inanimate item such as a door, sword, or book, not something made of many objects, such as a building or vehicle.',
  },
})

export const WhenTimeIsShortSection = Content.defineSection('playing-the-game/when-time-is-short', {
  parent: InteractingWithObjectsSection,
  content: {
    name: 'When Time Is Short',
    description:
      'In combat and other tense moments, you get one free object interaction per turn, during your movement or action. Any further interaction takes the [Utilize](ability:common/utilize) action.',
  },
})

export const FindingHiddenObjectsSection = Content.defineSection('playing-the-game/finding-hidden-objects', {
  parent: InteractingWithObjectsSection,
  content: {
    name: 'Finding Hidden Objects',
    description:
      'Searching for something hidden usually takes a Wisdom (Perception) check, and only works if you say your character is searching near it. On a success, you find the object, other important details, or both.',
  },
})

export const CarryingObjectsSection = Content.defineSection('playing-the-game/carrying-objects', {
  parent: InteractingWithObjectsSection,
  content: {
    name: 'Carrying Objects',
    description:
      'You can normally carry your gear without tracking its weight. If you haul something unusually heavy or a great many things, the DM can apply [Carrying Capacity](content:glossary/carrying-capacity).',
  },
})

export const BreakingFragileObjectsSection = Content.defineSection('playing-the-game/breaking-fragile-objects', {
  parent: InteractingWithObjectsSection,
  content: {
    name: 'Breaking Fragile Objects',
    description:
      'As an action, you can automatically destroy a fragile, nonmagical object, such as a glass bottle or a sheet of paper. For anything sturdier, see [Breaking Objects](content:glossary/breaking-objects).',
  },
})

export const EnvironmentalDangersSection = Content.defineSection('playing-the-game/environmental-dangers', {
  parent: ExplorationSection,
  content: {
    name: 'Environmental Dangers',
    description:
      'Besides monsters, characters face the hazards described in the glossary: [Burning](content:glossary/burning), [Dehydration](content:glossary/dehydration), [Falling](content:glossary/falling), [Malnutrition](content:glossary/malnutrition), and [Suffocation](content:glossary/suffocation).',
  },
})

export const TravelSection = Content.defineSection('playing-the-game/travel', {
  parent: ExplorationSection,
  content: {
    name: 'Travel',
    description: 'The DM can simply summarize a journey or use the travel pace rules.',
  },
})

export const MarchingOrderSection = Content.defineSection('playing-the-game/marching-order', {
  parent: TravelSection,
  content: {
    name: 'Marching Order',
    description:
      'Decide who walks where. The order determines who is affected by traps, who can spot hidden enemies, and who is closest when a fight starts. You can change it any time outside combat.',
  },
})

export const TravelPaceSection = Content.defineSection('playing-the-game/travel-pace', {
  parent: TravelSection,
  content: {
    name: 'Travel Pace',
    description:
      '| Pace | Per minute | Per hour | Per day | Effect |\n| :--- | :--- | :--- | :--- | :--- |\n| Fast | 400 feet | 4 miles | 30 miles | Disadvantage on Wisdom (Perception or Survival) and Dexterity (Stealth) checks |\n| Normal | 300 feet | 3 miles | 24 miles | Disadvantage on Dexterity (Stealth) checks |\n| Slow | 200 feet | 2 miles | 18 miles | Advantage on Wisdom (Perception or Survival) checks |\n\nA mounted group can cover twice the distance for 1 hour. The mounts then need a Short or Long Rest before doing so again. Some terrain limits the pace you can choose.',
  },
})

export const TravelingByVehicleSection = Content.defineSection('playing-the-game/traveling-by-vehicle', {
  parent: TravelSection,
  content: {
    name: 'Traveling by Vehicle',
    description:
      "In a land vehicle, you choose a pace as normal. Aboard a waterborne vessel, you move at the vessel's speed and don't choose a pace. Depending on the vessel and its crew, a ship may travel up to 24 hours a day. See [Mounts and Vehicles](content:equipment/mounts-and-vehicles).",
  },
})

export const CombatSection = Content.defineSection('playing-the-game/combat', {
  parent: PlayingTheGameSection,
  content: {
    name: 'Combat',
    description:
      'Combat is a cycle of rounds and turns. A round is about 6 seconds, and each participant takes one turn in it.\n\n1. **Establish positions.** The DM decides where everyone is, based on marching order or stated positions.\n2. **Roll Initiative.** This sets the order of turns.\n3. **Take turns.** Everyone acts in Initiative order. When all have acted, a new round begins in the same order.\n\nCombat ends when one side is killed, knocked out, or captured, or has fled, or when both sides agree to stop.',
  },
})

export const InitiativeSection = Content.defineSection('playing-the-game/initiative', {
  parent: CombatSection,
  content: {
    name: 'Initiative',
    description:
      'Each participant makes a Dexterity check. The DM rolls for monsters and makes a single roll for a group of identical ones. Turns go from the highest total to the lowest, and the order stays the same every round.\n\n- **Surprise:** a combatant caught unawares when combat starts has Disadvantage on the roll.\n- **Ties:** the players decide the order among tied characters. The DM decides among tied monsters, and between a monster and a character.\n- **Initiative scores:** instead of rolling, the DM can have combatants use a score of 10 + Dexterity modifier. Add 5 if you have Advantage on Initiative rolls, or subtract 5 if you have Disadvantage.',
  },
})

export const YourTurnSection = Content.defineSection('playing-the-game/your-turn', {
  parent: CombatSection,
  content: {
    name: 'Your Turn',
    description:
      "On your turn, you can move up to your Speed and take one action, in either order. You may also have a Bonus Action. You can skip any of these or do nothing. If you're unsure, consider [Dodge](ability:common/dodge) or [Ready](ability:common/ready).\n\n- **Communicating:** brief words and gestures are free. A detailed explanation or an attempt to persuade a foe takes an action, usually [Influence](ability:common/influence).\n- **Interacting with things:** you can interact with one object or feature of the environment for free as you move or act, such as opening a door. A second interaction takes the [Utilize](ability:common/utilize) action. Some items always need an action, and the DM can require one when a task needs special care or is unusually hard, such as opening a stuck door.",
  },
})

export const MovementAndPositionSection = Content.defineSection('playing-the-game/movement-and-position', {
  parent: CombatSection,
  content: {
    name: 'Movement and Position',
    description:
      'You can move up to your Speed on your turn. The move can combine walking with [climbing](content:glossary/climbing), [crawling](content:glossary/crawling), [jumping](content:glossary/jumping), and [swimming](content:glossary/swimming). Deduct the distance of each part from your Speed until it is used up. See [Speed](content:glossary/speed) for special speeds.\n\n- **Breaking up your move:** you can move before and after any action, Bonus Action, or Reaction you take on the same turn.\n- **Difficult Terrain:** each foot costs 1 extra foot, even if several things in the space count as [Difficult Terrain](content:glossary/difficult-terrain).\n- **Dropping Prone:** you can give yourself the [Prone](condition-tag:prone) condition on your turn without using an action or movement, unless your Speed is 0.',
  },
})

export const CreatureSizeAndSpaceSection = Content.defineSection('playing-the-game/creature-size-and-space', {
  parent: MovementAndPositionSection,
  content: {
    name: 'Creature Size and Space',
    description:
      "A creature's space is the area it controls and needs to fight effectively.\n\n| Size | Space | Squares |\n| :--- | :--- | :--- |\n| Tiny | 2½ by 2½ feet | 4 per square |\n| Small | 5 by 5 feet | 1 |\n| Medium | 5 by 5 feet | 1 |\n| Large | 10 by 10 feet | 4 (2 by 2) |\n| Huge | 15 by 15 feet | 9 (3 by 3) |\n| Gargantuan | 20 by 20 feet | 16 (4 by 4) |",
  },
})

export const MovingAroundOtherCreaturesSection = Content.defineSection('playing-the-game/moving-around-other-creatures', {
  parent: MovementAndPositionSection,
  content: {
    name: 'Moving Around Other Creatures',
    description:
      "You can move through the space of an ally, an [Incapacitated](condition-tag:incapacitated) creature, a Tiny creature, or a creature two sizes larger or smaller than you. The space of any creature that isn't Tiny or your ally is Difficult Terrain.\n\nYou can't willingly end a move in another creature's space. If you end a turn in one anyway, you have the [Prone](condition-tag:prone) condition unless you are Tiny or larger than the other creature.",
  },
})

export const PlayingOnAGridSection = Content.defineSection('playing-the-game/playing-on-a-grid', {
  parent: MovementAndPositionSection,
  content: {
    name: 'Playing on a Grid',
    description:
      "- **Squares:** each square is 5 feet. Move square by square, spending your Speed in 5-foot segments.\n- **Entering a square:** an unoccupied adjacent square, including a diagonal one, costs 1 square of movement. A square of Difficult Terrain costs 2, and other effects can cost more. You need enough movement left to pay for it.\n- **Corners:** you can't move diagonally across the corner of a wall, large tree, or other feature that fills its space.\n- **Ranges:** count squares by the shortest route, starting next to one creature or object and ending in the space of the other.",
  },
})

export const MakingAnAttackSection = Content.defineSection('playing-the-game/making-an-attack', {
  parent: CombatSection,
  content: {
    name: 'Making an Attack',
    description:
      'Every attack, whether with a weapon or a spell, follows these steps:\n\n1. **Choose a target** within range: a creature, an object, or a location.\n2. **Determine modifiers.** The DM decides whether the target has [Cover](content:playing-the-game/cover) and whether you have Advantage or Disadvantage. Other effects can add bonuses or penalties.\n3. **Resolve the attack.** Make the attack roll. On a hit, roll damage unless the attack says otherwise. Some attacks have special effects as well as or instead of damage.',
  },
})

export const CoverSection = Content.defineSection('playing-the-game/cover', {
  parent: MakingAnAttackSection,
  content: {
    name: 'Cover',
    description:
      "Obstacles between you and an attack or other effect can protect you. It helps only when the attack or effect comes from the other side of the obstacle. If you're behind several, only the most protective counts.\n\n| Degree | Benefit | Offered by |\n| :--- | :--- | :--- |\n| Half Cover | +2 to AC and Dexterity saving throws | Another creature, or an object covering at least half of you |\n| Three-Quarters Cover | +5 to AC and Dexterity saving throws | An object covering at least three-quarters of you |\n| Total Cover | Can't be targeted directly | An object covering you completely |",
  },
})

export const UnseenAttackersAndTargetsSection = Content.defineSection('playing-the-game/unseen-attackers-and-targets', {
  parent: MakingAnAttackSection,
  content: {
    name: 'Unseen Attackers and Targets',
    description:
      "You have Disadvantage on attack rolls against a target you can't see, whether you are guessing its location or can hear it. If it isn't where you aimed, you miss. You have Advantage on attack rolls against a creature that can't see you.\n\nIf you are hidden when you make an attack roll, you give away your location whether you hit or miss.",
  },
})

export const RangedAttacksSection = Content.defineSection('playing-the-game/ranged-attacks', {
  parent: CombatSection,
  content: {
    name: 'Ranged Attacks',
    description:
      "- **Range:** you can't attack beyond an attack's range. If it has two ranges, attacks beyond the first (normal range) have Disadvantage, and attacks beyond the second (long range) are impossible.\n- **Close combat:** a ranged attack roll of any kind has Disadvantage while you are within 5 feet of an enemy that can see you and isn't [Incapacitated](condition-tag:incapacitated).",
  },
})

export const MeleeAttacksSection = Content.defineSection('playing-the-game/melee-attacks', {
  parent: CombatSection,
  content: {
    name: 'Melee Attacks',
    description: 'A melee attack reaches targets within 5 feet, unless the attacker has a longer reach.',
  },
})

export const OpportunityAttacksSection = Content.defineSection('playing-the-game/opportunity-attacks', {
  parent: MeleeAttacksSection,
  content: {
    name: 'Opportunity Attacks',
    description:
      "When a creature you can see leaves your reach, you can take a Reaction to make one melee attack against it with a weapon or an Unarmed Strike, right before it leaves. See [Opportunity Attack](ability:common/opportunity-attack).\n\nYou don't provoke one if you take the [Disengage](ability:common/disengage) action, teleport, or are moved without using your movement, action, Bonus Action, or Reaction, such as when an explosion throws you or you fall past an enemy.",
  },
})

export const MountedCombatSection = Content.defineSection('playing-the-game/mounted-combat', {
  parent: CombatSection,
  content: {
    name: 'Mounted Combat',
    description:
      "A willing creature at least one size larger than you, with a suitable anatomy, can be your mount.\n\n- **Mounting and dismounting:** during your move, you can mount a creature within 5 feet of you or dismount. It costs movement equal to half your Speed (round down).\n- **Controlled mounts:** you can control a mount only if it's trained to accept a rider, as domesticated horses and mules are. Its Initiative changes to match yours when you mount it. It moves as you direct on your turn, even on the turn you mount it, and its only actions are Dash, Disengage, and Dodge.\n- **Independent mounts:** a mount that ignores your control keeps its own place in the Initiative order and acts as it likes.\n- **Falling off:** make a DC 10 Dexterity saving throw when an effect is about to move your mount against its will, or when you or the mount is knocked Prone. On a failure, you fall off and land [Prone](condition-tag:prone) in an unoccupied space within 5 feet of it.",
  },
})

export const UnderwaterCombatSection = Content.defineSection('playing-the-game/underwater-combat', {
  parent: CombatSection,
  content: {
    name: 'Underwater Combat',
    description:
      '- **Melee weapons:** without a Swim Speed, you have Disadvantage on melee attack rolls with a weapon, unless it deals Piercing damage.\n- **Ranged weapons:** attacks beyond normal range miss automatically, and attacks within it have Disadvantage.\n- **Fire:** anything underwater has Resistance to Fire damage.',
  },
})

export const DamageAndHealingSection = Content.defineSection('playing-the-game/damage-and-healing', {
  parent: PlayingTheGameSection,
  content: {
    name: 'Damage and Healing',
  },
})

export const HitPointsSection = Content.defineSection('playing-the-game/hit-points', {
  parent: DamageAndHealingSection,
  content: {
    name: 'Hit Points',
    description:
      'Hit Points represent durability and the will to live. Your current total can be anything from your Hit Point maximum down to 0. Subtract damage from it as you take it. Losing Hit Points has no other effect until you reach 0.\n\nAt half your maximum or lower, you are **Bloodied**. That does nothing by itself, but other effects can depend on it.',
  },
})

export const DamageRollsSection = Content.defineSection('playing-the-game/damage-rolls', {
  parent: DamageAndHealingSection,
  content: {
    name: 'Damage Rolls',
    description:
      "Roll the damage dice of the weapon, spell, or ability and add any modifiers. Penalties can reduce damage to 0 but not below.\n\n- **Weapons:** add the ability modifier you used for the attack roll.\n- **Spells:** the spell says which dice to roll and whether to add a modifier.\n- **Fixed damage:** don't add your ability modifier to damage that isn't rolled, such as a Blowgun's, unless a rule says so.",
  },
})

export const CriticalHitsSection = Content.defineSection('playing-the-game/critical-hits', {
  parent: DamageRollsSection,
  content: {
    name: 'Critical Hits',
    description:
      "On a Critical Hit, roll all of the attack's damage dice twice, including extra dice such as Sneak Attack, and add them together. Then add modifiers once, as normal.",
  },
})

export const SavingThrowsAndDamageSection = Content.defineSection('playing-the-game/saving-throws-and-damage', {
  parent: DamageRollsSection,
  content: {
    name: 'Saving Throws and Damage',
    description:
      '- **Several targets:** if an effect makes two or more targets save at the same time, roll its damage once for all of them.\n- **Half damage:** when a successful save halves damage, the target takes half of what a failed save would deal, rounded down.',
  },
})

export const DamageTypesSection = Content.defineSection('playing-the-game/damage-types', {
  parent: DamageAndHealingSection,
  content: {
    name: 'Damage Types',
    description:
      'Each instance of damage has a type. Types have no rules of their own, but others, such as [Resistance and Vulnerability](content:playing-the-game/resistance-vulnerability-and-immunity), depend on them.',
  },
})

export const ResistanceVulnerabilityAndImmunitySection = Content.defineSection('playing-the-game/resistance-vulnerability-and-immunity', {
  parent: DamageAndHealingSection,
  content: {
    name: 'Resistance, Vulnerability, and Immunity',
    description:
      "- **Resistance:** damage of the type is halved (round down).\n- **Vulnerability:** damage of the type is doubled.\n- **Immunity:** you take no damage of the type, or aren't affected by the condition.\n\nSeveral instances of Resistance to the same type count as one, and so do several of Vulnerability.\n\n**Order:** apply bonuses, penalties, and multipliers first, then Resistance, then Vulnerability. For example, a creature with Resistance to all damage, Vulnerability to Fire, and an aura that reduces damage by 5 takes 28 Fire damage: 28 − 5 = 23, halved to 11, doubled to 22.",
  },
})

export const HealingSection = Content.defineSection('playing-the-game/healing', {
  parent: DamageAndHealingSection,
  content: {
    name: 'Healing',
    description: 'Magic and rests restore Hit Points. Add the healing to your current total; anything beyond your maximum is lost.',
  },
})

export const RestingSection = Content.defineSection('playing-the-game/resting', {
  parent: DamageAndHealingSection,
  content: {
    name: 'Resting',
    description:
      'Any creature can take an hour-long [Short Rest](content:glossary/short-rest) during the day and an 8-hour [Long Rest](content:glossary/long-rest) at its end.',
  },
})

export const DroppingTo0HitPointsSection = Content.defineSection('playing-the-game/dropping-to-0-hit-points', {
  parent: DamageAndHealingSection,
  content: {
    name: 'Dropping to 0 Hit Points',
    description: 'A creature that drops to 0 Hit Points either dies or falls unconscious.',
  },
})

export const InstantDeathSection = Content.defineSection('playing-the-game/instant-death', {
  parent: DroppingTo0HitPointsSection,
  content: {
    name: 'Instant Death',
    description:
      '- **Monsters** die at 0 Hit Points, though the DM can treat an individual one like a character.\n- **Hit Point maximum of 0:** a creature dies if its Hit Point maximum reaches 0.\n- **Massive damage:** a character dies if damage reduces them to 0 Hit Points and what remains of it equals or exceeds their Hit Point maximum. For example, a character with a maximum of 12 and 6 Hit Points left dies from 18 damage.\n\nA dead character might be revived by magic; see [Dead](content:glossary/dead).',
  },
})

export const FallingUnconsciousSection = Content.defineSection('playing-the-game/falling-unconscious', {
  parent: DroppingTo0HitPointsSection,
  content: {
    name: 'Falling Unconscious',
    description:
      "If you reach 0 Hit Points and don't die, you have the [Unconscious](condition-tag:unconscious) condition until you regain any Hit Points, and you must make Death Saving Throws.",
  },
})

export const DeathSavingThrowsSection = Content.defineSection('playing-the-game/death-saving-throws', {
  parent: DroppingTo0HitPointsSection,
  content: {
    name: 'Death Saving Throws',
    description:
      "Whenever you start your turn with 0 Hit Points, roll 1d20. No ability is involved.\n\n- **10 or higher:** a success. On your third success, you become Stable.\n- **9 or lower:** a failure. On your third failure, you die.\n- **Natural 1:** two failures.\n- **Natural 20:** you regain 1 Hit Point.\n\nSuccesses and failures don't need to be in a row. Both counts reset to zero when you regain any Hit Points or become Stable.\n\n**Damage at 0 Hit Points:** any damage causes one failure, or two if it comes from a Critical Hit. If it equals or exceeds your Hit Point maximum, you die.",
  },
})

export const StabilizingACharacterSection = Content.defineSection('playing-the-game/stabilizing-a-character', {
  parent: DroppingTo0HitPointsSection,
  content: {
    name: 'Stabilizing a Character',
    description:
      "You can take the [Help](ability:common/help) action to stabilize a creature with 0 Hit Points, which takes a successful DC 10 Wisdom (Medicine) check.\n\nA Stable creature makes no Death Saving Throws but is still [Unconscious](condition-tag:unconscious). If it takes damage, it is no longer Stable. If it isn't healed, it regains 1 Hit Point after 1d4 hours.",
  },
})

export const KnockingOutACreatureSection = Content.defineSection('playing-the-game/knocking-out-a-creature', {
  parent: DroppingTo0HitPointsSection,
  content: {
    name: 'Knocking Out a Creature',
    description:
      'When a melee attack of yours would reduce a creature to 0 Hit Points, you can reduce it to 1 Hit Point instead. It has the [Unconscious](condition-tag:unconscious) condition and starts a Short Rest, and the condition ends when the rest does.\n\nIt wakes early if it regains any Hit Points, or if someone takes an action to give first aid and succeeds on a DC 10 Wisdom (Medicine) check.',
  },
})

export const TemporaryHitPointsSection = Content.defineSection('playing-the-game/temporary-hit-points', {
  parent: DamageAndHealingSection,
  content: {
    name: 'Temporary Hit Points',
    description:
      "Temporary Hit Points are a buffer against losing real ones.\n\n- **Lost first:** damage comes off them before your Hit Points, with any excess carrying over.\n- **Duration:** they last until used up or until you finish a Long Rest.\n- **No stacking:** if you already have some and receive more, choose which amount to keep.\n- **Not healing:** they aren't Hit Points. Healing can't restore them, you can have them at full Hit Points, and gaining them at 0 Hit Points doesn't wake you.",
  },
})

export const ConditionsInPlaySection = Content.defineSection('playing-the-game/conditions-in-play', {
  parent: DamageAndHealingSection,
  content: {
    name: 'Conditions in Play',
    description:
      "A [condition](content:glossary/conditions) is a temporary state that changes what you can do.\n\n- **Duration:** it lasts for the time set by the effect that caused it, or until countered, as standing up ends Prone.\n- **No stacking:** if several effects give you the same condition, each keeps its own duration, but the effects don't get worse. [Exhaustion](condition-tag:exhaustion) is the exception.",
  },
})

export const PlayingTheGameContent: Array<ContentSection> = [
  PlayingTheGameSection,
  RhythmOfPlaySection,
  ExceptionsBeatGeneralRulesSection,
  RoundingSection,
  DiceSection,
  TheSixAbilitiesSection,
  AbilityScoresSection,
  AbilityModifiersSection,
  D20TestsSection,
  AbilityChecksSection,
  SavingThrowsSection,
  AttackRollsSection,
  RollingA20OrA1Section,
  ArmorClassSection,
  AdvantageAndDisadvantageSection,
  HeroicInspirationSection,
  ProficiencySection,
  SkillsSection,
  SavingThrowProficienciesSection,
  EquipmentProficienciesSection,
  ActionsSection,
  AttackSection,
  Content.linkEntity(ActionsSection, Dash),
  Content.linkEntity(ActionsSection, Disengage),
  Content.linkEntity(ActionsSection, Dodge),
  Content.linkEntity(ActionsSection, Help),
  Content.linkEntity(ActionsSection, Hide),
  Content.linkEntity(ActionsSection, Influence),
  Content.linkEntity(ActionsSection, Magic),
  Content.linkEntity(ActionsSection, Ready),
  Content.linkEntity(ActionsSection, Search),
  Content.linkEntity(ActionsSection, Study),
  Content.linkEntity(ActionsSection, Utilize),
  UnarmedStrikeAndOpportunityAttackSection,
  Content.linkEntity(UnarmedStrikeAndOpportunityAttackSection, UnarmedStrike),
  Content.linkEntity(UnarmedStrikeAndOpportunityAttackSection, OpportunityAttack),
  AdditionalActionRulesSection,
  BonusActionsSection,
  ReactionsSection,
  SocialInteractionSection,
  RoleplayingSection,
  SocialAbilityChecksSection,
  ExplorationSection,
  VisionAndLightSection,
  ObscuredAreasSection,
  LightSection,
  SpecialSensesSection,
  HidingSection,
  InteractingWithObjectsSection,
  WhenTimeIsShortSection,
  FindingHiddenObjectsSection,
  CarryingObjectsSection,
  BreakingFragileObjectsSection,
  EnvironmentalDangersSection,
  TravelSection,
  MarchingOrderSection,
  TravelPaceSection,
  TravelingByVehicleSection,
  CombatSection,
  InitiativeSection,
  YourTurnSection,
  MovementAndPositionSection,
  CreatureSizeAndSpaceSection,
  MovingAroundOtherCreaturesSection,
  PlayingOnAGridSection,
  MakingAnAttackSection,
  CoverSection,
  UnseenAttackersAndTargetsSection,
  RangedAttacksSection,
  MeleeAttacksSection,
  OpportunityAttacksSection,
  MountedCombatSection,
  UnderwaterCombatSection,
  DamageAndHealingSection,
  HitPointsSection,
  DamageRollsSection,
  CriticalHitsSection,
  SavingThrowsAndDamageSection,
  DamageTypesSection,
  Content.linkEntity(DamageTypesSection, Acid),
  Content.linkEntity(DamageTypesSection, Bludgeoning),
  Content.linkEntity(DamageTypesSection, Cold),
  Content.linkEntity(DamageTypesSection, Fire),
  Content.linkEntity(DamageTypesSection, Force),
  Content.linkEntity(DamageTypesSection, Lightning),
  Content.linkEntity(DamageTypesSection, Necrotic),
  Content.linkEntity(DamageTypesSection, Piercing),
  Content.linkEntity(DamageTypesSection, Poison),
  Content.linkEntity(DamageTypesSection, Psychic),
  Content.linkEntity(DamageTypesSection, Radiant),
  Content.linkEntity(DamageTypesSection, Slashing),
  Content.linkEntity(DamageTypesSection, Thunder),
  ResistanceVulnerabilityAndImmunitySection,
  HealingSection,
  RestingSection,
  DroppingTo0HitPointsSection,
  InstantDeathSection,
  FallingUnconsciousSection,
  DeathSavingThrowsSection,
  StabilizingACharacterSection,
  KnockingOutACreatureSection,
  TemporaryHitPointsSection,
  ConditionsInPlaySection,
]
