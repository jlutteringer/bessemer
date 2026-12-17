import { Expression } from '@bessemer/cornerstone/expression'
import { ValueOf } from 'type-fest'

export type Range = Expression<number>

export type DistanceUnit = {
  singular: string
  plural: string
}

export const AreaShape = {
  Cone: 'Cone',
  Cube: 'Cube',
  Cylinder: 'Cylinder',
  Line: 'Line',
  Sphere: 'Sphere',
} as const
export type AreaShape = ValueOf<typeof AreaShape>

export type Area =
  | { type: typeof AreaShape.Cone; length: Expression<number> }
  | { type: typeof AreaShape.Cube; size: Expression<number> }
  | { type: typeof AreaShape.Cylinder; radius: Expression<number>; height: Expression<number> }
  | { type: typeof AreaShape.Line; length: Expression<number>; width: Expression<number> }
  | { type: typeof AreaShape.Sphere; radius: Expression<number> }
