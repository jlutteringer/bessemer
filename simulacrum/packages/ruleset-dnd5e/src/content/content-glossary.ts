import { Content } from '@simulacrum/ruleset'
import { ContentSection } from '@simulacrum/ruleset/content'
import { HitPointDice } from '@simulacrum/ruleset-dnd5e/common'
import {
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
} from '@simulacrum/ruleset-dnd5e/condition'

export const RulesGlossarySection = Content.defineSection('glossary', {
  content: {
    name: 'Rules Glossary',
    description:
      'Definitions of rules terms, grouped by subject. "You" means the creature or object a rule applies to at the moment. Terms that another chapter explains in full are listed at the end, under [Terms Defined Elsewhere](content:glossary/terms-defined-elsewhere).',
  },
})

export const ConditionsSection = Content.defineSection('glossary/conditions', {
  parent: RulesGlossarySection,
  content: {
    name: 'Conditions',
    description:
      "A condition is a temporary state that lasts until its duration ends or something counters it. A condition doesn't stack with itself, except for Exhaustion. See [Conditions in Play](content:playing-the-game/conditions-in-play).",
  },
})

export const AreasOfEffectSection = Content.defineSection('glossary/areas-of-effect', {
  parent: RulesGlossarySection,
  content: {
    name: 'Areas of Effect',
    description:
      "Many spells and features cover an area with one of the shapes below, which starts from a point of origin.\n\n- **Blocked lines:** a location isn't in the area if every straight line to it from the point of origin is blocked. Only Total Cover blocks a line.\n- **Unseen points:** if you place the point of origin somewhere you can't see and an obstruction, such as a wall, lies between you and it, the point appears on the near side of the obstruction.",
  },
})

export const ConeSection = Content.defineSection('glossary/cone', {
  parent: AreasOfEffectSection,
  content: {
    name: 'Cone',
    description:
      "Extends in straight lines from its point of origin in a direction its creator chooses. At any distance from the point of origin, it is as wide as that distance. The effect gives its maximum length. The point of origin isn't included unless the creator decides otherwise.",
  },
})

export const CubeSection = Content.defineSection('glossary/cube', {
  parent: AreasOfEffectSection,
  content: {
    name: 'Cube',
    description:
      "Extends in straight lines from a point of origin anywhere on one of its faces. The effect gives the length of each side. The point of origin isn't included unless the creator decides otherwise.",
  },
})

export const CylinderSection = Content.defineSection('glossary/cylinder', {
  parent: AreasOfEffectSection,
  content: {
    name: 'Cylinder',
    description:
      'Extends in straight lines from a point of origin at the center of its circular top or bottom. The effect gives the radius of the base and the height. The point of origin is included.',
  },
})

export const EmanationSection = Content.defineSection('glossary/emanation', {
  parent: AreasOfEffectSection,
  content: {
    name: 'Emanation',
    description:
      "Extends in straight lines from a creature or object in all directions, for the distance the effect gives. It moves with its origin unless the effect is instantaneous or stationary. The origin isn't included unless the creator decides otherwise.",
  },
})

export const LineSection = Content.defineSection('glossary/line', {
  parent: AreasOfEffectSection,
  content: {
    name: 'Line',
    description:
      "Extends from its point of origin in a straight path. The effect gives its length and width. The point of origin isn't included unless the creator decides otherwise.",
  },
})

export const SphereSection = Content.defineSection('glossary/sphere', {
  parent: AreasOfEffectSection,
  content: {
    name: 'Sphere',
    description:
      'Extends in straight lines from its point of origin in all directions. The effect gives its radius. The point of origin is included.',
  },
})

export const AttitudeSection = Content.defineSection('glossary/attitude', {
  parent: RulesGlossarySection,
  content: {
    name: 'Attitude',
    description:
      'A monster starts out with one of three attitudes toward a player character. The attitude matters when you use the [Influence](ability:common/influence) action.\n\n- **Friendly:** it views you favorably. You have Advantage on ability checks to influence it.\n- **Indifferent:** it has no desire to help or hinder you. This is the default for monsters.\n- **Hostile:** it views you unfavorably. You have Disadvantage on ability checks to influence it.',
  },
})

export const HazardsSection = Content.defineSection('glossary/hazards', {
  parent: RulesGlossarySection,
  content: {
    name: 'Hazards',
    description: 'A hazard is a danger in the environment.',
  },
})

export const BurningSection = Content.defineSection('glossary/burning', {
  parent: HazardsSection,
  content: {
    name: 'Burning',
    description:
      'A burning creature or object takes 1d4 Fire damage at the start of each of its turns. As an action, you can put out fire on yourself by giving yourself the [Prone](condition-tag:prone) condition and rolling on the ground. Dousing, submerging, or suffocating the fire also ends it.',
  },
})

