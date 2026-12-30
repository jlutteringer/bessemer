import { Content } from '@simulacrum/ruleset'
import { ContentSection } from '@simulacrum/ruleset/content'
import * as Armors from '@simulacrum/ruleset-dnd5e/armor'
import * as ArtisansTools from '@simulacrum/ruleset-dnd5e/tag/artisans-tools'
import * as Tools from '@simulacrum/ruleset-dnd5e/tag/tool'
import * as Weapons from '@simulacrum/ruleset-dnd5e/weapon'

export const EquipmentSection = Content.defineSection('equipment', {
  content: {
    name: 'Equipment',
    description: 'The DM decides whether a shop has an item and whether it sells at the listed price.',
  },
})

export const CoinsSection = Content.defineSection('equipment/coins', {
  parent: EquipmentSection,
  content: {
    name: 'Coins',
    description:
      'Prices are in Gold Pieces (GP) unless noted. Fifty coins weigh 1 pound.\n\n| Coin | Value in GP |\n| :--- | :--- |\n| Copper Piece (CP) | 1/100 |\n| Silver Piece (SP) | 1/10 |\n| Electrum Piece (EP) | 1/2 |\n| Gold Piece (GP) | 1 |\n| Platinum Piece (PP) | 10 |',
  },
})

export const SellingEquipmentSection = Content.defineSection('equipment/selling-equipment', {
  parent: CoinsSection,
  content: {
    name: 'Selling Equipment',
    description: 'Equipment sells for half its cost. Trade goods and valuables, such as gems and art objects, sell for their full value.',
  },
})

export const WeaponsSection = Content.defineSection('equipment/weapons', {
  parent: EquipmentSection,
  content: {
    name: 'Weapons',
    description:
      'Each weapon has these details:\n\n- **Category:** Simple or Martial. Proficiency is usually with a whole category.\n- **Melee or Ranged:** a Melee weapon attacks targets within 5 feet, and a Ranged weapon attacks at a distance.\n- **Damage:** the dice and type it deals on a hit.\n- **Properties:** special rules, described under [Weapon Properties](content:equipment/weapon-properties).\n- **Mastery:** a property you can use only if a feature such as Weapon Mastery lets you. See [Mastery Properties](content:equipment/mastery-properties).\n\nAnyone can wield a weapon, but you add your Proficiency Bonus to attack rolls only with those you are proficient with. A monster is proficient with the weapons in its stat block. For makeshift weapons and weapons used in unusual ways, see [Improvised Weapons](content:glossary/improvised-weapons).',
  },
})

export const WeaponPropertiesSection = Content.defineSection('equipment/weapon-properties', {
  parent: WeaponsSection,
  content: {
    name: 'Weapon Properties',
    description:
      "**Range:** an Ammunition or Thrown weapon has a normal range and a long range, in feet. Attacks beyond normal range have Disadvantage, and you can't attack beyond long range.\n\n**Ammunition:** you need the type of [ammunition](content:equipment/ammunition-and-its-storage) the weapon uses. When you recover half of what you used after a fight, round down; the rest is lost.",
  },
})

export const MasteryPropertiesSection = Content.defineSection('equipment/mastery-properties', {
  parent: WeaponsSection,
  content: {
    name: 'Mastery Properties',
    description:
      "You can use a weapon's mastery property only if a feature unlocks it for you.\n\n- **Cleave:** if you hit a creature with a melee attack roll, you can make a melee attack roll with the weapon against a second creature within 5 feet of the first and within your reach. On a hit, it takes the weapon's damage, without your ability modifier unless that is negative. You can do this once per turn.\n- **Graze:** if your attack roll misses a creature, you can deal damage to it equal to the ability modifier you used, of the weapon's type. Only a higher ability modifier can increase this damage.\n- **Nick:** you can make the extra attack of the Light property as part of the Attack action instead of as a Bonus Action. You can do this once per turn.\n- **Push:** if you hit a creature that is Large or smaller, you can push it up to 10 feet straight away from you.\n- **Sap:** if you hit a creature, it has Disadvantage on its next attack roll before the start of your next turn.\n- **Slow:** if you hit a creature and deal damage to it, you can reduce its Speed by 10 feet until the start of your next turn. Several hits with this property don't reduce it by more than 10 feet.\n- **Topple:** if you hit a creature, you can make it attempt a Constitution saving throw (DC 8 + the ability modifier used for the attack + your Proficiency Bonus). On a failure, it has the [Prone](condition-tag:prone) condition.\n- **Vex:** if you hit a creature and deal damage to it, you have Advantage on your next attack roll against it before the end of your next turn.",
  },
})

export const WeaponPricesSection = Content.defineSection('equipment/weapon-prices', {
  parent: WeaponsSection,
  content: {
    name: 'Weapon Prices',
    description:
      '| Weapon | Mastery | Weight | Cost |\n| :--- | :--- | :--- | :--- |\n| Club | Slow | 2 lb. | 1 SP |\n| Dagger | Nick | 1 lb. | 2 GP |\n| Greatclub | Push | 10 lb. | 2 SP |\n| Handaxe | Vex | 2 lb. | 5 GP |\n| Javelin | Slow | 2 lb. | 5 SP |\n| Light Hammer | Nick | 2 lb. | 2 GP |\n| Mace | Sap | 4 lb. | 5 GP |\n| Quarterstaff | Topple | 4 lb. | 2 SP |\n| Sickle | Nick | 2 lb. | 1 GP |\n| Spear | Sap | 3 lb. | 1 GP |\n| Dart | Vex | 1/4 lb. | 5 CP |\n| Light Crossbow | Slow | 5 lb. | 25 GP |\n| Shortbow | Vex | 2 lb. | 25 GP |\n| Sling | Slow | — | 1 SP |\n| Battleaxe | Topple | 4 lb. | 10 GP |\n| Flail | Sap | 2 lb. | 10 GP |\n| Glaive | Graze | 6 lb. | 20 GP |\n| Greataxe | Cleave | 7 lb. | 30 GP |\n| Greatsword | Graze | 6 lb. | 50 GP |\n| Halberd | Cleave | 6 lb. | 20 GP |\n| Lance | Topple | 6 lb. | 10 GP |\n| Longsword | Sap | 3 lb. | 15 GP |\n| Maul | Topple | 10 lb. | 10 GP |\n| Morningstar | Sap | 4 lb. | 15 GP |\n| Pike | Push | 18 lb. | 5 GP |\n| Rapier | Vex | 2 lb. | 25 GP |\n| Scimitar | Nick | 3 lb. | 25 GP |\n| Shortsword | Vex | 2 lb. | 10 GP |\n| Trident | Topple | 4 lb. | 5 GP |\n| Warhammer | Push | 5 lb. | 15 GP |\n| War Pick | Sap | 2 lb. | 5 GP |\n| Whip | Slow | 3 lb. | 2 GP |\n| Blowgun | Vex | 1 lb. | 10 GP |\n| Hand Crossbow | Vex | 3 lb. | 75 GP |\n| Heavy Crossbow | Push | 18 lb. | 50 GP |\n| Longbow | Slow | 2 lb. | 50 GP |\n| Musket | Slow | 10 lb. | 500 GP |\n| Pistol | Vex | 3 lb. | 250 GP |',
  },
})

