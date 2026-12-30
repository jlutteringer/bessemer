import { Abilities, ActionDurations, Actions, CharacterEffects, Creatures, Loadout, Tags, Traits } from '@simulacrum/ruleset'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { ResourceCostProps } from '@simulacrum/ruleset/resource-pool'
import { RulesetEntity } from '@simulacrum/ruleset/ruleset-entity'
import { GameTimeUnit, RelativeAmount } from '@simulacrum/ruleset/types'
import * as ActionEconomy from '@simulacrum/ruleset-dnd5e/action-economy'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Construct } from '@simulacrum/ruleset-dnd5e/creature-type'
import { MusicalInstrument } from '@simulacrum/ruleset-dnd5e/tag/tool'

const { ArmorClass, Charisma, Constitution, Dexterity, HitPoints, Intelligence, MovementSpeed, Strength, Wisdom } = PlayerCharacteristics

/** Nothing grants slots of this type yet, so the items stay off character sheets until the ruleset or its extension does. */
export const GearLoadout = Loadout.defineLoadoutType('gear', { name: 'Gear' })

export const Gear = Tags.defineAbilityTag('gear', { name: 'Gear' })

export const WondrousItem = Tags.defineAbilityTag('gear/wondrous-item', { name: 'Wondrous Item' })

export const Ring = Tags.defineAbilityTag('gear/ring', { name: 'Ring' })

export const Common = Tags.defineAbilityTag('gear/common', { name: 'Common' })

export const Uncommon = Tags.defineAbilityTag('gear/uncommon', { name: 'Uncommon' })

export const Rare = Tags.defineAbilityTag('gear/rare', { name: 'Rare' })

export const Mount = Tags.defineAbilityTag('gear/mount', { name: 'Mount or Other Animal' })

export const Vehicle = Tags.defineAbilityTag('gear/vehicle', { name: 'Vehicle' })

export const TravelService = Tags.defineAbilityTag('gear/travel-service', { name: 'Travel Service' })

const actionCost: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.Actions }]

const bonusActionCost: Array<ResourceCostProps> = [{ cost: 1, resource: ActionEconomy.BonusActions }]

// ---------------------------------------------------------------------------------------------------------------------
// Adventuring gear

export const AdventurersRing = Abilities.defineAbility('gear/adventurers-ring', {
  effects: [
    CharacterEffects.descriptive(
      'While its cover is open, the ring produces a flame that creates no heat and consumes no fuel. It sheds Bright Light in a 20-foot radius and Dim Light for another 20 feet.'
    ),
  ],
  costs: bonusActionCost,
  actions: [
    Actions.action({
      name: 'Open or Close the Cover',
      class: ActionClass.Action,
    }),
  ],
  name: "Adventurer's Ring",
  description: '**Cost:** 250 GP',
  tags: [Gear, Ring, Common],
  loadout: GearLoadout,
})

export const BrightFungalCloak = Abilities.defineAbility('gear/bright-fungal-cloak', {
  effects: [
    CharacterEffects.descriptive('While unfurled, the cloak you wear sheds Bright Light in a 5-foot radius and Dim Light for another 5 feet.'),
  ],
  costs: bonusActionCost,
  actions: [
    Actions.action({
      name: 'Furl or Unfurl',
      class: ActionClass.Action,
    }),
  ],
  name: 'Bright Fungal Cloak',
  description:
    "**Cost:** 25 GP · **Weight:** 4 lb.\n\nOne pound of edible fungus is sewn into it. Once all of it has been eaten, the item becomes a mundane set of Traveler's Clothes.",
  tags: [Gear],
  loadout: GearLoadout,
})

export const DesertClothing = Abilities.defineAbility('gear/desert-clothing', {
  effects: [
    CharacterEffects.descriptive(
      "While you wear it and aren't wearing Medium or Heavy armor, you automatically succeed on saving throws against the effects of extreme heat."
    ),
  ],
  name: 'Desert Clothing',
  description: '**Cost:** 10 GP · **Weight:** 4 lb.',
  tags: [Gear],
  loadout: GearLoadout,
})

