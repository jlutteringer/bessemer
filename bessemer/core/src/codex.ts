import { Arrays, Assertions, Async, Entries, Hashes, Maps, Objects, ResourceKeys, Tags } from '@bessemer/cornerstone'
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
import * as Caches from '@bessemer/core/cache'
import { NamespacedKey, ResourceNamespace } from '@bessemer/cornerstone/resource-key'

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

export type FetchContentOptions<Type extends ContentType> = { type?: Type; tags?: Array<Tag> }

export const fetchTextByKey = async (key: ContentKey, options?: { tags?: Array<Tag> }): Promise<TextContent | null> =>
  fetchContentByKey(key, { ...options, type: TextContentType })

export const fetchTextByKeys = async (keys: Array<ContentKey>, options?: { tags?: Array<Tag> }): Promise<Array<TextContent>> =>
  fetchContentByKeys(keys, { ...options, type: TextContentType })

export const fetchContentByKey = async <Type extends ContentType>(
  key: ContentKey,
  options?: FetchContentOptions<Type>
): Promise<ContentData<Type> | null> => {
  return Arrays.first(await fetchContentByKeys([key], options)) ?? null
}

const KeyCacheName = 'Codex.fetchContentByKeys'
const SectorCacheName = 'Codex.fetchContentBySectors'

const getNamespace = async (tags: Array<Tag>): Promise<ResourceNamespace> => {
  const sortedTags = Arrays.sortWith(tags, Tags.CompareBy).map((it) => [it.type, it.value])
  return ResourceKeys.createNamespace(await Hashes.secureHash(JSON.stringify(sortedTags)))
}

const assertType = <Type extends ContentType>(content: Array<ContentData>, type: Type | undefined): Array<ContentData<Type>> => {
  if (Objects.isPresent(type)) {
    const illegalContent = content.find((it) => it.type !== type)
    Assertions.assertNil(
      illegalContent,
      () => `ContentData: [${illegalContent?.key}] with type: [${illegalContent?.type}] did not match requested ContentType: ${type}`
    )
  }

  return content as Array<ContentData<Type>>
}

export const fetchContentByKeys = async <Type extends ContentType>(
  keys: Array<ContentKey>,
  options?: FetchContentOptions<Type>
): Promise<Array<ContentData<Type>>> => {
  const tags = options?.tags ?? []
  const namespace = await getNamespace(tags)

  const results = await Caches.getCache<ContentData>(KeyCacheName).fetchValues(ResourceKeys.namespaceKeys(keys, namespace), async (keys) => {
    const content = await CodexProvider.get().fetchContentByKeys(
      keys.map((it) => ResourceKeys.getKey(it as NamespacedKey)),
      tags
    )

    return content.map((it) => Entries.of(ResourceKeys.namespaceKey(it.key, namespace), it))
  })

  return assertType(Entries.values(results), options?.type)
}

export const fetchContentBySector = async <Type extends ContentType>(
  sector: ContentSector,
  options?: FetchContentOptions<Type>
): Promise<Array<ContentData<Type>>> => {
  return await fetchContentBySectors([sector], options)
}

export const fetchContentBySectors = async <Type extends ContentType>(
  sectors: Array<ContentSector>,
  options?: FetchContentOptions<Type>
): Promise<Array<ContentData<Type>>> => {
  const tags = options?.tags ?? []
  const namespace = await getNamespace(tags)

  const results = await Caches.getCache<Array<ContentData>>(SectorCacheName).fetchValues(
    ResourceKeys.namespaceKeys(sectors, namespace),
    async (sectors) => {
      const content = await CodexProvider.get().fetchContentBySectors(
        sectors.map((it) => ResourceKeys.getKey(it as NamespacedKey)),
        tags
      )

      Async.execute(async () => {
        const entries = content.map((it) => Entries.of(ResourceKeys.namespaceKey(it.key, namespace), it))
        await Caches.getCache<ContentData>(KeyCacheName).writeValues(entries)
      })

      // FUTURE this is wrong
      return [...Maps.groupBy(content, (it) => it.sector ?? '').entries()].map(([sector, content]) =>
        Entries.of(ResourceKeys.namespaceKey(sector, namespace), content)
      )
    }
  )

  return assertType(Arrays.flatten(Entries.values(results)), options?.type)
}
