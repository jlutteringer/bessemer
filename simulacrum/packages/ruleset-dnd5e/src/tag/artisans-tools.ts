import { Tags, Traits } from '@simulacrum/ruleset'
import { CharacterOptions } from '@simulacrum/ruleset'

export const ToolProficiencyDescription =
  'Proficiency with a tool adds your Proficiency Bonus to any ability check you make with it. If you are also proficient in a skill the check uses, you have Advantage on it.'

export const ArtisansTools = Tags.defineTraitTag('artisans-tools', { name: "Artisan's Tools", description: ToolProficiencyDescription })

export const SelectArtisansTools = CharacterOptions.selectTraitOption('artisans-tools/select', {
  name: "Artisan's Tools",
  filter: { tags: [ArtisansTools] },
})

export const AlchemistsSupplies = Traits.defineTrait('artisans-tools/alchemists-supplies', {
  name: "Alchemist's Supplies",
  description:
    "**Ability:** Intelligence · **Cost:** 50 GP · **Weight:** 8 lb.\n\n**Utilize:** Identify a substance (DC 15) or start a fire (DC 15).\n\n**Craft:** Acid, Alchemist's Fire, Component Pouch, Oil, Paper, Perfume",
  tags: [ArtisansTools],
  effects: [],
})

export const BrewersSupplies = Traits.defineTrait('artisans-tools/brewers-supplies', {
  name: "Brewer's Supplies",
  description:
    '**Ability:** Intelligence · **Cost:** 20 GP · **Weight:** 9 lb.\n\n**Utilize:** Detect a poisoned drink (DC 15) or identify alcohol (DC 10).\n\n**Craft:** Antitoxin',
  tags: [ArtisansTools],
  effects: [],
})

export const CalligraphersSupplies = Traits.defineTrait('artisans-tools/calligraphers-supplies', {
  name: "Calligrapher's Supplies",
  description:
    '**Ability:** Dexterity · **Cost:** 10 GP · **Weight:** 5 lb.\n\n**Utilize:** Write with ornate flourishes that protect a text against forgery (DC 15).\n\n**Craft:** Ink, Spell Scroll',
  tags: [ArtisansTools],
  effects: [],
})

export const CarpentersTools = Traits.defineTrait('artisans-tools/carpenters-tools', {
  name: "Carpenter's Tools",
  description:
    '**Ability:** Strength · **Cost:** 8 GP · **Weight:** 6 lb.\n\n**Utilize:** Seal or pry open a door or container (DC 20).\n\n**Craft:** Club, Greatclub, Quarterstaff, Barrel, Chest, Ladder, Pole, Portable Ram, Torch',
  tags: [ArtisansTools],
  effects: [],
})

export const CartographersTools = Traits.defineTrait('artisans-tools/cartographers-tools', {
  name: "Cartographer's Tools",
  description: '**Ability:** Wisdom · **Cost:** 15 GP · **Weight:** 6 lb.\n\n**Utilize:** Map a small area (DC 15).\n\n**Craft:** Map',
  tags: [ArtisansTools],
  effects: [],
})

export const CobblersTools = Traits.defineTrait('artisans-tools/cobblers-tools', {
  name: "Cobbler's Tools",
  description:
    "**Ability:** Dexterity · **Cost:** 5 GP · **Weight:** 5 lb.\n\n**Utilize:** Alter footwear so its wearer has Advantage on their next Dexterity (Acrobatics) check (DC 10).\n\n**Craft:** Climber's Kit",
  tags: [ArtisansTools],
  effects: [],
})

export const CooksUtensils = Traits.defineTrait('artisans-tools/cooks-utensils', {
  name: "Cook's Utensils",
  description:
    '**Ability:** Wisdom · **Cost:** 1 GP · **Weight:** 8 lb.\n\n**Utilize:** Make food taste better (DC 10) or detect spoiled or poisoned food (DC 15).\n\n**Craft:** Rations',
  tags: [ArtisansTools],
  effects: [],
})

export const GlassblowersTools = Traits.defineTrait('artisans-tools/glassblowers-tools', {
  name: "Glassblower's Tools",
  description:
    '**Ability:** Intelligence · **Cost:** 30 GP · **Weight:** 5 lb.\n\n**Utilize:** Work out what a glass object held in the past 24 hours (DC 15).\n\n**Craft:** Glass Bottle, Magnifying Glass, Spyglass, Vial',
  tags: [ArtisansTools],
  effects: [],
})

export const JewelersTools = Traits.defineTrait('artisans-tools/jewelers-tools', {
  name: "Jeweler's Tools",
  description:
    '**Ability:** Intelligence · **Cost:** 25 GP · **Weight:** 2 lb.\n\n**Utilize:** Appraise a gem (DC 15).\n\n**Craft:** Arcane Focus, Holy Symbol',
  tags: [ArtisansTools],
  effects: [],
})

