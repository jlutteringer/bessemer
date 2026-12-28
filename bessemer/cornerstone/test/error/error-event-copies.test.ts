import { ErrorEvents } from '@bessemer/cornerstone'

test('fromThrowable recognizes exceptions from another copy of the module', () => {
  const errorEvent = ErrorEvents.required()

  jest.isolateModules(() => {
    const { ErrorEventException } = require('@bessemer/cornerstone/error/error-event')
    const exception = new ErrorEventException(errorEvent)

    expect(exception).not.toBeInstanceOf(ErrorEvents.ErrorEventException)
    expect(ErrorEvents.fromThrowable(exception)).toBe(errorEvent)
    expect(ErrorEvents.fromThrowable(new Error('wrapper', { cause: exception }))).toBe(errorEvent)
  })
})