export const SimpleMeleeWeaponsSection = Content.defineSection('equipment/simple-melee-weapons', {
  parent: WeaponsSection,
  content: {
    name: 'Simple Melee Weapons',
  },
})

export const SimpleRangedWeaponsSection = Content.defineSection('equipment/simple-ranged-weapons', {
  parent: WeaponsSection,
  content: {
    name: 'Simple Ranged Weapons',
  },
})

export const MartialMeleeWeaponsSection = Content.defineSection('equipment/martial-melee-weapons', {
  parent: WeaponsSection,
  content: {
    name: 'Martial Melee Weapons',
  },
})

export const MartialRangedWeaponsSection = Content.defineSection('equipment/martial-ranged-weapons', {
  parent: WeaponsSection,
  content: {
    name: 'Martial Ranged Weapons',
  },
})

export const ArmorSection = Content.defineSection('equipment/armor', {
  parent: EquipmentSection,
  content: {
    name: 'Armor',
    description:
      'Each suit of armor sets your base Armor Class. Some also have these entries:\n\n- **Strength:** without the listed Strength score, the armor reduces your Speed by 10 feet.\n- **Stealth:** some armor gives you Disadvantage on Dexterity (Stealth) checks.\n\nYou can wear only one suit of armor and wield only one Shield at a time.\n\n| Armor | Weight | Cost |\n| :--- | :--- | :--- |\n| Padded Armor | 8 lb. | 5 GP |\n| Leather Armor | 10 lb. | 10 GP |\n| Studded Leather Armor | 13 lb. | 45 GP |\n| Hide Armor | 12 lb. | 10 GP |\n| Chain Shirt | 20 lb. | 50 GP |\n| Scale Mail | 45 lb. | 50 GP |\n| Breastplate | 20 lb. | 400 GP |\n| Half Plate Armor | 40 lb. | 750 GP |\n| Ring Mail | 40 lb. | 30 GP |\n| Chain Mail | 55 lb. | 75 GP |\n| Splint Armor | 60 lb. | 200 GP |\n| Plate Armor | 65 lb. | 1,500 GP |\n| Shield | 6 lb. | 10 GP |',
  },
})

export const ArmorTrainingSection = Content.defineSection('equipment/armor-training', {
  parent: ArmorSection,
  content: {
    name: 'Armor Training',
    description:
      "Anyone can put on armor or hold a Shield, but only those with training use it well.\n\n- **Armor:** if you wear Light, Medium, or Heavy armor without training in it, you have Disadvantage on D20 Tests that involve Strength or Dexterity, and you can't cast spells.\n- **Shields:** without training, you don't gain a Shield's AC bonus.\n\nA monster has training with the armor in its stat block.",
  },
})

export const LightArmorSection = Content.defineSection('equipment/light-armor', {
  parent: ArmorSection,
  content: {
    name: 'Light Armor',
    description: 'Light armor takes 1 minute to don or doff.',
  },
})

export const MediumArmorSection = Content.defineSection('equipment/medium-armor', {
  parent: ArmorSection,
  content: {
    name: 'Medium Armor',
    description: 'Medium armor takes 5 minutes to don and 1 minute to doff.',
  },
})

export const HeavyArmorSection = Content.defineSection('equipment/heavy-armor', {
  parent: ArmorSection,
  content: {
    name: 'Heavy Armor',
    description: 'Heavy armor takes 10 minutes to don and 5 minutes to doff.',
  },
})

export const ShieldsSection = Content.defineSection('equipment/shields', {
  parent: ArmorSection,
  content: {
    name: 'Shields',
    description: 'Donning or doffing a Shield takes the [Utilize](ability:common/utilize) action.',
  },
})

export const VariantEquipmentSizesSection = Content.defineSection('equipment/variant-equipment-sizes', {
  parent: ArmorSection,
  content: {
    name: 'Variant: Equipment Sizes',
    description:
      "Normally, you can use any equipment you find, within reason. If the DM wants more realism, armor, clothing, and similar items may need altering by an expert before they fit. The work costs 1d4 × 10 percent of the item's price.",
  },
})

export const ToolsSection = Content.defineSection('equipment/tools', {
  parent: EquipmentSection,
  content: {
    name: 'Tools',
    description:
      "A tool helps with certain ability checks, crafting, or both. Each entry gives:\n\n- **Ability:** the ability used for checks with the tool.\n- **Utilize:** what you can do with it as a [Utilize](ability:common/utilize) action, one thing at a time, and the DC.\n- **Craft:** what you can make with it. See [Crafting Equipment](content:equipment/crafting-equipment).\n\nIf a tool comes in variants, each needs its own proficiency.\n\n**Proficiency:** add your Proficiency Bonus to ability checks that use the tool. If you're also proficient in a skill the check uses, you have Advantage on it. A monster is proficient with the tools in its stat block.",
  },
})

export const ArtisansToolsSection = Content.defineSection('equipment/artisans-tools', {
  parent: ToolsSection,
  content: {
    name: "Artisan's Tools",
    description: 'Each of these supports a trade and needs its own proficiency.',
  },
})

export const OtherToolsSection = Content.defineSection('equipment/other-tools', {
  parent: ToolsSection,
  content: {
    name: 'Other Tools',
  },
})

export const GamingSetsSection = Content.defineSection('equipment/gaming-sets', {
  parent: ToolsSection,
  content: {
    name: 'Gaming Sets',
    description: 'Each game needs its own proficiency.',
  },
})

export const MusicalInstrumentsSection = Content.defineSection('equipment/musical-instruments', {
  parent: ToolsSection,
  content: {
    name: 'Musical Instruments',
    description: 'Each instrument needs its own proficiency.',
  },
})

