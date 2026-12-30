import { Abilities, ActionDurations, Actions, CharacterEffects } from '@simulacrum/ruleset'
import { NumericExpressions } from '@bessemer/cornerstone/expression'
import { ActionRole, MovementType, TriggerEvent, TurnBoundary } from '@simulacrum/ruleset/action'
import { ActionClass } from '@simulacrum/ruleset/action-class'
import { Melee, WeaponAttack } from '@simulacrum/ruleset-dnd5e/action-tag'
import { PlayerCharacteristics } from '@simulacrum/ruleset-dnd5e/characteristic'
import { Prone } from '@simulacrum/ruleset-dnd5e/condition'
import { Slashing } from '@simulacrum/ruleset-dnd5e/damage-type'
import { WeaponMasteryLoadout } from '@simulacrum/ruleset-dnd5e/loadout'
import { AttackRoll } from '@simulacrum/ruleset-dnd5e/test-tag'

const { ConstitutionSave, MovementSpeed, StrengthModifier, StrengthSaveDC } = PlayerCharacteristics

const untilStartOfNextTurn = ActionDurations.rounds(1, { boundary: TurnBoundary.TurnStart })

export const Club = Abilities.defineAbility('weapon-mastery/club', {
  actions: [
    Actions.action({
      description: "Hitting the same creature more than once with this property doesn't reduce its Speed by more than 10 feet.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Club, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Slowed', {
            duration: untilStartOfNextTurn,
            effects: [Actions.bonus(MovementSpeed, -10)],
          }),
        ]),
      ],
    }),
  ],
  name: 'Club (Slow)',
  loadout: WeaponMasteryLoadout,
})

export const Dagger = Abilities.defineAbility('weapon-mastery/dagger', {
  effects: [
    CharacterEffects.descriptive(
      'When you make the extra attack of the **Light** property with a Dagger, you can make it as part of the Attack action instead of as a Bonus Action. You can make this extra attack only once per turn.'
    ),
  ],
  name: 'Dagger (Nick)',
  loadout: WeaponMasteryLoadout,
})

export const Greatclub = Abilities.defineAbility('weapon-mastery/greatclub', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Greatclub, and the target is a Large or smaller creature.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.move(MovementType.Push, 10)])],
    }),
  ],
  name: 'Greatclub (Push)',
  loadout: WeaponMasteryLoadout,
})

export const Handaxe = Abilities.defineAbility('weapon-mastery/handaxe', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Handaxe, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive('You have **Advantage** on your next attack roll against it before the end of your next turn.'),
        ]),
      ],
    }),
  ],
  name: 'Handaxe (Vex)',
  loadout: WeaponMasteryLoadout,
})

export const Javelin = Abilities.defineAbility('weapon-mastery/javelin', {
  actions: [
    Actions.action({
      description: "Hitting the same creature more than once with this property doesn't reduce its Speed by more than 10 feet.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Javelin, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Slowed', {
            duration: untilStartOfNextTurn,
            effects: [Actions.bonus(MovementSpeed, -10)],
          }),
        ]),
      ],
    }),
  ],
  name: 'Javelin (Slow)',
  loadout: WeaponMasteryLoadout,
})

export const LightHammer = Abilities.defineAbility('weapon-mastery/light-hammer', {
  effects: [
    CharacterEffects.descriptive(
      'When you make the extra attack of the **Light** property with a Light Hammer, you can make it as part of the Attack action instead of as a Bonus Action. You can make this extra attack only once per turn.'
    ),
  ],
  name: 'Light Hammer (Nick)',
  loadout: WeaponMasteryLoadout,
})

export const Mace = Abilities.defineAbility('weapon-mastery/mace', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Mace.',
      },
      effects: [
        Actions.on(ActionRole.Object, [Actions.descriptive('It has **Disadvantage** on its next attack roll before the start of your next turn.')]),
      ],
    }),
  ],
  name: 'Mace (Sap)',
  loadout: WeaponMasteryLoadout,
})

export const Quarterstaff = Abilities.defineAbility('weapon-mastery/quarterstaff', {
  actions: [
    Actions.action({
      description: 'If you made the attack roll with an ability modifier other than Strength, the DC uses that modifier instead.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Quarterstaff.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: StrengthSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.condition(Prone)],
            },
          }),
        ]),
      ],
    }),
  ],
  name: 'Quarterstaff (Topple)',
  loadout: WeaponMasteryLoadout,
})

