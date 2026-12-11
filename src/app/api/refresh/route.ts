import { NextResponse, type NextRequest } from 'next/server'
import {
    DUMMYJSON_URL,
    TOKEN_MINUTES,
    clearSessionCookies,
    setSessionCookies,
} from '@/lib/session'

export async function POST(request: NextRequest) {
    const refreshToken = request.cookies.get('refreshToken')?.value

    if (!refreshToken) {
        return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })
    }

    const dummyResponse = await fetch(`${DUMMYJSON_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken, expiresInMins: TOKEN_MINUTES }),
    }).catch(() => null)

    if (!dummyResponse?.ok) {
        const response = NextResponse.json({ message: 'Sessão expirada' }, { status: 401 })
        clearSessionCookies(response)
        return response
    }

    const tokens: { accessToken: string; refreshToken: string } = await dummyResponse.json()
    const response = NextResponse.json({ message: 'Sessão renovada' })
    setSessionCookies(response, tokens.accessToken, tokens.refreshToken)

    return response
}
