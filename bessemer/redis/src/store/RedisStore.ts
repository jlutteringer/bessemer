import { RemoteStore } from '@bessemer/cornerstone/store'
import { ResourceKey } from '@bessemer/cornerstone/resource-key'
import { Duration } from '@bessemer/cornerstone/temporal/duration'
import { RedisClient } from '@bessemer/redis/redis'
import { Durations, Objects } from '@bessemer/cornerstone'

export type RedisStoreProps = {
  key: ResourceKey
  timeToLive: Duration
}

export class RedisStore<T> implements RemoteStore<T> {
  constructor(private readonly client: RedisClient, private readonly props: RedisStoreProps) {}

  fetchValue = async (): Promise<T | undefined> => {
    const redisResult = await this.client.get(this.props.key)
    if (Objects.isNil(redisResult)) {
      return undefined
    }

    const result = JSON.parse(redisResult) as RedisStoreEntry<T>
    return result.value
  }

  writeValue = async (value: T | undefined): Promise<void> => {
    if (Objects.isUndefined(value)) {
      await this.client.del(this.props.key)
    } else {
      const entry: RedisStoreEntry<T> = {
        value,
      }

      const entryString = JSON.stringify(entry)

      if (Objects.isNil(this.props.timeToLive)) {
        await this.client.set(this.props.key, entryString)
      } else {
        await this.client.set(this.props.key, entryString, 'PX', Durations.toMilliseconds(this.props.timeToLive))
      }
    }
  }
}

type RedisStoreEntry<T> = {
  value: T
}
