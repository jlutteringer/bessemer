import { Content } from '@simulacrum/ruleset'
import * as ConditionTags from '@simulacrum/ruleset-khydrian-drift/condition'
import * as DamageTypeEntities from '@simulacrum/ruleset-khydrian-drift/damage-type'
import * as ActionEconomy from '@simulacrum/ruleset-khydrian-drift/action-economy'

export const Combat = Content.defineSection('combat', {
  content: {
    name: 'Combat',
    description: `This section covers the rules for running combat in Khydrian Drift, from the moment a fight breaks out to the moment the last combatant falls, flees, or surrenders. Whether it’s a firefight in a neon-lit alley, a boarding action on a drifting freighter, or a duel between augmented soldiers, every combat encounter uses the same framework.

Combat is organized into rounds and turns, as described in [The Order of Combat](content:combat/order-of-combat). On its turn, a creature moves using the rules in [Movement and Position](content:combat/movement-and-position) and acts using the options in [Major Actions in Combat](content:combat/major-actions). Attacks are resolved as described in [Making an Attack](content:combat/making-an-attack), and their consequences are covered by [Damage and Healing](content:combat/damage-and-healing) and [Conditions](content:combat/conditions).`,
  },
})

export const OrderOfCombat = Content.defineSection('combat/order-of-combat', {
  parent: Combat,
  content: {
    name: 'The Order of Combat',
    description: `A typical combat encounter is a clash between two sides. The game organizes the chaos of combat into a cycle of rounds and turns. A round represents about 6 seconds in the game world. During a round, each participant in a battle takes a [turn](content:combat/turn). The order of turns is determined at the beginning of a combat encounter, when everyone rolls [initiative](content:combat/initiative). Once everyone has taken a turn, the fight continues to the next round if neither side has defeated the other.

1. Establish positions. The GM decides where all the characters and creatures are located. Given the characters’ stated positions in the room or other location, the GM figures out where, how far away, and in what direction the adversaries are.

2. [Roll initiative](content:combat/initiative). Everyone involved in the combat encounter rolls initiative, determining the order of combatants’ turns. Anyone who is surprised when combat starts rolls with disadvantage.

3. Begin the round. Each participant in the battle takes a [turn](content:combat/turn) in initiative order.

4. End the round. When everyone involved in the combat has had a turn, the round ends. Repeat step 3 until the fighting stops.`,
  },
})

export const Initiative = Content.defineSection('combat/initiative', {
  parent: OrderOfCombat,
  content: {
    name: 'Initiative',
    description: `Initiative determines the order of [turns](content:combat/turn) during combat. When combat starts, every participant makes an [agility](characteristic:agility) check to determine their place in the initiative order. To speed up combat, the GM can make one roll for an entire group of identical creatures, so each member of the group acts at the same time.

The GM ranks the combatants in order from the one with the highest check total to the one with the lowest. This is the order (called the initiative order) in which they act during each round. The initiative order remains the same from round to round, unless modified by other circumstances such as new combatants arriving or abilities which alter the initiative ordering.

If a tie occurs, the GM decides the order among tied NPCs, and the players decide the order among their tied characters. The GM can decide the order if the tie is between an NPC and a player character.

The GM determines whether anyone involved in a combat encounter is surprised. A creature is typically surprised when it is caught in an ambush, or when it fails to notice an enemy before the fight starts, such as when the enemy’s [Stealth](characteristic:skill/stealth) beats the creature’s [Vigilance](characteristic:skill/vigilance).

A creature that is surprised when combat starts has disadvantage on its initiative check.`,
  },
})

export const Turn = Content.defineSection('combat/turn', {
  parent: OrderOfCombat,
  content: {
    name: 'Turn',
    description: `On a turn, a creature can move a distance up to its [movement speed](characteristic:movement-speed), take one [major action](resource-pool:major-action), take one [minor action](resource-pool:minor-action), and take any number of [free actions](content:combat/free-action).

It decides whether to move first or take its action first. Its speed, sometimes called walking speed, is noted in its statistics.

A creature can forgo moving, taking an action, or doing anything at all on its turn. If you can’t decide what to do on your turn, consider taking the [Dodge](content:combat/dodge) or [Ready](content:combat/ready) major action.

At the end of its turn, as long as it is able to take actions, a creature always takes the [sustain action](content:combat/sustain-phase). This typically involves replenishing its [soak pool](content:creatures/soak-points) and maintaining any ongoing effects.`,
  },
})

export const MajorAction = Content.linkEntity(Turn, ActionEconomy.MajorActions)

export const MinorAction = Content.linkEntity(Turn, ActionEconomy.MinorActions)

export const FreeAction = Content.defineSection('combat/free-action', {
  parent: Turn,
  content: {
    name: 'Free Action',
    description: `Free actions take so little time or effort that you can take any number of them on your turn, as long as you are able to take actions. They cover the flourishes that need neither your action nor your move. For example, you can communicate however you are able, through brief utterances and gestures, as you take your turn.

Some abilities can also be used as a Free Action, when the ability states that you can do so. The GM may limit free actions that would be unreasonable to repeat many times in a single turn.`,
  },
})