export const DehydrationSection = Content.defineSection('glossary/dehydration', {
  parent: HazardsSection,
  content: {
    name: 'Dehydration',
    description:
      "A creature that drinks less than half the water it needs in a day gains 1 [Exhaustion](condition-tag:exhaustion) level at the end of the day. That Exhaustion can't be removed until the creature drinks a full day's water.\n\n| Size | Water per day |\n| :--- | :--- |\n| Tiny | 1/4 gallon |\n| Small or Medium | 1 gallon |\n| Large | 4 gallons |\n| Huge | 16 gallons |\n| Gargantuan | 64 gallons |",
  },
})

export const FallingSection = Content.defineSection('glossary/falling', {
  parent: HazardsSection,
  content: {
    name: 'Falling',
    description:
      'A creature takes 1d6 Bludgeoning damage at the end of a fall for every 10 feet it fell, to a maximum of 20d6. It lands [Prone](condition-tag:prone) unless it avoids all the damage.\n\nWhen falling into water or another liquid, a creature can take a Reaction to make a DC 15 Strength (Athletics) or Dexterity (Acrobatics) check and hit the surface head or feet first. A success halves the damage.',
  },
})

export const MalnutritionSection = Content.defineSection('glossary/malnutrition', {
  parent: HazardsSection,
  content: {
    name: 'Malnutrition',
    description:
      "A creature that eats, but less than half the food it needs in a day, must succeed on a DC 10 Constitution saving throw or gain 1 [Exhaustion](condition-tag:exhaustion) level at the end of the day. A creature that eats nothing for 5 days gains 1 level at the end of the fifth day, and another at the end of each further day without food. This Exhaustion can't be removed until the creature eats a full day's food.\n\n| Size | Food per day |\n| :--- | :--- |\n| Tiny | 1/4 pound |\n| Small or Medium | 1 pound |\n| Large | 4 pounds |\n| Huge | 16 pounds |\n| Gargantuan | 64 pounds |",
  },
})

export const SuffocationSection = Content.defineSection('glossary/suffocation', {
  parent: HazardsSection,
  content: {
    name: 'Suffocation',
    description:
      'A creature can hold its breath for 1 + its Constitution modifier minutes (minimum of 30 seconds). When it runs out of breath or is choking, it gains 1 [Exhaustion](condition-tag:exhaustion) level at the end of each of its turns. When it can breathe again, it loses all the levels it gained from suffocating.',
  },
})

export const SensesSection = Content.defineSection('glossary/senses', {
  parent: RulesGlossarySection,
  content: {
    name: 'Senses',
  },
})

export const BlindsightSection = Content.defineSection('glossary/blindsight', {
  parent: SensesSection,
  content: {
    name: 'Blindsight',
    description:
      "Within its range, you can see without relying on sight. You see anything that isn't behind Total Cover, even if you are [Blinded](condition-tag:blinded) or in Darkness, and even if it is [Invisible](condition-tag:invisible).",
  },
})

export const DarkvisionSection = Content.defineSection('glossary/darkvision', {
  parent: SensesSection,
  content: {
    name: 'Darkvision',
    description:
      'Within its range, you see in Dim Light as if it were Bright Light, and in Darkness as if it were Dim Light. In that Darkness, you see colors only as shades of gray.',
  },
})

export const PassivePerceptionSection = Content.defineSection('glossary/passive-perception', {
  parent: SensesSection,
  content: {
    name: 'Passive Perception',
    description:
      'A score for noticing things without actively looking. The DM uses it to decide whether you spot something without a check. It equals 10 + your Wisdom (Perception) check bonus, plus 5 if you have Advantage on such checks or minus 5 if you have Disadvantage.',
  },
})

export const TremorsenseSection = Content.defineSection('glossary/tremorsense', {
  parent: SensesSection,
  content: {
    name: 'Tremorsense',
    description:
      "Within its range, you can pinpoint creatures and moving objects, as long as you and they are touching the same surface, such as the ground or a wall, or the same liquid. It can't detect anything in the air and isn't a form of sight.",
  },
})

export const TruesightSection = Content.defineSection('glossary/truesight', {
  parent: SensesSection,
  content: {
    name: 'Truesight',
    description:
      'Within its range, you see through:\n\n- **Darkness**, both normal and magical.\n- **Invisibility:** you see [Invisible](condition-tag:invisible) creatures and objects.\n- **Visual illusions:** they look transparent to you, and you automatically succeed on saving throws against them.\n- **Transformations:** you recognize the true form of anything transformed by magic.\n- **The Ethereal Plane:** you can see into it.',
  },
})

export const MovingSection = Content.defineSection('glossary/moving', {
  parent: RulesGlossarySection,
  content: {
    name: 'Moving',
  },
})