export const DevilMask = Abilities.defineAbility('gear/devil-mask', {
  effects: [
    CharacterEffects.descriptive(
      'While you wear it, other creatures have Disadvantage on Intelligence (Investigation) and Wisdom (Insight) checks to discern your true identity or intentions.'
    ),
  ],
  name: 'Devil Mask',
  description: '**Cost:** 25 GP',
  tags: [Gear],
  loadout: GearLoadout,
})

export const GarbOfLightAndShadow = Abilities.defineAbility('gear/garb-of-light-and-shadow', {
  effects: [
    CharacterEffects.descriptive('While you wear it, you have Advantage on ability checks to influence Fey associated with that Domain of Delight.'),
  ],
  name: 'Garb of Light and Shadow',
  description:
    '**Cost:** 50 GP · **Weight:** 6 lb.\n\nEach outfit suits the Fey of one Domain of Delight, such as the Gloaming Court or the Summer Court.',
  tags: [Gear],
  loadout: GearLoadout,
})

export const GenieRobe = Abilities.defineAbility('gear/genie-robe', {
  effects: [
    CharacterEffects.descriptive('While you wear it, you have Advantage on ability checks to influence Elementals associated with that plane.'),
  ],
  name: 'Genie Robe',
  description: '**Cost:** 50 GP · **Weight:** 6 lb.\n\nEach robe suits the Elementals of one Elemental Plane: Air, Earth, Fire, or Water.',
  tags: [Gear],
  loadout: GearLoadout,
})

export const LockingSpellbook = Abilities.defineAbility('gear/locking-spellbook', {
  name: 'Locking Spellbook',
  description:
    "**Cost:** 35 GP · **Weight:** 3 lb.\n\nThis 100-page tome can be used as a Spellbook. It has a lock and comes with the key. As a Utilize action, a creature can try to pick the lock with Thieves' Tools, which takes a successful **DC 15** Dexterity (Sleight of Hand) check.",
  tags: [Gear],
  loadout: GearLoadout,
})

export const MonsterCamouflage = Abilities.defineAbility('gear/monster-camouflage', {
  name: 'Monster Camouflage',
  description:
    "**Cost:** 50 GP · **Weight:** 6 lb.\n\nThis suit looks like a Beast or Monstrosity, such as an owlbear. To see through the disguise, a creature must take the Study action to inspect you and succeed on a **DC 10** Intelligence (Investigation or Nature) check. It has Advantage on the check while within 30 feet of you, and automatically succeeds if you do anything that monster couldn't do.",
  tags: [Gear],
  loadout: GearLoadout,
})

export const ProstheticLimb = Abilities.defineAbility('gear/prosthetic-limb', {
  name: 'Prosthetic Limb',
  description: "**Cost:** free\n\nAurora's Emporium gives one to anyone who needs it. Its rules are in the Dungeon Master's Guide.",
  tags: [Gear],
  loadout: GearLoadout,
})

export const WarmFungalClothing = Abilities.defineAbility('gear/warm-fungal-clothing', {
  effects: [CharacterEffects.descriptive('While you wear it, you automatically succeed on saving throws against the effects of extreme cold.')],
  name: 'Warm Fungal Clothing',
  description:
    "**Cost:** 15 GP · **Weight:** 4 lb.\n\nOne pound of edible fungus is sewn into it. Once all of it has been eaten, the item becomes a mundane set of Traveler's Clothes.",
  tags: [Gear],
  loadout: GearLoadout,
})