export const ReactionAction = Content.defineSection('combat/reaction', {
  parent: Turn,
  content: {
    name: 'Reaction',
    description: `Certain abilities and situations allow you to take a special action called a Reaction. A Reaction is an instant response to a trigger of some kind, which can occur on your turn or on someone else’s turn. The Opportunity Attack is the most common type of Reaction.

When you take a Reaction, you can’t take another one until the start of your next turn. If the Reaction interrupts another creature’s turn, that creature can continue its turn right after the Reaction.`,
  },
})

export const SustainPhase = Content.defineSection('combat/sustain-phase', {
  parent: Turn,
  content: {
    name: 'Sustain Phase',
    description: `You automatically take the sustain steps at the end of your turn.`,
  },
})

export const MovementAndPosition = Content.defineSection('combat/movement-and-position', {
  parent: Combat,
  content: {
    name: 'Movement and Position',
    description: `In combat, characters and creatures are in constant motion, often using movement and position to gain the upper hand.

On your turn, you can move a distance up to your speed. You can use as much or as little of your speed as you like on your turn, following the rules here.

Your movement can include jumping, [climbing](content:combat/climbing), [flying](content:combat/flying-movement), and swimming. These different modes of movement can be combined with walking, or they can constitute your entire move. However you’re moving, you deduct the distance of each part of your move from your speed until it is used up or until you are done moving.`,
  },
})

export const BreakingUpYourMove = Content.defineSection('combat/breaking-up-your-move', {
  parent: MovementAndPosition,
  content: {
    name: 'Breaking Up Your Move',
    description: `You can break up your movement on your turn, using some of your speed before and after your action. For example, if you have a speed of 6, you can move 2, take your action, and then move 4.

If you take an action that includes more than one weapon attack, you can break up your movement even further by moving between those attacks. For example, a Warblade who can make two attacks and who has a speed of 5 could move 2, make an attack, move 3, and then attack again.`,
  },
})

export const UsingDifferentSpeeds = Content.defineSection('combat/using-different-speeds', {
  parent: MovementAndPosition,
  content: {
    name: 'Using Different Speeds',
    description: `If you have more than one speed, such as your walking speed and a flying speed, you can switch back and forth between your speeds during your move.

Whenever you switch, subtract the distance you’ve already moved from the new speed. The result determines how much farther you can move. If the result is 0 or less, you can’t use the new speed during the current move.

For example, if you have a speed of 6 and a flying speed of 12 because you have a jetpack, you could fly 4, then walk 2, and then leap into the air to fly 6 more.`,
  },
})

export const DifficultTerrain = Content.defineSection('combat/difficult-terrain', {
  parent: MovementAndPosition,
  content: {
    name: 'Difficult Terrain',
    description: `Combat rarely takes place in bare rooms or on featureless plains. Collapsed tunnels, crowded markets, rusted catwalks—the setting of a typical encounter contains difficult terrain.

Every square of movement in difficult terrain costs 1 extra square. This rule is true even if multiple things in a space count as difficult terrain.

Low furniture, rubble, wreckage, steep stairs, snow, and shallow water are examples of difficult terrain. The space of another creature, whether hostile or not, also counts as difficult terrain.`,
  },
})

export const BeingProne = Content.defineSection('combat/being-prone', {
  parent: MovementAndPosition,
  content: {
    name: 'Being Prone',
    description: `Combatants often find themselves lying on the ground, either because they are knocked down or because they throw themselves down. In the game, they are Prone.

You can drop prone without using any of your speed. Standing up takes more effort; doing so costs an amount of movement equal to half your speed.

For example, if your speed is 6 squares, you must spend 3 squares of movement to stand up. You can’t stand up if you don’t have enough movement left or if your speed is 0.

To move while prone, you must crawl or use an ability such as teleportation. Each square you crawl costs 1 extra square of movement. Crawling 1 square in difficult terrain, therefore, costs 3 squares of movement.`,
  },
})

export const InteractingWithObjects = Content.defineSection('combat/interacting-with-objects', {
  parent: MovementAndPosition,
  content: {
    name: 'Interacting with Objects Around You',
    description: `Here are a few examples of the sorts of things you can do in tandem with your movement and action:

- draw or holster a weapon
- open or close a door
- take a medpack out of your bag
- pick up a dropped gun
- grab a datapad from a table
- swipe a keycard
- press a button or throw a switch
- turn off a light
- put on a mask or a helmet
- pull up the hood of your coat
- put your ear to a door
- kick a small object
- plug a cable into a port
- hand an item to another character`,
  },
})

export const MovingAroundOtherCreatures = Content.defineSection('combat/moving-around-other-creatures', {
  parent: MovementAndPosition,
  content: {
    name: 'Moving Around Other Creatures',
    description: `You can move through a non-hostile creature’s space. In contrast, you can move through a hostile creature’s space only if the creature is at least two sizes larger or smaller than you. Remember that another creature’s space is difficult terrain for you.

Whether a creature is a friend or an enemy, you can’t willingly end your move in its space.

If you leave a hostile creature’s reach during your move, you provoke an opportunity attack.`,
  },
})

export const Climbing = Content.defineSection('combat/climbing', {
  parent: MovementAndPosition,
  content: {
    name: 'Climbing',
    description: `While climbing, each square a creature moves costs 1 extra square of movement, unless it has a climbing speed. A creature with a climbing speed can use it to move up, down and across vertical surfaces without paying this extra cost.

Climbing a slippery surface, or one with few handholds, may require a successful [Athletics](characteristic:skill/athletics) check, as determined by the GM. If the check fails, the creature makes no progress, or falls if the GM decides the surface is dangerous enough.`,
  },
})

