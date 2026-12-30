import { Tags, Traits } from '@simulacrum/ruleset'
import { CharacterOptions } from '@simulacrum/ruleset'
import { ArtisansTools, ToolProficiencyDescription } from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'

// Tools other than Artisan's Tools (which have their own module): kits and other single tools, Gaming Sets, and Musical Instruments
export const Tool = Tags.defineTraitTag('tool', { name: 'Tool', description: ToolProficiencyDescription })

export const GamingSet = Tags.defineTraitTag('gaming-set', { name: 'Gaming Set', description: ToolProficiencyDescription })

export const MusicalInstrument = Tags.defineTraitTag('musical-instrument', { name: 'Musical Instrument', description: ToolProficiencyDescription })

// Every kind of tool, for options that offer any tool (e.g. the Skilled feat)
export const AllTools = [ArtisansTools, Tool, GamingSet, MusicalInstrument]

export const DisguiseKit = Traits.defineTrait('tool/disguise-kit', {
  name: 'Disguise Kit',
  description: '**Ability:** Charisma · **Cost:** 25 GP · **Weight:** 3 lb.\n\n**Utilize:** Apply makeup (DC 10).\n\n**Craft:** Costume',
  tags: [Tool],
  effects: [],
})

export const ForgeryKit = Traits.defineTrait('tool/forgery-kit', {
  name: 'Forgery Kit',
  description:
    "**Ability:** Dexterity · **Cost:** 15 GP · **Weight:** 5 lb.\n\n**Utilize:** Imitate up to 10 words of another person's handwriting (DC 15) or copy a wax seal (DC 20).",
  tags: [Tool],
  effects: [],
})

export const HerbalismKit = Traits.defineTrait('tool/herbalism-kit', {
  name: 'Herbalism Kit',
  description:
    "**Ability:** Intelligence · **Cost:** 5 GP · **Weight:** 3 lb.\n\n**Utilize:** Identify a plant (DC 10).\n\n**Craft:** Antitoxin, Candle, Healer's Kit, Potion of Healing",
  tags: [Tool],
  effects: [],
})

export const NavigatorsTools = Traits.defineTrait('tool/navigators-tools', {
  name: "Navigator's Tools",
  description:
    '**Ability:** Wisdom · **Cost:** 25 GP · **Weight:** 2 lb.\n\n**Utilize:** Plot a course (DC 10) or find your position by stargazing (DC 15).',
  tags: [Tool],
  effects: [],
})

export const PoisonersKit = Traits.defineTrait('tool/poisoners-kit', {
  name: "Poisoner's Kit",
  description:
    '**Ability:** Intelligence · **Cost:** 50 GP · **Weight:** 2 lb.\n\n**Utilize:** Detect a poisoned object (DC 10).\n\n**Craft:** Basic Poison',
  tags: [Tool],
  effects: [],
})

export const ThievesTools = Traits.defineTrait('tool/thieves-tools', {
  name: "Thieves' Tools",
  description: '**Ability:** Dexterity · **Cost:** 25 GP · **Weight:** 1 lb.\n\n**Utilize:** Pick a lock (DC 15) or disarm a trap (DC 15).',
  tags: [Tool],
  effects: [],
})

export const DiceSet = Traits.defineTrait('gaming-set/dice', {
  name: 'Dice',
  description: '**Ability:** Wisdom · **Cost:** 1 SP\n\n**Utilize:** Tell whether someone is cheating (DC 10) or win the game (DC 20).',
  tags: [GamingSet],
  effects: [],
})

export const DragonchessSet = Traits.defineTrait('gaming-set/dragonchess', {
  name: 'Dragonchess',
  description: '**Ability:** Wisdom · **Cost:** 1 GP\n\n**Utilize:** Tell whether someone is cheating (DC 10) or win the game (DC 20).',
  tags: [GamingSet],
  effects: [],
})

export const PlayingCards = Traits.defineTrait('gaming-set/playing-cards', {
  name: 'Playing Cards',
  description: '**Ability:** Wisdom · **Cost:** 5 SP\n\n**Utilize:** Tell whether someone is cheating (DC 10) or win the game (DC 20).',
  tags: [GamingSet],
  effects: [],
})

export const ThreeDragonAnteSet = Traits.defineTrait('gaming-set/three-dragon-ante', {
  name: 'Three-Dragon Ante',
  description: '**Ability:** Wisdom · **Cost:** 1 GP\n\n**Utilize:** Tell whether someone is cheating (DC 10) or win the game (DC 20).',
  tags: [GamingSet],
  effects: [],
})

export const Bagpipes = Traits.defineTrait('musical-instrument/bagpipes', {
  name: 'Bagpipes',
  description:
    '**Ability:** Charisma · **Cost:** 30 GP · **Weight:** 6 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Drum = Traits.defineTrait('musical-instrument/drum', {
  name: 'Drum',
  description: '**Ability:** Charisma · **Cost:** 6 GP · **Weight:** 3 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Dulcimer = Traits.defineTrait('musical-instrument/dulcimer', {
  name: 'Dulcimer',
  description:
    '**Ability:** Charisma · **Cost:** 25 GP · **Weight:** 10 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Flute = Traits.defineTrait('musical-instrument/flute', {
  name: 'Flute',
  description: '**Ability:** Charisma · **Cost:** 2 GP · **Weight:** 1 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Horn = Traits.defineTrait('musical-instrument/horn', {
  name: 'Horn',
  description: '**Ability:** Charisma · **Cost:** 3 GP · **Weight:** 2 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Lute = Traits.defineTrait('musical-instrument/lute', {
  name: 'Lute',
  description:
    '**Ability:** Charisma · **Cost:** 35 GP · **Weight:** 2 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Lyre = Traits.defineTrait('musical-instrument/lyre', {
  name: 'Lyre',
  description:
    '**Ability:** Charisma · **Cost:** 30 GP · **Weight:** 2 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const PanFlute = Traits.defineTrait('musical-instrument/pan-flute', {
  name: 'Pan Flute',
  description:
    '**Ability:** Charisma · **Cost:** 12 GP · **Weight:** 2 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Shawm = Traits.defineTrait('musical-instrument/shawm', {
  name: 'Shawm',
  description: '**Ability:** Charisma · **Cost:** 2 GP · **Weight:** 1 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Viol = Traits.defineTrait('musical-instrument/viol', {
  name: 'Viol',
  description:
    '**Ability:** Charisma · **Cost:** 30 GP · **Weight:** 1 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const SelectGamingSet = CharacterOptions.selectTraitOption('gaming-set/select', {
  name: 'Gaming Set',
  filter: { tags: [GamingSet] },
})

export const SelectMusicalInstrument = CharacterOptions.selectTraitOption('musical-instrument/select', {
  name: 'Musical Instrument',
  filter: {
    tags: [MusicalInstrument],
  },
})

export const AllToolEntities = [
  Tool,
  GamingSet,
  MusicalInstrument,
  DisguiseKit,
  ForgeryKit,
  HerbalismKit,
  NavigatorsTools,
  PoisonersKit,
  ThievesTools,
  DiceSet,
  DragonchessSet,
  PlayingCards,
  ThreeDragonAnteSet,
  Bagpipes,
  Drum,
  Dulcimer,
  Flute,
  Horn,
  Lute,
  Lyre,
  PanFlute,
  Shawm,
  Viol,
]
