import { WeakBrand } from '@bessemer/cornerstone/brand'
import {
  ExistingTypePath,
  InferObjectPath,
  ObjectPathConcreteType,
  ObjectPathType,
  ParseObjectPath,
  TypePathConcreteType,
  TypePathGet,
  TypePathSet,
  TypePathType,
} from '@bessemer/cornerstone/object/type-path-type'
import { TypePath } from '@bessemer/cornerstone/object/type-path'
import * as TypePaths from '@bessemer/cornerstone/object/type-path'
import * as Arrays from '@bessemer/cornerstone/collection/array'
import * as Assertions from '@bessemer/cornerstone/assertion'
import * as Objects from '@bessemer/cornerstone/object'
import * as Results from '@bessemer/cornerstone/result'
import { Result } from '@bessemer/cornerstone/result'
import * as ResourceKeys from '@bessemer/cornerstone/resource-key'
import * as ErrorEvents from '@bessemer/cornerstone/error/error-event'
import { ErrorEvent } from '@bessemer/cornerstone/error/error-event'
import * as ZodUtil from '@bessemer/cornerstone/zod-util'

export const Namespace = ResourceKeys.createNamespace('object-path')
export type ObjectPath<T extends TypePathType = TypePathType> = ObjectPathConcreteType & WeakBrand<'TypePath', T> & WeakBrand<'ObjectPath'>

export const of = <const T extends ObjectPathConcreteType>(value: T): ObjectPath<InferObjectPath<T>> => {
  return ErrorEvents.unpackResult(fromTypePath(TypePaths.of(value))) as ObjectPath<InferObjectPath<T>>
}

export const fromTypePath = (path: TypePath): Result<ObjectPath, ErrorEvent> => {
  if (!path.every((it) => (Array.isArray(it) ? it.length === 1 : it !== '*'))) {
    return Results.failure(
      ErrorEvents.invalidValue(path, {
        namespace: Namespace,
        message: `ObjectPaths can't have wildcards or multiple indices: ${JSON.stringify(path)}`,
      })
    )
  }

  return Results.success(path as unknown as ObjectPath)
}

export const parseString = <T extends string>(path: T): Result<ObjectPath<ParseObjectPath<T>>, ErrorEvent> => {
  return Results.flatMap(TypePaths.parseString(path), (it) => fromTypePath(it)) as Result<ObjectPath<ParseObjectPath<T>>, ErrorEvent>
}

export const from = <T extends string>(path: T): ObjectPath<ParseObjectPath<T>> => {
  return ErrorEvents.unpackResult(parseString(path))
}

export const parse = (value: string | TypePathConcreteType): Result<ObjectPath, ErrorEvent> => {
  return Results.flatMap(TypePaths.parse(value), fromTypePath)
}

export const Schema = ZodUtil.structuredTransform(TypePaths.InputSchema, parse)

export const getValue = <T extends ObjectPathType, N>(path: ObjectPath<T> & ExistingTypePath<T, N>, object: N): TypePathGet<T, N> => {
  return getAnyValue(path, object) as TypePathGet<T, N>
}

export const getAnyValue = (path: ObjectPath, object: unknown): unknown => {
  return TypePaths.getAnyValue(path, object)
}

export const applyValue = <T extends ObjectPathType, N>(path: ObjectPath<T>, object: N, valueToApply: TypePathSet<T, N>): N => {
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
      Assertions.assert(index <= current.length, () => `Can't apply past the end of an array of length ${current.length} at ObjectPath: ${path}`)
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