export const FlyingMovement = Content.defineSection('combat/flying-movement', {
  parent: MovementAndPosition,
  content: {
    name: 'Flying Movement',
    description: `Flying creatures enjoy many benefits of mobility, but they must also deal with the danger of falling. If a flying creature is knocked prone, has its speed reduced to 0, or is otherwise deprived of the ability to move, the creature falls, unless it has the ability to hover or something else is holding it aloft.`,
  },
})

export const Space = Content.defineSection('combat/space', {
  parent: MovementAndPosition,
  content: {
    name: 'Space',
    description: `A creature’s space is the area, in squares, that it effectively controls in combat, not an expression of its physical dimensions. A typical [Medium](content:creatures/medium) creature isn’t a full square wide, for example, but it does control a 1-square space. If a Medium security guard stands in a 1-square-wide doorway, other creatures can’t get through unless the guard lets them.

A creature’s space also reflects the area it needs to fight effectively. For that reason, there’s a limit to the number of creatures that can surround another creature in combat. Assuming Medium combatants, eight creatures can fit in the squares around another one.

Because larger creatures take up more space, fewer of them can surround a creature. If five [Large](content:creatures/large) creatures crowd around a Medium or smaller one, there’s little room for anyone else. In contrast, as many as twenty Medium creatures can surround a [Gargantuan](content:creatures/gargantuan) one.`,
  },
})

export const SqueezingIntoASmallerSpace = Content.defineSection('combat/squeezing-into-a-smaller-space', {
  parent: Space,
  content: {
    name: 'Squeezing into a Smaller Space',
    description: `A creature can squeeze through a space that is large enough for a creature one [size](content:creatures/size) smaller than it. Thus, a Large creature can squeeze through a passage that’s only 1 square wide. While squeezing through a space, each square the creature moves there costs 1 extra square of movement, and it has disadvantage on attack rolls. Attack rolls against the creature have advantage while it’s in the smaller space.`,
  },
})

export const MajorActions = Content.defineSection('combat/major-actions', {
  parent: Combat,
  content: {
    name: 'Major Actions in Combat',
    description: `When you take your major action on your turn, you can take one of the actions presented here, an action from one of your abilities, or an action that you improvise. Many creatures have action options of their own in their stat blocks.

When you describe an action not detailed elsewhere in the rules, the GM tells you whether that action is possible and what kind of roll you need to make, if any, to determine success or failure.`,
  },
})

export const BasicAttack = Content.defineSection('combat/basic-attack', {
  parent: MajorActions,
  content: {
    name: 'Basic Attack',
    description: `The most common action to take in combat is a basic attack, whether you are swinging a saber, firing a carbine, or brawling with your fists. With this action, you make one melee or ranged attack. See [Making an Attack](content:combat/making-an-attack) for the rules that govern attacks.

Certain abilities allow you to make more than one attack with this action.`,
  },
})

export const UseAnAbility = Content.defineSection('combat/use-an-ability', {
  parent: MajorActions,
  content: {
    name: 'Use an Ability',
    description: `Many of your abilities give you actions you can take in combat. Each one lists what it costs to use, such as a [major action](resource-pool:major-action), a [minor action](resource-pool:minor-action), or a [reaction](content:combat/reaction), and often [stamina](content:creatures/stamina-points) as well. Using an ability is, therefore, not necessarily a major action. You can’t use an ability if you can’t pay its full cost.`,
  },
})

export const Dash = Content.defineSection('combat/dash', {
  parent: MajorActions,
  content: {
    name: 'Dash',
    description: `When you take the dash action, you gain extra movement for the current turn. The increase equals your speed, after applying any modifiers. With a speed of 4 squares, for example, you can move up to 8 squares on your turn if you dash.

Any increase or decrease to your speed changes this additional movement by the same amount. If your speed of 4 squares is reduced to 3 squares, for instance, you can move up to 6 squares this turn if you dash.`,
  },
})

export const Disengage = Content.defineSection('combat/disengage', {
  parent: MajorActions,
  content: {
    name: 'Disengage',
    description: `If you take the Disengage action, your movement doesn’t provoke [opportunity attacks](content:combat/opportunity-attacks) for the rest of the turn.`,
  },
})

export const Dodge = Content.defineSection('combat/dodge', {
  parent: MajorActions,
  content: {
    name: 'Dodge',
    description: `When you take the Dodge action, you focus entirely on avoiding attacks. Until the start of your next turn, any attack roll made against you has disadvantage if you can see the attacker. You lose this benefit if you are [incapacitated](condition-tag:incapacitated) or if your speed drops to 0.`,
  },
})

export const Help = Content.defineSection('combat/help', {
  parent: MajorActions,
  content: {
    name: 'Help',
    description: `You can lend your aid to another creature in the completion of a task. When you take the help action, the creature you aid gains advantage on the next check it makes to perform the task you are helping with, provided that it makes the check before the start of your next turn.

Alternatively, you can aid a friendly creature in attacking a creature within 1 square of you. You feint, distract the target, or in some other way team up to make your ally’s attack more effective. If your ally attacks the target before your next turn, the first attack roll is made with advantage.`,
  },
})

