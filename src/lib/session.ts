import type { NextResponse } from 'next/server'

export const DUMMYJSON_URL = 'https://dummyjson.com'
export const TOKEN_MINUTES = 60

const cookieBase = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
}

// Os tokens ficam só em cookies httpOnly: o JavaScript do navegador nunca os lê.
export function setSessionCookies(
    response: NextResponse,
    accessToken: string,
    refreshToken: string,
) {
    response.cookies.set('token', accessToken, { ...cookieBase, maxAge: TOKEN_MINUTES * 60 })
    response.cookies.set('refreshToken', refreshToken, {
        ...cookieBase,
        maxAge: 60 * 60 * 24 * 7,
    })
}

export function clearSessionCookies(response: NextResponse) {
    response.cookies.set('token', '', { ...cookieBase, maxAge: 0 })
    response.cookies.set('refreshToken', '', { ...cookieBase, maxAge: 0 })
}
