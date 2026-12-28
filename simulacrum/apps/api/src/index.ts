import { Loggers } from '@bessemer/cornerstone'
import { Services } from '@bessemer/framework'
import { Config } from '@simulacrum/api/config'
import { ApiLayer } from '@simulacrum/api/layer'
import { createApp } from '@simulacrum/api/app'

const logger = Loggers.logger('Server')

Services.initialize(ApiLayer)

const { PORT } = Config.get()
const server = createApp().listen(PORT, () => {
  logger.info(() => `Simulacrum API listening on http://localhost:${PORT}`)
})

const shutdown = () => {
  server.close(async () => {
    await Services.dispose()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
