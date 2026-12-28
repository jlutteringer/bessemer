import { Services } from '@bessemer/framework'
import { RscRuntimes } from '@bessemer/react'

// Services for rendering. Server and client components load their own copies of the same modules, in one process while server rendering,
// and can't use each other's components, so each has its own scope.
export const UiServices = Services.scope(RscRuntimes.isServer ? 'Ui/Server' : 'Ui/Client')