export const AdventuringGearSection = Content.defineSection('equipment/adventuring-gear', {
  parent: EquipmentSection,
  content: {
    name: 'Adventuring Gear',
    description:
      "This table lists weights and costs. The sections below it give each item's rules.\n\n| Item | Weight | Cost |\n| :--- | :--- | :--- |\n| Acid | 1 lb. | 25 GP |\n| Alchemist's Fire | 1 lb. | 50 GP |\n| Ammunition | Varies | Varies |\n| Antitoxin | — | 50 GP |\n| Arcane Focus | Varies | Varies |\n| Backpack | 5 lb. | 2 GP |\n| Ball Bearings | 2 lb. | 1 GP |\n| Barrel | 70 lb. | 2 GP |\n| Basket | 2 lb. | 4 SP |\n| Bedroll | 7 lb. | 1 GP |\n| Bell | — | 1 GP |\n| Blanket | 3 lb. | 5 SP |\n| Block and Tackle | 5 lb. | 1 GP |\n| Book | 5 lb. | 25 GP |\n| Bottle, Glass | 2 lb. | 2 GP |\n| Bucket | 2 lb. | 5 CP |\n| Caltrops | 2 lb. | 1 GP |\n| Candle | — | 1 CP |\n| Case, Crossbow Bolt | 1 lb. | 1 GP |\n| Case, Map or Scroll | 1 lb. | 1 GP |\n| Chain | 10 lb. | 5 GP |\n| Chest | 25 lb. | 5 GP |\n| Climber's Kit | 12 lb. | 25 GP |\n| Clothes, Fine | 6 lb. | 15 GP |\n| Clothes, Traveler's | 4 lb. | 2 GP |\n| Component Pouch | 2 lb. | 25 GP |\n| Costume | 4 lb. | 5 GP |\n| Crowbar | 5 lb. | 2 GP |\n| Druidic Focus | Varies | Varies |\n| Flask | 1 lb. | 2 CP |\n| Grappling Hook | 4 lb. | 2 GP |\n| Healer's Kit | 3 lb. | 5 GP |\n| Holy Symbol | Varies | Varies |\n| Holy Water | 1 lb. | 25 GP |\n| Hunting Trap | 25 lb. | 5 GP |\n| Ink | — | 10 GP |\n| Ink Pen | — | 2 CP |\n| Jug | 4 lb. | 2 CP |\n| Ladder | 25 lb. | 1 SP |\n| Lamp | 1 lb. | 5 SP |\n| Lantern, Bullseye | 2 lb. | 10 GP |\n| Lantern, Hooded | 2 lb. | 5 GP |\n| Lock | 1 lb. | 10 GP |\n| Magnifying Glass | — | 100 GP |\n| Manacles | 6 lb. | 2 GP |\n| Map | — | 1 GP |\n| Mirror | 1/2 lb. | 5 GP |\n| Net | 3 lb. | 1 GP |\n| Oil | 1 lb. | 1 SP |\n| Paper | — | 2 SP |\n| Parchment | — | 1 SP |\n| Perfume | — | 5 GP |\n| Poison, Basic | — | 100 GP |\n| Pole | 7 lb. | 5 CP |\n| Pot, Iron | 10 lb. | 2 GP |\n| Potion of Healing | 1/2 lb. | 50 GP |\n| Pouch | 1 lb. | 5 SP |\n| Quiver | 1 lb. | 1 GP |\n| Ram, Portable | 35 lb. | 4 GP |\n| Rations | 2 lb. | 5 SP |\n| Robe | 4 lb. | 1 GP |\n| Rope | 5 lb. | 1 GP |\n| Sack | 1/2 lb. | 1 CP |\n| Shovel | 5 lb. | 2 GP |\n| Signal Whistle | — | 5 CP |\n| Spell Scroll (Cantrip) | — | 30 GP |\n| Spell Scroll (Level 1) | — | 50 GP |\n| Spikes, Iron | 5 lb. | 1 GP |\n| Spyglass | 1 lb. | 1,000 GP |\n| String | — | 1 SP |\n| Tent | 20 lb. | 2 GP |\n| Tinderbox | 1 lb. | 5 SP |\n| Torch | 1 lb. | 1 CP |\n| Vial | — | 1 GP |\n| Waterskin | 5 lb. (full) | 2 SP |",
  },
})

export const AmmunitionAndItsStorageSection = Content.defineSection('equipment/ammunition-and-its-storage', {
  parent: AdventuringGearSection,
  content: {
    name: 'Ammunition and Its Storage',
    description:
      'Ammunition is sold in the amounts shown, without its container.\n\n| Type | Amount | Storage | Weight | Cost |\n| :--- | :--- | :--- | :--- | :--- |\n| Arrows | 20 | Quiver | 1 lb. | 1 GP |\n| Bolts | 20 | Case | 1½ lb. | 1 GP |\n| Bullets, Firearm | 10 | Pouch | 2 lb. | 3 GP |\n| Bullets, Sling | 20 | Pouch | 1½ lb. | 4 CP |\n| Needles | 50 | Pouch | 1 lb. | 1 GP |',
  },
})

export const ThrownItemsSection = Content.defineSection('equipment/thrown-items', {
  parent: AdventuringGearSection,
  content: {
    name: 'Thrown Items',
    description:
      "When you take the [Attack](content:playing-the-game/attack) action, you can replace one of your attacks with throwing one of these at a target you can see. The target makes a Dexterity saving throw against DC 8 + your Dexterity modifier + your Proficiency Bonus.\n\n- **Acid:** a creature or object within 20 feet takes 2d6 Acid damage on a failed save.\n- **Alchemist's Fire:** a creature or object within 20 feet takes 1d4 Fire damage and starts [Burning](content:glossary/burning) on a failed save.\n- **Holy Water:** a creature within 20 feet takes 2d8 Radiant damage on a failed save if it is a Fiend or an Undead.\n- **Net:** a creature within 15 feet has the [Restrained](condition-tag:restrained) condition on a failed save until it escapes. A Huge or larger creature succeeds automatically. As an action, the target or a creature within 5 feet of it can make a DC 10 Strength (Athletics) check to free it. Destroying the Net (AC 10; 5 HP; Immunity to Bludgeoning, Poison, and Psychic damage) also frees it.\n- **Oil:** a creature or object within 20 feet is covered in oil on a failed save. You don't need to see it. If it takes Fire damage before the oil dries after 1 minute, it takes an extra 5 Fire damage.",
  },
})

