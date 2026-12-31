import Zod from 'zod'
import { WeakBrand } from '@bessemer/cornerstone/brand'
import {
  InferObjectPath,
  ObjectPathConcreteType,
  ObjectPathType,
  ParseObjectPath,
  TypePathGet,
  TypePathType,
} from '@bessemer/cornerstone/object/type-path-type'
import { TypePath } from '@bessemer/cornerstone/object/type-path'
import * as TypePaths from '@bessemer/cornerstone/object/type-path'
import * as Arrays from '@bessemer/cornerstone/collection/array'
import * as Assertions from '@bessemer/cornerstone/assertion'
import * as Objects from '@bessemer/cornerstone/object'

// JOHN this probably should be brought into the structured transform regime
export type ObjectPath<T extends TypePathType = TypePathType> = ObjectPathConcreteType & WeakBrand<'TypePath', T> & WeakBrand<'ObjectPath'>

export const of = <T extends ObjectPathConcreteType>(value: T): ObjectPath<InferObjectPath<T>> => {
  return value as ObjectPath<InferObjectPath<T>>
}

export const from = <T extends string>(path: T): ObjectPath<ParseObjectPath<T>> => {
  const typePath = TypePaths.from(path)

  typePath.forEach((it) => {
    Assertions.assert(it !== '*', () => 'ObjectPaths do not allow for wildcard selectors')

    if (Array.isArray(it)) {
      Assertions.assert(it.length === 1, () => 'ObjectPaths do not allow for multiple index selectors or array slices')
    }
  })

  return typePath as ObjectPath<ParseObjectPath<T>>
}

export const Schema = Zod.union([Zod.array(Zod.string()), Zod.string()]).transform((it) => {
  if (Array.isArray(it)) {
    return of(it)
  } else {
    return from(it)
  }
})

export const getValue = <T extends ObjectPathType, N>(path: ObjectPath<T>, object: N): TypePathGet<T, N> => {
  return TypePaths.getValue(path, object)
}

export const getAnyValue = (path: ObjectPath, object: unknown): unknown => {
  return TypePaths.getValue(path, object)
}

export const applyValue = <T extends ObjectPathType, N>(path: ObjectPath<T>, object: N, valueToApply: TypePathGet<T, N>): N => {
  return applyAnyValue(path, object, valueToApply) as N
}

export const applyAnyValue = (path: ObjectPath, object: unknown, valueToApply: unknown): unknown => {
  const applyAt = (current: unknown, depth: number): unknown => {
    if (depth === path.length) {
      return valueToApply
    }

    const selector = path[depth]!
    if (Array.isArray(current)) {
      const index = Array.isArray(selector) ? Arrays.only(selector) : Number(selector)
      Assertions.assert(Number.isInteger(index), () => `Can't apply non-numeric selector: ${selector} to array at ObjectPath: ${path}`)
      const copy = [...current]
      copy[index] = applyAt(current[index], depth + 1)
      return copy
    }

    Assertions.assert(
      Objects.isObject(current) && !Array.isArray(selector),
      () => `Unable to apply value: ${valueToApply} at ObjectPath: ${path} against object: ${object}`
    )
    const parent = current as Record<string, unknown>
    const key = selector as string
    return { ...parent, [key]: applyAt(parent[key], depth + 1) }
  }

  return applyAt(object, 0)
}

export const matches = <MatchingPath extends TypePathType>(
  targetPath: ObjectPath,
  matchingPath: TypePath<MatchingPath>
): targetPath is ObjectPath<MatchingPath> => {
  return TypePaths.matches(targetPath, matchingPath)
}

export const intersect = <TargetPath extends TypePathType, IntersectingPath extends TypePathType>(
  targetPath: ObjectPath<TargetPath>,
  intersectingPath: TypePath<IntersectingPath>
): ObjectPath => {
  return TypePaths.intersect(targetPath, intersectingPath) as ObjectPath
}
