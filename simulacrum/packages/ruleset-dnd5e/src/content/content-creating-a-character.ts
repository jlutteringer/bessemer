import { Content } from '@simulacrum/ruleset'
import { ContentSection } from '@simulacrum/ruleset/content'

export const CreatingACharacterSection = Content.defineSection('creating-a-character', {
  content: {
    name: 'Creating a Character',
    description: 'A character is a combination of a class, a background, a species, ability scores, and your own ideas about who they are.',
  },
})

export const BeforeYouStartSection = Content.defineSection('creating-a-character/before-you-start', {
  parent: CreatingACharacterSection,
  content: {
    name: 'Before You Start',
    description:
      'Ask the DM what kind of game to expect, and choose a character sheet to record your details on. Many groups hold a **session zero** to create characters together, settle how they know one another, and agree on topics to embrace or avoid.',
  },
})

export const StepsSection = Content.defineSection('creating-a-character/steps', {
  parent: CreatingACharacterSection,
  content: {
    name: 'Steps',
    description:
      "1. **Choose a class:** your character's vocation and special talents.\n2. **Determine origin:** a background, a species, and languages.\n3. **Determine ability scores.**\n4. **Choose an alignment.**\n5. **Fill in details:** the remaining numbers and choices.",
  },
})

export const ChooseAClassSection = Content.defineSection('creating-a-character/choose-a-class', {
  parent: StepsSection,
  content: {
    name: 'Choose a Class',
    description:
      '| Class | Likes | Primary ability | Complexity |\n| :--- | :--- | :--- | :--- |\n| Barbarian | Battle | Strength | Average |\n| Bard | Performing | Charisma | High |\n| Cleric | Gods | Wisdom | Average |\n| Druid | Nature | Wisdom | High |\n| Fighter | Weapons | Strength or Dexterity | Low |\n| Monk | Unarmed combat | Dexterity and Wisdom | High |\n| Paladin | Defense | Strength and Charisma | Average |\n| Ranger | Survival | Dexterity and Wisdom | Average |\n| Rogue | Stealth | Dexterity | Low |\n| Sorcerer | Power | Charisma | High |\n| Warlock | Occult lore | Charisma | High |\n| Wizard | Spellbooks | Intelligence | Average |\n\nRecord your level, normally 1, and your Experience Points, which start at 0. Also note the kinds of armor your class trains you to use.\n\n**A balanced party** has a Cleric, a Fighter, a Rogue, and a Wizard. You can replace the Cleric with a Bard or Druid; the Fighter with a Barbarian, Monk, Paladin, or Ranger; the Rogue with a Bard or Ranger; and the Wizard with a Bard, Sorcerer, or Warlock.',
  },
})

export const DetermineOriginSection = Content.defineSection('creating-a-character/determine-origin', {
  parent: StepsSection,
  content: {
    name: 'Determine Origin',
    description:
      "Choose a [background](content:character-origins/backgrounds) and a [species](content:character-origins/species). The background determines which ability scores you can increase and gives you a feat, two skill proficiencies, and a tool proficiency. The species determines your size, Speed, and special traits.\n\n| Ability | Backgrounds that can increase it |\n| :--- | :--- |\n| Strength | Artisan, Entertainer, Farmer, Guard, Noble, Sailor, Soldier |\n| Dexterity | Artisan, Charlatan, Criminal, Entertainer, Guide, Sailor, Scribe, Soldier, Wayfarer |\n| Constitution | Charlatan, Criminal, Farmer, Guide, Hermit, Merchant, Sage, Soldier |\n| Intelligence | Acolyte, Artisan, Criminal, Guard, Merchant, Noble, Sage, Scribe |\n| Wisdom | Acolyte, Farmer, Guard, Guide, Hermit, Sage, Sailor, Scribe, Wayfarer |\n| Charisma | Acolyte, Charlatan, Entertainer, Hermit, Merchant, Noble, Wayfarer |\n\n**Starting equipment:** your class and background both provide some. You can spend any coins you gain right away on [Equipment](content:equipment). You can also have one trinket, a Tiny and mysterious keepsake, for free.\n\n**Languages:** you know Common and two more from the [Standard Languages](content:character-origins/languages) list.\n\nThink about your character's past as well: who raised them, who they were close to, what organizations they joined, and what drives them to adventure.",
  },
})

