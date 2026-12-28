import { Layers } from '@bessemer/framework'
import { createTokenVerifier, TokenVerifier } from '@simulacrum/api/auth'
import { Config, loadConfig } from '@simulacrum/api/config'
import { createDatabase, Database } from '@simulacrum/api/db'

export const ApiLayer = Layers.merge(
  Layers.of(Config, [], loadConfig),
  Layers.of(Database, [Config], createDatabase, (it) => it.$disconnect()),
  Layers.of(TokenVerifier, [Config], createTokenVerifier)
)
