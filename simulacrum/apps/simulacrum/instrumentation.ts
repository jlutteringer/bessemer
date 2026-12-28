export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { Bessemer } = await import('@bessemer/core')
    const { ApplicationModule } = await import('@simulacrum/application')
    const { ApplicationProperties } = await import('@simulacrum/application/properties')

    Bessemer.configure({
      applicationProvider: ApplicationModule,
      properties: ApplicationProperties,
    })
  }
}
