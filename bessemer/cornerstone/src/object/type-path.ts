import { WeakBrand } from '@bessemer/cornerstone/brand'
import * as Assertions from '@bessemer/cornerstone/assertion'
import Zod, { ZodType } from 'zod'
import {
  ExistingTypePath,
  IndexSelector,
  InferTypePath,
  NameSelector,
  ParseTypePath,
  TypePathConcreteType,
  TypePathGet,
  TypePathSelector,
  TypePathType,
  WildcardSelector,
} from '@bessemer/cornerstone/object/type-path-type'
import * as Objects from '@bessemer/cornerstone/object'
import * as Maths from '@bessemer/cornerstone/math'
import * as Arrays from '@bessemer/cornerstone/collection/array'
import * as Results from '@bessemer/cornerstone/result'
import { Result } from '@bessemer/cornerstone/result'
import * as ResourceKeys from '@bessemer/cornerstone/resource-key'
import * as ErrorEvents from '@bessemer/cornerstone/error/error-event'
import { ErrorEvent } from '@bessemer/cornerstone/error/error-event'
import * as ZodUtil from '@bessemer/cornerstone/zod-util'

export const Namespace = ResourceKeys.createNamespace('type-path')
export type TypePath<T extends TypePathType = TypePathType> = TypePathConcreteType & WeakBrand<'TypePath', T>

export const of = <const T extends TypePathConcreteType>(value: T): TypePath<InferTypePath<T>> => {
  return value as TypePath<InferTypePath<T>>
}

const TypePathRegex =
  /^(?:[a-zA-Z_$][a-zA-Z0-9_$]*|\*|\d+|\[\s*(?:\*|\d+(?:\s*,\s*\d+)*)\s*])(?:\.(?:[a-zA-Z_$][a-zA-Z0-9_$]*|\*|\d+)|\[\s*(?:\*|\d+(?:\s*,\s*\d+)*)\s*])*$|^$/

export const parseString = <T extends string>(path: T): Result<TypePath<ParseTypePath<T>>, ErrorEvent> => {
  if (!TypePathRegex.test(path)) {
    return Results.failure(ErrorEvents.invalidValue(path, { namespace: Namespace, message: `Unable to parse TypePath from string: ${path}` }))
  }

  if (path === '') {
    return Results.success([] as TypePath<ParseTypePath<T>>)
  }

  const segments: Array<string | Array<string | number>> = []
  let current = ''
  let i = 0

  while (i < path.length) {
    const char = path[i]

    if (char === '.') {
      if (current) {
        segments.push(current)
        current = ''
      }
      i++
    } else if (char === '[') {
      if (current) {
        segments.push(current)
        current = ''
      }

      // Find the matching closing bracket
      let bracketContent = ''
      i++ // Skip opening bracket
      let depth = 1

      while (i < path.length && depth > 0) {
        const bracketChar = path[i]
        if (bracketChar === '[') {
          depth++
        } else if (bracketChar === ']') {
          depth--
        }

        if (depth > 0) {
          bracketContent += bracketChar
        }
        i++
      }

      if (bracketContent === '*') {
        segments.push('*')
      } else {
        const indices = bracketContent
          .split(',')
          .map((s) => s.trim())
          .map((s) => parseInt(s, 10))

        segments.push(indices)
      }
    } else {
      current += char
      i++
    }
  }

  // Add any remaining current segment
  if (current) {
    segments.push(current)
  }

  return Results.success(segments as TypePath<ParseTypePath<T>>)
}

export const from = <T extends string>(path: T): TypePath<ParseTypePath<T>> => {
  return ErrorEvents.unpackResult(parseString(path))
}

export const parse = (value: string | TypePathConcreteType): Result<TypePath, ErrorEvent> => {
  return Array.isArray(value) ? Results.success(of(value)) : parseString(value)
}

/** A path as it's written or stored, before it's parsed */
export const InputSchema: ZodType<string | TypePathConcreteType, string | TypePathConcreteType> = Zod.union([
  Zod.string(),
  Zod.array(Zod.union([Zod.string(), Zod.array(Zod.int().nonnegative()).min(1)])),
])

export const Schema = ZodUtil.structuredTransform(InputSchema, parse)

export const getValue = <T extends TypePathType, N>(path: TypePath<T> & ExistingTypePath<T, N>, object: N): TypePathGet<T, N> => {
  return getAnyValue(path, object) as TypePathGet<T, N>
}

export const getAnyValue = (path: TypePath, object: unknown): unknown => {
  let current: unknown = object
  let collectorMode = false

  for (const selector of path) {
    if (Objects.isNil(current)) {
      return undefined
    }

    if (collectorMode) {
      if (!Array.isArray(current)) {
        throw new Error('Illegal State - in collectorMode but current value is not an Array')
      }

      current = current.flatMap((it) => {
        if (Objects.isNil(it)) {
          return isCollectingSelector(selector) ? [] : [undefined]
        }

        const [value, isCollecting] = evaluateSelector(selector, it)
        return isCollecting ? value : [value]
      })
    } else {
      const [result, isCollecting] = evaluateSelector(selector, current)
      current = result
      collectorMode = isCollecting
    }
  }

  return current
}

const isCollectingSelector = (selector: TypePathSelector): boolean => {
  return isWildcardSelector(selector) || (Array.isArray(selector) && selector.length > 1)
}