export const DetermineAbilityScoresSection = Content.defineSection('creating-a-character/determine-ability-scores', {
  parent: StepsSection,
  content: {
    name: 'Determine Ability Scores',
    description:
      "Generate six numbers with one of these methods. The DM may prefer one.\n\n- **Standard array:** 15, 14, 13, 12, 10, 8.\n- **Random generation:** roll 4d6 and total the highest three dice. Do this six times.\n- **Point cost:** spend 27 points on scores from 8 to 15.\n\n| Score | Cost | Score | Cost |\n| :--- | :--- | :--- | :--- |\n| 8 | 0 | 12 | 4 |\n| 9 | 1 | 13 | 5 |\n| 10 | 2 | 14 | 7 |\n| 11 | 3 | 15 | 9 |\n\nAssign the numbers to your abilities, putting the highest in your class's primary ability. This table suggests how to assign the standard array:\n\n| Class | Str | Dex | Con | Int | Wis | Cha |\n| :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n| Barbarian | 15 | 13 | 14 | 10 | 12 | 8 |\n| Bard | 8 | 14 | 12 | 13 | 10 | 15 |\n| Cleric | 14 | 8 | 13 | 10 | 15 | 12 |\n| Druid | 8 | 12 | 14 | 13 | 15 | 10 |\n| Fighter | 15 | 14 | 13 | 8 | 10 | 12 |\n| Monk | 12 | 15 | 13 | 10 | 14 | 8 |\n| Paladin | 15 | 10 | 13 | 8 | 12 | 14 |\n| Ranger | 12 | 15 | 13 | 8 | 14 | 10 |\n| Rogue | 12 | 15 | 13 | 14 | 10 | 8 |\n| Sorcerer | 10 | 13 | 14 | 8 | 12 | 15 |\n| Warlock | 8 | 14 | 13 | 12 | 10 | 15 |\n| Wizard | 8 | 12 | 13 | 15 | 14 | 10 |\n\nThen apply your background. Of the three abilities it lists, increase one by 2 and another by 1, or all three by 1. None can go above 20. Finally, note each score's [modifier](content:playing-the-game/ability-modifiers).\n\n**Older books:** if your background has no ability score increases, increase one score by 2 and another by 1, or three scores by 1, to a maximum of 20. If it has no feat, choose an Origin feat. If your species has ability score increases, ignore them.",
  },
})

export const ChooseAnAlignmentSection = Content.defineSection('creating-a-character/choose-an-alignment', {
  parent: StepsSection,
  content: {
    name: 'Choose an Alignment',
    description:
      "Alignment combines an outlook on morality (good, evil, or neutral) with one on order (lawful, chaotic, or neutral). It describes typical behavior, and individuals vary. Player characters are assumed not to be evil; check with the DM first.\n\n| Alignment | Typical behavior |\n| :--- | :--- |\n| Lawful Good (LG) | Does what society expects as right, fighting injustice and protecting the innocent |\n| Neutral Good (NG) | Does the best it can to help, working within rules without feeling bound by them |\n| Chaotic Good (CG) | Follows its conscience, whatever others expect |\n| Lawful Neutral (LN) | Follows law, tradition, or a personal code |\n| Neutral (N) | Avoids moral questions and does what seems best at the time |\n| Chaotic Neutral (CN) | Follows its whims and values its own freedom above all |\n| Lawful Evil (LE) | Takes what it wants, within the limits of a code or loyalty |\n| Neutral Evil (NE) | Pursues its desires, untroubled by the harm it does |\n| Chaotic Evil (CE) | Acts with arbitrary violence out of hatred or bloodlust |\n\nCreatures that can't think rationally, such as most animals, are **unaligned**.",
  },
})

