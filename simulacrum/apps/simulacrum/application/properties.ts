import 'server-only'
import { PropertyRecord } from '@bessemer/cornerstone/property'
import { Properties } from '@bessemer/cornerstone'
import { ApplicationOptions } from '@simulacrum/application'

export const ApplicationProperties: PropertyRecord<ApplicationOptions> = Properties.properties({
  public: { test: 'hello' },
})
