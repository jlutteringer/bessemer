import 'server-only'
import { Loggers } from '@bessemer/cornerstone'
import { LogLevel } from '@bessemer/cornerstone/logger'
import { Services } from '@bessemer/framework'
import { PinoLogger } from '@bessemer/logger-pino'
import { ApplicationLayer } from '@simulacrum/application/layer'
import { pino } from 'pino'

export const initializeApplication = () => {
  Loggers.initialize(new PinoLogger(pino({ level: LogLevel.Trace })))
  Services.initialize(ApplicationLayer)
}
