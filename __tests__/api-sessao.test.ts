/**
 * @jest-environment node
 */
import { GET as me } from '@/app/api/me/route'
import { POST as logout } from '@/app/api/logout/route'

const request = (path: string, cookie?: string) =>
    new Request(`http://localhost${path}`, {
        method: path === '/api/me' ? 'GET' : 'POST',
        headers: cookie ? { cookie } : {},
    })

test('/api/me sem cookie responde 401', async () => {
    const response = await me(request('/api/me'))

    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ message: 'Não autenticado' })
})

test('/api/logout sem cookie responde 401', async () => {
    const response = await logout(request('/api/logout'))

    expect(response.status).toBe(401)
})

test('/api/logout com cookie apaga o token', async () => {
    const response = await logout(request('/api/logout', 'token=abc123'))
    const cookie = response.cookies.get('token')

    expect(response.status).toBe(200)
    expect(cookie?.value).toBe('')
    expect(cookie?.maxAge).toBe(0)
})
