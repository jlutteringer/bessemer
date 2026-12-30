# TODO

## D&D 5e: engine gaps

The 2024 Player's Handbook, Forge of the Artificer, Heroes of Faerûn and The Horrors Within are encoded without engine changes. Whatever the
engine can't express is written as text on the entity. Grouped by the missing capability, roughly by how much content each one affects.

### Spellcasting

- **Slots aren't spent.** A cost can't be "a slot of this level or higher", so spells don't touch the Spell Slots pools. The same goes for features that spend a slot (Wild Resurgence, Font of Magic, restoring a use) or give one back (Arcane Recovery, Natural Recovery).
- **Upcasting.** Nothing can depend on the slot used, so every "Higher-Level Slot" line is text, as are the summoned creatures' scaling statistics.
- **One spellcasting ability per sheet.** The best modifier applies to every spell, which is wrong for multiclass casters and for species and feats that name their own (Fey-Touched, Magic Initiate, Innate Sorcery's bonus).
- **Free castings aren't linked to the spell.** Each is a separate limited-use action (Mystic Arcanum, Fey-Touched, Hunter's Mark).
- **Swapping on level-up.** An option keeps the filter of the level that gave it, so a spell learned at level 1 can't be replaced with a level 3 spell later, nor a Bard's with a Magical Secrets one. The same goes for magic item plans.
- **Options hide abilities granted to a loadout**, even ones not in a slot. A Wizard who becomes a Warlock can't pick the cantrips both lists share; Cleric and Druid lists do the same to the Bard, Sorcerer and Warlock.
- **Loadout slots fill in order, not by best fit**, so a general prepared-spell slot can take a spell meant for a filtered one (Spell Mastery). A slot can't have a default either.
- **Changing a spell as it is cast** (Metamagic), Ritual-only casting, and several casters on one spell (Circle Magic).
- **One character's spell list can't grow.** A feat that adds spells to your class's list changes the spells' tags on that sheet, which works for Cleric, Druid, Paladin, Ranger and Wizard and is text for the rest. `AbilityPatchProps` also leaves out `tags`, so the Eberron feats that do this need a cast.

### Rolls

- **Advantage and Disadvantage** outside a single test: on the target's next roll, on saves against you, on a kind of check, or as a lasting effect.
- **Critical Hits:** a wider range (Improved Critical) and a trigger. Also triggers on a natural 1 or 20.
- **Dice added to or taken from a roll** by a lasting effect (Bless, Bane, Bardic Inspiration), rerolled or maximized damage dice, and a minimum d20 result (Reliable Talent).
- **Saves** with a fixed or rising DC, that succeed or fail automatically, that only an unwilling target makes, or that count successes (Contagion). A DC that depends on the damage taken (Strength of the Grave).
- **Ability checks against a DC** print like attacks, so escaping Web or a grapple is text.
- **Random results:** outcomes for odd and even, and remembering what was rolled (Spirits from Beyond).
- **The triggering attack's damage:** adding to it (the smites), halving it (Uncanny Dodge), reusing its type or amount.
- **Attacking without proficiency.** Weapon proficiency is a prerequisite, so a weapon can't be used without it.
- **Several attacks in one action** (Extra Attack, Flurry of Blows) and replacing one of them (Breath Weapon).

### Triggers and limits

- **Missing events:** dropping to 0 Hit Points or dropping someone, a creature dying nearby, being healed, casting a spell or being targeted by one, rolling Initiative, succeeding on or about to make a test, dealing damage, entering or leaving an area or reach, falling, taking a given action (Help, Disengage), and using a given ability (entering Rage).
- **Limits:** once per turn, once per Rage, first round only.
- **Filters:** a trigger can't require a specific weapon or "a Melee weapon or Unarmed Strike", and tag filters mean all of their tags, never any (Planar Binding).
- **Conditions that end** when a given creature deals damage, when you attack or cast, or when you are Incapacitated, or that last as long as another spell or feature (Frozen Haunt, Crown of Spellfire).
- **An ally spending its own Reaction** in answer to your feature (Rallying Surge), and swapping places with another creature.

### Costs and pools

