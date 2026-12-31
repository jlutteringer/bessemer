import { Content } from '@simulacrum/ruleset'
import { ContentSection } from '@simulacrum/ruleset/content'
import * as Spells from '@simulacrum/ruleset-dnd5e/spell/spell'

export const SpellsSection = Content.defineSection('spells', {
  content: {
    name: 'Spells',
    description: 'These are the rules for casting spells, followed by the spells themselves, sorted by level.',
  },
})

export const GainingSpellsSection = Content.defineSection('spells/gaining-spells', {
  parent: SpellsSection,
  content: {
    name: 'Gaining Spells',
    description:
      'To cast a spell, you must have it prepared or have access to it from a magic item, such as a Spell Scroll. Your features say which spells you can prepare, whether some are always prepared, and when you can change your list.',
  },
})

export const PreparingSpellsSection = Content.defineSection('spells/preparing-spells', {
  parent: GainingSpellsSection,
  content: {
    name: 'Preparing Spells',
    description:
      "If you have a list of prepared level 1+ spells, your class determines when and how much you can change it.\n\n| Class | Change when you | Number of spells |\n| :--- | :--- | :--- |\n| Bard | Gain a level | One |\n| Cleric | Finish a Long Rest | Any |\n| Druid | Finish a Long Rest | Any |\n| Paladin | Finish a Long Rest | One |\n| Ranger | Finish a Long Rest | One |\n| Sorcerer | Gain a level | One |\n| Warlock | Gain a level | One |\n| Wizard | Finish a Long Rest | Any |\n\nMost monsters that cast spells don't change their lists, but the DM can alter them.",
  },
})

export const AlwaysPreparedSpellsSection = Content.defineSection('spells/always-prepared-spells', {
  parent: GainingSpellsSection,
  content: {
    name: 'Always-Prepared Spells',
    description:
      "When a feature says you have a spell, you always have it prepared. It doesn't count against the number of spells you can prepare. If the feature is part of a class, the spell counts as one of that class's spells for you.",
  },
})

export const CastingInArmorSection = Content.defineSection('spells/casting-in-armor', {
  parent: GainingSpellsSection,
  content: {
    name: 'Casting in Armor',
    description: 'You can cast spells while wearing armor only if you have training with it.',
  },
})

export const CastingSpellsSection = Content.defineSection('spells/casting-spells', {
  parent: SpellsSection,
  content: {
    name: 'Casting Spells',
    description: "Each spell's description gives the details needed to cast it.",
  },
})

export const SpellLevelSection = Content.defineSection('spells/spell-level', {
  parent: CastingSpellsSection,
  content: {
    name: 'Spell Level',
    description:
      'Every spell has a level from 0 to 9 that shows its power. Level 0 spells are cantrips. Your class determines when you gain spells of each level.',
  },
})

export const SpellSlotsSection = Content.defineSection('spells/spell-slots', {
  parent: CastingSpellsSection,
  content: {
    name: 'Spell Slots',
    description:
      'Spell slots limit how many level 1+ spells you can cast before resting. Casting a spell expends a slot of its level or higher. A level 1 spell, for example, fits any slot, but a level 2 spell needs a slot of level 2 or higher. You regain all expended slots when you finish a Long Rest.',
  },
})

export const CastingWithoutSlotsSection = Content.defineSection('spells/casting-without-slots', {
  parent: SpellSlotsSection,
  content: {
    name: 'Casting without Slots',
    description:
      '- **Cantrips** never use a slot.\n- **Rituals:** a spell with the Ritual tag can be cast as a [Ritual](content:glossary/ritual), which takes 10 minutes longer and expends no slot. You must have the spell prepared.\n- **Special abilities:** some let you cast certain spells without a slot, usually a limited number of times.\n- **Magic items:** Spell Scrolls and some other items hold spells you can cast without a slot, as often as the item says.',
  },
})

export const UsingAHigherLevelSlotSection = Content.defineSection('spells/using-a-higher-level-slot', {
  parent: SpellSlotsSection,
  content: {
    name: 'Using a Higher-Level Slot',
    description:
      "If you use a slot of a higher level than the spell, the spell takes on the slot's level for that casting. Some spells have stronger effects at higher levels, as their descriptions explain.",
  },
})

export const SchoolsOfMagicSection = Content.defineSection('spells/schools-of-magic', {
  parent: CastingSpellsSection,
  content: {
    name: 'Schools of Magic',
    description:
      'Every spell belongs to a school. Schools have no rules of their own, but other rules can refer to them.\n\n| School | Typical effects |\n| :--- | :--- |\n| Abjuration | Prevents or reverses harm |\n| Conjuration | Transports creatures or objects |\n| Divination | Reveals information |\n| Enchantment | Influences minds |\n| Evocation | Channels energy, often destructively |\n| Illusion | Deceives the mind or senses |\n| Necromancy | Manipulates life and death |\n| Transmutation | Transforms creatures or objects |',
  },
})

export const ClassSpellListsSection = Content.defineSection('spells/class-spell-lists', {
  parent: CastingSpellsSection,
  content: {
    name: 'Class Spell Lists',
    description:
      "A spell's description names the classes that have it on their spell lists. Features can add a spell to your list even if you don't belong to one of those classes.",
  },
})

