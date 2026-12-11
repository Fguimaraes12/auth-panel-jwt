import { NextResponse } from 'next/server'
import { DUMMYJSON_URL, TOKEN_MINUTES, setSessionCookies } from '@/lib/session'
import type { DummyAuthResponse, LoginPayload } from '@/types/Login'

export async function POST(request: Request) {
    const { username, password }: Partial<LoginPayload> = await request.json().catch(() => ({}))

    if (!username || !password) {
        return NextResponse.json({ message: 'Informe usuário e senha' }, { status: 400 })
    }

    const dummyResponse = await fetch(`${DUMMYJSON_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, expiresInMins: TOKEN_MINUTES }),
    }).catch(() => null)

    if (!dummyResponse) {
        return NextResponse.json({ message: 'Serviço de autenticação indisponível' }, { status: 502 })
    }
    if (!dummyResponse.ok) {
        return NextResponse.json(
            { message: 'Usuário ou senha inválidos' },
            { status: dummyResponse.status },
        )
    }

    const { accessToken, refreshToken, ...user }: DummyAuthResponse = await dummyResponse.json()

    // Só os dados do usuário vão no corpo; os tokens ficam nos cookies httpOnly.
    const response = NextResponse.json(user)
    setSessionCookies(response, accessToken, refreshToken)

    return response
}
