import { Assertions } from '@bessemer/cornerstone'
import { Service, ServiceType } from '@bessemer/framework/service'

type AnyService = Service<string, any>

type ServiceTypes<Dependencies extends ReadonlyArray<AnyService>> = { [Key in keyof Dependencies]: ServiceType<Dependencies[Key]> }

type LayerEntry = {
  dependencies: ReadonlyArray<AnyService>
  construct: (...dependencies: Array<any>) => unknown
  dispose?: (value: any) => unknown
}

export type Layer<Provides extends string, Requires extends string> = {
  readonly entries: ReadonlyMap<string, LayerEntry>
  // Type-level only, these make a layer with missing dependencies unassignable to Layer<_, never>
  readonly _provides?: Provides
  readonly _requires?: { value: Requires }
}

type ProvidesOf<L> = L extends Layer<infer Provides, any> ? Provides : never
type RequiresOf<L> = L extends Layer<any, infer Requires> ? Requires : never

export const of = <Id extends string, T, Implementation extends T, const Dependencies extends ReadonlyArray<AnyService>>(
  service: Service<Id, T>,
  dependencies: Dependencies,
  construct: (...dependencies: ServiceTypes<Dependencies>) => Implementation,
  dispose?: (value: Implementation) => unknown
): Layer<Id, Dependencies[number]['id']> => {
  return { entries: new Map([[service.id, { dependencies, construct: construct as LayerEntry['construct'], dispose }]]) }
}

export const merge = <const Layers extends ReadonlyArray<Layer<any, any>>>(
  ...layers: Layers
): Layer<ProvidesOf<Layers[number]>, Exclude<RequiresOf<Layers[number]>, ProvidesOf<Layers[number]>>> => {
  const entries = new Map<string, LayerEntry>()
  for (const [id, entry] of layers.flatMap((it) => Array.from(it.entries))) {
    Assertions.assert(
      !entries.has(id) || entries.get(id) === entry,
      () => `Service: ${id} is provided by more than one layer, use Layers.override to replace it`
    )
    entries.set(id, entry)
  }

  return { entries }
}

export const override = <BaseProvides extends string, BaseRequires extends string, Provides extends string, Requires extends string>(
  base: Layer<BaseProvides, BaseRequires>,
  layer: Layer<Provides, Requires>
): Layer<BaseProvides | Provides, Exclude<BaseRequires | Requires, BaseProvides | Provides>> => {
  return { entries: new Map([...base.entries, ...layer.entries]) }
}