export const Sickle = Abilities.defineAbility('weapon-mastery/sickle', {
  effects: [
    CharacterEffects.descriptive(
      'When you make the extra attack of the **Light** property with a Sickle, you can make it as part of the Attack action instead of as a Bonus Action. You can make this extra attack only once per turn.'
    ),
  ],
  name: 'Sickle (Nick)',
  loadout: WeaponMasteryLoadout,
})

export const Spear = Abilities.defineAbility('weapon-mastery/spear', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Spear.',
      },
      effects: [
        Actions.on(ActionRole.Object, [Actions.descriptive('It has **Disadvantage** on its next attack roll before the start of your next turn.')]),
      ],
    }),
  ],
  name: 'Spear (Sap)',
  loadout: WeaponMasteryLoadout,
})

export const Dart = Abilities.defineAbility('weapon-mastery/dart', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Dart, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive('You have **Advantage** on your next attack roll against it before the end of your next turn.'),
        ]),
      ],
    }),
  ],
  name: 'Dart (Vex)',
  loadout: WeaponMasteryLoadout,
})

export const LightCrossbow = Abilities.defineAbility('weapon-mastery/light-crossbow', {
  actions: [
    Actions.action({
      description: "Hitting the same creature more than once with this property doesn't reduce its Speed by more than 10 feet.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Light Crossbow, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Slowed', {
            duration: untilStartOfNextTurn,
            effects: [Actions.bonus(MovementSpeed, -10)],
          }),
        ]),
      ],
    }),
  ],
  name: 'Light Crossbow (Slow)',
  loadout: WeaponMasteryLoadout,
})

export const Shortbow = Abilities.defineAbility('weapon-mastery/shortbow', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Shortbow, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive('You have **Advantage** on your next attack roll against it before the end of your next turn.'),
        ]),
      ],
    }),
  ],
  name: 'Shortbow (Vex)',
  loadout: WeaponMasteryLoadout,
})

export const Sling = Abilities.defineAbility('weapon-mastery/sling', {
  actions: [
    Actions.action({
      description: "Hitting the same creature more than once with this property doesn't reduce its Speed by more than 10 feet.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Sling, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Slowed', {
            duration: untilStartOfNextTurn,
            effects: [Actions.bonus(MovementSpeed, -10)],
          }),
        ]),
      ],
    }),
  ],
  name: 'Sling (Slow)',
  loadout: WeaponMasteryLoadout,
})

export const Battleaxe = Abilities.defineAbility('weapon-mastery/battleaxe', {
  actions: [
    Actions.action({
      description: 'If you made the attack roll with an ability modifier other than Strength, the DC uses that modifier instead.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Battleaxe.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: StrengthSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.condition(Prone)],
            },
          }),
        ]),
      ],
    }),
  ],
  name: 'Battleaxe (Topple)',
  loadout: WeaponMasteryLoadout,
})

export const Flail = Abilities.defineAbility('weapon-mastery/flail', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Flail.',
      },
      effects: [
        Actions.on(ActionRole.Object, [Actions.descriptive('It has **Disadvantage** on its next attack roll before the start of your next turn.')]),
      ],
    }),
  ],
  name: 'Flail (Sap)',
  loadout: WeaponMasteryLoadout,
})

export const Glaive = Abilities.defineAbility('weapon-mastery/glaive', {
  actions: [
    Actions.action({
      description: 'The damage uses the ability modifier you made the attack roll with, and can be increased only by increasing that modifier.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [AttackRoll],
        requirement: 'You attacked with a Glaive.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(StrengthModifier.variable, Slashing)])],
    }),
  ],
  name: 'Glaive (Graze)',
  loadout: WeaponMasteryLoadout,
})

export const Greataxe = Abilities.defineAbility('weapon-mastery/greataxe', {
  actions: [
    Actions.action({
      description: 'You can make this extra attack only once per turn.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [Melee],
        },
        requirement: 'You attacked with a Greataxe.',
      },
      effects: [
        Actions.select({
          from: ActionRole.Object,
          range: 5,
          effects: [
            Actions.descriptive('If it is also within your reach, make a melee attack roll against it with the Greataxe:'),
            Actions.useAttack(
              {
                tags: [Melee, WeaponAttack],
              },
              {
                damageBonus: Actions.negative(NumericExpressions.max([0, StrengthModifier.variable])),
              }
            ),
          ],
        }),
      ],
    }),
  ],
  name: 'Greataxe (Cleave)',
  loadout: WeaponMasteryLoadout,
})

export const Greatsword = Abilities.defineAbility('weapon-mastery/greatsword', {
  actions: [
    Actions.action({
      description: 'The damage uses the ability modifier you made the attack roll with, and can be increased only by increasing that modifier.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.FailsTest,
        tests: [AttackRoll],
        requirement: 'You attacked with a Greatsword.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.damage(StrengthModifier.variable, Slashing)])],
    }),
  ],
  name: 'Greatsword (Graze)',
  loadout: WeaponMasteryLoadout,
})

