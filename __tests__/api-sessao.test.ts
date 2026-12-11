/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { GET as me } from '@/app/api/me/route'
import { POST as logout } from '@/app/api/logout/route'
import { POST as refresh } from '@/app/api/refresh/route'

const fetchMock = jest.spyOn(global, 'fetch')
afterEach(() => fetchMock.mockReset())

const request = (path: string, cookie?: string) =>
    new NextRequest(`http://localhost${path}`, {
        method: path === '/api/me' ? 'GET' : 'POST',
        headers: cookie ? { cookie } : {},
    })

describe('/api/me', () => {
    test('sem cookie responde 401', async () => {
        const response = await me(request('/api/me'))

        expect(response.status).toBe(401)
        expect(await response.json()).toEqual({ message: 'Não autenticado' })
    })

    test('com token válido devolve o usuário sem senha nem documentos', async () => {
        fetchMock.mockResolvedValue(
            Response.json({ id: 1, username: 'emilys', password: 'emilyspass', ssn: '900-590-289' }),
        )

        const response = await me(request('/api/me', 'token=abc123'))

        expect(response.status).toBe(200)
        expect(await response.json()).toEqual({ id: 1, username: 'emilys' })
        expect(fetchMock).toHaveBeenCalledWith(
            'https://dummyjson.com/auth/me',
            expect.objectContaining({ headers: { Authorization: 'Bearer abc123' } }),
        )
    })

    test('token expirado responde 401 (antes quebrava com 500)', async () => {
        fetchMock.mockResolvedValue(Response.json({ message: 'Token Expired!' }, { status: 401 }))

        const response = await me(request('/api/me', 'token=expirado'))

        expect(response.status).toBe(401)
    })
})

describe('/api/refresh', () => {
    test('sem refreshToken responde 401', async () => {
        const response = await refresh(request('/api/refresh'))

        expect(response.status).toBe(401)
        expect(fetchMock).not.toHaveBeenCalled()
    })

    test('renova os dois cookies', async () => {
        fetchMock.mockResolvedValue(Response.json({ accessToken: 'novo', refreshToken: 'r2' }))

        const response = await refresh(request('/api/refresh', 'refreshToken=r1'))

        expect(response.status).toBe(200)
        expect(response.cookies.get('token')?.value).toBe('novo')
        expect(response.cookies.get('refreshToken')?.value).toBe('r2')
        expect(fetchMock).toHaveBeenCalledWith(
            'https://dummyjson.com/auth/refresh',
            expect.objectContaining({
                body: JSON.stringify({ refreshToken: 'r1', expiresInMins: 60 }),
            }),
        )
    })

    test('refreshToken recusado apaga a sessão', async () => {
        fetchMock.mockResolvedValue(Response.json({ message: 'Invalid' }, { status: 403 }))

        const response = await refresh(request('/api/refresh', 'refreshToken=velho'))

        expect(response.status).toBe(401)
        expect(response.cookies.get('token')?.maxAge).toBe(0)
        expect(response.cookies.get('refreshToken')?.maxAge).toBe(0)
    })
})

describe('/api/logout', () => {
    test('sem cookie responde 401', async () => {
        const response = await logout(request('/api/logout'))

        expect(response.status).toBe(401)
    })

    test('apaga o token e o refreshToken', async () => {
        const response = await logout(request('/api/logout', 'token=abc123; refreshToken=r1'))

        expect(response.status).toBe(200)
        expect(response.cookies.get('token')).toMatchObject({ value: '', maxAge: 0 })
        expect(response.cookies.get('refreshToken')).toMatchObject({ value: '', maxAge: 0 })
    })
})