export const SpeedSection = Content.defineSection('glossary/speed', {
  parent: MovingSection,
  content: {
    name: 'Speed',
    description:
      "Your Speed is the distance in feet you can cover when you move on your turn.\n\n**Special speeds:** some creatures also have a Burrow, Climb, Fly, or Swim Speed. With several speeds, choose which to use when you move, and switch as you like during the move. Each time you switch, subtract the distance already moved from the new speed. If nothing is left, you can't use that speed for the rest of the move. With a Speed of 30 and a Fly Speed of 40, for example, you could fly 10 feet, walk 10, and fly 20 more.\n\n**Changes:** if an effect increases or decreases your Speed, your special speeds change by the same amount for the same time. If your Speed is halved or reduced to 0, for example, so are your special speeds.\n\n- **Burrow Speed:** move through sand, earth, mud, or ice, but not solid rock unless a trait allows it.\n- **Climb Speed:** climb without the extra movement climbing costs.\n- **Fly Speed:** travel through the air, staying aloft until you land, fall, or die.\n- **Swim Speed:** swim without the extra movement swimming costs.",
  },
})

export const ClimbingSection = Content.defineSection('glossary/climbing', {
  parent: MovingSection,
  content: {
    name: 'Climbing',
    description:
      'Each foot costs 1 extra foot (2 extra in Difficult Terrain), unless you use a Climb Speed. The DM can require a DC 15 Strength (Athletics) check to climb a surface that is slippery or has few handholds.',
  },
})

export const CrawlingSection = Content.defineSection('glossary/crawling', {
  parent: MovingSection,
  content: {
    name: 'Crawling',
    description: 'Each foot costs 1 extra foot (2 extra in Difficult Terrain).',
  },
})

export const SwimmingSection = Content.defineSection('glossary/swimming', {
  parent: MovingSection,
  content: {
    name: 'Swimming',
    description:
      'Each foot costs 1 extra foot (2 extra in Difficult Terrain), unless you use a Swim Speed. The DM can require a DC 15 Strength (Athletics) check to move any distance in rough water.',
  },
})

export const FlyingSection = Content.defineSection('glossary/flying', {
  parent: MovingSection,
  content: {
    name: 'Flying',
    description:
      'While flying, you fall if you are [Incapacitated](condition-tag:incapacitated) or [Prone](condition-tag:prone), or if your Fly Speed is reduced to 0. If you can **hover**, you stay aloft anyway.',
  },
})

export const JumpingSection = Content.defineSection('glossary/jumping', {
  parent: MovingSection,
  content: {
    name: 'Jumping',
    description:
      "Each foot you jump costs a foot of movement.\n\n**Long Jump:** you leap up to your Strength score in feet if you move at least 10 feet immediately before, or half that from standing. If you land in Difficult Terrain, you must succeed on a DC 10 Dexterity (Acrobatics) check or have the [Prone](condition-tag:prone) condition. The DM can require a DC 10 Strength (Athletics) check to clear a low obstacle, no taller than a quarter of the jump's distance; on a failure, you hit it.\n\n**High Jump:** you leap up to 3 + your Strength modifier in feet (minimum of 0) if you move at least 10 feet on foot immediately before, or half that from standing. You can reach up half your height above yourself, so you can touch something as high as the jump plus 1½ times your height.",
  },
})

export const DifficultTerrainSection = Content.defineSection('glossary/difficult-terrain', {
  parent: MovingSection,
  content: {
    name: 'Difficult Terrain',
    description:
      "Each foot of movement costs 1 extra foot. It isn't cumulative. A space is Difficult Terrain if it contains any of these or something similar:\n\n- a creature that isn't Tiny or your ally\n- furniture sized for creatures of your size or larger\n- heavy snow, ice, rubble, or undergrowth\n- liquid between shin- and waist-deep\n- a narrow opening sized for a creature one size smaller than you\n- a slope of 20 degrees or more",
  },
})

export const OccupiedAndUnoccupiedSpacesSection = Content.defineSection('glossary/occupied-and-unoccupied-spaces', {
  parent: MovingSection,
  content: {
    name: 'Occupied and Unoccupied Spaces',
    description: 'A space is occupied if a creature is in it or objects fill it completely. Otherwise, it is unoccupied.',
  },
})

export const TeleportationSection = Content.defineSection('glossary/teleportation', {
  parent: MovingSection,
  content: {
    name: 'Teleportation',
    description:
      "You vanish and reappear elsewhere instantly without crossing the space between.\n\n- It uses no movement unless a rule says otherwise, and never provokes Opportunity Attacks.\n- Everything you wear and carry comes with you. A creature you're touching doesn't, unless the effect says so.\n- If another creature or a solid obstacle fills your destination, you appear in the nearest unoccupied space of your choice.\n- The effect says whether you must see the destination.",
  },
})