export const Halberd = Abilities.defineAbility('weapon-mastery/halberd', {
  actions: [
    Actions.action({
      description: 'You can make this extra attack only once per turn.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        source: {
          tags: [Melee],
        },
        requirement: 'You attacked with a Halberd.',
      },
      effects: [
        Actions.select({
          from: ActionRole.Object,
          range: 5,
          effects: [
            Actions.descriptive('If it is also within your reach, make a melee attack roll against it with the Halberd:'),
            Actions.useAttack(
              {
                tags: [Melee, WeaponAttack],
              },
              {
                damageBonus: Actions.negative(NumericExpressions.max([0, StrengthModifier.variable])),
              }
            ),
          ],
        }),
      ],
    }),
  ],
  name: 'Halberd (Cleave)',
  loadout: WeaponMasteryLoadout,
})

export const Lance = Abilities.defineAbility('weapon-mastery/lance', {
  actions: [
    Actions.action({
      description: 'If you made the attack roll with an ability modifier other than Strength, the DC uses that modifier instead.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Lance.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: StrengthSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.condition(Prone)],
            },
          }),
        ]),
      ],
    }),
  ],
  name: 'Lance (Topple)',
  loadout: WeaponMasteryLoadout,
})

export const Longsword = Abilities.defineAbility('weapon-mastery/longsword', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Longsword.',
      },
      effects: [
        Actions.on(ActionRole.Object, [Actions.descriptive('It has **Disadvantage** on its next attack roll before the start of your next turn.')]),
      ],
    }),
  ],
  name: 'Longsword (Sap)',
  loadout: WeaponMasteryLoadout,
})

export const Maul = Abilities.defineAbility('weapon-mastery/maul', {
  actions: [
    Actions.action({
      description: 'If you made the attack roll with an ability modifier other than Strength, the DC uses that modifier instead.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Maul.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: StrengthSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.condition(Prone)],
            },
          }),
        ]),
      ],
    }),
  ],
  name: 'Maul (Topple)',
  loadout: WeaponMasteryLoadout,
})

export const Morningstar = Abilities.defineAbility('weapon-mastery/morningstar', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Morningstar.',
      },
      effects: [
        Actions.on(ActionRole.Object, [Actions.descriptive('It has **Disadvantage** on its next attack roll before the start of your next turn.')]),
      ],
    }),
  ],
  name: 'Morningstar (Sap)',
  loadout: WeaponMasteryLoadout,
})

export const Pike = Abilities.defineAbility('weapon-mastery/pike', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Pike, and the target is a Large or smaller creature.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.move(MovementType.Push, 10)])],
    }),
  ],
  name: 'Pike (Push)',
  loadout: WeaponMasteryLoadout,
})

export const Rapier = Abilities.defineAbility('weapon-mastery/rapier', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Rapier, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive('You have **Advantage** on your next attack roll against it before the end of your next turn.'),
        ]),
      ],
    }),
  ],
  name: 'Rapier (Vex)',
  loadout: WeaponMasteryLoadout,
})

export const Scimitar = Abilities.defineAbility('weapon-mastery/scimitar', {
  effects: [
    CharacterEffects.descriptive(
      'When you make the extra attack of the **Light** property with a Scimitar, you can make it as part of the Attack action instead of as a Bonus Action. You can make this extra attack only once per turn.'
    ),
  ],
  name: 'Scimitar (Nick)',
  loadout: WeaponMasteryLoadout,
})

export const Shortsword = Abilities.defineAbility('weapon-mastery/shortsword', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Shortsword, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive('You have **Advantage** on your next attack roll against it before the end of your next turn.'),
        ]),
      ],
    }),
  ],
  name: 'Shortsword (Vex)',
  loadout: WeaponMasteryLoadout,
})

export const Trident = Abilities.defineAbility('weapon-mastery/trident', {
  actions: [
    Actions.action({
      description: 'If you made the attack roll with an ability modifier other than Strength, the DC uses that modifier instead.',
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Trident.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.test({
            offense: StrengthSaveDC,
            defense: ConstitutionSave,
            defenderRolls: true,
            outcomes: {
              success: [Actions.condition(Prone)],
            },
          }),
        ]),
      ],
    }),
  ],
  name: 'Trident (Topple)',
  loadout: WeaponMasteryLoadout,
})

