// see https://github.com/sinclairnick/jsonpath-ts for the original source

import { Arrayable } from 'type-fest'

export type TypePathParse<TPath extends string, TValue extends any> = TypePathGet<ParseTypePath<TPath>, TValue>
export type ConstrainTypePath<TPath extends TypePathType, TValue> = [TypePathGet<TPath, TValue>] extends [never] ? never : TPath

/** What reading a path gives, step for step with TypePaths.getValue. A path that can't lead anywhere is never. */
export type TypePathGet<TSelectors extends TypePathType, TValue> = IsTuple<TSelectors> extends false
  ? unknown
  : TSelectors extends [infer TFirst, ...infer TRest extends TypePathType]
  ? [TFirst] extends [never]
    ? never
    : TFirst extends CollectingSelectorType
    ? OrMissing<TValue, CollectFrom<TFirst, TRest, NonNullable<TValue>>>
    : ContinueGet<TRest, ReadField<SelectorKey<TFirst>, TValue>>
  : TValue

/** What can be written to a path. Unlike a read, it isn't undefined just because something on the way might be missing. */
export type TypePathSet<TSelectors extends TypePathType, TValue> = IsTuple<TSelectors> extends false
  ? unknown
  : TSelectors extends [infer TFirst, ...infer TRest extends TypePathType]
  ? [TFirst] extends [never]
    ? never
    : TypePathSet<TRest, Field<SelectorKey<TFirst>, NonNullable<TValue>>>
  : TValue

/** Intersected with a path parameter so that a path that can't lead anywhere is a type error. */
export type ExistingTypePath<TSelectors extends TypePathType, TValue> = [TypePathGet<TSelectors, TValue>] extends [never]
  ? { error: 'Nothing is at this path' }
  : unknown

// JOHN we don't have all of the concrete types represented here
export type NameSelector = string
export type IndexSelector = Array<number>
export type WildcardSelector = '*'

export type ObjectPathSelector = NameSelector | IndexSelector
export type TypePathSelector = ObjectPathSelector | WildcardSelector
export type ObjectPathConcreteType = Array<ObjectPathSelector>
export type TypePathConcreteType = Array<TypePathSelector>

export interface NameSelectorType<TKey extends string> {
  type: 'NameSelector'
  key: TKey
}
export interface AnyNameSelectorType extends NameSelectorType<string> {}
export interface IndexSelectorType<TIndex extends number> {
  type: 'IndexSelector'
  index: TIndex
}
export interface AnyIndexSelectorType extends IndexSelectorType<number> {}
export interface WildcardSelectorType {
  type: 'WildcardSelector'
}

type AnyObjectPathSelectorType = AnyIndexSelectorType | AnyNameSelectorType
type AnyTypePathSelectorType = AnyObjectPathSelectorType | WildcardSelectorType

type ParseBracketSelector<TInner extends string> = StripWhitespace<TInner> extends `${infer TIndex extends number}`
  ? IndexSelectorType<TIndex>
  : never

type ParseBracketIndexInner<T> = T extends `${infer TFirst},${infer TRest}`
  ? [ParseBracketSelector<TFirst>, ...ParseBracketIndexInner<TRest>]
  : T extends `${infer TIndex}`
  ? [ParseBracketSelector<TIndex>]
  : []

type ParsePathInner<TPathInner extends string> = TPathInner extends `*`
  ? [WildcardSelectorType]
  : TPathInner extends `[*]${infer TRest}`
  ? [WildcardSelectorType, ...ParsePathInner<TRest>]
  : TPathInner extends `${infer TRest}[*]`
  ? [...ParsePathInner<TRest>, WildcardSelectorType]
  : TPathInner extends `[${infer TInner}]${infer TRest}`
  ? [ParseBracketIndexInner<TInner>, ...ParsePathInner<TRest>]
  : TPathInner extends `.${infer TKey}[${infer TRest}`
  ? [...ParsePathInner<TKey>, ...ParsePathInner<`[${TRest}`>]
  : TPathInner extends `.${infer TKey}`
  ? ParsePathInner<TKey>
  : TPathInner extends `${infer TKey}.${infer TRest}`
  ? [...ParsePathInner<TKey>, ...ParsePathInner<`.${TRest}`>]
  : TPathInner extends `${infer TKey}[${infer TInner}]${infer TRest}`
  ? [NameSelectorType<TKey>, ParseBracketIndexInner<TInner>, ...ParsePathInner<TRest>]
  : TPathInner extends ''
  ? []
  : [NameSelectorType<TPathInner>]

