import type { NextFunction, Request, Response } from 'express'
import { CognitoJwtVerifier } from 'aws-jwt-verify'
import { Services } from '@bessemer/framework'
import { Config } from '@simulacrum/api/config'

export type Auth = {
  sub: string
  accessToken: string
}

declare global {
  namespace Express {
    interface Locals {
      auth: Auth
    }
  }
}

export type TokenVerifier = {
  verify: (token: string) => Promise<{ sub: string }>
}

export const TokenVerifier = Services.define<TokenVerifier>()('TokenVerifier')

export const createTokenVerifier = (config: Config): TokenVerifier => {
  const verifier = CognitoJwtVerifier.create({
    userPoolId: config.COGNITO_USER_POOL_ID,
    clientId: config.COGNITO_CLIENT_ID,
    tokenUse: 'access',
  })

  return { verify: (token) => verifier.verify(token) }
}

export const requireAuth = async (request: Request, response: Response, next: NextFunction) => {
  const [scheme, token] = request.headers.authorization?.split(' ') ?? []
  if (scheme !== 'Bearer' || !token) {
    response.status(401).json({ error: 'unauthorized' })
    return
  }

  try {
    const payload = await TokenVerifier.get().verify(token)
    response.locals.auth = { sub: payload.sub, accessToken: token }
    next()
  } catch {
    response.status(401).json({ error: 'unauthorized' })
  }
}