export const RestsAndRecoverySection = Content.defineSection('glossary/rests-and-recovery', {
  parent: RulesGlossarySection,
  content: {
    name: 'Rests and Recovery',
  },
})

export const ShortRestSection = Content.defineSection('glossary/short-rest', {
  parent: RestsAndRecoverySection,
  content: {
    name: 'Short Rest',
    description:
      'A Short Rest is 1 hour in which you do nothing more strenuous than reading, talking, eating, or standing watch. You need at least 1 Hit Point to start one.\n\nWhen you finish, you can spend Hit Point Dice to regain Hit Points, deciding after each roll whether to spend another. Features that recharge on a Short Rest do so.\n\n**Interruptions:** rolling Initiative, casting a spell other than a cantrip, or taking any damage ends the rest without benefit.',
  },
})

export const LongRestSection = Content.defineSection('glossary/long-rest', {
  parent: RestsAndRecoverySection,
  content: {
    name: 'Long Rest',
    description:
      'A Long Rest is at least 8 hours, with at least 6 hours of sleep and no more than 2 hours of light activity, such as reading, talking, eating, or standing watch. You are [Unconscious](condition-tag:unconscious) while asleep. You need at least 1 Hit Point to start one, and must wait 16 hours after finishing one before starting another.\n\nWhen you finish:\n\n- You regain all lost Hit Points and all spent Hit Point Dice, and a reduced Hit Point maximum returns to normal.\n- Reduced ability scores return to normal.\n- Your [Exhaustion](condition-tag:exhaustion) level decreases by 1.\n- Features that recharge on a Long Rest do so.\n\n**Interruptions:** rolling Initiative, casting a spell other than a cantrip, taking any damage, or 1 hour of walking or other exertion stops the rest. If you had rested at least 1 hour, you gain the benefits of a Short Rest. You can resume right away, but the rest then takes 1 more hour for each interruption.',
  },
})

export const DeadSection = Content.defineSection('glossary/dead', {
  parent: RestsAndRecoverySection,
  content: {
    name: 'Dead',
    description:
      "A dead creature has no Hit Points and can't regain any until revived by magic, such as [Raise Dead](ability:spell/raise-dead) or [Revivify](ability:spell/revivify). Its spirit has left for the Outer Planes. It knows who is calling it back and can refuse.\n\nThe spell that revives a creature sets its Hit Points. Unless the spell says otherwise, conditions, magical contagions, and curses that affected the creature at death still do if their durations haven't ended. It returns with 1 fewer Exhaustion level and is no longer attuned to any magic item.",
  },
})

export const PerDaySection = Content.defineSection('glossary/per-day', {
  parent: RestsAndRecoverySection,
  content: {
    name: 'Per Day',
    description: 'If you can use something a number of times per day, you must finish a Long Rest to use it again once you run out.',
  },
})

export const ObjectsSection = Content.defineSection('glossary/objects', {
  parent: RulesGlossarySection,
  content: {
    name: 'Objects',
  },
})

export const BreakingObjectsSection = Content.defineSection('glossary/breaking-objects', {
  parent: ObjectsSection,
  content: {
    name: 'Breaking Objects',
    description:
      "Attacks and some spells can harm objects. The DM can let a creature break a very fragile one automatically with the Attack or Utilize action.\n\n| Substance | AC |\n| :--- | :--- |\n| Cloth, paper, rope | 11 |\n| Crystal, glass, ice | 13 |\n| Wood | 15 |\n| Stone | 17 |\n| Iron, steel | 19 |\n| Mithral | 21 |\n| Adamantine | 23 |\n\nAn object is destroyed at 0 Hit Points. Divide a Huge or Gargantuan one into Large or smaller sections with their own Hit Points. The DM decides whether destroying a section brings down the whole.\n\n| Size | Fragile | Resilient |\n| :--- | :--- | :--- |\n| Tiny (bottle, lock) | 2 (1d4) | 5 (2d4) |\n| Small (chest, lute) | 3 (1d6) | 10 (3d6) |\n| Medium (barrel, chandelier) | 4 (1d8) | 18 (4d8) |\n| Large (cart, dining table) | 5 (1d10) | 27 (5d10) |\n\n- **Damage types:** objects have Immunity to Poison and Psychic damage. The DM can decide that other types work better or worse, such as Vulnerability to Fire for paper.\n- **No ability scores:** unless a rule gives it scores, an object can't make ability checks and fails all saving throws.",
  },
})