export type ParseTypePath<TPath extends string> = ParsePathInner<TPath>

type FilterObjectPathSelectors<T extends TypePathType> = T extends any[]
  ? {
      [K in keyof T]: T[K] extends AnyObjectPathSelectorType
        ? T[K]
        : T[K] extends AnyObjectPathSelectorType[]
        ? T[K]['length'] extends 1
          ? T[K]
          : never
        : never
    }
  : never

// JOHN
export type ObjectPathInferMatchesInternal<TargetPath extends ObjectPathType, MatchingPath extends TypePathType> = {
  [K in keyof TargetPath]: K extends keyof MatchingPath
    ? MatchingPath[K] extends AnyNameSelectorType
      ? MatchingPath[K]
      : MatchingPath[K] extends AnyIndexSelectorType
      ? MatchingPath[K]
      : MatchingPath[K] extends WildcardSelectorType
      ? TargetPath[K]
      : MatchingPath[K] extends Array<any>
      ? MatchingPath[K]['length'] extends 1
        ? MatchingPath[K]
        : IndexSelectorType<number>
      : never
    : never
}

// JOHN
export type ObjectPathInferMatches<TargetPath extends ObjectPathType, MatchingPath extends TypePathType> = NeverIfContainsNever<
  ObjectPathInferMatchesInternal<TargetPath, MatchingPath>
>

// JOHN
export type ObjectPathInferIntersect<TargetPath extends ObjectPathType, MatchingPath extends TypePathType> = {
  [K in keyof TargetPath]: K extends keyof MatchingPath
    ? MatchingPath[K] extends AnyNameSelectorType
      ? MatchingPath[K]
      : MatchingPath[K] extends AnyIndexSelectorType
      ? MatchingPath[K]
      : MatchingPath[K] extends WildcardSelectorType
      ? TargetPath[K]
      : MatchingPath[K] extends Array<any>
      ? MatchingPath[K]['length'] extends 1
        ? MatchingPath[K]
        : IndexSelectorType<number>
      : never
    : never
}

export type ParseObjectPath<TPath extends string> = FilterObjectPathSelectors<ParsePathInner<TPath>>

export type ObjectPathType = Array<Arrayable<AnyObjectPathSelectorType>>
export type TypePathType = Array<Arrayable<AnyTypePathSelectorType>>

export type InferObjectPath<TPath extends TypePathConcreteType> = InferTypePath<TPath> extends infer T extends ObjectPathType ? T : ObjectPathType
export type InferTypePath<TPath extends TypePathConcreteType> = IsTuple<TPath> extends false
  ? TypePathType
  : { -readonly [K in keyof TPath]: InferSelector<TPath[K]> } extends infer T extends TypePathType
  ? T
  : TypePathType

type InferSelector<TSelector> = TSelector extends WildcardSelector
  ? WildcardSelectorType
  : TSelector extends string
  ? NameSelectorType<TSelector>
  : TSelector extends readonly number[]
  ? { -readonly [K in keyof TSelector]: TSelector[K] extends number ? IndexSelectorType<TSelector[K]> : never }
  : never

type AnyRecord = Record<PropertyKey, any>
type AnyArray = readonly any[]
type StripWhitespace<T extends string> = T extends ` ${infer TRest}`
  ? StripWhitespace<TRest>
  : T extends `${infer TRest} `
  ? StripWhitespace<TRest>
  : T

type IsAny<T> = 0 extends 1 & T ? true : false
type IsTuple<T extends AnyArray> = number extends T['length'] ? false : true

type CollectingSelectorType = WildcardSelectorType | [AnyIndexSelectorType, AnyIndexSelectorType, ...AnyIndexSelectorType[]]

type IndexKey<TIndex extends number> = { index: `${TIndex}` }
type SelectorKey<TSelector> = TSelector extends NameSelectorType<infer TKey>
  ? TKey
  : TSelector extends [IndexSelectorType<infer TIndex>]
  ? IndexKey<TIndex>
  : never

// The type at a key, for each member of a union that has it; never when none do
type Field<TKey, TValue> = IsAny<TValue> extends true
  ? any
  : unknown extends TValue
  ? unknown
  : TValue extends AnyArray
  ? ArrayField<TKey extends { index: infer TIndex } ? TIndex : TKey, TValue>
  : TValue extends AnyRecord
  ? RecordField<TKey, TValue>
  : never

type ArrayField<TKey, TValue extends AnyArray> = IsTuple<TValue> extends true
  ? TKey extends `${number}` & keyof TValue
    ? TValue[TKey]
    : never
  : TKey extends `${number}`
  ? TValue[number]
  : never

