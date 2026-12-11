import { NextResponse, type NextRequest } from 'next/server'
import { DUMMYJSON_URL } from '@/lib/session'

export async function GET(request: NextRequest) {
    const token = request.cookies.get('token')?.value

    if (!token) {
        return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })
    }

    const dummyResponse = await fetch(`${DUMMYJSON_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
    }).catch(() => null)

    if (!dummyResponse) {
        return NextResponse.json({ message: 'Serviço de autenticação indisponível' }, { status: 502 })
    }
    // Token expirado ou inválido vira 401 (antes era 500), para o cliente renovar a sessão.
    if (dummyResponse.status === 401 || dummyResponse.status === 403) {
        return NextResponse.json({ message: 'Sessão expirada' }, { status: 401 })
    }
    if (!dummyResponse.ok) {
        return NextResponse.json({ message: 'Serviço de autenticação indisponível' }, { status: 502 })
    }

    return NextResponse.json(await dummyResponse.json())
}