export const DamageThresholdSection = Content.defineSection('glossary/damage-threshold', {
  parent: ObjectsSection,
  content: {
    name: 'Damage Threshold',
    description:
      'A creature or object with a damage threshold takes no damage from an attack or effect that deals less than the threshold. If the damage equals or exceeds it, the target takes all of it.',
  },
})

export const CarryingCapacitySection = Content.defineSection('glossary/carrying-capacity', {
  parent: ObjectsSection,
  content: {
    name: 'Carrying Capacity',
    description:
      'Multiply your Strength score by these numbers to find the weight, in pounds, you can carry and can drag, lift, or push. While you move more than you can carry, your Speed is at most 5 feet.\n\n| Size | Carry | Drag, lift, or push |\n| :--- | :--- | :--- |\n| Tiny | × 7.5 | × 15 |\n| Small or Medium | × 15 | × 30 |\n| Large | × 30 | × 60 |\n| Huge | × 60 | × 120 |\n| Gargantuan | × 120 | × 240 |',
  },
})

export const ImprovisedWeaponsSection = Content.defineSection('glossary/improvised-weapons', {
  parent: ObjectsSection,
  content: {
    name: 'Improvised Weapons',
    description:
      "An object used as a makeshift weapon, such as a table leg or frying pan, is an improvised weapon. So is a Simple or Martial weapon used against its design: a Ranged weapon swung in melee, or a Melee weapon without the Thrown property that you throw.\n\n- **Proficiency:** you don't add your Proficiency Bonus to attack rolls.\n- **Damage:** 1d4, of a type the DM chooses.\n- **Range:** when thrown, a normal range of 20 feet and a long range of 60 feet.\n- **Equivalents:** if it resembles a Simple or Martial weapon, the DM can have it work as that weapon.",
  },
})

export const CombatTermsSection = Content.defineSection('glossary/combat-terms', {
  parent: RulesGlossarySection,
  content: {
    name: 'Combat Terms',
  },
})

export const GrapplingSection = Content.defineSection('glossary/grappling', {
  parent: CombatTermsSection,
  content: {
    name: 'Grappling',
    description:
      "A creature can grapple another, usually with an [Unarmed Strike](ability:common/unarmed-strike). Many monsters have attacks that do it too.\n\n- **One per hand:** you need a free hand, or another body part if a stat block or effect allows it. Each one can grapple only one creature at a time, and can't target another until you end the grapple.\n- **Escaping:** a [Grappled](condition-tag:grappled) creature can use its action to make a Strength (Athletics) or Dexterity (Acrobatics) check against the grapple's escape DC, ending the condition on a success.\n- **Ending:** the condition also ends if the grappler is [Incapacitated](condition-tag:incapacitated) or if the two are farther apart than the grapple's range.",
  },
})

export const AllyAndEnemySection = Content.defineSection('glossary/ally-and-enemy', {
  parent: CombatTermsSection,
  content: {
    name: 'Ally and Enemy',
    description:
      'An ally is a member of your adventuring party, a friend, a creature on your side in combat, or one the rules or the DM designate as such. An enemy is a creature that fights against you, actively works to harm you, or is designated as your enemy.',
  },
})

export const TargetSection = Content.defineSection('glossary/target', {
  parent: CombatTermsSection,
  content: {
    name: 'Target',
    description:
      'A target is the creature or object that an attack roll is made against, that an effect forces to make a saving throw, or that is chosen to receive an effect.',
  },
})

export const SimultaneousEffectsSection = Content.defineSection('glossary/simultaneous-effects', {
  parent: CombatTermsSection,
  content: {
    name: 'Simultaneous Effects',
    description: 'If several things happen at the same time on a turn, the person whose turn it is, player or DM, decides their order.',
  },
})

export const WeaponAndWeaponAttackSection = Content.defineSection('glossary/weapon-and-weapon-attack', {
  parent: CombatTermsSection,
  content: {
    name: 'Weapon and Weapon Attack',
    description: 'A weapon is an object in the Simple or Martial category. A weapon attack is an attack roll made with one.',
  },
})

export const MagicTermsSection = Content.defineSection('glossary/magic-terms', {
  parent: RulesGlossarySection,
  content: {
    name: 'Magic Terms',
  },
})

export const ConcentrationSection = Content.defineSection('glossary/concentration', {
  parent: MagicTermsSection,
  content: {
    name: 'Concentration',
    description:
      'Some spells and effects end as soon as their creator stops concentrating. The effect says how long you can concentrate on it, and you can stop at any time (no action required). Your Concentration breaks when:\n\n- **You concentrate on something else:** it ends the moment you start casting another spell, or activate another effect, that requires Concentration.\n- **You take damage** and fail a Constitution saving throw. The DC is 10 or half the damage taken (round down), whichever is higher, to a maximum of 30.\n- **You are [Incapacitated](condition-tag:incapacitated)** or die.',
  },
})

