import * as Layers from '@bessemer/framework/layer'
import * as Services from '@bessemer/framework/service'

type Client = { url: string }

const Client = Services.define<Client>()('Client')
const Greeter = Services.define<{ greet: () => string }>()('Greeter')
const Shouter = Services.define<{ shout: () => string }>()('Shouter')

const ClientGreeterLayer = Layers.of(Greeter, [Client], (client) => ({ greet: () => `hello from ${client.url}` }))
const GreetingLayer = Layers.merge(
  Layers.of(Shouter, [Greeter], (greeter) => ({ shout: () => greeter.greet().toUpperCase() })),
  Layers.of(Greeter, [], () => ({ greet: () => 'hello' }))
)
const clientLayer = (url: string) =>
  Layers.merge(
    ClientGreeterLayer,
    Layers.of(Client, [], () => ({ url }))
  )

afterEach(() => Services.dispose())

test('services are built with their dependencies, whatever the order', () => {
  expect(Services.build(GreetingLayer).get(Shouter).shout()).toBe('HELLO')
})

test('services in the base layer use overridden dependencies', () => {
  const first = Services.build(Layers.override(GreetingLayer, clientLayer('a')))
  const second = Services.build(Layers.override(GreetingLayer, clientLayer('b')))

  expect([first, second].map((it) => it.get(Shouter).shout())).toEqual(['HELLO FROM A', 'HELLO FROM B'])
})

test('overridden services are never built', () => {
  const construct = jest.fn(() => ({ greet: () => 'base' }))
  Services.build(Layers.override(Layers.of(Greeter, [], construct), clientLayer('a')))

  expect(construct).not.toHaveBeenCalled()
})

test('missing dependencies are rejected', () => {
  // @ts-expect-error Client is not provided
  expect(() => Services.build(ClientGreeterLayer)).toThrow('Service not provided: Client')
})

test('merging two layers that provide the same service is rejected', () => {
  expect(() => Layers.merge(GreetingLayer, clientLayer('a'))).toThrow('Greeter is provided by more than one layer')
})

test('circular dependencies are rejected', () => {
  const layer = Layers.merge(
    Layers.of(Greeter, [Shouter], (shouter) => ({ greet: shouter.shout })),
    Layers.of(Shouter, [Greeter], (greeter) => ({ shout: greeter.greet }))
  )

  expect(() => Services.build(layer)).toThrow('Greeter -> Shouter -> Greeter')
})

test('find returns null for services that are not provided', () => {
  expect(Services.build(GreetingLayer).find(Client)).toBeNull()
})

test('services are disposed once, dependents first', async () => {
  const disposed: Array<string> = []
  const container = Services.build(
    Layers.merge(
      Layers.of(
        Client,
        [],
        () => ({ url: 'a' }),
        () => disposed.push('Client')
      ),
      Layers.of(
        Greeter,
        [Client],
        () => ({ greet: () => 'hello' }),
        () => disposed.push('Greeter')
      )
    )
  )

  await container.dispose()
  await container.dispose()

  expect(disposed).toEqual(['Greeter', 'Client'])
})

test('services resolve from the initialized container, and the first initialization wins', () => {
  expect(() => Greeter.get()).toThrow('the Default service scope is not initialized')

  Services.initialize(clientLayer('a'))
  Services.initialize(clientLayer('b'))

  expect(Greeter.get().greet()).toBe('hello from a')
})

test('scopes have their own services', () => {
  const layer = (name: string) => Layers.of({ ...Greeter, id: 'ScopedGreeter' }, [], () => ({ greet: () => name }))
  const [first, second] = ['First', 'Second'].map((it) => {
    const scope = Services.scope(it)
    return { scope, greeter: scope.define<{ greet: () => string }>()('ScopedGreeter') }
  })

  first!.scope.initialize(layer('first'))
  expect(first!.greeter.get().greet()).toBe('first')
  expect(() => second!.greeter.get()).toThrow('the Second service scope is not initialized')

  second!.scope.initialize(layer('second'))
  expect([first, second].map((it) => it!.greeter.get().greet())).toEqual(['first', 'second'])
})

test('layers that share a layer can be merged', () => {
  const construct = jest.fn(() => ({ url: 'a' }))
  const shared = Layers.of(Client, [], construct)
  const layer = Layers.merge(Layers.merge(shared, ClientGreeterLayer), shared)

  expect(Services.build(layer).get(Greeter).greet()).toBe('hello from a')
  expect(construct).toHaveBeenCalledTimes(1)
})

test('disposing a scope lets it be initialized again', async () => {
  Services.initialize(clientLayer('a'))
  await Services.dispose()
  expect(() => Greeter.get()).toThrow('the Default service scope is not initialized')

  Services.initialize(clientLayer('b'))
  expect(Greeter.get().greet()).toBe('hello from b')
})

test('every service is disposed, even when one fails to', async () => {
  const dispose = jest.fn()
  const container = Services.build(
    Layers.merge(
      Layers.of(Client, [], () => ({ url: 'a' }), dispose),
      Layers.of(
        Greeter,
        [Client],
        () => ({ greet: () => 'hello' }),
        () => {
          throw new Error('stuck')
        }
      )
    )
  )

  await expect(container.dispose()).rejects.toThrow('Unable to dispose every service')
  expect(dispose).toHaveBeenCalledTimes(1)
})

test('services that were built are disposed when a later one fails to build', async () => {
  const dispose = jest.fn()
  const layer = Layers.merge(
    Layers.of(Client, [], () => ({ url: 'a' }), dispose),
    Layers.of(Greeter, [Client], (): { greet: () => string } => {
      throw new Error('broken')
    })
  )

  expect(() => Services.build(layer)).toThrow('broken')
  await new Promise(setImmediate)
  expect(dispose).toHaveBeenCalledTimes(1)
})

test('run resolves services from its own container, including concurrently', async () => {
  Services.initialize(clientLayer('global'))
  const greet = async () => {
    await new Promise((resolve) => setTimeout(resolve, 5))
    return Greeter.get().greet()
  }

  const [first, second] = [Services.build(clientLayer('a')), Services.build(clientLayer('b'))]
  const results = await Promise.all([
    Services.run(first, greet),
    Services.run(second, async () => [await Services.run(first, greet), await greet()]),
    greet(),
  ])

  expect(results).toEqual(['hello from a', ['hello from a', 'hello from b'], 'hello from global'])
})

test('run does not fall back to the initialized container', () => {
  Services.initialize(clientLayer('global'))
  expect(() => Services.run(Services.build(GreetingLayer), () => Client.get())).toThrow('Service not provided: Client')
})

test('run only applies to its own scope', () => {
  const other = Services.scope('Other')
  Services.initialize(clientLayer('global'))
  expect(other.run(Services.build(clientLayer('a')), () => Greeter.get().greet())).toBe('hello from global')
})