export const TrapsAndRestraintsSection = Content.defineSection('equipment/traps-and-restraints', {
  parent: AdventuringGearSection,
  content: {
    name: 'Traps and Restraints',
    description:
      "- **Ball Bearings:** as a Utilize action, spill them over a level, 10-foot-square area within 10 feet of you. A creature that enters it for the first time on a turn must succeed on a DC 10 Dexterity saving throw or have the [Prone](condition-tag:prone) condition. Recovering them takes 10 minutes.\n- **Caltrops:** as a Utilize action, spread them over a 5-foot-square area within 5 feet of you. A creature that enters it for the first time on a turn must succeed on a DC 15 Dexterity saving throw or take 1 Piercing damage and have a Speed of 0 until the start of its next turn. Recovering them takes 10 minutes.\n- **Chain:** as a Utilize action, make a DC 13 Strength (Athletics) check to wrap it around an unwilling creature within 5 feet of you that is [Grappled](condition-tag:grappled), [Incapacitated](condition-tag:incapacitated), or [Restrained](condition-tag:restrained). If its legs are bound, the creature is Restrained until it escapes. As an action, a creature can escape with a DC 18 Dexterity (Acrobatics) check or burst the Chain with a DC 20 Strength (Athletics) check.\n- **Hunting Trap:** as a Utilize action, set it, chained to an immobile object. A creature that steps on its plate must succeed on a DC 13 Dexterity saving throw or take 1d4 Piercing damage and have a Speed of 0 until the start of its next turn. Until freed, it can't move farther than the chain allows (typically 3 feet). As an action, a creature can make a DC 13 Strength (Athletics) check to free itself or another creature within its reach. Each failure deals 1 Piercing damage to the trapped creature.\n- **Lock:** comes with a key. Without it, a creature can pick the Lock using Thieves' Tools with a DC 15 Dexterity (Sleight of Hand) check.\n- **Manacles:** as a Utilize action, make a DC 13 Dexterity (Sleight of Hand) check to bind an unwilling Small or Medium creature within 5 feet of you that is Grappled, Incapacitated, or Restrained. It has Disadvantage on attack rolls while bound, and is Restrained if the Manacles are attached to something fixed in place. As an action, a creature can escape with a DC 20 Dexterity (Sleight of Hand) check or burst them with a DC 25 Strength (Athletics) check. They come with a key and can be picked like a Lock.\n- **Rope:** as a Utilize action, tie a knot with a DC 10 Dexterity (Sleight of Hand) check. You can bind an unwilling creature only if it is Grappled, Incapacitated, or Restrained. If its legs are bound, it is Restrained until it escapes, which takes an action and a DC 15 Dexterity (Acrobatics) check. A DC 20 Strength (Athletics) check bursts the Rope.",
  },
})

export const LightSourcesSection = Content.defineSection('equipment/light-sources', {
  parent: AdventuringGearSection,
  content: {
    name: 'Light Sources',
    description:
      'Lamps and lanterns burn Oil. A flask lasts 6 hours in total, and you can put out the light as a Utilize action and relight it later.\n\n| Source | Bright Light | Dim Light beyond that | Lasts |\n| :--- | :--- | :--- | :--- |\n| Candle | 5-foot radius | 5 feet | 1 hour |\n| Lamp | 15-foot radius | 30 feet | 6 hours per flask |\n| Lantern, Bullseye | 60-foot Cone | 60 feet | 6 hours per flask |\n| Lantern, Hooded | 30-foot radius | 30 feet | 6 hours per flask |\n| Torch | 20-foot radius | 20 feet | 1 hour |\n\n- **Hooded Lantern:** as a Bonus Action, lower the hood to reduce the light to Dim Light in a 5-foot radius, or raise it again.\n- **Torch:** when you take the Attack action, you can attack with it as a Simple Melee weapon that deals 1 Fire damage on a hit.\n- **Tinderbox:** lighting a Candle, Lamp, Lantern, Torch, or other exposed fuel takes a Bonus Action. Any other fire takes 1 minute.\n- **Pouring Oil:** as a Utilize action, pour a flask over a level, 5-foot-square area within 5 feet of you. If lit, it burns until the end of the turn 2 rounds later and deals 5 Fire damage to a creature that enters the area or ends its turn there. A creature takes this damage only once per turn.',
  },
})

export const PotionsPoisonsAndMedicineSection = Content.defineSection('equipment/potions-poisons-and-medicine', {
  parent: AdventuringGearSection,
  content: {
    name: 'Potions, Poisons, and Medicine',
    description:
      "- **Antitoxin:** as a Bonus Action, drink it to gain Advantage on saving throws to avoid or end the [Poisoned](condition-tag:poisoned) condition for 1 hour.\n- **Healer's Kit:** has ten uses. As a Utilize action, expend one to stabilize an [Unconscious](condition-tag:unconscious) creature with 0 Hit Points without a Wisdom (Medicine) check.\n- **Basic Poison:** as a Bonus Action, coat one weapon or up to three pieces of ammunition. A creature that takes Piercing or Slashing damage from it takes an extra 1d4 Poison damage. The poison lasts 1 minute or until its damage is dealt.\n- **Potion of Healing:** a magic item. As a Bonus Action, you can drink it or give it to another creature within 5 feet of you. The drinker regains 2d4 + 2 Hit Points.",
  },
})

export const SpellcastingGearSection = Content.defineSection('equipment/spellcasting-gear', {
  parent: AdventuringGearSection,
  content: {
    name: 'Spellcasting Gear',
    description:
      "- **Component Pouch:** holds all the free Material components of your spells, and is watertight.\n- **Arcane Focus:** a Sorcerer, Warlock, or Wizard can use it as a [Spellcasting Focus](content:glossary/spellcasting-focus).\n- **Druidic Focus:** a Druid or Ranger can use it as a Spellcasting Focus.\n- **Holy Symbol:** a Cleric or Paladin can use it as a Spellcasting Focus.\n\n| Focus | Kind | Weight | Cost |\n| :--- | :--- | :--- | :--- |\n| Crystal | Arcane | 1 lb. | 10 GP |\n| Orb | Arcane | 3 lb. | 20 GP |\n| Rod | Arcane | 2 lb. | 10 GP |\n| Staff (also a Quarterstaff) | Arcane | 4 lb. | 5 GP |\n| Wand | Arcane | 1 lb. | 10 GP |\n| Sprig of mistletoe | Druidic | — | 1 GP |\n| Wooden staff (also a Quarterstaff) | Druidic | 4 lb. | 5 GP |\n| Yew wand | Druidic | 1 lb. | 10 GP |\n| Amulet (worn or held) | Holy Symbol | 1 lb. | 5 GP |\n| Emblem (borne on fabric or a Shield) | Holy Symbol | — | 5 GP |\n| Reliquary (held) | Holy Symbol | 2 lb. | 5 GP |\n\n**Spell Scroll:** a magic item that holds a cantrip or level 1 spell. If the spell is on your class's list, you can read the scroll to cast it with its normal casting time and no Material components. The save DC is 13 and the attack bonus is +5. The scroll disintegrates when the casting is done.",
  },
})

export const ContainersSection = Content.defineSection('equipment/containers', {
  parent: AdventuringGearSection,
  content: {
    name: 'Containers',
    description:
      '| Container | Holds |\n| :--- | :--- |\n| Backpack | 30 pounds within 1 cubic foot; also works as a saddlebag |\n| Barrel | 40 gallons of liquid or 4 cubic feet of dry goods |\n| Basket | 40 pounds within 2 cubic feet |\n| Bottle, Glass | 1½ pints |\n| Bucket | Half a cubic foot |\n| Case, Crossbow Bolt | 20 Bolts |\n| Case, Map or Scroll | 10 sheets of paper or 5 of parchment |\n| Chest | 12 cubic feet |\n| Flask | 1 pint |\n| Jug | 1 gallon |\n| Pot, Iron | 1 gallon |\n| Pouch | 6 pounds within one-fifth of a cubic foot |\n| Quiver | 20 Arrows |\n| Sack | 30 pounds within 1 cubic foot |\n| Vial | 4 ounces |\n| Waterskin | 4 pints |',
  },
})

