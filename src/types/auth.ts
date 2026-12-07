export interface LoginInput {
  email: string
  password: string
}

export interface AuthUser {
  id: number
  fullName: string
  email: string
  roles: string[]
}

export interface AuthSession {
  token: string
  tokenType: 'Bearer'
  expiresAt: string
  user: AuthUser
}

export interface LogoutResponse {
  message: string
}