export const CastingTimeSection = Content.defineSection('spells/casting-time', {
  parent: CastingSpellsSection,
  content: {
    name: 'Casting Time',
    description:
      "Most spells take the [Magic](ability:common/magic) action. Others take a Bonus Action, a Reaction, or 1 minute or more.\n\n- **One slot per turn:** you can expend only one spell slot to cast a spell on a turn. You can't, for example, cast one spell with a slot as an action and another as a Bonus Action.\n- **Triggers:** a Reaction spell is cast in response to the trigger in its description. Some Bonus Action spells have a trigger too.\n- **Longer casting times:** for 1 minute or more, including Rituals, you must take the Magic action on each of your turns and maintain [Concentration](content:glossary/concentration) until done. If your Concentration breaks, the spell fails without expending a slot, and you must start over.",
  },
})

export const RangeSection = Content.defineSection('spells/range', {
  parent: CastingSpellsSection,
  content: {
    name: 'Range',
    description:
      "A spell's range is how far from you its effect can originate. The description says which part of the effect the range limits.\n\n- **Distance:** given in feet.\n- **Touch:** the effect originates on something you must touch.\n- **Self:** the spell affects you or emanates from you.\n\nOnce cast, an effect that can move isn't limited by the range unless the spell says so.",
  },
})

export const ComponentsSection = Content.defineSection('spells/components', {
  parent: CastingSpellsSection,
  content: {
    name: 'Components',
    description:
      "You can cast a spell only if you can provide all its components.\n\n- **Verbal (V):** chanted words in a normal speaking voice. You can't provide them while gagged or in magical silence.\n- **Somatic (S):** gestures that need at least one of your hands.\n- **Material (M):** the materials named in the description. You need a free hand to access them, which can be the same one you use for Somatic components. They aren't used up unless the spell says so.\n\nIf the materials have no listed cost and aren't consumed, you can use a Component Pouch instead, with a hand free to reach into it. You can also use a [Spellcasting Focus](content:glossary/spellcasting-focus) if a feature lets you, holding it unless its description says otherwise.",
  },
})

export const DurationSection = Content.defineSection('spells/duration', {
  parent: CastingSpellsSection,
  content: {
    name: 'Duration',
    description:
      '- **Concentration:** the spell lasts as long as you maintain [Concentration](content:glossary/concentration), up to the time given.\n- **Instantaneous:** the magic appears for a moment and is gone.\n- **Time span:** the spell lasts for the time given. You can dismiss it early (no action required) unless you are [Incapacitated](condition-tag:incapacitated).',
  },
})

export const EffectsSection = Content.defineSection('spells/effects', {
  parent: CastingSpellsSection,
  content: {
    name: 'Effects',
    description: 'A spell does exactly what its description says, ignoring mundane physical laws. Anything beyond that is up to the DM.',
  },
})

export const TargetsSection = Content.defineSection('spells/targets', {
  parent: EffectsSection,
  content: {
    name: 'Targets',
    description:
      "- **Clear path:** you need a clear path to a target, so it can't be behind Total Cover.\n- **Targeting yourself:** if a spell targets a creature of your choice, you can choose yourself unless it must be Hostile or someone other than you.\n- **Areas of effect:** some spells cover an area, which determines what they affect. See [Areas of Effect](content:glossary/areas-of-effect).\n- **Awareness:** a creature doesn't know it was targeted unless the spell has a perceptible effect or says otherwise.\n- **Invalid targets:** if you cast a spell on something it can't affect, nothing happens to that target, but the slot is still expended. If the spell has no effect on a successful save, the target seems to have succeeded. Otherwise, you notice that the spell did nothing to it.",
  },
})

export const SpellSavingThrowsAndAttackRollsSection = Content.defineSection('spells/spell-saving-throws-and-attack-rolls', {
  parent: EffectsSection,
  content: {
    name: 'Spell Saving Throws and Attack Rolls',
    description:
      'The spell says which save a target makes and what happens on a success or failure, or whether you make an attack roll.\n\n- **Spell save DC** = 8 + your spellcasting ability modifier + your Proficiency Bonus\n- **Spell attack modifier** = your spellcasting ability modifier + your Proficiency Bonus',
  },
})

export const CombiningSpellEffectsSection = Content.defineSection('spells/combining-spell-effects', {
  parent: EffectsSection,
  content: {
    name: 'Combining Spell Effects',
    description:
      "Effects of different spells add together while they overlap. Castings of the same spell don't: only the most potent applies, or the most recent if they are equally potent. When one ends, another that is still running continues.",
  },
})

export const IdentifyingAnOngoingSpellSection = Content.defineSection('spells/identifying-an-ongoing-spell', {
  parent: EffectsSection,
  content: {
    name: 'Identifying an Ongoing Spell',
    description:
      'You can try to identify a non-instantaneous spell from its observable effects while it lasts. Take the [Study](ability:common/study) action and succeed on a DC 15 Intelligence (Arcana) check.',
  },
})

export const CantripsSection = Content.defineSection('spells/cantrips', {
  parent: SpellsSection,
  content: {
    name: 'Cantrips',
  },
})

export const Level1SpellsSection = Content.defineSection('spells/level-1-spells', {
  parent: SpellsSection,
  content: {
    name: 'Level 1 Spells',
  },
})

export const Level2SpellsSection = Content.defineSection('spells/level-2-spells', {
  parent: SpellsSection,
  content: {
    name: 'Level 2 Spells',
  },
})

export const Level3SpellsSection = Content.defineSection('spells/level-3-spells', {
  parent: SpellsSection,
  content: {
    name: 'Level 3 Spells',
  },
})

export const Level4SpellsSection = Content.defineSection('spells/level-4-spells', {
  parent: SpellsSection,
  content: {
    name: 'Level 4 Spells',
  },
})

export const Level5SpellsSection = Content.defineSection('spells/level-5-spells', {
  parent: SpellsSection,
  content: {
    name: 'Level 5 Spells',
  },
})

