export type LoginPayload = {
    username: string
    password: string
}

export type User = {
    id: number
    username: string
    email: string
    firstName: string
    lastName: string
    gender: string
    image: string
    role?: string // só vem no /api/me
}

// O que /api/login devolve ao navegador: só o usuário, sem tokens.
export type LoginResponse = User

// O que a DummyJSON devolve para a API route.
export type DummyAuthResponse = User & {
    accessToken: string
    refreshToken: string
}
