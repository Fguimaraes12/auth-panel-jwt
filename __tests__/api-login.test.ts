/**
 * @jest-environment node
 */
import { POST } from '@/app/api/login/route'

const fetchMock = jest.spyOn(global, 'fetch')
afterEach(() => fetchMock.mockReset())

function loginRequest(body: unknown) {
    return new Request('http://localhost/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })
}

test('login válido grava o token em cookie httpOnly', async () => {
    fetchMock.mockResolvedValue(
        Response.json({ id: 1, username: 'emilys', accessToken: 'abc123', refreshToken: 'r' }),
    )

    const response = await POST(loginRequest({ username: 'emilys', password: 'emilyspass' }))
    const cookie = response.cookies.get('token')

    expect(response.status).toBe(200)
    expect(cookie?.value).toBe('abc123')
    expect(cookie?.httpOnly).toBe(true)
    expect(cookie?.sameSite).toBe('strict')
    expect(fetchMock).toHaveBeenCalledWith(
        'https://dummyjson.com/auth/login',
        expect.objectContaining({
            method: 'POST',
            body: JSON.stringify({ username: 'emilys', password: 'emilyspass' }),
        }),
    )
})

test('credenciais inválidas repassam o status e não gravam cookie', async () => {
    fetchMock.mockResolvedValue(Response.json({ message: 'Invalid credentials' }, { status: 400 }))

    const response = await POST(loginRequest({ username: 'emilys', password: 'errada' }))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ message: 'Usuário ou senha inválidos' })
    expect(response.cookies.get('token')).toBeUndefined()
})