export const Hide = Content.defineSection('combat/hide', {
  parent: MajorActions,
  content: {
    name: 'Hide',
    description: `When you take the Hide action, you make a [Stealth](characteristic:skill/stealth) check in an attempt to hide. If you succeed, you gain certain benefits, as described in the [Unseen Attackers and Targets](content:combat/unseen-attackers-and-targets) section.`,
  },
})

export const Ready = Content.defineSection('combat/ready', {
  parent: MajorActions,
  content: {
    name: 'Ready',
    description: `Sometimes you want to get the jump on a foe or wait for a particular circumstance before you act. To do so, you can take the Ready action on your turn, which lets you act using your [reaction](content:combat/reaction) before the start of your next turn.

First, you decide what perceivable circumstance will trigger your reaction. Then, you choose the action you will take in response to that trigger, or you choose to move up to your speed in response to it. Examples include “If the guard steps onto the platform, I’ll pull the lever that drops it,” and “If the drone moves next to me, I move away.”

When the trigger occurs, you can either take your reaction right after the trigger finishes or ignore the trigger. Remember that you can take only one reaction per round.

When you ready an ability, you pay its costs when you ready it. If the trigger never occurs, or you ignore it, those costs are still spent.`,
  },
})

export const Search = Content.defineSection('combat/search', {
  parent: MajorActions,
  content: {
    name: 'Search',
    description: `When you take the Search action, you devote your attention to finding something. Depending on the nature of your search, the GM might have you make a [Vigilance](characteristic:skill/vigilance) check or an [Investigation](characteristic:skill/investigation) check.`,
  },
})

export const UseAnObject = Content.defineSection('combat/use-an-object', {
  parent: MajorActions,
  content: {
    name: 'Use an Object',
    description: `You normally interact with an object while doing something else, such as when you draw a weapon as part of an attack. When an object requires your action for its use, you take the Use an Object action. This action is also useful when you want to interact with more than one object on your turn.`,
  },
})

export const MakingAnAttack = Content.defineSection('combat/making-an-attack', {
  parent: Combat,
  content: {
    name: 'Making an Attack',
    description: `Whether you’re striking with a melee weapon, firing a weapon at range, or making an attack roll as part of an ability, an attack has a simple structure.

1. **Choose a target.** Pick a target within your attack’s range: a creature, an object, or a location.
2. **Determine modifiers.** The GM determines whether the target has cover and whether you have advantage or disadvantage against the target. In addition, special abilities and other effects can apply penalties or bonuses to your attack roll.
3. **Resolve the Attack.** You make the attack roll. On a hit, you roll damage, unless the particular attack has rules that specify otherwise. Some attacks cause special effects in addition to or instead of dealing damage.

If there’s ever any question whether something you’re doing counts as an attack, the rule is simple: if you’re making an attack roll, you’re making an attack.`,
  },
})

export const AttackRolls = Content.defineSection('combat/attack-rolls', {
  parent: MakingAnAttack,
  content: {
    name: 'Attack Rolls',
    description: `When you make an attack, your attack roll determines whether the attack hits or misses. To make an attack roll, roll a d20 and add the appropriate modifiers. If the total of the roll plus modifiers equals or exceeds the target’s [defense](content:creatures/defense-rating) that the attack targets, the attack hits. A character’s defenses are calculated from its attributes, as described in [Defense Rating](content:characters/defense-rating), whereas a creature’s defenses are in its stat block.`,
  },
})

export const ModifiersToTheRoll = Content.defineSection('combat/modifiers-to-the-roll', {
  parent: AttackRolls,
  content: {
    name: 'Modifiers to the Roll',
    description: `When a character makes an attack roll, they add the [attack rating](content:characters/attack-rating) the attack calls for. An attack rating combines one of the character’s attributes with their proficiency bonus. When any other creature makes an attack roll, it uses whatever modifier is provided in its stat block.

**Attribute**: Melee weapon attacks use [Brawn](characteristic:brawn), and ranged weapon attacks use [Agility](characteristic:agility). Many abilities also require an attack roll, and the ability’s text says which attribute it uses.

**Proficiency Bonus**: Your [proficiency bonus](characteristic:proficiency-bonus) is already part of each of your attack ratings, so you don’t add it again.`,
  },
})

export const Rolling1Or20 = Content.defineSection('combat/rolling-1-or-20', {
  parent: AttackRolls,
  content: {
    name: 'Rolling 1 or 20',
    description: `Sometimes fate blesses or curses a combatant, causing the novice to hit and the veteran to miss.

If the d20 roll for an attack is a 20, the attack hits regardless of any modifiers or the target’s defense. This is called a critical hit. If the d20 roll for an attack is a 1, the attack misses regardless of any modifiers or the target’s defense.`,
  },
})

