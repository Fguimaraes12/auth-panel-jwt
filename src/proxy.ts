import { NextResponse, type NextRequest } from 'next/server'

// Checagem otimista (só a presença dos cookies). A validação real do token
// acontece em /api/me, que consulta a DummyJSON.
export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl
    const hasToken = request.cookies.has('token')
    const hasSession = hasToken || request.cookies.has('refreshToken')

    if (pathname.startsWith('/dashboard') && !hasSession) {
        return NextResponse.redirect(new URL('/', request.url))
    }
    if (pathname === '/' && hasToken) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/', '/dashboard/:path*'],
}