export const FillInDetailsSection = Content.defineSection('creating-a-character/fill-in-details', {
  parent: StepsSection,
  content: {
    name: 'Fill in Details',
    description:
      'Record your level 1 class features, making any choices they offer, and work out these numbers:\n\n- **Saving throws and skills:** the ability modifier, plus your Proficiency Bonus if you are proficient.\n- **Passive Perception:** 10 + your Wisdom (Perception) check modifier. See [Passive Perception](content:glossary/passive-perception).\n- **Hit Points:** the level 1 value for your class, below.\n- **Hit Point Dice:** you have one, of the size your class gives.\n- **Initiative:** your Dexterity modifier.\n- **Armor Class:** 10 + your Dexterity modifier, or the value from your armor or a class feature.\n- **Attacks:** Strength modifier + Proficiency Bonus for melee attacks, and Dexterity modifier + Proficiency Bonus for ranged ones, with weapons you are proficient with. Add the same ability modifier to damage.\n- **Spell save DC:** 8 + spellcasting ability modifier + Proficiency Bonus.\n- **Spell attack bonus:** spellcasting ability modifier + Proficiency Bonus.\n- **Spells:** choose your cantrips and prepared spells, and note your spell slots, as your class features table shows.\n\n| Class | Hit Points at level 1 | Hit Points per later level |\n| :--- | :--- | :--- |\n| Barbarian | 12 + Con modifier | 7 + Con modifier |\n| Fighter, Paladin, Ranger | 10 + Con modifier | 6 + Con modifier |\n| Bard, Cleric, Druid, Monk, Rogue, Warlock | 8 + Con modifier | 5 + Con modifier |\n| Sorcerer, Wizard | 6 + Con modifier | 4 + Con modifier |\n\nThen name your character and settle any other details you like, such as gender, the people they care about, and their fears and goals.',
  },
})

export const LevelAdvancementSection = Content.defineSection('creating-a-character/level-advancement', {
  parent: CreatingACharacterSection,
  content: {
    name: 'Level Advancement',
    description:
      'Characters earn Experience Points (XP) on adventures. When your total reaches the number for a level, you gain that level.\n\n| Level | Experience Points | Proficiency Bonus |\n| :--- | :--- | :--- |\n| 1 | 0 | +2 |\n| 2 | 300 | +2 |\n| 3 | 900 | +2 |\n| 4 | 2,700 | +2 |\n| 5 | 6,500 | +3 |\n| 6 | 14,000 | +3 |\n| 7 | 23,000 | +3 |\n| 8 | 34,000 | +3 |\n| 9 | 48,000 | +4 |\n| 10 | 64,000 | +4 |\n| 11 | 85,000 | +4 |\n| 12 | 100,000 | +4 |\n| 13 | 120,000 | +5 |\n| 14 | 140,000 | +5 |\n| 15 | 165,000 | +5 |\n| 16 | 195,000 | +5 |\n| 17 | 225,000 | +6 |\n| 18 | 265,000 | +6 |\n| 19 | 305,000 | +6 |\n| 20 | 355,000 | +6 |',
  },
})

export const GainingALevelSection = Content.defineSection('creating-a-character/gaining-a-level', {
  parent: LevelAdvancementSection,
  content: {
    name: 'Gaining a Level',
    description:
      '1. **Choose a class.** Usually you advance in the class you have, but see [Multiclassing](content:creating-a-character/multiclassing).\n2. **Adjust Hit Points.** You gain a Hit Point Die. Roll it and add your Constitution modifier (minimum total of 1), or take the fixed value in the Hit Points table of [Fill in Details](content:creating-a-character/fill-in-details), and increase your Hit Point maximum by the result.\n3. **Record new class features** and make any choices they offer.\n4. **Adjust your Proficiency Bonus** if it goes up, along with every number that includes it.\n5. **Adjust ability modifiers** if a feat raised a score enough to change one. When your Constitution modifier increases by 1, your Hit Point maximum increases by 1 for every level you have.',
  },
})