export const CursesSection = Content.defineSection('glossary/curses', {
  parent: MagicTermsSection,
  content: {
    name: 'Curses',
    description:
      'The effect that curses a creature or object says what the curse does. [Remove Curse](ability:spell/remove-curse), [Greater Restoration](ability:spell/greater-restoration), and other magic that specifically ends curses can remove it.',
  },
})

export const IllusionsSection = Content.defineSection('glossary/illusions', {
  parent: MagicTermsSection,
  content: {
    name: 'Illusions',
    description:
      'An effect that creates an illusion says what it does and which senses or mental faculties it deceives. An illusion that appears in space has no substance or weight, but behaves as if its surroundings affected it: a visual one casts shadows and reflections, and an audible one echoes. The effect can specify otherwise.',
  },
})

export const MagicalEffectSection = Content.defineSection('glossary/magical-effect', {
  parent: MagicTermsSection,
  content: {
    name: 'Magical Effect',
    description: 'An effect is magical if a spell, a magic item, or something a rule calls magical creates it.',
  },
})

export const PossessionSection = Content.defineSection('glossary/possession', {
  parent: MagicTermsSection,
  content: {
    name: 'Possession',
    description:
      'Another creature or entity can take control of a creature; the effect says how. [Protection from Evil and Good](ability:spell/protection-from-evil-and-good) can prevent it, and [Dispel Evil and Good](ability:spell/dispel-evil-and-good) can end it.',
  },
})

export const RitualSection = Content.defineSection('glossary/ritual', {
  parent: MagicTermsSection,
  content: {
    name: 'Ritual',
    description:
      "If you have a spell with the Ritual tag prepared, you can cast it as a Ritual. It takes 10 minutes longer than normal and expends no slot, so it can't be cast at a higher level.",
  },
})

export const ShapeShiftingSection = Content.defineSection('glossary/shape-shifting', {
  parent: MagicTermsSection,
  content: {
    name: 'Shape-Shifting',
    description:
      'An effect that changes your shape says what happens to you. Unless it says otherwise, ongoing effects on you, such as conditions, spells, and curses, carry over between forms. You return to your true form if you die.',
  },
})

export const SpellAttackSection = Content.defineSection('glossary/spell-attack', {
  parent: MagicTermsSection,
  content: {
    name: 'Spell Attack',
    description: 'An attack roll made as part of a spell or another magical effect.',
  },
})

export const SpellcastingFocusSection = Content.defineSection('glossary/spellcasting-focus', {
  parent: MagicTermsSection,
  content: {
    name: 'Spellcasting Focus',
    description:
      "An object that certain creatures can use in place of a spell's Material components, if those aren't consumed and have no listed cost. Your class determines which kinds you can use. See [Spellcasting Gear](content:equipment/spellcasting-gear).",
  },
})

export const TelepathySection = Content.defineSection('glossary/telepathy', {
  parent: MagicTermsSection,
  content: {
    name: 'Telepathy',
    description:
      "A telepath can communicate mentally with a creature within a given range.\n\n- **Language:** you don't need to share one, but the other creature must understand at least one language or be telepathic itself.\n- **Contact:** you don't need to see the creature, and can start or end contact at any time (no action required).\n- **Breaking contact:** contact can't start, and ends at once, if either of you is [Incapacitated](condition-tag:incapacitated). It also ends if the creature leaves the range or you contact another one.\n- **Without telepathy:** a creature can't start a telepathic conversation, but can reply until the connection ends.",
  },
})

export const CreaturesAndCharactersSection = Content.defineSection('glossary/creatures-and-characters', {
  parent: RulesGlossarySection,
  content: {
    name: 'Creatures and Characters',
    description:
      'A **creature** is any being in the game, including the player characters. A **player character** is controlled by a player. A **monster** is any creature controlled by the DM, even a kindly one. A **nonplayer character (NPC)** is a monster with a name and a distinct personality.',
  },
})

export const CreatureTypesSection = Content.defineSection('glossary/creature-types', {
  parent: CreaturesAndCharactersSection,
  content: {
    name: 'Creature Types',
    description:
      'Every creature has a type. Most player characters are Humanoid. Types have no rules of their own, but some effects treat them differently.\n\nThe types are Aberration, Beast, Celestial, Construct, Dragon, Elemental, Fey, Fiend, Giant, Humanoid, Monstrosity, Ooze, Plant, and Undead.',
  },
})

export const ChallengeRatingSection = Content.defineSection('glossary/challenge-rating', {
  parent: CreaturesAndCharactersSection,
  content: {
    name: 'Challenge Rating',
    description:
      "Challenge Rating (CR) sums up the threat a monster poses to a group of four characters. If it is higher than the characters' level, the monster is likely dangerous; if lower, it probably isn't. Circumstances and the size of the group can change that a great deal.",
  },
})