export const UnseenAttackersAndTargets = Content.defineSection('combat/unseen-attackers-and-targets', {
  parent: MakingAnAttack,
  content: {
    name: 'Unseen Attackers and Targets',
    description: `Combatants often try to escape their foes’ notice by hiding, cloaking themselves, or lurking in darkness.

When you attack a target that you can’t see, you have disadvantage on the attack roll. This is true whether you’re guessing the target’s location or you’re targeting a creature you can hear but not see. If the target isn’t in the location you targeted, you automatically miss, but the GM typically just says that the attack missed, not whether you guessed the target’s location correctly.

When a creature can’t see you, you have advantage on attack rolls against it. If you are hidden, both unseen and unheard, when you make an attack, you give away your location when the attack hits or misses.`,
  },
})

export const RangedAttacks = Content.defineSection('combat/ranged-attacks', {
  parent: MakingAnAttack,
  content: {
    name: 'Ranged Attacks',
    description: `When you make a ranged attack, you fire a gun, throw something, or otherwise send a projectile to strike a foe at a distance. Many abilities also involve making a ranged attack.`,
  },
})

export const Range = Content.defineSection('combat/range', {
  parent: RangedAttacks,
  content: {
    name: 'Range',
    description: `You can make a ranged attack only against a target within the attack’s range. You can’t attack a target beyond it.

Some weapons are also harder to use at certain distances. The [Sniper Rifle](ability:weapon/sniper-rifle), for example, has disadvantage on attacks against nearby targets.`,
  },
})

export const RangedAttacksInCloseCombat = Content.defineSection('combat/ranged-attacks-in-close-combat', {
  parent: RangedAttacks,
  content: {
    name: 'Ranged Attacks in Close Combat',
    description: `Aiming a ranged attack is more difficult when a foe is next to you. When you make a ranged attack with a weapon, an ability, or some other means, you have disadvantage on the attack roll if you are within 1 square of a [Hostile](creature-tag:hostile) creature who can see you and who isn’t [incapacitated](condition-tag:incapacitated).`,
  },
})

export const MeleeAttacks = Content.defineSection('combat/melee-attacks', {
  parent: MakingAnAttack,
  content: {
    name: 'Melee Attacks',
    description: `Used in hand-to-hand combat, a melee attack allows you to attack a foe within your reach. A melee attack typically uses a handheld weapon, such as a saber, a glaive, or a gravity hammer. Other creatures might strike with claws, teeth, or a mechanical limb. Many abilities also involve making a melee attack.

Most creatures have a reach of 1 square, and can attack targets within that distance when making a melee attack. Some weapons have a greater reach, as do certain creatures (typically those larger than Medium), as noted in their descriptions.

Instead of using a weapon, you can make an unarmed strike: a punch, kick, head-butt, or similar forceful blow (none of which count as weapons). On a hit, an unarmed strike deals [Physical](damage-type:physical) damage equal to 1 + your [Brawn potency](characteristic:brawn-potency).`,
  },
})

export const OpportunityAttacks = Content.defineSection('combat/opportunity-attacks', {
  parent: MeleeAttacks,
  content: {
    name: 'Opportunity Attacks',
    description: `In a fight, everyone is constantly watching for a chance to strike an enemy who is fleeing or passing by. Such a strike is called an opportunity attack.

You can make an opportunity attack when a [Hostile](creature-tag:hostile) creature that you can see moves out of your reach. To make the opportunity attack, you use your [reaction](content:combat/reaction) to make one melee attack against the provoking creature. The attack occurs right before the creature leaves your reach.

You can avoid provoking an opportunity attack by taking the [Disengage](content:combat/disengage) action. You also don’t provoke an opportunity attack when you teleport or when someone or something moves you without using your movement, action, or reaction. For example, you don’t provoke an opportunity attack if an explosion hurls you out of a foe’s reach or if gravity causes you to fall past an enemy.`,
  },
})

export const TwoWeaponFighting = Content.defineSection('combat/two-weapon-fighting', {
  parent: MeleeAttacks,
  content: {
    name: 'Two-Weapon Fighting',
    description: `When you make a [basic attack](content:combat/basic-attack) with a [Light](ability-tag:weapon/light) weapon that you’re holding in one hand, you can use a [minor action](resource-pool:minor-action) to attack with a different Light weapon that you’re holding in the other hand. You don’t add your [potency](content:characters/potency) to the damage of the second attack, unless it is negative.`,
  },
})

export const Grappling = Content.defineSection('combat/grappling', {
  parent: MeleeAttacks,
  content: {
    name: 'Grappling',
    description: `When you want to grab a creature or wrestle with it, you can use your basic attack to make a special melee attack, a grapple. If you’re able to make multiple attacks with that action, this attack replaces one of them.

The target of your grapple must be no more than one size larger than you and must be within your reach. Using at least one free hand, you try to seize the target by making a grapple check instead of an attack roll: an [Athletics](characteristic:skill/athletics) check contested by the target’s Athletics or [Coordination](characteristic:skill/coordination) check (the target chooses which to use). If you succeed, the target is [grappled](condition-tag:grappled). You can release the target whenever you like (no action required).

**Escaping a Grapple**: A grappled creature can use its major action to escape. To do so, it must succeed on an Athletics or Coordination check contested by your Athletics check.

**Moving a Grappled Creature**: When you move, you can drag or carry the grappled creature with you, but your speed is halved, unless the creature is two or more sizes smaller than you.`,
  },
})