export const Windskiff = Abilities.defineAbility('gear/windskiff', {
  resource: {
    size: 3,
    refresh: [
      {
        period: GameTimeUnit.Day,
        amount: RelativeAmount.All,
      },
    ],
  },
  costs: [
    ...actionCost,
    {
      cost: 1,
    },
  ],
  actions: [
    Actions.action({
      name: 'Transform',
      class: ActionClass.Action,
      requirement: "You're holding the jewelry.",
      effects: [
        Actions.descriptive(
          'It becomes a sail-powered vehicle for 1 hour, or until you use its command word (no action required), and then reverts to jewelry.'
        ),
        Actions.conjure({
          range: 5,
          duration: ActionDurations.hours(1),
          creature: Creatures.buildCreatureRecord({
            name: 'the Windskiff',
            characteristics: {
              [ArmorClass.id]: 12,
              [HitPoints.id]: 30,
              [MovementSpeed.id]: 40,
            },
            effects: [
              CharacterEffects.descriptive(
                'It is a Medium object, roughly the size and shape of a household door with a 10-foot-tall sail extending from one side.'
              ),
              CharacterEffects.descriptive(
                'It hovers a few inches above whatever surface it is on and can glide, moving 5 feet horizontally for every 1 foot it descends in the air. It and its riders take no damage from falling.'
              ),
            ],
          }),
        }),
      ],
    }),
  ],
  name: 'Windskiff',
  description: '**Cost:** 4,000 GP\n\nThis small piece of jewelry has 3 charges and regains all of them daily at dawn.',
  tags: [Gear, WondrousItem, Rare],
  loadout: GearLoadout,
})

export const WinterCamouflage = Abilities.defineAbility('gear/winter-camouflage', {
  effects: [CharacterEffects.descriptive('While you wear it in an appropriate environment, you have Advantage on Dexterity (Stealth) checks.')],
  name: 'Winter Camouflage',
  description: '**Cost:** 50 GP · **Weight:** 4 lb.',
  tags: [Gear],
  loadout: GearLoadout,
})

// ---------------------------------------------------------------------------------------------------------------------
// Mechanical Wonders

export const DomesticWonder = Abilities.defineAbility('gear/domestic-wonder', {
  actions: [
    Actions.action({
      name: 'Wind the Wonder',
      description: 'You take the Utilize action on each of your turns while winding it.',
      class: ActionClass.Activity,
      annotation: '1 minute',
      effects: [
        Actions.conjure({
          range: 5,
          duration: ActionDurations.days(10),
          creature: Creatures.buildCreatureRecord({
            name: 'the domestic wonder',
            tags: [Construct],
            characteristics: {
              [ArmorClass.id]: 9,
              [HitPoints.id]: 5,
              [MovementSpeed.id]: 30,
              [Strength.id]: 13,
              [Dexterity.id]: 8,
              [Constitution.id]: 13,
              [Intelligence.id]: 3,
              [Wisdom.id]: 8,
              [Charisma.id]: 1,
            },
            effects: [
              CharacterEffects.descriptive(
                "It is Medium and has Immunity to Poison damage and the Exhaustion and Poisoned conditions, Passive Perception 9, and a Proficiency Bonus of +2. It understands Common but can't speak."
              ),
              CharacterEffects.descriptive(
                'Mechanical Determination: if damage reduces it to 0 Hit Points, it makes a Constitution saving throw (DC 5 plus the damage taken), unless the damage is Lightning or from a Critical Hit. On a success, it drops to 1 Hit Point instead.'
              ),
              CharacterEffects.descriptive(
                'Wind-Up Operation: it is Unconscious until another creature winds it. It operates for 10 days, or until a creature touches it with its key as a Utilize action to deactivate it, and is then Unconscious until wound again.'
              ),
            ],
          }),
        }),
      ],
    }),
  ],
  name: 'Mechanical Wonder (Domestic)',
  description:
    '**Cost:** 400 GP\n\nA two-legged machine that helps with household duties. It lies dormant until wound with the handheld key unique to it.\n\nIt is an ally to you and your allies. In combat it shares your Initiative count and acts right after you. It obeys your verbal commands (no action required); without any, it takes the Dodge action and moves only to avoid danger. It is destroyed when it drops to 0 Hit Points.',
  tags: [Gear, WondrousItem, Uncommon],
  loadout: GearLoadout,
})

// ---------------------------------------------------------------------------------------------------------------------
// Mounts and other animals

export const AxeBeak = Abilities.defineAbility('gear/axe-beak', {
  name: 'Axe Beak',
  description:
    '**Cost:** 50 GP · **Carrying Capacity:** 210 lb.\n\nA team of axe beaks can pull a sled. It uses the Axe Beak stat block in the Monster Manual.',
  tags: [Gear, Mount],
  loadout: GearLoadout,
})