export const ExplorationGearSection = Content.defineSection('equipment/exploration-gear', {
  parent: AdventuringGearSection,
  content: {
    name: 'Exploration Gear',
    description:
      "- **Block and Tackle:** lets you hoist up to four times the weight you can normally lift.\n- **Climber's Kit:** as a Utilize action, anchor yourself. You can't fall more than 25 feet from the anchor, or move more than 25 feet from it without undoing it as a Bonus Action.\n- **Crowbar:** gives Advantage on Strength checks where leverage helps.\n- **Grappling Hook:** as a Utilize action, throw it at a catch within 50 feet of you. It holds if you succeed on a DC 13 Dexterity (Acrobatics) check. You can then climb a Rope tied to it.\n- **Iron Spikes:** a bundle of ten. As a Utilize action, hammer one into wood, earth, or similar material with a blunt object, to jam a door shut or to tie a Rope or Chain to.\n- **Ladder:** 10 feet tall. You must climb to move up or down it.\n- **Pole:** 10 feet long, for touching things up to 10 feet away. If a High or Long Jump requires a Strength (Athletics) check, vaulting with it gives you Advantage.\n- **Portable Ram:** gives a +4 bonus to the Strength check to break down a door. One other character can help, giving you Advantage.\n- **Shovel:** in 1 hour, dig a hole 5 feet on each side in soil or similar material.\n- **String:** 10 feet long. You can tie a knot in it as a Utilize action.",
  },
})

export const SignalsOpticsAndReferencesSection = Content.defineSection('equipment/signals-optics-and-references', {
  parent: AdventuringGearSection,
  content: {
    name: 'Signals, Optics, and References',
    description:
      '- **Bell:** ringing it as a Utilize action makes a sound heard up to 60 feet away.\n- **Signal Whistle:** blowing it as a Utilize action makes a sound heard up to 600 feet away.\n- **Magnifying Glass:** gives Advantage on ability checks to appraise or inspect a detailed item. In light as bright as sunlight, it can set tinder alight in about 5 minutes.\n- **Mirror:** made of steel, for peeking around corners and flashing signals.\n- **Spyglass:** magnifies what you see through it to twice its size.\n- **Book:** consulting an accurate nonfiction Book gives a +5 bonus to Intelligence (Arcana, History, Nature, or Religion) checks about its topic.\n- **Map:** consulting an accurate Map gives a +5 bonus to Wisdom (Survival) checks to find your way in the place it shows.\n- **Ink:** a 1-ounce bottle, enough for about 500 pages.\n- **Ink Pen:** writes or draws with Ink.\n- **Paper and Parchment:** a sheet of either holds about 250 handwritten words.',
  },
})

export const CampingGearAndClothingSection = Content.defineSection('equipment/camping-gear-and-clothing', {
  parent: AdventuringGearSection,
  content: {
    name: 'Camping Gear and Clothing',
    description:
      "- **Bedroll:** sleeps one Small or Medium creature, who automatically succeeds on saving throws against extreme cold.\n- **Blanket:** while wrapped in it, you have Advantage on saving throws against extreme cold.\n- **Tent:** sleeps up to two Small or Medium creatures.\n- **Rations:** food for traveling. See [Malnutrition](content:glossary/malnutrition) for the risks of not eating.\n- **Waterskin:** see [Dehydration](content:glossary/dehydration) for the risks of not drinking.\n- **Costume:** gives Advantage on ability checks to impersonate the person or kind of person it represents.\n- **Fine Clothes:** some events and places admit only people wearing these.\n- **Robe:** some events and places admit only people in a Robe with certain colors or symbols.\n- **Traveler's Clothes:** tough garments for travel in many environments.\n- **Perfume:** a 4-ounce vial. For 1 hour after applying it, you have Advantage on Charisma (Persuasion) checks to influence an [Indifferent](content:glossary/attitude) Humanoid within 5 feet of you.",
  },
})

export const EquipmentPacksSection = Content.defineSection('equipment/equipment-packs', {
  parent: AdventuringGearSection,
  content: {
    name: 'Equipment Packs',
    description:
      "| Pack | Weight | Cost | Contents |\n| :--- | :--- | :--- | :--- |\n| Burglar's Pack | 42 lb. | 16 GP | Backpack, Ball Bearings, Bell, 10 Candles, Crowbar, Hooded Lantern, 7 flasks of Oil, 5 days of Rations, Rope, Tinderbox, Waterskin |\n| Diplomat's Pack | 39 lb. | 39 GP | Chest, Fine Clothes, Ink, 5 Ink Pens, Lamp, 2 Map or Scroll Cases, 4 flasks of Oil, 5 sheets of Paper, 5 sheets of Parchment, Perfume, Tinderbox |\n| Dungeoneer's Pack | 55 lb. | 12 GP | Backpack, Caltrops, Crowbar, 2 flasks of Oil, 10 days of Rations, Rope, Tinderbox, 10 Torches, Waterskin |\n| Entertainer's Pack | 58½ lb. | 40 GP | Backpack, Bedroll, Bell, Bullseye Lantern, 3 Costumes, Mirror, 8 flasks of Oil, 9 days of Rations, Tinderbox, Waterskin |\n| Explorer's Pack | 55 lb. | 10 GP | Backpack, Bedroll, 2 flasks of Oil, 10 days of Rations, Rope, Tinderbox, 10 Torches, Waterskin |\n| Priest's Pack | 29 lb. | 33 GP | Backpack, Blanket, Holy Water, Lamp, 7 days of Rations, Robe, Tinderbox |\n| Scholar's Pack | 22 lb. | 40 GP | Backpack, Book, Ink, Ink Pen, Lamp, 10 flasks of Oil, 10 sheets of Parchment, Tinderbox |",
  },
})

export const MountsAndVehiclesSection = Content.defineSection('equipment/mounts-and-vehicles', {
  parent: EquipmentSection,
  content: {
    name: 'Mounts and Vehicles',
  },
})