export const ContestsInCombat = Content.defineSection('combat/contests-in-combat', {
  parent: MakingAnAttack,
  content: {
    name: 'Contests in Combat',
    description: `Battle often involves pitting your prowess against that of your foe. Such a challenge is represented by a contest. The most common contests that require an action in combat are [grappling](content:combat/grappling) and [shoving a creature](content:combat/shoving-a-creature). The GM can use these contests as models for improvising others.`,
  },
})

export const ShovingACreature = Content.defineSection('combat/shoving-a-creature', {
  parent: ContestsInCombat,
  content: {
    name: 'Shoving a Creature',
    description: `You can use your basic attack to make a special melee attack to shove a creature, either to knock it [prone](condition-tag:prone) or push it away from you. If you’re able to make multiple attacks with that action, this attack replaces one of them.

The target must be no more than one size larger than you and must be within your reach. Instead of making an attack roll, you make an [Athletics](characteristic:skill/athletics) check contested by the target’s Athletics or [Coordination](characteristic:skill/coordination) check (the target chooses which to use). If you win the contest, you either knock the target prone or push it 1 square away from you.`,
  },
})

export const Cover = Content.defineSection('combat/cover', {
  parent: Combat,
  content: {
    name: 'Cover',
    description: `Walls, trees, creatures, and other obstacles can provide cover during combat, making a target more difficult to harm. A creature benefits from cover only when an attack or other effect originates on the opposite side of the cover.

There are three degrees of cover. If a target is behind multiple sources of cover, only the most protective degree of cover applies—the bonuses are not cumulative. For example, if a target is behind a creature that gives half cover and a tree trunk that gives three-quarters cover, the target has three-quarters cover.

A target with **half cover** has a +2 bonus to its Armor Class and Reflex defense. A target has half cover if an obstacle blocks at least half of its body. Examples include a low wall, a large piece of furniture, a narrow tree trunk, or another creature (enemy or friend).

A target with **three-quarters cover** has a +5 bonus to its Armor Class and Reflex defense. A target has three-quarters cover if approximately three-quarters of it is covered by an obstacle, such as a gate, a bunker, or a thick tree trunk.

A target with **total cover** cannot be targeted directly by abilities. However, some abilities can reach such a target by including it in an area of effect. A target has total cover if it is completely concealed by an obstacle.`,
  },
})

export const DamageAndHealing = Content.defineSection('combat/damage-and-healing', {
  parent: Combat,
  content: {
    name: 'Damage and Healing',
    description: `A creature’s [vitality pool](characteristic:vitality-pool) represents a combination of physical and mental durability, the will to live, and luck. Creatures with a larger vitality pool are more difficult to kill. Those with a smaller one are more fragile.

There are three amounts that come into play when taking damage: vitality points, temporary vitality points, and [soak points](content:creatures/soak-points). Whenever a creature takes damage, soak points absorb damage first, then excess damage is absorbed by temporary vitality points, and then the remainder of the damage, if any, is finally removed from the vitality pool.`,
  },
})

export const DamageTypes = Content.defineSection('combat/damage-types', {
  parent: DamageAndHealing,
  content: {
    name: 'Damage Types',
    description: `Every source of damage has a type, which describes how it harms its target.`,
  },
})

export const AcidDamageSection = Content.linkEntity(DamageTypes, DamageTypeEntities.Acid)
export const BallisticDamageSection = Content.linkEntity(DamageTypes, DamageTypeEntities.Ballistic)
export const ElectricDamageSection = Content.linkEntity(DamageTypes, DamageTypeEntities.Electric)
export const FireDamageSection = Content.linkEntity(DamageTypes, DamageTypeEntities.Fire)
export const PhysicalDamageSection = Content.linkEntity(DamageTypes, DamageTypeEntities.Physical)

export const TemporaryVitalityPoints = Content.defineSection('combat/temporary-vitality-points', {
  parent: DamageAndHealing,
  content: {
    name: 'Temporary Vitality Points',
    description: `Some abilities confer temporary vitality points to a creature. Temporary vitality points aren't actual vitality points; they are a buffer against damage, a pool of vitality points that protect you from injury.

Because temporary vitality points are separate from your actual vitality points, they can exceed your vitality pool maximum. A character can, therefore, be at full vitality points and receive temporary vitality points.

Healing can't restore temporary vitality points, and they can't be added together. If you have temporary vitality points and receive more of them, you decide whether to keep the ones you have or to gain the new ones. For example, if an ability grants you 12 temporary vitality points when you already have 10, you can have 12 or 10, not 22.

If your vitality point value is 0, receiving temporary vitality points doesn't restore you to consciousness or stabilize you. They can still absorb damage directed at you while you're in that state, but only true healing can save you.

Unless a feature that grants you temporary vitality points has a duration, they last until they're depleted or you finish a long rest.`,
  },
})

