import type { AsyncLocalStorage } from 'node:async_hooks'
import { createGlobalVariable } from '@bessemer/cornerstone/global-variable'
import { Arrays, Assertions, Loggers, Objects } from '@bessemer/cornerstone'
import { Layer } from '@bessemer/framework/layer'

export type Service<Id extends string, T> = {
  readonly id: Id
  get: () => T
  find: () => T | null
}

export type ServiceType<S> = S extends Service<string, infer T> ? T : never

export type ServiceContainer = {
  get: <T>(service: Service<string, T>) => T
  find: <T>(service: Service<string, T>) => T | null
  dispose: () => Promise<void>
}

export type ServiceScope = {
  define: <T>() => <const Id extends string>(id: Id) => Service<Id, T>
  initialize: <Provides extends string>(layer: Layer<Provides, never>) => void
  run: <T>(container: ServiceContainer, runnable: () => T) => T
  dispose: () => Promise<void>
}

const logger = Loggers.logger('Services')

const disposeInBackground = (dispose: () => Promise<void>): void => {
  dispose().catch((error) => logger.error(() => 'Unable to dispose services', { error }))
}

export const build = <Provides extends string>(layer: Layer<Provides, never>): ServiceContainer => {
  const values = new Map<string, unknown>()
  const disposers: Array<() => unknown> = []

  const resolve = (id: string, path: Array<string>): unknown => {
    if (values.has(id)) {
      return values.get(id)
    }

    Assertions.assert(!path.includes(id), () => `Circular service dependency: ${[...path, id].join(' -> ')}`)

    const entry = layer.entries.get(id)
    Assertions.assertPresent(entry, () => `Service not provided: ${id}`)

    const value = entry.construct(...entry.dependencies.map((it) => resolve(it.id, [...path, id])))
    values.set(id, value)
    disposers.unshift(() => entry.dispose?.(value))
    return value
  }

  const dispose = async (): Promise<void> => {
    const errors: Array<unknown> = []
    for (const disposer of disposers.splice(0)) {
      try {
        await disposer()
      } catch (error) {
        errors.push(error)
      }
    }

    if (!Arrays.isEmpty(errors)) {
      throw new AggregateError(errors, 'Unable to dispose every service')
    }
  }

  try {
    for (const id of layer.entries.keys()) {
      resolve(id, [])
    }
  } catch (error) {
    disposeInBackground(dispose)
    throw error
  }

  const find = <T>(service: Service<string, T>): T | null => {
    return values.has(service.id) ? (values.get(service.id) as T) : null
  }

  return {
    find,
    get: (service) => {
      const value = find(service)
      Assertions.assert(Objects.isPresent(value), () => `Service not provided: ${service.id}`)
      return value!
    },
    dispose,
  }
}

// Not imported, so that this module can still be bundled for the browser
const createContainerStorage = (): AsyncLocalStorage<ServiceContainer> | null => {
  const asyncHooks = typeof process === 'undefined' ? undefined : process.getBuiltinModule?.('node:async_hooks')
  return Objects.isNil(asyncHooks) ? null : new asyncHooks.AsyncLocalStorage<ServiceContainer>()
}

// Services resolve from the container of the scope they are defined in, so an application can run separate sets of services side by side
export const scope = (name: string): ServiceScope => {
  const GlobalContainer = createGlobalVariable<ServiceContainer | null>(`ServiceContainer/${name}`, () => null)

  const ContainerStorage = createGlobalVariable(`ServiceContainerStorage/${name}`, createContainerStorage)

  const getContainer = (id: string): ServiceContainer => {
    const container = ContainerStorage.getValue()?.getStore() ?? GlobalContainer.getValue()
    Assertions.assertPresent(container, () => `Unable to resolve service: ${id}, the ${name} service scope is not initialized`)
    return container
  }

  const define = <T>() => {
    return <const Id extends string>(id: Id): Service<Id, T> => {
      const service: Service<Id, T> = {
        id,
        get: () => getContainer(id).get(service),
        find: () => getContainer(id).find(service),
      }

      return service
    }
  }

  // Applications initialize at module load, which can happen more than once per process because bundles are evaluated separately, so the first
  // container wins. In development later ones replace it, so that hot reloads apply.
  const initialize = <Provides extends string>(layer: Layer<Provides, never>): void => {
    const existingContainer = GlobalContainer.getValue()
    if (Objects.isPresent(existingContainer) && process.env.NODE_ENV !== 'development') {
      return
    }

    GlobalContainer.setValue(build(layer))
    if (Objects.isPresent(existingContainer)) {
      disposeInBackground(existingContainer.dispose)
    }
  }

  const run = <T>(container: ServiceContainer, runnable: () => T): T => {
    const storage = ContainerStorage.getValue()
    Assertions.assertPresent(storage, () => 'Services.run is only supported on the server')
    return storage.run(container, runnable)
  }

  const dispose = async (): Promise<void> => {
    const container = GlobalContainer.getValue()
    GlobalContainer.setValue(null)
    await container?.dispose()
  }

  return { define, initialize, run, dispose }
}

export const { define, initialize, run, dispose } = scope('Default')