export const MountsSection = Content.defineSection('equipment/mounts', {
  parent: MountsAndVehiclesSection,
  content: {
    name: 'Mounts',
    description:
      "A mount's main use is to carry gear. An animal pulling a vehicle can move up to five times its carrying capacity, including the vehicle's weight. Several animals pulling together add up their capacities.\n\n| Animal | Carrying capacity | Cost |\n| :--- | :--- | :--- |\n| Camel | 450 lb. | 50 GP |\n| Elephant | 1,320 lb. | 200 GP |\n| Horse, Draft | 540 lb. | 50 GP |\n| Horse, Riding | 480 lb. | 75 GP |\n| Mastiff | 195 lb. | 25 GP |\n| Mule | 420 lb. | 8 GP |\n| Pony | 225 lb. | 30 GP |\n| Warhorse | 540 lb. | 400 GP |",
  },
})

export const BardingSection = Content.defineSection('equipment/barding', {
  parent: MountsSection,
  content: {
    name: 'Barding',
    description: 'Any armor can be bought as barding for a mount, at four times the cost and twice the weight.',
  },
})

export const SaddlesSection = Content.defineSection('equipment/saddles', {
  parent: MountsSection,
  content: {
    name: 'Saddles',
    description:
      'A saddle includes the bit, bridle, reins, and everything else needed to use it. A Military Saddle gives Advantage on ability checks to stay mounted. You need an Exotic Saddle to ride an aquatic or flying mount.',
  },
})

export const TackAndDrawnVehiclesSection = Content.defineSection('equipment/tack-and-drawn-vehicles', {
  parent: MountsAndVehiclesSection,
  content: {
    name: 'Tack and Drawn Vehicles',
    description:
      '| Item | Weight | Cost |\n| :--- | :--- | :--- |\n| Carriage | 600 lb. | 100 GP |\n| Cart | 200 lb. | 15 GP |\n| Chariot | 100 lb. | 250 GP |\n| Feed, per day | 10 lb. | 5 CP |\n| Saddle, Exotic | 40 lb. | 60 GP |\n| Saddle, Military | 30 lb. | 20 GP |\n| Saddle, Riding | 25 lb. | 10 GP |\n| Sled | 300 lb. | 20 GP |\n| Stabling, per day | — | 5 SP |\n| Wagon | 400 lb. | 35 GP |',
  },
})

export const LargeVehiclesSection = Content.defineSection('equipment/large-vehicles', {
  parent: MountsAndVehiclesSection,
  content: {
    name: 'Large Vehicles',
    description:
      "| Ship | Speed | Crew | Passengers | Cargo (tons) | AC | HP | Damage Threshold | Cost |\n| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n| Airship | 8 mph | 10 | 20 | 1 | 13 | 300 | — | 40,000 GP |\n| Galley | 4 mph | 80 | — | 150 | 15 | 500 | 20 | 30,000 GP |\n| Keelboat | 1 mph | 1 | 6 | 1/2 | 15 | 100 | 10 | 3,000 GP |\n| Longship | 3 mph | 40 | 150 | 10 | 15 | 300 | 15 | 10,000 GP |\n| Rowboat | 1½ mph | 1 | 3 | — | 11 | 50 | — | 50 GP |\n| Sailing Ship | 2 mph | 20 | 20 | 100 | 15 | 300 | 15 | 10,000 GP |\n| Warship | 2½ mph | 60 | 60 | 200 | 15 | 500 | 20 | 25,000 GP |\n\n- **Wind:** against a strong wind, ships move at half speed. With no wind, waterborne ships can't sail and must be rowed.\n- **Keelboats and Rowboats:** used on lakes and rivers. Going downstream, add the current's speed (typically 3 mph). They can't be rowed against a significant current, but draft animals on shore can pull them. A Rowboat weighs 100 pounds and can be carried.\n- **Crew:** a ship larger than these needs at least the listed number of skilled [hirelings](content:equipment/hirelings).\n- **Passengers:** the number of Small and Medium passengers who fit in hammocks. With private accommodations, a ship carries one-fifth as many. A hammock usually costs 5 SP per day, and a small private cabin 2 GP per day.\n- **[Damage Threshold](content:glossary/damage-threshold):** listed if the vehicle has one.\n- **Repair:** while the ship is berthed, repairing 1 Hit Point takes 1 day and 20 GP. Where supplies and skilled labor are plentiful, as in a city shipyard, halve both.",
  },
})

export const ServicesSection = Content.defineSection('equipment/services', {
  parent: EquipmentSection,
  content: {
    name: 'Services',
  },
})

export const LifestyleExpensesSection = Content.defineSection('equipment/lifestyle-expenses', {
  parent: ServicesSection,
  content: {
    name: 'Lifestyle Expenses',
    description:
      "At the start of each week or month (DM's choice), choose a lifestyle and pay for it. It covers lodging, food, equipment maintenance, and other necessities. Lifestyles have no built-in consequences, but the DM can consider them when judging risks or how others see you.\n\n| Lifestyle | Cost per day | Description |\n| :--- | :--- | :--- |\n| Wretched | Free | You rely on chance and charity, and often sleep outside, exposed to danger |\n| Squalid | 1 SP | The bare minimum, with a risk of unhealthy conditions and petty crime |\n| Poor | 2 SP | Frugal |\n| Modest | 1 GP | Average |\n| Comfortable | 2 GP | Modest spending with a few luxuries |\n| Wealthy | 4 GP | The finer things in life, perhaps with servants |\n| Aristocratic | 10 GP | The best of everything, perhaps with a staff; others notice and may want a share |",
  },
})

export const FoodDrinkAndLodgingSection = Content.defineSection('equipment/food-drink-and-lodging', {
  parent: ServicesSection,
  content: {
    name: 'Food, Drink, and Lodging',
    description:
      'Your lifestyle already covers daily meals and lodging.\n\n| Quality | Inn stay per day | Meal |\n| :--- | :--- | :--- |\n| Squalid | 7 CP | 1 CP |\n| Poor | 1 SP | 2 CP |\n| Modest | 5 SP | 1 SP |\n| Comfortable | 8 SP | 2 SP |\n| Wealthy | 2 GP | 3 SP |\n| Aristocratic | 4 GP | 6 SP |\n\n| Item | Cost |\n| :--- | :--- |\n| Ale (mug) | 4 CP |\n| Bread (loaf) | 2 CP |\n| Cheese (wedge) | 1 SP |\n| Wine (bottle), common | 2 SP |\n| Wine (bottle), fine | 10 GP |',
  },
})

export const PassageAndTollsSection = Content.defineSection('equipment/passage-and-tolls', {
  parent: ServicesSection,
  content: {
    name: 'Passage and Tolls',
    description:
      "Hired drivers and crews charge these rates, plus tolls and other expenses.\n\n| Service | Cost |\n| :--- | :--- |\n| Coach ride between towns | 3 CP per mile |\n| Coach ride within a city | 1 CP per mile |\n| Road or gate toll | 1 CP |\n| Ship's passage | 1 SP per mile |",
  },
})

