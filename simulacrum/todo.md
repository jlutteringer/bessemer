# TODO

## Improve trait filter semantics

An option only offers a trait if _all_ of the trait's tags are in its filter (`Traits.applyFilter`). Now that spells have
both a rank and a school tag, a filter has to list every school it allows as well as the ranks, so `UpToRank1/2/3` in
`packages/ruleset-dnd5e/src/tag/spell.ts` include all the schools just to keep Spells Known working (the comment at the top of that
file explains this). This gets awkward as traits pick up more tags (it's effectively an OR across all tags rather than
"rank ≤ N AND school = X").

Find a filter model that can express both, e.g. per-dimension constraints.

## 5e ability score cap for fixed feat increases

Feat ability score choices are capped at 20 via a prerequisite, but feats with a fixed +1 to one score (e.g. Actor's Charisma +1) still apply it past 20.

Possible fix: an optional `maximum` expression on characteristics (e.g. a `StrengthMaximum` characteristic that Primal Champion can raise), clamped before set patches so items like the Belt of Giant Strength can still exceed it.

## Fix the context / Bessemer context situation

## Khydrian Drift abilities: remaining model gaps

Most KD abilities are now formalized with the action model. These still lean on text or have a known gap; work them one at a time.

1. **Range-dependent rolls on attack actions** (Sniper Rifle). "Disadvantage against targets within Medium range" needs attack actions to support a roll that depends on the target's distance. Still in the action's description.
2. **Modifiers don't reach condition definitions** (Living Bomb + Arsonist). `evaluateActions` only modifies effects inline in an action tree, so Arsonist's +1 Fire potency and +1 round of Burning no longer apply to the Living Bomb condition definition. `matchesFilter` also matches conditions by id, not by condition tag, so a definition tagged Burning doesn't match a Burning filter.
3. **Show modelled passive effects** (Cloak of the Magi, Arsonist, Stormlord, armor). The UI only shows `CharacterEffects.descriptive` passives, so ModifyCharacteristic and ModifyActionEffect need matching descriptives to be visible. Describe them from the model (e.g. "+3 Armor Class"), then drop the redundant descriptives.
4. **Rewind semantics**. Modelled as: when a creature within 12 squares is hit by an attack, the triggering action has no effect on that creature. Confirm that "hit by an effect" is always an attack in KD, and that cancel should be per-target rather than the whole action.
5. **Stub abilities with no rules**. Most hardpoints (Grid Integrated Visor, Infrared Visor, Plasteel Explosive, Dueling Brace, Rebreather, Cardio Module, Gravity Boots, Optical Sight, Extra Ammunition, Grenade Launcher, Grappling Hook Launcher, Jet Boots, EMP Launcher, Net Launcher, Aim Stabilizer, Eradu Strength Amplifier, Environmental Control Systems, Shield Generator, Javelin Missile System, Sentry Drone Package), the cyberware (Ocular Implants, Myomer Armature, Kinetic Limbs) and No Armor have no rules yet.

## Action model gaps

- Heightening tables (PF2e Summon Animal, Untamed Shift) stay as text.
- Durations: whether rests and daily preparations move from GameTimeUnit into ruleset tags; 4e aftereffects (on a successful save only); modifiers on duration tests (advantage on a save).
- Perception filters on targets ("each enemy in the burst you can see", Come and Get It).
- Text costs (expend a heal spell, a material component) and DCs from tables (Battle Medicine, Recognize Spell) are stand-ins.
