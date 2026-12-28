import { PrismaPg } from '@prisma/adapter-pg'
import { Services } from '@bessemer/framework'
import { PrismaClient } from '@simulacrum/api/generated/prisma/client'
import { Config } from '@simulacrum/api/config'

export type Database = PrismaClient

export const Database = Services.define<Database>()('Database')

export const createDatabase = (config: Config): Database => {
  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: config.DATABASE_URL,
      max: config.DATABASE_POOL_MAX,
      // The first connection after Aurora pauses waits for it to resume
      connectionTimeoutMillis: 30_000,
    }),
  })
}
