import * as Services from '@bessemer/framework/service'

// Identifies the running build, so that state shared between instances (e.g. in redis) isn't shared between builds
export const BuildId = Services.define<string>()('BuildId')
