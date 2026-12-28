import { Cluster as IORedisCluster, Redis as IORedisClient } from 'ioredis'
import { Services } from '@bessemer/framework'

export type RedisSingletonClient = IORedisClient
export type RedisClusterClient = IORedisCluster
export type RedisClient = RedisSingletonClient | RedisClusterClient

export const RedisClient = Services.define<RedisClient>()('RedisClient')
