import { NextResponse, type NextRequest } from 'next/server'
import { DUMMYJSON_URL } from '@/lib/session'
import type { User } from '@/types/Login'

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

    // A DummyJSON devolve também senha, documentos e dados bancários: só repassa o que a tela usa.
    const { id, username, email, firstName, lastName, gender, image, role }: User =
        await dummyResponse.json()
    return NextResponse.json({ id, username, email, firstName, lastName, gender, image, role })
}
