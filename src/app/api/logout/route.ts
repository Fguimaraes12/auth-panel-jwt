import { NextResponse, type NextRequest } from 'next/server'
import { clearSessionCookies } from '@/lib/session'

export async function POST(request: NextRequest) {
    if (!request.cookies.has('token') && !request.cookies.has('refreshToken')) {
        return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })
    }

    const response = NextResponse.json({ message: 'Logout feito com sucesso' })
    clearSessionCookies(response)

    return response
}