export const ExpertiseSection = Content.defineSection('glossary/expertise', {
  parent: CreaturesAndCharactersSection,
  content: {
    name: 'Expertise',
    description:
      "When you make an ability check with a skill proficiency you have Expertise in, double your Proficiency Bonus, unless another feature already doubles it. When you gain Expertise, choose a skill you're proficient in. You can't have it twice in the same skill.",
  },
})

export const StatBlockSection = Content.defineSection('glossary/stat-block', {
  parent: CreaturesAndCharactersSection,
  content: {
    name: 'Stat Block',
    description:
      "A stat block gives a monster's statistics:\n\n- **Size, creature type, and alignment:** the alignment is a suggestion; the DM decides.\n- **AC, Initiative, and HP:** the Initiative modifier is followed by an Initiative score, and the Hit Points by the Hit Point Dice and Constitution bonus. Creatures made by magic may lack Hit Dice or Initiative.\n- **Speed:** including any special speeds.\n- **Ability scores:** with modifiers and saving throw modifiers.\n- **Skills, Resistances, Vulnerabilities, and Immunities:** if it has any. Immunities cover both damage and conditions.\n- **Gear:** equipment that can be given away or retrieved.\n- **Senses and Languages:** special senses, Passive Perception, and known languages.\n- **CR:** followed by the XP for defeating it and its Proficiency Bonus. Some creatures made by magic have none.\n- **Traits:** features that are always active or apply in certain situations.\n- **Actions, Bonus Actions, and Reactions:** what it can do besides the actions available to everyone.\n\n**Attacks** list whether they are melee or ranged, the attack bonus, the reach or range, and what happens on a hit. They have one target unless noted. **Saving throw effects** list the save, its DC, who must make it, and the results. **Damage** is given as both a fixed number and dice, as in 4 (1d4 + 2); the DM decides which to use, never both.",
  },
})

export const AdventureCampaignAndEncounterSection = Content.defineSection('glossary/adventure-campaign-and-encounter', {
  parent: CreaturesAndCharactersSection,
  content: {
    name: 'Adventure, Campaign, and Encounter',
    description:
      'An encounter is a scene of social interaction, exploration, or combat. An adventure is a series of encounters, and a campaign is a series of adventures.',
  },
})

export const AbbreviationsSection = Content.defineSection('glossary/abbreviations', {
  parent: RulesGlossarySection,
  content: {
    name: 'Abbreviations',
    description:
      '| Abbreviation | Meaning | Abbreviation | Meaning |\n| :--- | :--- | :--- | :--- |\n| AC | Armor Class | M | Material component |\n| C | Concentration | N | Neutral |\n| CE | Chaotic Evil | NE | Neutral Evil |\n| CG | Chaotic Good | NG | Neutral Good |\n| Cha. | Charisma | NPC | Nonplayer character |\n| CN | Chaotic Neutral | PB | Proficiency Bonus |\n| Con. | Constitution | PP | Platinum Piece(s) |\n| CP | Copper Piece(s) | R | Ritual |\n| CR | Challenge Rating | S | Somatic component |\n| DC | Difficulty Class | SP | Silver Piece(s) |\n| Dex. | Dexterity | Str. | Strength |\n| DM | Dungeon Master | V | Verbal component |\n| EP | Electrum Piece(s) | Wis. | Wisdom |\n| GP | Gold Piece(s) | XP | Experience Point(s) |\n| HP | Hit Point(s) | LG | Lawful Good |\n| Int. | Intelligence | LN | Lawful Neutral |\n| LE | Lawful Evil | | |',
  },
})