type RecordField<TKey, TValue> = TKey extends keyof TValue
  ? TValue[TKey]
  : TKey extends `${infer TIndex extends number}`
  ? TIndex extends keyof TValue
    ? TValue[TIndex]
    : never
  : never

// True for each member of a union that might have nothing at the key
type MayMiss<TKey, TValue> = TValue extends null | undefined
  ? true
  : TValue extends AnyArray
  ? IsTuple<TValue> extends false
    ? true
    : IsMissing<TKey, TValue>
  : string extends keyof TValue
  ? true
  : IsMissing<TKey, TValue>

type IsMissing<TKey, TValue> = [Field<TKey, TValue>] extends [never] ? true : false

type ReadField<TKey, TValue> = IsAny<TValue> extends true
  ? any
  : unknown extends TValue
  ? unknown
  : [Field<TKey, NonNullable<TValue>>] extends [never]
  ? never
  : Field<TKey, NonNullable<TValue>> | (true extends MayMiss<TKey, TValue> ? undefined : never)

type ContinueGet<TRest extends TypePathType, TValue> = [TValue] extends [never] ? never : TypePathGet<TRest, TValue>

// A read stops at a missing value and gives undefined
type OrMissing<TValue, TResult> = [TResult] extends [never] ? never : TResult | (Extract<TValue, null | undefined> extends never ? never : undefined)

type CollectFrom<TSelector, TRest extends TypePathType, TValue> = IsAny<TValue> extends true
  ? any
  : unknown extends TValue
  ? unknown
  : TValue extends any
  ? ContinueCollect<TRest, Collect<TSelector, TValue>>
  : never

type ContinueCollect<TRest extends TypePathType, TItems> = [TItems] extends [never] ? never : TItems extends AnyArray ? GetEach<TRest, TItems> : never

// The items a wildcard or a list of indices picks out of one value
type Collect<TSelector, TValue> = TSelector extends WildcardSelectorType
  ? TValue extends AnyArray
    ? TValue
    : TValue extends AnyRecord
    ? Array<TValue[keyof TValue]>
    : never
  : TValue extends AnyArray
  ? NeverIfAllNever<{
      [K in keyof TSelector]: TSelector[K] extends IndexSelectorType<infer TIndex> ? ReadField<IndexKey<TIndex>, TValue> : never
    }>
  : never

// Once a path has collected items, every later selector applies to each of them
type GetEach<TSelectors extends TypePathType, TItems extends AnyArray> = TSelectors extends [infer TFirst, ...infer TRest extends TypePathType]
  ? [TFirst] extends [never]
    ? never
    : ContinueCollect<
        TRest,
        TFirst extends CollectingSelectorType
          ? CollectEach<TFirst, TItems>
          : NeverIfAllNever<{ [K in keyof TItems]: ReadField<SelectorKey<TFirst>, TItems[K]> }>
      >
  : TItems

type CollectEach<TSelector, TItems extends AnyArray> = [Collect<TSelector, NonNullable<TItems[number]>>] extends [never]
  ? never
  : IsTuple<TItems> extends true
  ? FlattenEach<TSelector, TItems>
  : Array<ItemOf<Collect<TSelector, NonNullable<TItems[number]>>>>

type FlattenEach<TSelector, TItems extends AnyArray> = TItems extends readonly [infer TFirst, ...infer TRest]
  ? [...ItemsOf<TFirst, Collect<TSelector, NonNullable<TFirst>>>, ...FlattenEach<TSelector, TRest>]
  : []

type ItemOf<TItems> = TItems extends AnyArray ? TItems[number] : never
type ItemsOf<TValue, TItems> = [TItems] extends [never]
  ? []
  : Extract<TValue, null | undefined> extends never
  ? Extract<TItems, AnyArray>
  : Array<ItemOf<TItems>>

// An item with nothing at the path reads as undefined, unless that's true of all of them
type NeverIfAllNever<TItems> = TItems extends AnyArray
  ? [TItems[number]] extends [never]
    ? never
    : { [K in keyof TItems]: [TItems[K]] extends [never] ? undefined : TItems[K] }
  : never

// JOHN
type HasNever<T extends Array<any>> = T extends readonly [infer Head, ...infer Tail]
  ? Head extends never
    ? true
    : Tail extends Array<any>
    ? HasNever<Tail>
    : false
  : false

// JOHN
export type NeverIfContainsNever<T> = T extends never ? [] : T extends Array<any> ? (HasNever<T> extends true ? [] : T) : T