export const BonusFeatsAtLevel20Section = Content.defineSection('creating-a-character/bonus-feats-at-level-20', {
  parent: LevelAdvancementSection,
  content: {
    name: 'Bonus Feats at Level 20',
    description:
      'The DM can keep rewarding level 20 characters by giving them a feat for every 30,000 XP they earn above 355,000. An Epic Boon is especially suitable, but any feat they qualify for will do.',
  },
})

export const TiersOfPlaySection = Content.defineSection('creating-a-character/tiers-of-play', {
  parent: LevelAdvancementSection,
  content: {
    name: 'Tiers of Play',
    description:
      'The tiers have no rules of their own. They describe how the game changes with level.\n\n| Tier | Levels | Characters |\n| :--- | :--- | :--- |\n| 1 | 1–4 | Apprentices who learn their starting features and choose a subclass, facing threats to farms and villages |\n| 2 | 5–10 | Full-fledged adventurers with iconic spells and multiple attacks, facing dangers to cities and kingdoms |\n| 3 | 11–16 | Exceptional heroes with reality-altering magic and stronger attacks, confronting threats to whole regions |\n| 4 | 17–20 | Heroic archetypes at the peak of their class, with the fate of the world or multiverse at stake |',
  },
})

export const StartingAtHigherLevelsSection = Content.defineSection('creating-a-character/starting-at-higher-levels', {
  parent: CreatingACharacterSection,
  content: {
    name: 'Starting at Higher Levels',
    description:
      'The DM can start characters above level 1. Level 3 is recommended for a group of experienced players. Create the character as usual, advance to the starting level, and begin with the minimum XP for it. From level 3, choose a subclass as well.\n\nThe DM decides what extra equipment you start with, using this table as a guide, and what you can buy.\n\n| Starting level | Equipment and money | Magic items |\n| :--- | :--- | :--- |\n| 2–4 | Normal starting equipment | 1 Common |\n| 5–10 | Normal starting equipment, plus 500 GP and 1d10 × 25 GP | 1 Common, 1 Uncommon |\n| 11–16 | Normal starting equipment, plus 5,000 GP and 1d10 × 250 GP | 2 Common, 3 Uncommon, 1 Rare |\n| 17–20 | Normal starting equipment, plus 20,000 GP and 1d10 × 250 GP | 2 Common, 4 Uncommon, 3 Rare, 1 Very Rare |',
  },
})

export const MulticlassingSection = Content.defineSection('creating-a-character/multiclassing', {
  parent: CreatingACharacterSection,
  content: {
    name: 'Multiclassing',
    description:
      'Whenever you gain a level, you can take it in a new class instead of your current one.\n\n- **Prerequisites:** you need a score of at least 13 in the primary ability of the new class and of every class you already have. If the class lists two joined by "and", you need it in both; a Fighter needs it in either Strength or Dexterity.\n- **Experience Points:** the cost of a level depends on your total character level.\n- **Hit Points:** you gain the new class\'s Hit Points for levels after 1. Only a character whose total level is 1 gets the level 1 amount.\n- **Hit Point Dice:** add together the dice from all your classes. Track different sizes separately.\n- **Proficiency Bonus:** it depends on your total character level.\n- **Proficiencies:** your first level in an additional class gives only some of its starting proficiencies, as its description says.\n- **Class features:** you gain the features of each class for your level in that class. Some have extra multiclassing rules in their descriptions.',
  },
})

export const MulticlassArmorClassSection = Content.defineSection('creating-a-character/multiclass-armor-class', {
  parent: MulticlassingSection,
  content: {
    name: 'Multiclass Armor Class',
    description: 'If you have several ways to calculate your Armor Class, you can use only one at a time.',
  },
})

