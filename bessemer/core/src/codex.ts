import { Arrays, Assertions, Async, Entries, Maps, Objects, ResourceKeys } from '@bessemer/cornerstone'
import { ReactNode } from 'react'
import {
  ContentData,
  ContentKey,
  ContentProvider,
  ContentReference,
  ContentSector,
  ContentType,
  TextContent,
  TextContentType,
} from '@bessemer/cornerstone/content'
import { Tag } from '@bessemer/cornerstone/tag'
import { Services } from '@bessemer/framework'
import * as Contexts from '@bessemer/core/context'
import { BessemerApplicationContext } from '@bessemer/core/types'
import * as Caches from '@bessemer/core/cache'
import { RecordEntry } from '@bessemer/cornerstone/entry'
import { NamespacedKey } from '@bessemer/cornerstone/resource-key'

export const CodexProvider = Services.define<ContentProvider>()('CodexProvider')

export type CodexText = {
  id: ContentReference
  defaultValue?: ReactNode
}

export const text = (reference: ContentReference, defaultValue?: ReactNode): CodexText => {
  return {
    id: reference,
    defaultValue,
  }
}

export const fetchTextById = async (reference: ContentReference): Promise<TextContent | undefined> => {
  const content = await CodexProvider.get().fetchContentByIds([reference])
  if (Arrays.isEmpty(content)) {
    return undefined
  }

  Assertions.assert(content[0]?.type === TextContentType)
  return content[0] as TextContent
}

export const fetchTextByKey = async (key: ContentKey, context: BessemerApplicationContext, tags: Array<Tag> = []): Promise<TextContent | null> =>
  fetchContentByKey(key, context, { type: TextContentType, tags: tags })

export const fetchTextByKeys = async (
  keys: Array<ContentKey>,
  context: BessemerApplicationContext,
  tags: Array<Tag> = []
): Promise<Array<TextContent>> => fetchContentByKeys(keys, context, { type: TextContentType, tags: tags })

export type FetchContentOptions<Type extends ContentType> = { type?: Type; tags?: Array<Tag> }

export const fetchContentByKey = async <Type extends ContentType>(
  key: ContentKey,
  context: BessemerApplicationContext,
  options?: FetchContentOptions<Type>
): Promise<ContentData<Type> | null> => {
  return Arrays.first(await fetchContentByKeys([key], context, options)) ?? null
}

const IndividualContentCacheKey = 'Codex.fetchContentByKeys'

// FUTURE lots of code duplication
export const fetchContentByKeys = async <Type extends ContentType>(
  keys: Array<ContentKey>,
  context: BessemerApplicationContext,
  options?: FetchContentOptions<Type>
): Promise<Array<ContentData<Type>>> => {
  const cache = Caches.getCache<ContentData<Type>>('Codex.fetchContentByKeys')
  const namespace = Contexts.getNamespace(context)
  const namespacedKeys = ResourceKeys.namespaceKeys(keys, namespace)

  const results = await cache.fetchValues(namespacedKeys, async (keys) => {
    keys = keys.map((it) => ResourceKeys.getKey(it as NamespacedKey))

    const tags = Arrays.appendAll(Contexts.getTags(context), options?.tags ?? [])
    const content = await CodexProvider.get().fetchContentByKeys(keys, tags)

    if (Objects.isPresent(options?.type)) {
      const illegalContent = content.find((it) => it.type !== options?.type)
      Assertions.assertNil(
        illegalContent,
        () => `ContentData: [${illegalContent?.key}] with type: [${illegalContent?.type}] did not match requested ContentType: ${options?.type}`
      )
    }

    const entries: Array<RecordEntry<ContentData<Type>>> = content.map((it) => {
      return [it.key, it as ContentData<Type>]
    })

    return entries
  })

  return Entries.values(results)
}

export const fetchContentBySector = async <Type extends ContentType>(
  sector: ContentSector,
  context: BessemerApplicationContext,
  options?: FetchContentOptions<Type>
): Promise<Array<ContentData<Type>>> => {
  return await fetchContentBySectors([sector], context, options)
}

export const fetchContentBySectors = async <Type extends ContentType>(
  sectors: Array<ContentSector>,
  context: BessemerApplicationContext,
  options?: FetchContentOptions<Type>
): Promise<Array<ContentData<Type>>> => {
  const cache = Caches.getCache<Array<ContentData<Type>>>('Codex.fetchContentBySectors')
  const namespace = Contexts.getNamespace(context)
  const keys = ResourceKeys.namespaceKeys(sectors, namespace)

  const results = await cache.fetchValues(keys, async (sectors) => {
    sectors = sectors.map((it) => ResourceKeys.getKey(it as NamespacedKey))

    const tags = Arrays.appendAll(Contexts.getTags(context), options?.tags ?? [])
    const genericContent = await CodexProvider.get().fetchContentBySectors(sectors, tags)

    if (Objects.isPresent(options?.type)) {
      const illegalContent = genericContent.find((it) => it.type !== options?.type)
      Assertions.assertNil(
        illegalContent,
        () => `ContentData: [${illegalContent?.key}] with type: [${illegalContent?.type}] did not match requested ContentType: ${options?.type}`
      )
    }

    const content = genericContent as Array<ContentData<Type>>

    Async.execute(async () => {
      const entries: Array<RecordEntry<ContentData<Type>>> = content.map((it) => {
        return [ResourceKeys.namespaceKey(it.key, namespace), it]
      })

      await Caches.getCache<ContentData<Type>>(IndividualContentCacheKey).writeValues(entries)
    })

    // FUTURE this is wrong
    const entries: Array<RecordEntry<Array<ContentData<Type>>>> = [...Maps.groupBy(content, (it) => it.sector ?? '').entries()]
    return entries
  })

  return Arrays.flatten(Entries.values(results))
}
