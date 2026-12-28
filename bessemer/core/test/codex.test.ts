import { Content, Tags } from '@bessemer/cornerstone'
import { ContentType, StaticContentData } from '@bessemer/cornerstone/content'
import * as Layers from '@bessemer/framework/layer'
import * as Services from '@bessemer/framework/service'
import { AdvisoryLockProvider } from '@bessemer/core/advisory-lock'
import { LocalAdvisoryLockProvider } from '@bessemer/core/advisory-lock/LocalAdvisoryLockProvider'
import { CoreLayer } from '@bessemer/core/layer'
import * as Codex from '@bessemer/core/codex'
import { CodexProvider } from '@bessemer/core/codex'

const TestType: ContentType<string> = 'Test'
const French = Tags.tag<string>('Locale', 'fr')
const Tenant = Tags.tag<string>('Tenant', 'a')

const greeting = (sector: string): Array<StaticContentData> => [
  Content.staticData(`${sector}.greeting`, TestType, 'Hello', { sector }),
  Content.staticData(`${sector}.greeting`, TestType, 'Bonjour', { sector, tags: [French] }),
]

const provider = Content.staticProvider([...greeting('keys'), ...greeting('sectors'), ...greeting('types')])
const lockProvider = new LocalAdvisoryLockProvider()

beforeAll(() => {
  Services.initialize(
    Layers.override(
      CoreLayer,
      Layers.merge(
        Layers.of(CodexProvider, [], () => provider),
        Layers.of(AdvisoryLockProvider, [], () => lockProvider)
      )
    )
  )
})

afterEach(() => jest.restoreAllMocks())
afterAll(() => lockProvider.dispose())

test('content is cached by key for each set of tags', async () => {
  const fetch = jest.spyOn(provider, 'fetchContentByKeys')
  const get = async (tags?: Array<Tags.Tag>) => (await Codex.fetchContentByKey('keys.greeting', { tags }))?.data

  expect([await get([French]), await get(), await get([French]), await get()]).toEqual(['Bonjour', 'Hello', 'Bonjour', 'Hello'])
  expect(fetch).toHaveBeenCalledTimes(2)

  await get([French, Tenant])
  await get([Tenant, French])
  expect(fetch).toHaveBeenCalledTimes(3)
})

test('content is cached by sector, and only fills in keys for the same tags', async () => {
  const fetch = jest.spyOn(provider, 'fetchContentBySectors')
  const get = async (tags?: Array<Tags.Tag>) => (await Codex.fetchContentBySector('sectors', { tags })).map((it) => it.data)

  expect([await get([French]), await get([French])]).toEqual([['Bonjour'], ['Bonjour']])
  expect(fetch).toHaveBeenCalledTimes(1)

  await new Promise((resolve) => setTimeout(resolve, 20))
  expect((await Codex.fetchContentByKey('sectors.greeting'))?.data).toBe('Hello')
})

test('cached content still has to match the requested type', async () => {
  await Codex.fetchContentByKey('types.greeting')
  await expect(Codex.fetchContentByKey('types.greeting', { type: 'Other' })).rejects.toThrow('did not match requested ContentType')
})