export const TakingDamage = Content.defineSection('combat/taking-damage', {
  parent: DamageAndHealing,
  content: {
    name: 'Taking Damage',
    description: `When a creature takes damage, it is applied in a specific order:

1. **Soak Points:** Damage is first reduced by any available soak points. If the damage is completely absorbed by the soak points, the creature takes no further damage.

2. **Temporary Vitality Points:** If damage remains after applying soak points, the remaining damage is applied to the creature's temporary vitality points. If temporary vitality points are reduced to zero, any excess damage continues to the next step.

3. **Vitality Pool:** Any damage remaining after temporary vitality points are depleted is then removed from the creature's vitality pool.

**Examples**

- **Example 1: Damage Absorbed by Soak:** A creature with 5 soak points, 0 temporary vitality points, and 20 vitality points takes 3 damage. The 3 damage is absorbed entirely by the soak points, reducing them to 2. The creature's temporary vitality points and vitality pool remain unchanged.
- **Example 2: Damage Absorbed by Temporary Vitality and Soak:** A creature with 2 soak points, 5 temporary vitality points, and 20 vitality points takes 10 damage. The 2 soak points are used first, reducing them to 0 and the incoming damage to 8. The remaining 8 damage is applied to temporary vitality points, reducing them to 0. Since only 5 temporary vitality points were available, 3 damage remains. The final 3 damage is removed from the vitality pool, reducing it from 20 to 17.
- **Example 3: Damage Reaches Vitality Pool:** A creature with 0 soak points, 0 temporary vitality points, and 15 vitality points takes 7 damage. The damage is applied directly to the vitality pool, reducing it to 8. If this damage reduces the vitality pool to 0, the creature becomes incapacitated and dying.`,
  },
})

export const Healing = Content.defineSection('combat/healing', {
  parent: DamageAndHealing,
  content: {
    name: 'Healing',
    description: `Damage is not permanent unless it results in death. Healing, whether from rest, a tech ability, or a medpack, restores vitality points instantly.

When a creature receives healing, the vitality points regained are added to its current total, but they cannot exceed its vitality pool maximum. Any excess vitality points are lost. For example, if a Commando with 14 current vitality points has a vitality pool maximum of 20, and a specialist grants 8 vitality points of healing, the commando regains 6 vitality points, not 8.

A creature that has died cannot regain vitality points unless it is first restored to life.`,
  },
})

export const HealingSurges = Content.defineSection('combat/healing-surges', {
  parent: Healing,
  content: {
    name: 'Healing Surges',
    description: `A healing surge heals approximately 1⁄4th of your max health when you use it. There are restrictions on when you can use a healing surge (such as in battle), and some effects can cause you to lose a healing surge without healing (poison, failure in a skill challenge, etc).

You start with a baseline of eight healing surges per day. Certain traits you gain as you level up may modify this limit.

Outside of combat you can usually use healing surges freely. After combat you must take a short rest before spending surges and then you can spend any number you desire.

However, you cannot simply use a healing surge any time you please during combat. Usually, an ability or passive effect granted by you or an ally might let you use a healing surge in combat.

The amount of vitality points a healing surge heals, known as your healing surge value, is 1/4th of your maximum vitality pool rounded down. Some traits can increase your healing surge value.

You generally regain half of your healing surge maximum after completing a long rest. Some effects like poisons or failures in skill challenges may prevent you from regaining all of your surges.`,
  },
})

export const DroppingTo0VitalityPoints = Content.defineSection('combat/dropping-to-0-vitality-points', {
  parent: DamageAndHealing,
  content: {
    name: 'Dropping to 0 Vitality Points',
    description: `Whenever a creature’s vitality pool reaches zero, it is incapacitated and dying. From here, it can either stabilize or die outright, as explained in the following sections.`,
  },
})

export const DeathSavingThrows = Content.defineSection('combat/death-saving-throws', {
  parent: DroppingTo0VitalityPoints,
  content: {
    name: 'Death Saving Throws',
    description: `Whenever you start your turn and are dying, you must make a special roll, called a death saving throw, to determine whether you creep closer to death or hang onto life. This roll isn't tied to any attribute. You are in the hands of fate now, aided only by abilities that improve your chances.

Roll a d20. If the roll is 10 or higher, you succeed. Otherwise, you fail. A success or failure has no effect by itself. On your third success, you become stable (see below). On your fourth failure, you die. The successes and failures don't need to be consecutive; keep track of both until you become stable or die. The number of successes is reset to zero when you regain any vitality points or become stable. The number of failures is reset to zero after you finish a long rest.

When you make a death saving throw and roll a 1 on the d20, it counts as two failures. If you roll a 20 on the d20, you regain 1 vitality point.

If you take any damage while you have 0 vitality, you suffer a death saving throw failure. If the damage is from a critical hit, you suffer two failures instead. If the damage equals or exceeds your vitality pool maximum, you suffer instant death.`,
  },
})

export const StabilizingACreature = Content.defineSection('combat/stabilizing-a-creature', {
  parent: DroppingTo0VitalityPoints,
  content: {
    name: 'Stabilizing a Creature',
    description: `The best way to save a dying creature with 0 vitality is to heal it. If healing is unavailable, the creature can at least be stabilized so that it is no longer dying and doesn’t need to continue to make death saving throws.

You can use your action to administer first aid to an unconscious creature and attempt to stabilize it, which requires a successful DC 15 [Medicine](characteristic:skill/medicine) check.

A stable creature isn’t dying, and therefore doesn't make death saving throws, even though it has 0 vitality points, but it does remain incapacitated. The creature stops being stable, and must start making death saving throws again, if it takes any damage. A stable creature that isn't healed regains 1 vitality point after 1d4 hours.`,
  },
})

