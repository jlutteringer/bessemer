export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { initializeApplication } = await import('@simulacrum/application/initialize')
    initializeApplication()
  }
}