export const Level6SpellsSection = Content.defineSection('spells/level-6-spells', {
  parent: SpellsSection,
  content: {
    name: 'Level 6 Spells',
  },
})

export const Level7SpellsSection = Content.defineSection('spells/level-7-spells', {
  parent: SpellsSection,
  content: {
    name: 'Level 7 Spells',
  },
})

export const Level8SpellsSection = Content.defineSection('spells/level-8-spells', {
  parent: SpellsSection,
  content: {
    name: 'Level 8 Spells',
  },
})

export const Level9SpellsSection = Content.defineSection('spells/level-9-spells', {
  parent: SpellsSection,
  content: {
    name: 'Level 9 Spells',
  },
})

export const SpellsContent: Array<ContentSection> = [
  SpellsSection,
  GainingSpellsSection,
  PreparingSpellsSection,
  AlwaysPreparedSpellsSection,
  CastingInArmorSection,
  CastingSpellsSection,
  SpellLevelSection,
  SpellSlotsSection,
  CastingWithoutSlotsSection,
  UsingAHigherLevelSlotSection,
  SchoolsOfMagicSection,
  ClassSpellListsSection,
  CastingTimeSection,
  RangeSection,
  ComponentsSection,
  DurationSection,
  EffectsSection,
  TargetsSection,
  SpellSavingThrowsAndAttackRollsSection,
  CombiningSpellEffectsSection,
  IdentifyingAnOngoingSpellSection,
  CantripsSection,
  Content.linkEntity(CantripsSection, Spells.AcidSplash),
  Content.linkEntity(CantripsSection, Spells.BladeWard),
  Content.linkEntity(CantripsSection, Spells.ChillTouch),
  Content.linkEntity(CantripsSection, Spells.DancingLights),
  Content.linkEntity(CantripsSection, Spells.Druidcraft),
  Content.linkEntity(CantripsSection, Spells.EldritchBlast),
  Content.linkEntity(CantripsSection, Spells.Elementalism),
  Content.linkEntity(CantripsSection, Spells.FireBolt),
  Content.linkEntity(CantripsSection, Spells.Friends),
  Content.linkEntity(CantripsSection, Spells.Guidance),
  Content.linkEntity(CantripsSection, Spells.Light),
  Content.linkEntity(CantripsSection, Spells.MageHand),
  Content.linkEntity(CantripsSection, Spells.Mending),
  Content.linkEntity(CantripsSection, Spells.Message),
  Content.linkEntity(CantripsSection, Spells.MindSliver),
  Content.linkEntity(CantripsSection, Spells.MinorIllusion),
  Content.linkEntity(CantripsSection, Spells.PoisonSpray),
  Content.linkEntity(CantripsSection, Spells.Prestidigitation),
  Content.linkEntity(CantripsSection, Spells.ProduceFlame),
  Content.linkEntity(CantripsSection, Spells.RayOfFrost),
  Content.linkEntity(CantripsSection, Spells.Resistance),
  Content.linkEntity(CantripsSection, Spells.SacredFlame),
  Content.linkEntity(CantripsSection, Spells.Shillelagh),
  Content.linkEntity(CantripsSection, Spells.ShockingGrasp),
  Content.linkEntity(CantripsSection, Spells.SorcerousBurst),
  Content.linkEntity(CantripsSection, Spells.SpareTheDying),
  Content.linkEntity(CantripsSection, Spells.StarryWisp),
  Content.linkEntity(CantripsSection, Spells.Thaumaturgy),
  Content.linkEntity(CantripsSection, Spells.ThornWhip),
  Content.linkEntity(CantripsSection, Spells.Thunderclap),
  Content.linkEntity(CantripsSection, Spells.TollTheDead),
  Content.linkEntity(CantripsSection, Spells.TrueStrike),
  Content.linkEntity(CantripsSection, Spells.ViciousMockery),
  Content.linkEntity(CantripsSection, Spells.WordOfRadiance),
  Level1SpellsSection,
  Content.linkEntity(Level1SpellsSection, Spells.Alarm),
  Content.linkEntity(Level1SpellsSection, Spells.AnimalFriendship),
  Content.linkEntity(Level1SpellsSection, Spells.ArmorOfAgathys),
  Content.linkEntity(Level1SpellsSection, Spells.ArmsOfHadar),
  Content.linkEntity(Level1SpellsSection, Spells.Bane),
  Content.linkEntity(Level1SpellsSection, Spells.Bless),
  Content.linkEntity(Level1SpellsSection, Spells.BurningHands),
  Content.linkEntity(Level1SpellsSection, Spells.CharmPerson),
  Content.linkEntity(Level1SpellsSection, Spells.ChromaticOrb),
  Content.linkEntity(Level1SpellsSection, Spells.ColorSpray),
  Content.linkEntity(Level1SpellsSection, Spells.Command),
  Content.linkEntity(Level1SpellsSection, Spells.CompelledDuel),
  Content.linkEntity(Level1SpellsSection, Spells.ComprehendLanguages),
  Content.linkEntity(Level1SpellsSection, Spells.CreateOrDestroyWater),
  Content.linkEntity(Level1SpellsSection, Spells.CureWounds),
  Content.linkEntity(Level1SpellsSection, Spells.DetectEvilAndGood),
  Content.linkEntity(Level1SpellsSection, Spells.DetectMagic),
  Content.linkEntity(Level1SpellsSection, Spells.DetectPoisonAndDisease),
  Content.linkEntity(Level1SpellsSection, Spells.DisguiseSelf),
  Content.linkEntity(Level1SpellsSection, Spells.DissonantWhispers),
  Content.linkEntity(Level1SpellsSection, Spells.DivineFavor),
  Content.linkEntity(Level1SpellsSection, Spells.DivineSmite),
  Content.linkEntity(Level1SpellsSection, Spells.EnsnaringStrike),
  Content.linkEntity(Level1SpellsSection, Spells.Entangle),
  Content.linkEntity(Level1SpellsSection, Spells.ExpeditiousRetreat),
  Content.linkEntity(Level1SpellsSection, Spells.FaerieFire),
  Content.linkEntity(Level1SpellsSection, Spells.FalseLife),
  Content.linkEntity(Level1SpellsSection, Spells.FeatherFall),
  Content.linkEntity(Level1SpellsSection, Spells.FindFamiliar),
  Content.linkEntity(Level1SpellsSection, Spells.FogCloud),
  Content.linkEntity(Level1SpellsSection, Spells.Goodberry),
  Content.linkEntity(Level1SpellsSection, Spells.Grease),
  Content.linkEntity(Level1SpellsSection, Spells.GuidingBolt),
  Content.linkEntity(Level1SpellsSection, Spells.HailOfThorns),
  Content.linkEntity(Level1SpellsSection, Spells.HealingWord),
  Content.linkEntity(Level1SpellsSection, Spells.HellishRebuke),
  Content.linkEntity(Level1SpellsSection, Spells.Heroism),
  Content.linkEntity(Level1SpellsSection, Spells.Hex),
  Content.linkEntity(Level1SpellsSection, Spells.HuntersMark),
  Content.linkEntity(Level1SpellsSection, Spells.IceKnife),
  Content.linkEntity(Level1SpellsSection, Spells.Identify),
  Content.linkEntity(Level1SpellsSection, Spells.IllusoryScript),
  Content.linkEntity(Level1SpellsSection, Spells.InflictWounds),
  Content.linkEntity(Level1SpellsSection, Spells.Jump),
  Content.linkEntity(Level1SpellsSection, Spells.Longstrider),
  Content.linkEntity(Level1SpellsSection, Spells.MageArmor),
  Content.linkEntity(Level1SpellsSection, Spells.MagicMissile),
  Content.linkEntity(Level1SpellsSection, Spells.ProtectionFromEvilAndGood),
  Content.linkEntity(Level1SpellsSection, Spells.PurifyFoodAndDrink),
  Content.linkEntity(Level1SpellsSection, Spells.RayOfSickness),
  Content.linkEntity(Level1SpellsSection, Spells.Sanctuary),
  Content.linkEntity(Level1SpellsSection, Spells.SearingSmite),
  Content.linkEntity(Level1SpellsSection, Spells.Shield),
  Content.linkEntity(Level1SpellsSection, Spells.ShieldOfFaith),
  Content.linkEntity(Level1SpellsSection, Spells.SilentImage),
  Content.linkEntity(Level1SpellsSection, Spells.Sleep),
  Content.linkEntity(Level1SpellsSection, Spells.SpeakWithAnimals),
  Content.linkEntity(Level1SpellsSection, Spells.TashasHideousLaughter),
  Content.linkEntity(Level1SpellsSection, Spells.TensersFloatingDisk),
  Content.linkEntity(Level1SpellsSection, Spells.ThunderousSmite),
  Content.linkEntity(Level1SpellsSection, Spells.Thunderwave),
  Content.linkEntity(Level1SpellsSection, Spells.UnseenServant),
  Content.linkEntity(Level1SpellsSection, Spells.WitchBolt),
  Content.linkEntity(Level1SpellsSection, Spells.WrathfulSmite),
  Level2SpellsSection,
  Content.linkEntity(Level2SpellsSection, Spells.Aid),
  Content.linkEntity(Level2SpellsSection, Spells.AlterSelf),
  Content.linkEntity(Level2SpellsSection, Spells.AnimalMessenger),
  Content.linkEntity(Level2SpellsSection, Spells.ArcaneLock),
  Content.linkEntity(Level2SpellsSection, Spells.ArcaneVigor),
  Content.linkEntity(Level2SpellsSection, Spells.Augury),
  Content.linkEntity(Level2SpellsSection, Spells.Barkskin),
  Content.linkEntity(Level2SpellsSection, Spells.BeastSense),
  Content.linkEntity(Level2SpellsSection, Spells.BlindnessDeafness),
  Content.linkEntity(Level2SpellsSection, Spells.Blur),
  Content.linkEntity(Level2SpellsSection, Spells.CalmEmotions),
  Content.linkEntity(Level2SpellsSection, Spells.CloudOfDaggers),
  Content.linkEntity(Level2SpellsSection, Spells.ContinualFlame),
  Content.linkEntity(Level2SpellsSection, Spells.CordonOfArrows),
  Content.linkEntity(Level2SpellsSection, Spells.CrownOfMadness),
  Content.linkEntity(Level2SpellsSection, Spells.Darkness),
  Content.linkEntity(Level2SpellsSection, Spells.Darkvision),
  Content.linkEntity(Level2SpellsSection, Spells.DetectThoughts),
  Content.linkEntity(Level2SpellsSection, Spells.DragonsBreath),
  Content.linkEntity(Level2SpellsSection, Spells.EnhanceAbility),
  Content.linkEntity(Level2SpellsSection, Spells.EnlargeReduce),
  Content.linkEntity(Level2SpellsSection, Spells.Enthrall),
  Content.linkEntity(Level2SpellsSection, Spells.FindSteed),
  Content.linkEntity(Level2SpellsSection, Spells.FindTraps),
  Content.linkEntity(Level2SpellsSection, Spells.FlameBlade),
  Content.linkEntity(Level2SpellsSection, Spells.FlamingSphere),
  Content.linkEntity(Level2SpellsSection, Spells.GentleRepose),
  Content.linkEntity(Level2SpellsSection, Spells.GustOfWind),
  Content.linkEntity(Level2SpellsSection, Spells.HeatMetal),
  Content.linkEntity(Level2SpellsSection, Spells.HoldPerson),
  Content.linkEntity(Level2SpellsSection, Spells.Invisibility),
  Content.linkEntity(Level2SpellsSection, Spells.Knock),
  Content.linkEntity(Level2SpellsSection, Spells.LesserRestoration),
  Content.linkEntity(Level2SpellsSection, Spells.Levitate),
  Content.linkEntity(Level2SpellsSection, Spells.LocateAnimalsOrPlants),
  Content.linkEntity(Level2SpellsSection, Spells.LocateObject),
  Content.linkEntity(Level2SpellsSection, Spells.MagicMouth),
  Content.linkEntity(Level2SpellsSection, Spells.MagicWeapon),
  Content.linkEntity(Level2SpellsSection, Spells.MelfsAcidArrow),
  Content.linkEntity(Level2SpellsSection, Spells.MindSpike),
  Content.linkEntity(Level2SpellsSection, Spells.MirrorImage),
  Content.linkEntity(Level2SpellsSection, Spells.MistyStep),
  Content.linkEntity(Level2SpellsSection, Spells.Moonbeam),
  Content.linkEntity(Level2SpellsSection, Spells.NystulsMagicAura),
  Content.linkEntity(Level2SpellsSection, Spells.PassWithoutTrace),
  Content.linkEntity(Level2SpellsSection, Spells.PhantasmalForce),
  Content.linkEntity(Level2SpellsSection, Spells.PrayerOfHealing),
  Content.linkEntity(Level2SpellsSection, Spells.ProtectionFromPoison),
  Content.linkEntity(Level2SpellsSection, Spells.RayOfEnfeeblement),
  Content.linkEntity(Level2SpellsSection, Spells.RopeTrick),
  Content.linkEntity(Level2SpellsSection, Spells.ScorchingRay),
  Content.linkEntity(Level2SpellsSection, Spells.SeeInvisibility),
  Content.linkEntity(Level2SpellsSection, Spells.Shatter),
  Content.linkEntity(Level2SpellsSection, Spells.ShiningSmite),
  Content.linkEntity(Level2SpellsSection, Spells.Silence),
  Content.linkEntity(Level2SpellsSection, Spells.SpiderClimb),
  Content.linkEntity(Level2SpellsSection, Spells.SpikeGrowth),
  Content.linkEntity(Level2SpellsSection, Spells.SpiritualWeapon),
  Content.linkEntity(Level2SpellsSection, Spells.Suggestion),
  Content.linkEntity(Level2SpellsSection, Spells.SummonBeast),
  Content.linkEntity(Level2SpellsSection, Spells.WardingBond),
  Content.linkEntity(Level2SpellsSection, Spells.Web),
  Content.linkEntity(Level2SpellsSection, Spells.ZoneOfTruth),
  Level3SpellsSection,
  Content.linkEntity(Level3SpellsSection, Spells.AnimateDead),
  Content.linkEntity(Level3SpellsSection, Spells.AuraOfVitality),
  Content.linkEntity(Level3SpellsSection, Spells.BeaconOfHope),
  Content.linkEntity(Level3SpellsSection, Spells.BestowCurse),
  Content.linkEntity(Level3SpellsSection, Spells.BlindingSmite),
  Content.linkEntity(Level3SpellsSection, Spells.Blink),
  Content.linkEntity(Level3SpellsSection, Spells.CallLightning),
  Content.linkEntity(Level3SpellsSection, Spells.Clairvoyance),
  Content.linkEntity(Level3SpellsSection, Spells.ConjureAnimals),
  Content.linkEntity(Level3SpellsSection, Spells.ConjureBarrage),
  Content.linkEntity(Level3SpellsSection, Spells.Counterspell),
  Content.linkEntity(Level3SpellsSection, Spells.CreateFoodAndWater),
  Content.linkEntity(Level3SpellsSection, Spells.CrusadersMantle),
  Content.linkEntity(Level3SpellsSection, Spells.Daylight),
  Content.linkEntity(Level3SpellsSection, Spells.DispelMagic),
  Content.linkEntity(Level3SpellsSection, Spells.ElementalWeapon),
  Content.linkEntity(Level3SpellsSection, Spells.Fear),
  Content.linkEntity(Level3SpellsSection, Spells.FeignDeath),
  Content.linkEntity(Level3SpellsSection, Spells.Fireball),
  Content.linkEntity(Level3SpellsSection, Spells.Fly),
  Content.linkEntity(Level3SpellsSection, Spells.GaseousForm),
  Content.linkEntity(Level3SpellsSection, Spells.GlyphOfWarding),
  Content.linkEntity(Level3SpellsSection, Spells.Haste),
  Content.linkEntity(Level3SpellsSection, Spells.HungerOfHadar),
  Content.linkEntity(Level3SpellsSection, Spells.HypnoticPattern),
  Content.linkEntity(Level3SpellsSection, Spells.LeomundsTinyHut),
  Content.linkEntity(Level3SpellsSection, Spells.LightningArrow),
  Content.linkEntity(Level3SpellsSection, Spells.LightningBolt),
  Content.linkEntity(Level3SpellsSection, Spells.MagicCircle),
  Content.linkEntity(Level3SpellsSection, Spells.MajorImage),
  Content.linkEntity(Level3SpellsSection, Spells.MassHealingWord),
  Content.linkEntity(Level3SpellsSection, Spells.MeldIntoStone),
  Content.linkEntity(Level3SpellsSection, Spells.Nondetection),
  Content.linkEntity(Level3SpellsSection, Spells.PhantomSteed),
  Content.linkEntity(Level3SpellsSection, Spells.PlantGrowth),
  Content.linkEntity(Level3SpellsSection, Spells.ProtectionFromEnergy),
  Content.linkEntity(Level3SpellsSection, Spells.RemoveCurse),
  Content.linkEntity(Level3SpellsSection, Spells.Revivify),
  Content.linkEntity(Level3SpellsSection, Spells.Sending),
  Content.linkEntity(Level3SpellsSection, Spells.SleetStorm),
  Content.linkEntity(Level3SpellsSection, Spells.Slow),
  Content.linkEntity(Level3SpellsSection, Spells.SpeakWithDead),
  Content.linkEntity(Level3SpellsSection, Spells.SpeakWithPlants),
  Content.linkEntity(Level3SpellsSection, Spells.SpiritGuardians),
  Content.linkEntity(Level3SpellsSection, Spells.StinkingCloud),
  Content.linkEntity(Level3SpellsSection, Spells.SummonFey),
  Content.linkEntity(Level3SpellsSection, Spells.SummonUndead),
  Content.linkEntity(Level3SpellsSection, Spells.Tongues),
  Content.linkEntity(Level3SpellsSection, Spells.VampiricTouch),
  Content.linkEntity(Level3SpellsSection, Spells.WaterBreathing),
  Content.linkEntity(Level3SpellsSection, Spells.WaterWalk),
  Content.linkEntity(Level3SpellsSection, Spells.WindWall),
  Level4SpellsSection,
  Content.linkEntity(Level4SpellsSection, Spells.ArcaneEye),
  Content.linkEntity(Level4SpellsSection, Spells.AuraOfLife),
  Content.linkEntity(Level4SpellsSection, Spells.AuraOfPurity),
  Content.linkEntity(Level4SpellsSection, Spells.Banishment),
  Content.linkEntity(Level4SpellsSection, Spells.Blight),
  Content.linkEntity(Level4SpellsSection, Spells.CharmMonster),
  Content.linkEntity(Level4SpellsSection, Spells.Compulsion),
  Content.linkEntity(Level4SpellsSection, Spells.Confusion),
  Content.linkEntity(Level4SpellsSection, Spells.ConjureMinorElementals),
  Content.linkEntity(Level4SpellsSection, Spells.ConjureWoodlandBeings),
  Content.linkEntity(Level4SpellsSection, Spells.ControlWater),
  Content.linkEntity(Level4SpellsSection, Spells.DeathWard),
  Content.linkEntity(Level4SpellsSection, Spells.DimensionDoor),
  Content.linkEntity(Level4SpellsSection, Spells.DivinationSpell),
  Content.linkEntity(Level4SpellsSection, Spells.DominateBeast),
  Content.linkEntity(Level4SpellsSection, Spells.EvardsBlackTentacles),
  Content.linkEntity(Level4SpellsSection, Spells.Fabricate),
  Content.linkEntity(Level4SpellsSection, Spells.FireShield),
  Content.linkEntity(Level4SpellsSection, Spells.FountOfMoonlight),
  Content.linkEntity(Level4SpellsSection, Spells.FreedomOfMovement),
  Content.linkEntity(Level4SpellsSection, Spells.GiantInsect),
  Content.linkEntity(Level4SpellsSection, Spells.GraspingVine),
  Content.linkEntity(Level4SpellsSection, Spells.GreaterInvisibility),
  Content.linkEntity(Level4SpellsSection, Spells.GuardianOfFaith),
  Content.linkEntity(Level4SpellsSection, Spells.HallucinatoryTerrain),
  Content.linkEntity(Level4SpellsSection, Spells.IceStorm),
  Content.linkEntity(Level4SpellsSection, Spells.LeomundsSecretChest),
  Content.linkEntity(Level4SpellsSection, Spells.LocateCreature),
  Content.linkEntity(Level4SpellsSection, Spells.MordenkainensFaithfulHound),
  Content.linkEntity(Level4SpellsSection, Spells.MordenkainensPrivateSanctum),
  Content.linkEntity(Level4SpellsSection, Spells.OtilukesResilientSphere),
  Content.linkEntity(Level4SpellsSection, Spells.PhantasmalKiller),
  Content.linkEntity(Level4SpellsSection, Spells.Polymorph),
  Content.linkEntity(Level4SpellsSection, Spells.StaggeringSmite),
  Content.linkEntity(Level4SpellsSection, Spells.StoneShape),
  Content.linkEntity(Level4SpellsSection, Spells.Stoneskin),
  Content.linkEntity(Level4SpellsSection, Spells.SummonAberration),
  Content.linkEntity(Level4SpellsSection, Spells.SummonConstruct),
  Content.linkEntity(Level4SpellsSection, Spells.SummonElemental),
  Content.linkEntity(Level4SpellsSection, Spells.VitriolicSphere),
  Content.linkEntity(Level4SpellsSection, Spells.WallOfFire),
  Level5SpellsSection,
  Content.linkEntity(Level5SpellsSection, Spells.AnimateObjects),
  Content.linkEntity(Level5SpellsSection, Spells.AntilifeShell),
  Content.linkEntity(Level5SpellsSection, Spells.Awaken),
  Content.linkEntity(Level5SpellsSection, Spells.BanishingSmite),
  Content.linkEntity(Level5SpellsSection, Spells.BigbysHand),
  Content.linkEntity(Level5SpellsSection, Spells.CircleOfPower),
  Content.linkEntity(Level5SpellsSection, Spells.Cloudkill),
  Content.linkEntity(Level5SpellsSection, Spells.Commune),
  Content.linkEntity(Level5SpellsSection, Spells.CommuneWithNature),
  Content.linkEntity(Level5SpellsSection, Spells.ConeOfCold),
  Content.linkEntity(Level5SpellsSection, Spells.ConjureElemental),
  Content.linkEntity(Level5SpellsSection, Spells.ConjureVolley),
  Content.linkEntity(Level5SpellsSection, Spells.ContactOtherPlane),
  Content.linkEntity(Level5SpellsSection, Spells.Contagion),
  Content.linkEntity(Level5SpellsSection, Spells.Creation),
  Content.linkEntity(Level5SpellsSection, Spells.DestructiveWave),
  Content.linkEntity(Level5SpellsSection, Spells.DispelEvilAndGood),
  Content.linkEntity(Level5SpellsSection, Spells.DominatePerson),
  Content.linkEntity(Level5SpellsSection, Spells.Dream),
  Content.linkEntity(Level5SpellsSection, Spells.FlameStrike),
  Content.linkEntity(Level5SpellsSection, Spells.Geas),
  Content.linkEntity(Level5SpellsSection, Spells.GreaterRestoration),
  Content.linkEntity(Level5SpellsSection, Spells.Hallow),
  Content.linkEntity(Level5SpellsSection, Spells.HoldMonster),
  Content.linkEntity(Level5SpellsSection, Spells.InsectPlague),
  Content.linkEntity(Level5SpellsSection, Spells.JallarzisStormOfRadiance),
  Content.linkEntity(Level5SpellsSection, Spells.LegendLore),
  Content.linkEntity(Level5SpellsSection, Spells.MassCureWounds),
  Content.linkEntity(Level5SpellsSection, Spells.Mislead),
  Content.linkEntity(Level5SpellsSection, Spells.ModifyMemory),
  Content.linkEntity(Level5SpellsSection, Spells.Passwall),
  Content.linkEntity(Level5SpellsSection, Spells.PlanarBinding),
  Content.linkEntity(Level5SpellsSection, Spells.RaiseDead),
  Content.linkEntity(Level5SpellsSection, Spells.RarysTelepathicBond),
  Content.linkEntity(Level5SpellsSection, Spells.Reincarnate),
  Content.linkEntity(Level5SpellsSection, Spells.Scrying),
  Content.linkEntity(Level5SpellsSection, Spells.Seeming),
  Content.linkEntity(Level5SpellsSection, Spells.SteelWindStrike),
  Content.linkEntity(Level5SpellsSection, Spells.SummonCelestial),
  Content.linkEntity(Level5SpellsSection, Spells.SummonDragon),
  Content.linkEntity(Level5SpellsSection, Spells.SwiftQuiver),
  Content.linkEntity(Level5SpellsSection, Spells.SynapticStatic),
  Content.linkEntity(Level5SpellsSection, Spells.Telekinesis),
  Content.linkEntity(Level5SpellsSection, Spells.TeleportationCircle),
  Content.linkEntity(Level5SpellsSection, Spells.TreeStride),
  Content.linkEntity(Level5SpellsSection, Spells.WallOfForce),
  Content.linkEntity(Level5SpellsSection, Spells.WallOfStone),
  Content.linkEntity(Level5SpellsSection, Spells.YolandesRegalPresence),
  Level6SpellsSection,
  Content.linkEntity(Level6SpellsSection, Spells.ArcaneGate),
  Content.linkEntity(Level6SpellsSection, Spells.BladeBarrier),
  Content.linkEntity(Level6SpellsSection, Spells.ChainLightning),
  Content.linkEntity(Level6SpellsSection, Spells.CircleOfDeath),
  Content.linkEntity(Level6SpellsSection, Spells.ConjureFey),
  Content.linkEntity(Level6SpellsSection, Spells.Contingency),
  Content.linkEntity(Level6SpellsSection, Spells.CreateUndead),
  Content.linkEntity(Level6SpellsSection, Spells.Disintegrate),
  Content.linkEntity(Level6SpellsSection, Spells.DrawmijsInstantSummons),
  Content.linkEntity(Level6SpellsSection, Spells.Eyebite),
  Content.linkEntity(Level6SpellsSection, Spells.FindThePath),
  Content.linkEntity(Level6SpellsSection, Spells.FleshToStone),
  Content.linkEntity(Level6SpellsSection, Spells.Forbiddance),
  Content.linkEntity(Level6SpellsSection, Spells.GlobeOfInvulnerability),
  Content.linkEntity(Level6SpellsSection, Spells.GuardsAndWards),
  Content.linkEntity(Level6SpellsSection, Spells.Harm),
  Content.linkEntity(Level6SpellsSection, Spells.Heal),
  Content.linkEntity(Level6SpellsSection, Spells.HeroesFeast),
  Content.linkEntity(Level6SpellsSection, Spells.MagicJar),
  Content.linkEntity(Level6SpellsSection, Spells.MassSuggestion),
  Content.linkEntity(Level6SpellsSection, Spells.MoveEarth),
  Content.linkEntity(Level6SpellsSection, Spells.OtilukesFreezingSphere),
  Content.linkEntity(Level6SpellsSection, Spells.OttosIrresistibleDance),
  Content.linkEntity(Level6SpellsSection, Spells.PlanarAlly),
  Content.linkEntity(Level6SpellsSection, Spells.ProgrammedIllusion),
  Content.linkEntity(Level6SpellsSection, Spells.SummonFiend),
  Content.linkEntity(Level6SpellsSection, Spells.Sunbeam),
  Content.linkEntity(Level6SpellsSection, Spells.TashasBubblingCauldron),
  Content.linkEntity(Level6SpellsSection, Spells.TransportViaPlants),
  Content.linkEntity(Level6SpellsSection, Spells.TrueSeeing),
  Content.linkEntity(Level6SpellsSection, Spells.WallOfIce),
  Content.linkEntity(Level6SpellsSection, Spells.WallOfThorns),
  Content.linkEntity(Level6SpellsSection, Spells.WindWalk),
  Content.linkEntity(Level6SpellsSection, Spells.WordOfRecall),
  Level7SpellsSection,
  Content.linkEntity(Level7SpellsSection, Spells.ConjureCelestial),
  Content.linkEntity(Level7SpellsSection, Spells.DelayedBlastFireball),
  Content.linkEntity(Level7SpellsSection, Spells.DivineWord),
  Content.linkEntity(Level7SpellsSection, Spells.Etherealness),
  Content.linkEntity(Level7SpellsSection, Spells.FingerOfDeath),
  Content.linkEntity(Level7SpellsSection, Spells.FireStorm),
  Content.linkEntity(Level7SpellsSection, Spells.Forcecage),
  Content.linkEntity(Level7SpellsSection, Spells.MirageArcane),
  Content.linkEntity(Level7SpellsSection, Spells.MordenkainensMagnificentMansion),
  Content.linkEntity(Level7SpellsSection, Spells.MordenkainensSword),
  Content.linkEntity(Level7SpellsSection, Spells.PlaneShift),
  Content.linkEntity(Level7SpellsSection, Spells.PowerWordFortify),
  Content.linkEntity(Level7SpellsSection, Spells.PrismaticSpray),
  Content.linkEntity(Level7SpellsSection, Spells.ProjectImage),
  Content.linkEntity(Level7SpellsSection, Spells.Regenerate),
  Content.linkEntity(Level7SpellsSection, Spells.Resurrection),
  Content.linkEntity(Level7SpellsSection, Spells.ReverseGravity),
  Content.linkEntity(Level7SpellsSection, Spells.Sequester),
  Content.linkEntity(Level7SpellsSection, Spells.Simulacrum),
  Content.linkEntity(Level7SpellsSection, Spells.Symbol),
  Content.linkEntity(Level7SpellsSection, Spells.Teleport),
  Level8SpellsSection,
  Content.linkEntity(Level8SpellsSection, Spells.AnimalShapes),
  Content.linkEntity(Level8SpellsSection, Spells.AntimagicField),
  Content.linkEntity(Level8SpellsSection, Spells.AntipathySympathy),
  Content.linkEntity(Level8SpellsSection, Spells.Befuddlement),
  Content.linkEntity(Level8SpellsSection, Spells.Clone),
  Content.linkEntity(Level8SpellsSection, Spells.ControlWeather),
  Content.linkEntity(Level8SpellsSection, Spells.Demiplane),
  Content.linkEntity(Level8SpellsSection, Spells.DominateMonster),
  Content.linkEntity(Level8SpellsSection, Spells.Earthquake),
  Content.linkEntity(Level8SpellsSection, Spells.Glibness),
  Content.linkEntity(Level8SpellsSection, Spells.HolyAura),
  Content.linkEntity(Level8SpellsSection, Spells.IncendiaryCloud),
  Content.linkEntity(Level8SpellsSection, Spells.Maze),
  Content.linkEntity(Level8SpellsSection, Spells.MindBlank),
  Content.linkEntity(Level8SpellsSection, Spells.PowerWordStun),
  Content.linkEntity(Level8SpellsSection, Spells.Sunburst),
  Content.linkEntity(Level8SpellsSection, Spells.Telepathy),
  Content.linkEntity(Level8SpellsSection, Spells.Tsunami),
  Level9SpellsSection,
  Content.linkEntity(Level9SpellsSection, Spells.AstralProjection),
  Content.linkEntity(Level9SpellsSection, Spells.Foresight),
  Content.linkEntity(Level9SpellsSection, Spells.Gate),
  Content.linkEntity(Level9SpellsSection, Spells.Imprisonment),
  Content.linkEntity(Level9SpellsSection, Spells.MassHeal),
  Content.linkEntity(Level9SpellsSection, Spells.MeteorSwarm),
  Content.linkEntity(Level9SpellsSection, Spells.PowerWordHeal),
  Content.linkEntity(Level9SpellsSection, Spells.PowerWordKill),
  Content.linkEntity(Level9SpellsSection, Spells.PrismaticWall),
  Content.linkEntity(Level9SpellsSection, Spells.Shapechange),
  Content.linkEntity(Level9SpellsSection, Spells.StormOfVengeance),
  Content.linkEntity(Level9SpellsSection, Spells.TimeStop),
  Content.linkEntity(Level9SpellsSection, Spells.TruePolymorph),
  Content.linkEntity(Level9SpellsSection, Spells.TrueResurrection),
  Content.linkEntity(Level9SpellsSection, Spells.Weird),
  Content.linkEntity(Level9SpellsSection, Spells.Wish),
]
