import { Durations, Results, Retry } from '@bessemer/cornerstone'

test('retries after a delay until the operation succeeds', async () => {
  let attempts = 0
  const result = await Retry.usingRetry(async () => (++attempts < 3 ? Results.failure() : Results.success('done')), {
    attempts: 5,
    delay: Durations.fromMilliseconds(5),
  })

  expect(result).toBe('done')
  expect(attempts).toBe(3)
})