export const InstantDeath = Content.defineSection('combat/instant-death', {
  parent: DroppingTo0VitalityPoints,
  content: {
    name: 'Instant Death',
    description: `Massive damage can kill you instantly. When damage reduces you to 0 vitality and there is damage remaining, you die if the remaining damage equals or exceeds your vitality pool maximum.

For example, an adept with a vitality pool maximum of 12 currently has 6 vitality points. If she takes 18 damage to vitality from an attack, she is reduced to 0 vitality, but 12 damage remains. Because the remaining damage equals or exceeds her vitality pool maximum, the adept dies.`,
  },
})

export const KnockingACreatureOut = Content.defineSection('combat/knocking-a-creature-out', {
  parent: DroppingTo0VitalityPoints,
  content: {
    name: 'Knocking a Creature Out',
    description: `Sometimes an attacker wants to incapacitate a foe, rather than deal a killing blow. When an attacker reduces a creature to 0 vitality points with a melee attack, the attacker can choose to knock the creature out. The attacker can make this choice the instant the damage is dealt. The creature falls unconscious and is stable.`,
  },
})

export const NpcsAndDeath = Content.defineSection('combat/npcs-and-death', {
  parent: DroppingTo0VitalityPoints,
  content: {
    name: 'NPCs and Death',
    description: `Most GMs have an NPC die the instant it drops to 0 vitality, rather than having it fall unconscious and make death saving throws.

Mighty villains and special nonplayer characters are common exceptions; the GM might have them fall unconscious and follow the same rules as player characters.`,
  },
})

export const Conditions = Content.defineSection('combat/conditions', {
  parent: Combat,
  content: {
    name: 'Conditions',
    description: `Conditions change what a creature can do, usually for the worse. A creature gains a condition from an ability or other effect, and the condition lasts until that effect's duration runs out or something ends it. A creature can be affected by several conditions at once, but gaining a condition it already has doesn't stack unless the condition's description says otherwise.

The conditions are ${ConditionTags.AllConditions.map((it) => `[${it.name}](${it.id})`).join(', ')}.`,
  },
})

export const Blinded = Content.linkEntity(Conditions, ConditionTags.Blinded)

export const Burning = Content.linkEntity(Conditions, ConditionTags.Burning)

export const Charmed = Content.linkEntity(Conditions, ConditionTags.Charmed)

export const Deafened = Content.linkEntity(Conditions, ConditionTags.Deafened)

export const Exhaustion = Content.linkEntity(Conditions, ConditionTags.Exhaustion)

export const Frightened = Content.linkEntity(Conditions, ConditionTags.Frightened)

export const Grappled = Content.linkEntity(Conditions, ConditionTags.Grappled)

export const Incapacitated = Content.linkEntity(Conditions, ConditionTags.Incapacitated)

export const Invisible = Content.linkEntity(Conditions, ConditionTags.Invisible)

export const Paralyzed = Content.linkEntity(Conditions, ConditionTags.Paralyzed)

export const Petrified = Content.linkEntity(Conditions, ConditionTags.Petrified)

export const Poisoned = Content.linkEntity(Conditions, ConditionTags.Poisoned)

export const Primed = Content.linkEntity(Conditions, ConditionTags.Primed)

export const Prone = Content.linkEntity(Conditions, ConditionTags.Prone)

export const Restrained = Content.linkEntity(Conditions, ConditionTags.Restrained)

export const Stunned = Content.linkEntity(Conditions, ConditionTags.Stunned)

export const Unconscious = Content.linkEntity(Conditions, ConditionTags.Unconscious)

export const Vulnerable = Content.linkEntity(Conditions, ConditionTags.Vulnerable)

export const CombatContent = [
  Combat,
  OrderOfCombat,
  Initiative,
  Turn,
  MajorAction,
  MinorAction,
  FreeAction,
  ReactionAction,
  SustainPhase,
  MovementAndPosition,
  BreakingUpYourMove,
  UsingDifferentSpeeds,
  DifficultTerrain,
  BeingProne,
  InteractingWithObjects,
  MovingAroundOtherCreatures,
  Climbing,
  FlyingMovement,
  Space,
  SqueezingIntoASmallerSpace,
  MajorActions,
  BasicAttack,
  UseAnAbility,
  Dash,
  Disengage,
  Dodge,
  Help,
  Hide,
  Ready,
  Search,
  UseAnObject,
  MakingAnAttack,
  AttackRolls,
  ModifiersToTheRoll,
  Rolling1Or20,
  UnseenAttackersAndTargets,
  RangedAttacks,
  Range,
  RangedAttacksInCloseCombat,
  MeleeAttacks,
  OpportunityAttacks,
  TwoWeaponFighting,
  Grappling,
  ContestsInCombat,
  ShovingACreature,
  Cover,
  DamageAndHealing,
  DamageTypes,
  AcidDamageSection,
  BallisticDamageSection,
  ElectricDamageSection,
  FireDamageSection,
  PhysicalDamageSection,
  TemporaryVitalityPoints,
  TakingDamage,
  Healing,
  HealingSurges,
  DroppingTo0VitalityPoints,
  DeathSavingThrows,
  StabilizingACreature,
  InstantDeath,
  KnockingACreatureOut,
  NpcsAndDeath,
  Conditions,
  Blinded,
  Burning,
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
  Primed,
  Prone,
  Restrained,
  Stunned,
  Unconscious,
  Vulnerable,
]