export const HirelingsSection = Content.defineSection('equipment/hirelings', {
  parent: ServicesSection,
  content: {
    name: 'Hirelings',
    description:
      'Skilled hirelings do work that involves a weapon, tool, or skill proficiency, such as mercenaries, artisans, and scribes. The listed pay is a minimum. Untrained hirelings, such as laborers and porters, do work that needs none.\n\n| Service | Cost |\n| :--- | :--- |\n| Skilled hireling | 2 GP per day |\n| Untrained hireling | 2 SP per day |\n| Messenger | 2 CP per mile |',
  },
})

export const SpellcastingServicesSection = Content.defineSection('equipment/spellcasting-services', {
  parent: ServicesSection,
  content: {
    name: 'Spellcasting Services',
    description:
      "Most settlements have someone willing to cast spells for pay. Add the cost of any expensive components. The higher the spell's level, the harder it is to find a caster.\n\n| Spell level | Availability | Cost |\n| :--- | :--- | :--- |\n| Cantrip | Village, town, or city | 30 GP |\n| 1 | Village, town, or city | 50 GP |\n| 2 | Village, town, or city | 200 GP |\n| 3 | Town or city only | 300 GP |\n| 4–5 | Town or city only | 2,000 GP |\n| 6–8 | City only | 20,000 GP |\n| 9 | City only | 100,000 GP |",
  },
})

export const MagicItemsSection = Content.defineSection('equipment/magic-items', {
  parent: EquipmentSection,
  content: {
    name: 'Magic Items',
    description: 'Adventurers may find magic items along the way, as the DM decides.',
  },
})

export const IdentifyingAMagicItemSection = Content.defineSection('equipment/identifying-a-magic-item', {
  parent: MagicItemsSection,
  content: {
    name: 'Identifying a Magic Item',
    description:
      'Handling a magic item is enough to sense that it is extraordinary, but not what it does. You can learn its properties in these ways:\n\n- **Identify:** the [Identify](ability:spell/identify) spell is the fastest way.\n- **A Short Rest:** focus on one item, in physical contact with it, throughout a Short Rest. At the end, you learn its properties and how to use them, but not any curse on it.\n- **Clues and experiments:** an item may carry a hint, such as an inscribed command word, and wearing or trying it can suggest more. A small taste of a potion is enough to tell what it does.',
  },
})

export const AttunementSection = Content.defineSection('equipment/attunement', {
  parent: MagicItemsSection,
  content: {
    name: 'Attunement',
    description:
      "Some items need a bond, called Attunement, before their magic works for you. Without it, you gain only the item's nonmagical benefits unless its description says otherwise.\n\n- **Attuning:** spend a Short Rest focused on the item, in physical contact with it. It can't be the same rest you used to learn its properties. If the rest is interrupted, the attempt fails.\n- **Limit:** you can be attuned to at most three items, and never to more than one copy of the same item. To attune to a fourth, you must first end your Attunement to another.\n- **Ending it:** Attunement ends if you no longer meet its prerequisites, if the item has been more than 100 feet away for at least 24 hours, if you die, or if another creature attunes to the item. You can also end it by spending another Short Rest focused on the item, unless it is cursed.",
  },
})

export const WearingAndWieldingItemsSection = Content.defineSection('equipment/wearing-and-wielding-items', {
  parent: MagicItemsSection,
  content: {
    name: 'Wearing and Wielding Items',
    description:
      "An item must be worn or held as intended: boots on the feet, a ring on a finger, a weapon in hand. Magic items meant to be worn usually fit anyone, whatever their size or build.\n\n- **Several of a kind:** you normally can't wear more than one of each of these: footwear, gloves or gauntlets, bracers, armor, headwear, and cloak. The DM can make exceptions.\n- **Pairs:** items that come in pairs, such as boots and gloves, work only if you wear both of the same pair.",
  },
})

export const CraftingEquipmentSection = Content.defineSection('equipment/crafting-equipment', {
  parent: EquipmentSection,
  content: {
    name: 'Crafting Equipment',
    description: 'Characters can make nonmagical items, Potions of Healing, and Spell Scrolls.',
  },
})

export const CraftingNonmagicalItemsSection = Content.defineSection('equipment/crafting-nonmagical-items', {
  parent: CraftingEquipmentSection,
  content: {
    name: 'Crafting Nonmagical Items',
    description:
      "You can use the finished item or sell it at its normal price. You need:\n\n- **Tools:** the required tool, and proficiency with it. Each tool's description lists what it can craft, and the DM decides for other items. Anyone who helps must be proficient too.\n- **Raw materials** worth half the item's cost (round down). The DM decides whether they are available.\n- **Time:** one day of 8 hours for every 10 GP of the item's cost (round up). The days don't need to be consecutive. Divide the time by the number of characters working together, normally no more than two.",
  },
})

export const BrewingPotionsOfHealingSection = Content.defineSection('equipment/brewing-potions-of-healing', {
  parent: CraftingEquipmentSection,
  content: {
    name: 'Brewing Potions of Healing',
    description:
      'With proficiency in the [Herbalism Kit](trait:tool/herbalism-kit), you can use the kit and 25 GP of raw materials to make one Potion of Healing in 1 day of 8 hours.',
  },
})

export const ScribingSpellScrollsSection = Content.defineSection('equipment/scribing-spell-scrolls', {
  parent: CraftingEquipmentSection,
  content: {
    name: 'Scribing Spell Scrolls',
    description:
      "To scribe a scroll, you need:\n\n- proficiency in the Arcana skill or with [Calligrapher's Supplies](trait:artisans-tools/calligraphers-supplies)\n- the spell prepared on each day you work\n- any Material components of the spell at hand, which are used up, if the spell consumes them, only when you finish\n\nEach day is 8 hours of work, and the days don't need to be consecutive. The scroll uses your spell save DC and spell attack bonus. A cantrip on it works as if the caster were your level.\n\n| Spell level | Time | Cost |\n| :--- | :--- | :--- |\n| Cantrip | 1 day | 15 GP |\n| 1 | 1 day | 25 GP |\n| 2 | 3 days | 100 GP |\n| 3 | 5 days | 150 GP |\n| 4 | 10 days | 1,000 GP |\n| 5 | 25 days | 1,500 GP |\n| 6 | 40 days | 10,000 GP |\n| 7 | 50 days | 12,500 GP |\n| 8 | 60 days | 15,000 GP |\n| 9 | 120 days | 50,000 GP |",
  },
})

