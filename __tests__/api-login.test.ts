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

test('login válido grava os tokens em cookies httpOnly e não os devolve no JSON', async () => {
    fetchMock.mockResolvedValue(
        Response.json({ id: 1, username: 'emilys', accessToken: 'abc123', refreshToken: 'r1' }),
    )

    const response = await POST(loginRequest({ username: 'emilys', password: 'emilyspass' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ id: 1, username: 'emilys' })
    expect(response.cookies.get('token')).toMatchObject({
        value: 'abc123',
        httpOnly: true,
        sameSite: 'strict',
    })
    expect(response.cookies.get('refreshToken')).toMatchObject({ value: 'r1', httpOnly: true })
    expect(fetchMock).toHaveBeenCalledWith(
        'https://dummyjson.com/auth/login',
        expect.objectContaining({
            method: 'POST',
            body: JSON.stringify({ username: 'emilys', password: 'emilyspass', expiresInMins: 60 }),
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

test('campos vazios respondem 400 sem chamar a DummyJSON', async () => {
    const response = await POST(loginRequest({ username: 'emilys' }))

    expect(response.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
})

test('DummyJSON fora do ar responde 502', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'))

    const response = await POST(loginRequest({ username: 'emilys', password: 'emilyspass' }))

    expect(response.status).toBe(502)
})