- **Variable costs** (Lay On Hands, Healing Light), costs paid only on a success, a free first use, and more than one way to pay.
- **Restoring uses:** all of a pool or up to a number (soul trinkets refill to 2 even when you can hold 4), restoring one feature through another (Bladesong through Arcane Recovery), emptying one on a rest (Arcane Ward), recharging after 2d4 Long Rests.
- **Hit Point Dice** have no size on the sheet and are spent one at a time.
- **Setting Hit Points** to a value (Persistent Wrath), and removing Exhaustion levels.
- **Rest-only actions** are Activities with an annotation.
- **Dividing a total** among targets (Mass Heal, Preserve Life).

### The sheet

- **No data for** damage Resistance, Immunity and Vulnerability, condition immunity, Fly, Climb, Swim and Burrow Speeds, senses, languages, size, creature type, cover, light, attunement, or Heroic Inspiration.
- **Ability score maximums.** Choices are capped at 20 (30 for Epic Boons) by a prerequisite, and Primal Champion's maximum of 25 isn't enforced. An optional `maximum` expression on characteristics, applied before set patches so that items can still exceed it, would cover all of them.
- **Gaining a proficiency trait twice adds its bonus twice**, and "gain it if you don't have it" never settles. Resilient, Slippery Mind and Boon of Skill add the bonus directly instead. "This, or another if you already have it" isn't possible either.
- **Proficiencies chosen on a rest** sit in a loadout, so they add the bonus but don't count as the trait for prerequisites or Expertise.
- **A different ability for weapon attacks** only while a condition lasts (Bladework).
- **`modifyCharacteristic` is ignored** on an ability that isn't in a loadout slot, without any warning.
- **Zero-value characteristics show**, so every character lists levels in all the classes.
- **Prerequisites aren't shown** when an option is unavailable.
- **Equipment:** no cost, weight, or carrying capacity, no adventuring gear, mounts or vehicles as items, no magic item model, and no bonus to one specific weapon (Sacred Weapon, a +1 weapon).
- **Replacing a stat block** (Wild Shape, Polymorph).

### Areas and creatures

- **Zones** can't be walls or squares, follow you, or move. Auras are conditions on you with text (Aura of Protection, Spirit Guardians).
- **Conjured creatures** have no place for size, senses, Multiattack or per-day uses, their triggers aren't measured from them, and nothing can happen when they drop to 0 Hit Points.
- **Relative sizes** ("no more than one size larger than you"), dead creatures as targets, and random tables.

### Patching

- **`modifyActionEffect` on a damage amount rolls the dice while the sheet is built.** Adding a modifier to 1d10 prints a number, so Agonizing Blast and Potent Spellcasting are text.
- An ability's description and triggers, a selection's range, and a conjured creature can't be patched, and actions patched in don't inherit the ability's costs.
- Healing can't be increased or maximized (Disciple of Life, Supreme Healing).
- Dice sides must be a number, so growing dice are sums of dice whose counts are 0 or 1.

### Performance

- A condition or prerequisite on a characteristic builds the whole sheet at that level, unless only constants from traits change it (base attributes and class levels in 5e). Conditions on `Abilities` do the same.

### Generated text

- "a attack roll", "a ability check", "a Unarmed action", "+1 Spell Save Dc", and "1 spell slots".
- "Up to 6 you or creatures" and "Each you or an ally" when a selection can include you.
- Lines, Cylinders and walls print no size, a Cone, Cube or Line from you reads "around you", and a zone without an area reads "in a point within 60 feet".
- A save characteristic prints as "to Strength" in a bonus.
- A trigger's damage types and its object's range, whether a spell attack is melee or ranged, and the description of an action inside a condition or conjured creature aren't printed.
- Names such as "the beast" stay lowercase at the start of a sentence, and a "save ends" effect on yourself reads "until it succeeds".
- `Actions.negative` around a product drops the variable.

## D&D 5e: repetition the engine could remove

The ruleset is written with raw engine calls and no local helpers, so what repeats is what the engine makes us repeat. Counts are lines in the source.