const evaluateSelector = (selector: TypePathSelector, current: unknown): [unknown, boolean] => {
  if (isWildcardSelector(selector)) {
    return evaluateWildcardSelector(current)
  }

  if (Array.isArray(selector)) {
    return evaluateIndexSelector(selector as IndexSelector, current)
  }

  return evaluateNameSelector(selector, current)
}

const evaluateNameSelector = (selector: NameSelector, current: unknown): [unknown, boolean] => {
  if (Array.isArray(current)) {
    const numberSelector = Number(selector)
    Assertions.assert(Maths.isNumber(numberSelector), () => `Can't apply non-numeric selector: ${selector} to array: ${current}`)
    return evaluateIndexSelector([numberSelector], current)
  }

  if (!Objects.isObject(current)) {
    return [undefined, false]
  }

  return [current[selector], false]
}

const evaluateWildcardSelector = (current: unknown): [unknown, boolean] => {
  if (Array.isArray(current)) {
    return [current, true]
  }

  if (Objects.isObject(current)) {
    return [Object.values(current), true]
  }

  throw new Error(`Unable to apply wildcard operator to value: ${current}`)
}

const evaluateIndexSelector = (selector: IndexSelector, current: unknown): [unknown, boolean] => {
  if (!Array.isArray(current)) {
    throw new Error(`Unable to apply index operator to value: ${current}`)
  }

  if (selector.length === 1) {
    return [current[Arrays.only(selector)], false]
  }

  const indexSelector = selector as IndexSelector
  const result = indexSelector.map((it) => current[it])
  return [result, true]
}

export const isWildcardSelector = (selector: TypePathSelector): selector is WildcardSelector => {
  return selector === '*'
}

export const matches = <MatchingPath extends TypePathType>(
  targetPath: TypePath,
  matchingPath: TypePath<MatchingPath>
): targetPath is TypePath<MatchingPath> => {
  if (targetPath.length < matchingPath.length) {
    return false
  }

  let index = 0
  for (const targetPathSelector of targetPath) {
    const matchingPathSelector = matchingPath[index]

    if (Objects.isNil(matchingPathSelector)) {
      return true
    } else if (isWildcardSelector(matchingPathSelector)) {
      // Matching path wildcards always match - they're wild
    } else if (isWildcardSelector(targetPathSelector)) {
      return false
    } else if (Array.isArray(matchingPathSelector)) {
      if (Array.isArray(targetPathSelector)) {
        if (!Arrays.containsAll(matchingPathSelector, targetPathSelector)) {
          return false
        }
      } else {
        if (!Arrays.contains(matchingPathSelector, Number(targetPathSelector))) {
          return false
        }
      }
    } else {
      if (Array.isArray(targetPathSelector)) {
        if (targetPathSelector.length !== 1) {
          return false
        }

        const targetPathSelectorIndex = Arrays.only(targetPathSelector)
        if (targetPathSelectorIndex !== Number(matchingPathSelector)) {
          return false
        }
      } else {
        if (targetPathSelector !== matchingPathSelector) {
          return false
        }
      }
    }

    index++
  }

  return true
}

export const intersectAny = (targetPath: TypePath, intersectingPath: TypePath): Result<TypePath> => {
  if (targetPath.length < intersectingPath.length) {
    return Results.failure(new Error(`TypePath: ${intersectingPath} can't intersect target TypePath: ${targetPath}`))
  }

  let index = 0
  let result: TypePathConcreteType = []
  for (const targetPathSelector of targetPath) {
    const intersectingPathSelector = intersectingPath[index]
    const makeError = () =>
      new Error(`Path mismatch when intersecting. targetPath: ${targetPathSelector} does not match intersectingPath: ${intersectingPathSelector}`)

    if (Objects.isNil(intersectingPathSelector)) {
      return Results.success(of(result))
    } else if (isWildcardSelector(intersectingPathSelector)) {
      result.push(targetPathSelector)
    } else if (isWildcardSelector(targetPathSelector)) {
      return Results.failure(makeError())
    } else if (Array.isArray(intersectingPathSelector)) {
      if (Array.isArray(targetPathSelector)) {
        const filteredTargetPaths = targetPathSelector.filter((it) => Arrays.contains(intersectingPathSelector, it))
        if (Arrays.isEmpty(filteredTargetPaths)) {
          return Results.failure(makeError())
        }

        result.push(filteredTargetPaths)
      } else {
        if (!Arrays.contains(intersectingPathSelector, Number(targetPathSelector))) {
          return Results.failure(makeError())
        }

        result.push(targetPathSelector)
      }
    } else {
      if (Array.isArray(targetPathSelector)) {
        if (targetPathSelector.length !== 1) {
          return Results.failure(makeError())
        }

        const targetPathSelectorIndex = Arrays.only(targetPathSelector)
        if (targetPathSelectorIndex !== Number(intersectingPathSelector)) {
          return Results.failure(makeError())
        }

        result.push(targetPathSelector)
      } else {
        if (targetPathSelector !== intersectingPathSelector) {
          return Results.failure(makeError())
        }

        result.push(targetPathSelector)
      }
    }

    index++
  }

  return Results.success(of(result))
}

// JOHN this needs to do a type resolution step...
export const intersect = <TargetPath extends TypePathType, IntersectingPath extends TypePathType>(
  targetPath: TypePath<TargetPath>,
  intersectingPath: TypePath<IntersectingPath>
): TypePath => {
  const result = intersectAny(targetPath, intersectingPath)
  Results.assertSuccess(result)
  return result
}