export const EquipmentContent: Array<ContentSection> = [
  EquipmentSection,
  CoinsSection,
  SellingEquipmentSection,
  WeaponsSection,
  WeaponPropertiesSection,
  Content.linkEntity(WeaponPropertiesSection, Weapons.Ammunition),
  Content.linkEntity(WeaponPropertiesSection, Weapons.Finesse),
  Content.linkEntity(WeaponPropertiesSection, Weapons.Heavy),
  Content.linkEntity(WeaponPropertiesSection, Weapons.Light),
  Content.linkEntity(WeaponPropertiesSection, Weapons.Loading),
  Content.linkEntity(WeaponPropertiesSection, Weapons.Reach),
  Content.linkEntity(WeaponPropertiesSection, Weapons.Thrown),
  Content.linkEntity(WeaponPropertiesSection, Weapons.TwoHanded),
  Content.linkEntity(WeaponPropertiesSection, Weapons.Versatile),
  MasteryPropertiesSection,
  WeaponPricesSection,
  SimpleMeleeWeaponsSection,
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.Club),
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.Dagger),
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.Greatclub),
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.Handaxe),
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.Javelin),
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.LightHammer),
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.Mace),
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.Quarterstaff),
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.Sickle),
  Content.linkEntity(SimpleMeleeWeaponsSection, Weapons.Spear),
  SimpleRangedWeaponsSection,
  Content.linkEntity(SimpleRangedWeaponsSection, Weapons.Dart),
  Content.linkEntity(SimpleRangedWeaponsSection, Weapons.LightCrossbow),
  Content.linkEntity(SimpleRangedWeaponsSection, Weapons.Shortbow),
  Content.linkEntity(SimpleRangedWeaponsSection, Weapons.Sling),
  MartialMeleeWeaponsSection,
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Battleaxe),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Flail),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Glaive),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Greataxe),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Greatsword),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Halberd),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Lance),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Longsword),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Maul),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Morningstar),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Pike),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Rapier),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Scimitar),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Shortsword),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Trident),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Warhammer),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.WarPick),
  Content.linkEntity(MartialMeleeWeaponsSection, Weapons.Whip),
  MartialRangedWeaponsSection,
  Content.linkEntity(MartialRangedWeaponsSection, Weapons.Blowgun),
  Content.linkEntity(MartialRangedWeaponsSection, Weapons.HandCrossbow),
  Content.linkEntity(MartialRangedWeaponsSection, Weapons.HeavyCrossbow),
  Content.linkEntity(MartialRangedWeaponsSection, Weapons.Longbow),
  Content.linkEntity(MartialRangedWeaponsSection, Weapons.Musket),
  Content.linkEntity(MartialRangedWeaponsSection, Weapons.Pistol),
  ArmorSection,
  ArmorTrainingSection,
  LightArmorSection,
  Content.linkEntity(LightArmorSection, Armors.PaddedArmor),
  Content.linkEntity(LightArmorSection, Armors.LeatherArmor),
  Content.linkEntity(LightArmorSection, Armors.StuddedLeatherArmor),
  MediumArmorSection,
  Content.linkEntity(MediumArmorSection, Armors.HideArmor),
  Content.linkEntity(MediumArmorSection, Armors.ChainShirt),
  Content.linkEntity(MediumArmorSection, Armors.ScaleMail),
  Content.linkEntity(MediumArmorSection, Armors.Breastplate),
  Content.linkEntity(MediumArmorSection, Armors.HalfPlateArmor),
  HeavyArmorSection,
  Content.linkEntity(HeavyArmorSection, Armors.RingMail),
  Content.linkEntity(HeavyArmorSection, Armors.ChainMail),
  Content.linkEntity(HeavyArmorSection, Armors.SplintArmor),
  Content.linkEntity(HeavyArmorSection, Armors.PlateArmor),
  ShieldsSection,
  Content.linkEntity(ShieldsSection, Armors.Shield),
  VariantEquipmentSizesSection,
  ToolsSection,
  ArtisansToolsSection,
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.AlchemistsSupplies),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.BrewersSupplies),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.CalligraphersSupplies),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.CarpentersTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.CartographersTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.CobblersTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.CooksUtensils),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.GlassblowersTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.JewelersTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.LeatherworkersTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.MasonsTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.PaintersSupplies),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.PottersTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.SmithsTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.TinkersTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.WeaversTools),
  Content.linkEntity(ArtisansToolsSection, ArtisansTools.WoodcarversTools),
  OtherToolsSection,
  Content.linkEntity(OtherToolsSection, Tools.DisguiseKit),
  Content.linkEntity(OtherToolsSection, Tools.ForgeryKit),
  Content.linkEntity(OtherToolsSection, Tools.HerbalismKit),
  Content.linkEntity(OtherToolsSection, Tools.NavigatorsTools),
  Content.linkEntity(OtherToolsSection, Tools.PoisonersKit),
  Content.linkEntity(OtherToolsSection, Tools.ThievesTools),
  GamingSetsSection,
  Content.linkEntity(GamingSetsSection, Tools.DiceSet),
  Content.linkEntity(GamingSetsSection, Tools.DragonchessSet),
  Content.linkEntity(GamingSetsSection, Tools.PlayingCards),
  Content.linkEntity(GamingSetsSection, Tools.ThreeDragonAnteSet),
  MusicalInstrumentsSection,
  Content.linkEntity(MusicalInstrumentsSection, Tools.Bagpipes),
  Content.linkEntity(MusicalInstrumentsSection, Tools.Drum),
  Content.linkEntity(MusicalInstrumentsSection, Tools.Dulcimer),
  Content.linkEntity(MusicalInstrumentsSection, Tools.Flute),
  Content.linkEntity(MusicalInstrumentsSection, Tools.Horn),
  Content.linkEntity(MusicalInstrumentsSection, Tools.Lute),
  Content.linkEntity(MusicalInstrumentsSection, Tools.Lyre),
  Content.linkEntity(MusicalInstrumentsSection, Tools.PanFlute),
  Content.linkEntity(MusicalInstrumentsSection, Tools.Shawm),
  Content.linkEntity(MusicalInstrumentsSection, Tools.Viol),
  AdventuringGearSection,
  AmmunitionAndItsStorageSection,
  ThrownItemsSection,
  TrapsAndRestraintsSection,
  LightSourcesSection,
  PotionsPoisonsAndMedicineSection,
  SpellcastingGearSection,
  ContainersSection,
  ExplorationGearSection,
  SignalsOpticsAndReferencesSection,
  CampingGearAndClothingSection,
  EquipmentPacksSection,
  MountsAndVehiclesSection,
  MountsSection,
  BardingSection,
  SaddlesSection,
  TackAndDrawnVehiclesSection,
  LargeVehiclesSection,
  ServicesSection,
  LifestyleExpensesSection,
  FoodDrinkAndLodgingSection,
  PassageAndTollsSection,
  HirelingsSection,
  SpellcastingServicesSection,
  MagicItemsSection,
  IdentifyingAMagicItemSection,
  AttunementSection,
  WearingAndWieldingItemsSection,
  CraftingEquipmentSection,
  CraftingNonmagicalItemsSection,
  BrewingPotionsOfHealingSection,
  ScribingSpellScrollsSection,
]