- **Rulebook level tables.** The class sections' level tables are written by hand. They could be generated from the class level traits and the subclasses' `CharacterEffects.progression` rows.
- **Dragonmark spells.** "Spells of the Mark" are added to the list of whichever class you have, so each mark repeats its spells for every class (about 350 lines). An effect that adds spells to a class's list would replace them.
- **Spell lists.** `gainAbilities` covers the classes' own lists. Two sets of spells are still gained by name: the Artificer's (80), because an extension can't tag the base ruleset's spells, and the Dragonmark feats' (about 350), because they add a spell to a class list on one character's sheet and `gainAbilities` only sees the tags a spell was defined with.
- **Always-prepared spells.** Each is a `gainAbility`, usually inside a `progression`. A way to gain a list of abilities by level would cover domain, oath, patron and circle spells.
- **Spells by level.** "A spell of up to level N from this list" is a separate option for each N and each class.
- **Saving throws.** Every one spells out the DC, `defenderRolls: true` and both outcomes (about 270), and half damage on a success another 110 times. A save with "half on success" built in would do.
- **Costs and recharges.** Actions, Bonus Actions and Reactions (about 770) and "all uses on a Long Rest" (about 190) are written out in full each time.
- **Dice that grow with level.** Each is a sum of conditional dice plus a hand-written description of the progression.
- **Improving an ability.** A patch can't reach inside an action, so "the die becomes a d10" or "the range becomes 60 feet" repeats the whole action, its description included (Brutal Strike, Land's Aid, Hunter's Mark, Guidance).
- **Spell lines.** Components, and any range or duration the generated text doesn't state, are text at the top of each spell action's description. Components as data would remove them.
- **Free castings** repeat the spell's casting time in a second action.
- **One entity per choice.** Ability score increases, weapon masteries, Expertise and feats that name an ability score are one trait per value, since a trait can't take a parameter.
- **The rulebook's structure** is over 2,000 `Content.linkEntity` lines. Linking every entity with a given tag to a section would replace most of them.

## D&D 5e: content left to fill in

- **Reanimated Companion.** Our copy of The Horrors Within has no stat block for it, so the companion has no AC, Hit Points, Speed or base damage. Add them to `ReanimatedCompanion` and `ImprovedReanimation`.
- **Four Dark Gifts** are missing from the same copy: Sharp Eye, Survivor, Aberrant Anatomy and Touch of Death. Haunted One and Investigator offer the rest.
- **Magic items in the Artificer's plans** that only the Dungeon Master's Guide describes. Check the numbers on Alchemy Jug, Bag of Holding, Cap of Water Breathing, Goggles of Night, Rope of Climbing, Sending Stones, Wand of Magic Detection and Wand of Secrets; the others are one-line summaries.
- **Not encoded:** faction renown and bastions (Heroes of Faerûn), bastions and airships (Forge of the Artificer), and trinkets.

## `ConditionalExpression` ignores its predicate

The resolver in cornerstone's `core-expression.ts` tests `predicate`, the result wrapper, instead of `predicate.value`. The wrapper is always truthy, so it always takes `ifTrue`.

## Fix the context / Bessemer context situation

## Khydrian Drift abilities: remaining model gaps

Most KD abilities are now formalized with the action model. These still lean on text or have a known gap; work them one at a time.

1. **Stub abilities with no rules**. Most hardpoints (Grid Integrated Visor, Infrared Visor, Plasteel Explosive, Dueling Brace, Rebreather, Cardio Module, Gravity Boots, Optical Sight, Extra Ammunition, Grenade Launcher, Grappling Hook Launcher, Jet Boots, EMP Launcher, Net Launcher, Aim Stabilizer, Eradu Strength Amplifier, Environmental Control Systems, Shield Generator, Javelin Missile System, Sentry Drone Package), the cyberware (Ocular Implants, Myomer Armature) and No Armor have no rules yet.

## D&D 4e: power text belongs on the action

Each power's rules are a `CharacterEffects.descriptive` on the ability, next to an action with no text or effects. Move them to the action's description, as 5e and PF2e do.

## Action model gaps

- Heightening tables (PF2e Summon Animal, Untamed Shift) stay as text.
- Durations: whether rests and daily preparations move from GameTimeUnit into ruleset tags; 4e aftereffects (on a successful save only); modifiers on duration tests (advantage on a save).
- Perception filters on targets ("each enemy in the burst you can see", Come and Get It).
- Text costs (expend a heal spell, a material component) and DCs from tables (Battle Medicine, Recognize Spell) are stand-ins.