export const Warhammer = Abilities.defineAbility('weapon-mastery/warhammer', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Warhammer, and the target is a Large or smaller creature.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.move(MovementType.Push, 10)])],
    }),
  ],
  name: 'Warhammer (Push)',
  loadout: WeaponMasteryLoadout,
})

export const WarPick = Abilities.defineAbility('weapon-mastery/war-pick', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a War Pick.',
      },
      effects: [
        Actions.on(ActionRole.Object, [Actions.descriptive('It has **Disadvantage** on its next attack roll before the start of your next turn.')]),
      ],
    }),
  ],
  name: 'War Pick (Sap)',
  loadout: WeaponMasteryLoadout,
})

export const Whip = Abilities.defineAbility('weapon-mastery/whip', {
  actions: [
    Actions.action({
      description: "Hitting the same creature more than once with this property doesn't reduce its Speed by more than 10 feet.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Whip, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Slowed', {
            duration: untilStartOfNextTurn,
            effects: [Actions.bonus(MovementSpeed, -10)],
          }),
        ]),
      ],
    }),
  ],
  name: 'Whip (Slow)',
  loadout: WeaponMasteryLoadout,
})

export const Blowgun = Abilities.defineAbility('weapon-mastery/blowgun', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Blowgun, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive('You have **Advantage** on your next attack roll against it before the end of your next turn.'),
        ]),
      ],
    }),
  ],
  name: 'Blowgun (Vex)',
  loadout: WeaponMasteryLoadout,
})

export const HandCrossbow = Abilities.defineAbility('weapon-mastery/hand-crossbow', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Hand Crossbow, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive('You have **Advantage** on your next attack roll against it before the end of your next turn.'),
        ]),
      ],
    }),
  ],
  name: 'Hand Crossbow (Vex)',
  loadout: WeaponMasteryLoadout,
})

export const HeavyCrossbow = Abilities.defineAbility('weapon-mastery/heavy-crossbow', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Heavy Crossbow, and the target is a Large or smaller creature.',
      },
      effects: [Actions.on(ActionRole.Object, [Actions.move(MovementType.Push, 10)])],
    }),
  ],
  name: 'Heavy Crossbow (Push)',
  loadout: WeaponMasteryLoadout,
})

export const Longbow = Abilities.defineAbility('weapon-mastery/longbow', {
  actions: [
    Actions.action({
      description: "Hitting the same creature more than once with this property doesn't reduce its Speed by more than 10 feet.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Longbow, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Slowed', {
            duration: untilStartOfNextTurn,
            effects: [Actions.bonus(MovementSpeed, -10)],
          }),
        ]),
      ],
    }),
  ],
  name: 'Longbow (Slow)',
  loadout: WeaponMasteryLoadout,
})

export const Musket = Abilities.defineAbility('weapon-mastery/musket', {
  actions: [
    Actions.action({
      description: "Hitting the same creature more than once with this property doesn't reduce its Speed by more than 10 feet.",
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Musket, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.condition('Slowed', {
            duration: untilStartOfNextTurn,
            effects: [Actions.bonus(MovementSpeed, -10)],
          }),
        ]),
      ],
    }),
  ],
  name: 'Musket (Slow)',
  loadout: WeaponMasteryLoadout,
})

export const Pistol = Abilities.defineAbility('weapon-mastery/pistol', {
  actions: [
    Actions.action({
      class: ActionClass.Free,
      trigger: {
        event: TriggerEvent.HitsWithAttack,
        requirement: 'You attacked with a Pistol, and the attack deals damage to the target.',
      },
      effects: [
        Actions.on(ActionRole.Object, [
          Actions.descriptive('You have **Advantage** on your next attack roll against it before the end of your next turn.'),
        ]),
      ],
    }),
  ],
  name: 'Pistol (Vex)',
  loadout: WeaponMasteryLoadout,
})

export const WeaponMasteries = [
  Club,
  Dagger,
  Greatclub,
  Handaxe,
  Javelin,
  LightHammer,
  Mace,
  Quarterstaff,
  Sickle,
  Spear,
  Dart,
  LightCrossbow,
  Shortbow,
  Sling,
  Battleaxe,
  Flail,
  Glaive,
  Greataxe,
  Greatsword,
  Halberd,
  Lance,
  Longsword,
  Maul,
  Morningstar,
  Pike,
  Rapier,
  Scimitar,
  Shortsword,
  Trident,
  Warhammer,
  WarPick,
  Whip,
  Blowgun,
  HandCrossbow,
  HeavyCrossbow,
  Longbow,
  Musket,
  Pistol,
]

export const AllWeaponMasteryEntities = WeaponMasteries
