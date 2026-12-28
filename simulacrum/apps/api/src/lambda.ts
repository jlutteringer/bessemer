import serverless from 'serverless-http'
import { createApp } from '@simulacrum/api/app'
import { Database } from '@simulacrum/api/db'
import { ApiLayer } from '@simulacrum/api/layer'
import { Services } from '@bessemer/framework'

Services.initialize(ApiLayer)

const app = serverless(createApp())

// An idle Lambda keeps its connections open, which stops Aurora from pausing, so close them after every request
export const handler: typeof app = async (event, context) => {
  try {
    return await app(event, context)
  } finally {
    await Database.get().$disconnect()
  }
}
