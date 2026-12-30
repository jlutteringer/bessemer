import { Damage } from '@simulacrum/ruleset'

export const Acid = Damage.defineDamageType('acid', { name: 'Acid', description: 'Corrosive liquids and digestive enzymes.' })

export const Bludgeoning = Damage.defineDamageType('bludgeoning', { name: 'Bludgeoning', description: 'Blunt objects, constriction, and falling.' })

export const Cold = Damage.defineDamageType('cold', { name: 'Cold', description: 'Freezing water and icy blasts.' })

export const Fire = Damage.defineDamageType('fire', { name: 'Fire', description: 'Flames and unbearable heat.' })

export const Force = Damage.defineDamageType('force', { name: 'Force', description: 'Pure magical energy.' })

export const Lightning = Damage.defineDamageType('lightning', { name: 'Lightning', description: 'Electricity.' })

export const Necrotic = Damage.defineDamageType('necrotic', { name: 'Necrotic', description: 'Energy that drains life.' })

export const Piercing = Damage.defineDamageType('piercing', { name: 'Piercing', description: 'Fangs and other objects that puncture.' })

export const Poison = Damage.defineDamageType('poison', { name: 'Poison', description: 'Toxic gas and venom.' })

export const Psychic = Damage.defineDamageType('psychic', { name: 'Psychic', description: 'Energy that rends the mind.' })

export const Radiant = Damage.defineDamageType('radiant', { name: 'Radiant', description: 'Holy energy and searing radiation.' })

export const Slashing = Damage.defineDamageType('slashing', { name: 'Slashing', description: 'Claws and other cutting objects.' })

export const Thunder = Damage.defineDamageType('thunder', { name: 'Thunder', description: 'Concussive sound.' })

export const AllDamageTypes = [Acid, Bludgeoning, Cold, Fire, Force, Lightning, Necrotic, Piercing, Poison, Psychic, Radiant, Slashing, Thunder]