export const TermsDefinedElsewhereSection = Content.defineSection('glossary/terms-defined-elsewhere', {
  parent: RulesGlossarySection,
  content: {
    name: 'Terms Defined Elsewhere',
    description:
      '- **Ability scores and modifiers:** [The Six Abilities](content:playing-the-game/the-six-abilities)\n- **Actions:** [Actions](content:playing-the-game/actions), [Bonus Actions](content:playing-the-game/bonus-actions), [Reactions](content:playing-the-game/reactions)\n- **Advantage and Disadvantage:** [Advantage and Disadvantage](content:playing-the-game/advantage-and-disadvantage)\n- **Alignment:** [Choose an Alignment](content:creating-a-character/choose-an-alignment)\n- **Armor Class and armor training:** [Armor Class](content:playing-the-game/armor-class), [Armor Training](content:equipment/armor-training)\n- **Attunement:** [Attunement](content:equipment/attunement)\n- **Bloodied, damage, and healing:** [Damage and Healing](content:playing-the-game/damage-and-healing)\n- **Cantrips, spells, and spell slots:** [Casting Spells](content:spells/casting-spells)\n- **Cover:** [Cover](content:playing-the-game/cover)\n- **Critical Hits:** [Critical Hits](content:playing-the-game/critical-hits)\n- **D20 Tests, ability checks, saving throws, and attack rolls:** [D20 Tests](content:playing-the-game/d20-tests)\n- **Damage types, Resistance, Vulnerability, and Immunity:** [Damage Types](content:playing-the-game/damage-types), [Resistance, Vulnerability, and Immunity](content:playing-the-game/resistance-vulnerability-and-immunity)\n- **Death Saving Throws and Stable creatures:** [Dropping to 0 Hit Points](content:playing-the-game/dropping-to-0-hit-points)\n- **Experience Points:** [Level Advancement](content:creating-a-character/level-advancement)\n- **Heroic Inspiration:** [Heroic Inspiration](content:playing-the-game/heroic-inspiration)\n- **Initiative and surprise:** [Initiative](content:playing-the-game/initiative)\n- **Knocking out a creature:** [Knocking Out a Creature](content:playing-the-game/knocking-out-a-creature)\n- **Light, Darkness, and obscured areas:** [Vision and Light](content:playing-the-game/vision-and-light)\n- **Objects:** [Interacting with Objects](content:playing-the-game/interacting-with-objects)\n- **Opportunity Attacks:** [Opportunity Attacks](content:playing-the-game/opportunity-attacks)\n- **Proficiency and skills:** [Proficiency](content:playing-the-game/proficiency), [Skills](content:playing-the-game/skills)\n- **Rounding:** [Rounding](content:playing-the-game/rounding)\n- **Size:** [Creature Size and Space](content:playing-the-game/creature-size-and-space)\n- **Temporary Hit Points:** [Temporary Hit Points](content:playing-the-game/temporary-hit-points)',
  },
})

export const GlossaryContent: Array<ContentSection> = [
  RulesGlossarySection,
  ConditionsSection,
  Content.linkEntity(ConditionsSection, Blinded),
  Content.linkEntity(ConditionsSection, Charmed),
  Content.linkEntity(ConditionsSection, Deafened),
  Content.linkEntity(ConditionsSection, Exhaustion),
  Content.linkEntity(ConditionsSection, Frightened),
  Content.linkEntity(ConditionsSection, Grappled),
  Content.linkEntity(ConditionsSection, Incapacitated),
  Content.linkEntity(ConditionsSection, Invisible),
  Content.linkEntity(ConditionsSection, Paralyzed),
  Content.linkEntity(ConditionsSection, Petrified),
  Content.linkEntity(ConditionsSection, Poisoned),
  Content.linkEntity(ConditionsSection, Prone),
  Content.linkEntity(ConditionsSection, Restrained),
  Content.linkEntity(ConditionsSection, Stunned),
  Content.linkEntity(ConditionsSection, Unconscious),
  AreasOfEffectSection,
  ConeSection,
  CubeSection,
  CylinderSection,
  EmanationSection,
  LineSection,
  SphereSection,
  AttitudeSection,
  HazardsSection,
  BurningSection,
  DehydrationSection,
  FallingSection,
  MalnutritionSection,
  SuffocationSection,
  SensesSection,
  BlindsightSection,
  DarkvisionSection,
  PassivePerceptionSection,
  TremorsenseSection,
  TruesightSection,
  MovingSection,
  SpeedSection,
  ClimbingSection,
  CrawlingSection,
  SwimmingSection,
  FlyingSection,
  JumpingSection,
  DifficultTerrainSection,
  OccupiedAndUnoccupiedSpacesSection,
  TeleportationSection,
  RestsAndRecoverySection,
  ShortRestSection,
  Content.linkEntity(ShortRestSection, HitPointDice),
  LongRestSection,
  DeadSection,
  PerDaySection,
  ObjectsSection,
  BreakingObjectsSection,
  DamageThresholdSection,
  CarryingCapacitySection,
  ImprovisedWeaponsSection,
  CombatTermsSection,
  GrapplingSection,
  AllyAndEnemySection,
  TargetSection,
  SimultaneousEffectsSection,
  WeaponAndWeaponAttackSection,
  MagicTermsSection,
  ConcentrationSection,
  CursesSection,
  IllusionsSection,
  MagicalEffectSection,
  PossessionSection,
  RitualSection,
  ShapeShiftingSection,
  SpellAttackSection,
  SpellcastingFocusSection,
  TelepathySection,
  CreaturesAndCharactersSection,
  CreatureTypesSection,
  ChallengeRatingSection,
  ExpertiseSection,
  StatBlockSection,
  AdventureCampaignAndEncounterSection,
  AbbreviationsSection,
  TermsDefinedElsewhereSection,
]