export const LeatherworkersTools = Traits.defineTrait('artisans-tools/leatherworkers-tools', {
  name: "Leatherworker's Tools",
  description:
    '**Ability:** Dexterity · **Cost:** 5 GP · **Weight:** 5 lb.\n\n**Utilize:** Decorate a leather item with a design (DC 10).\n\n**Craft:** Sling, Whip, Hide Armor, Leather Armor, Studded Leather Armor, Backpack, Crossbow Bolt Case, Map or Scroll Case, Parchment, Pouch, Quiver, Waterskin',
  tags: [ArtisansTools],
  effects: [],
})

export const MasonsTools = Traits.defineTrait('artisans-tools/masons-tools', {
  name: "Mason's Tools",
  description:
    '**Ability:** Strength · **Cost:** 10 GP · **Weight:** 8 lb.\n\n**Utilize:** Chisel a symbol or hole in stone (DC 10).\n\n**Craft:** Block and Tackle',
  tags: [ArtisansTools],
  effects: [],
})

export const PaintersSupplies = Traits.defineTrait('artisans-tools/painters-supplies', {
  name: "Painter's Supplies",
  description:
    '**Ability:** Wisdom · **Cost:** 10 GP · **Weight:** 5 lb.\n\n**Utilize:** Paint a recognizable picture of something you have seen (DC 10).\n\n**Craft:** Druidic Focus, Holy Symbol',
  tags: [ArtisansTools],
  effects: [],
})

export const PottersTools = Traits.defineTrait('artisans-tools/potters-tools', {
  name: "Potter's Tools",
  description:
    '**Ability:** Intelligence · **Cost:** 10 GP · **Weight:** 3 lb.\n\n**Utilize:** Work out what a ceramic object held in the past 24 hours (DC 15).\n\n**Craft:** Jug, Lamp',
  tags: [ArtisansTools],
  effects: [],
})

export const SmithsTools = Traits.defineTrait('artisans-tools/smiths-tools', {
  name: "Smith's Tools",
  description:
    '**Ability:** Strength · **Cost:** 20 GP · **Weight:** 8 lb.\n\n**Utilize:** Pry open a door or container (DC 20).\n\n**Craft:** any Melee weapon except Club, Greatclub, Quarterstaff, and Whip; Medium armor except Hide; Heavy armor; Ball Bearings, Bucket, Caltrops, Chain, Crowbar, Firearm Bullets, Grappling Hook, Iron Pot, Iron Spikes, Sling Bullets',
  tags: [ArtisansTools],
  effects: [],
})

export const TinkersTools = Traits.defineTrait('artisans-tools/tinkers-tools', {
  name: "Tinker's Tools",
  description:
    '**Ability:** Dexterity · **Cost:** 50 GP · **Weight:** 10 lb.\n\n**Utilize:** Assemble a Tiny item from scrap, which falls apart in 1 minute (DC 20).\n\n**Craft:** Musket, Pistol, Bell, Bullseye Lantern, Flask, Hooded Lantern, Hunting Trap, Lock, Manacles, Mirror, Shovel, Signal Whistle, Tinderbox',
  tags: [ArtisansTools],
  effects: [],
})

export const WeaversTools = Traits.defineTrait('artisans-tools/weavers-tools', {
  name: "Weaver's Tools",
  description:
    "**Ability:** Dexterity · **Cost:** 1 GP · **Weight:** 5 lb.\n\n**Utilize:** Mend torn clothing (DC 10) or sew a Tiny design (DC 10).\n\n**Craft:** Padded Armor, Basket, Bedroll, Blanket, Fine Clothes, Net, Robe, Rope, Sack, String, Tent, Traveler's Clothes",
  tags: [ArtisansTools],
  effects: [],
})

export const WoodcarversTools = Traits.defineTrait('artisans-tools/woodcarvers-tools', {
  name: "Woodcarver's Tools",
  description:
    '**Ability:** Dexterity · **Cost:** 1 GP · **Weight:** 5 lb.\n\n**Utilize:** Carve a pattern in wood (DC 10).\n\n**Craft:** Club, Greatclub, Quarterstaff; Ranged weapons except Pistol, Musket, and Sling; Arcane Focus, Arrows, Bolts, Druidic Focus, Ink Pen, Needles',
  tags: [ArtisansTools],
  effects: [],
})

export const AllArtisansToolEntities = [
  ArtisansTools,
  AlchemistsSupplies,
  BrewersSupplies,
  CalligraphersSupplies,
  CarpentersTools,
  CartographersTools,
  CobblersTools,
  CooksUtensils,
  GlassblowersTools,
  JewelersTools,
  LeatherworkersTools,
  MasonsTools,
  PaintersSupplies,
  PottersTools,
  SmithsTools,
  TinkersTools,
  WeaversTools,
  WoodcarversTools,
]