export const ExtraAttackSection = Content.defineSection('creating-a-character/extra-attack', {
  parent: MulticlassingSection,
  content: {
    name: 'Extra Attack',
    description:
      "Extra Attack from several classes doesn't stack. You can't make more than two attacks with it unless a feature, such as the Fighter's Two Extra Attacks, says you can. A Warlock's Thirsting Blade doesn't add attacks if you already have Extra Attack.",
  },
})

export const MulticlassSpellcastingSection = Content.defineSection('creating-a-character/multiclass-spellcasting', {
  parent: MulticlassingSection,
  content: {
    name: 'Multiclass Spellcasting',
    description:
      "Use these rules once you have the Spellcasting feature from more than one class. With only one, follow that class's rules.\n\n- **Spells prepared:** determine these for each class separately, as if you had only that class. Each prepared spell belongs to one class and uses its spellcasting ability.\n- **Cantrips:** cantrips that improve with level use your total character level, unless the spell says otherwise.\n- **Pact Magic:** you can cast prepared spells of your Spellcasting classes with Pact Magic slots, and prepared Warlock spells with Spellcasting slots.",
  },
})

export const MulticlassSpellSlotsSection = Content.defineSection('creating-a-character/multiclass-spell-slots', {
  parent: MulticlassSpellcastingSection,
  content: {
    name: 'Multiclass Spell Slots',
    description:
      "Add together:\n\n- all your levels in Bard, Cleric, Druid, Sorcerer, and Wizard\n- half your levels (round up) in Paladin and Ranger\n- one-third of your Fighter levels (round down) if you are an Eldritch Knight, and of your Rogue levels if you are an Arcane Trickster\n\nThe total determines your slots of each spell level:\n\n| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |\n| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n| 1 | 2 | — | — | — | — | — | — | — | — |\n| 2 | 3 | — | — | — | — | — | — | — | — |\n| 3 | 4 | 2 | — | — | — | — | — | — | — |\n| 4 | 4 | 3 | — | — | — | — | — | — | — |\n| 5 | 4 | 3 | 2 | — | — | — | — | — | — |\n| 6 | 4 | 3 | 3 | — | — | — | — | — | — |\n| 7 | 4 | 3 | 3 | 1 | — | — | — | — | — |\n| 8 | 4 | 3 | 3 | 2 | — | — | — | — | — |\n| 9 | 4 | 3 | 3 | 3 | 1 | — | — | — | — |\n| 10 | 4 | 3 | 3 | 3 | 2 | — | — | — | — |\n| 11 | 4 | 3 | 3 | 3 | 2 | 1 | — | — | — |\n| 12 | 4 | 3 | 3 | 3 | 2 | 1 | — | — | — |\n| 13 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | — | — |\n| 14 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | — | — |\n| 15 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | — |\n| 16 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | — |\n| 17 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | 1 |\n| 18 | 4 | 3 | 3 | 3 | 3 | 1 | 1 | 1 | 1 |\n| 19 | 4 | 3 | 3 | 3 | 3 | 2 | 1 | 1 | 1 |\n| 20 | 4 | 3 | 3 | 3 | 3 | 2 | 2 | 1 | 1 |\n\nThis can give you slots of a higher level than any spell you can prepare. Use them for your lower-level spells, which gain any enhanced effect they have at that level. A level 4 Ranger / level 3 Sorcerer, for example, counts as level 5 and has two level 3 slots, but can't prepare level 3 spells.",
  },
})

export const CreatingACharacterContent: Array<ContentSection> = [
  CreatingACharacterSection,
  BeforeYouStartSection,
  StepsSection,
  ChooseAClassSection,
  DetermineOriginSection,
  DetermineAbilityScoresSection,
  ChooseAnAlignmentSection,
  FillInDetailsSection,
  LevelAdvancementSection,
  GainingALevelSection,
  BonusFeatsAtLevel20Section,
  TiersOfPlaySection,
  StartingAtHigherLevelsSection,
  MulticlassingSection,
  MulticlassArmorClassSection,
  ExtraAttackSection,
  MulticlassSpellcastingSection,
  MulticlassSpellSlotsSection,
]