export const FlyingSnake = Abilities.defineAbility('gear/flying-snake', {
  name: 'Flying Snake',
  description:
    '**Cost:** 25 GP · **Carrying Capacity:** 60 lb.\n\nA venomous but domesticated pet, trained to deliver messages. It uses the Flying Snake stat block in the Monster Manual.',
  tags: [Gear, Mount],
  loadout: GearLoadout,
})

export const SledDog = Abilities.defineAbility('gear/sled-dog', {
  name: 'Sled Dog',
  description:
    '**Cost:** 50 GP · **Carrying Capacity:** 210 lb.\n\nA sled dog that pulls a sled alone must take a Short Rest after pulling it for 1 hour, or it gains 1 Exhaustion level. It uses the Wolf stat block in the Monster Manual.',
  tags: [Gear, Mount],
  loadout: GearLoadout,
})

// ---------------------------------------------------------------------------------------------------------------------
// Travel and vehicles

export const BlackCoachRide = Abilities.defineAbility('gear/black-coach-ride', {
  costs: actionCost,
  actions: [
    Actions.action({
      name: 'Turn the Combination Dial',
      class: ActionClass.Action,
      requirement: "You're inside a black coach.",
      description:
        "You take the Magic action to enter another black coach's sigil sequence. All creatures inside teleport to that coach, unless it is occupied, in which case the teleport fails and the action is wasted. If you enter a random sequence instead, they teleport to a random coach of the fleet.",
    }),
  ],
  name: "Black Coach Ride (Baldur's Gate)",
  description: '**Cost:** 1 GP per trip\n\nEach of these magical Carriages is keyed to a unique sigil sequence.',
  tags: [Gear, TravelService],
  loadout: GearLoadout,
})

export const SledServices = Abilities.defineAbility('gear/sled-services', {
  name: 'Sled Services',
  description:
    '**Cost:** 4 GP per day\n\nA sled with a driver (a Scout) and a team of six Axe Beaks or sled dogs (Wolves), whose stat blocks are in the Monster Manual. Food is included. Contracts are per journey, paid half in advance and half on arrival.',
  tags: [Gear, TravelService],
  loadout: GearLoadout,
})

export const CoveredWagon = Abilities.defineAbility('gear/covered-wagon', {
  name: 'Covered Wagon',
  description: '**Cost:** 250 GP · **Weight:** 1,300 lb.\n\nA Wagon covered by durable canvas. A creature riding inside has Three-Quarters Cover.',
  tags: [Gear, Vehicle],
  loadout: GearLoadout,
})

// ---------------------------------------------------------------------------------------------------------------------
// Musical Instruments

export const Bandore = Traits.defineTrait('musical-instrument/bandore', {
  name: 'Bandore',
  description:
    '**Ability:** Charisma · **Cost:** 65 GP · **Weight:** 3 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Cittern = Traits.defineTrait('musical-instrument/cittern', {
  name: 'Cittern',
  description:
    '**Ability:** Charisma · **Cost:** 65 GP · **Weight:** 2 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const Yarting = Traits.defineTrait('musical-instrument/yarting', {
  name: 'Yarting',
  description:
    '**Ability:** Charisma · **Cost:** 40 GP · **Weight:** 2 lb.\n\n**Utilize:** Play a tune you know (DC 10) or improvise a song (DC 15).',
  tags: [MusicalInstrument],
  effects: [],
})

export const AllFaerunEquipmentEntities: Array<RulesetEntity> = [
  GearLoadout,
  Gear,
  WondrousItem,
  Ring,
  Common,
  Uncommon,
  Rare,
  Mount,
  Vehicle,
  TravelService,
  AdventurersRing,
  BrightFungalCloak,
  DesertClothing,
  DevilMask,
  GarbOfLightAndShadow,
  GenieRobe,
  LockingSpellbook,
  MonsterCamouflage,
  ProstheticLimb,
  WarmFungalClothing,
  Windskiff,
  WinterCamouflage,
  DomesticWonder,
  AxeBeak,
  FlyingSnake,
  SledDog,
  BlackCoachRide,
  SledServices,
  CoveredWagon,
  Bandore,
  Cittern,
  Yarting,
]
