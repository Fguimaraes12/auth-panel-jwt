import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import { AxiosError } from 'axios'
import { api } from '@/services/api'

// Adaptador falso: simula o servidor sem rede. `respostas` define o status por URL.
function fakeServer(respostas: Record<string, number[]>) {
    const chamadas: string[] = []
    const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
        const url = config.url ?? ''
        chamadas.push(url)
        const status = respostas[url]?.shift() ?? 200
        const response = { data: { url }, status, statusText: '', headers: {}, config }
        if (status >= 400) {
            throw new AxiosError('erro', String(status), config, null, response)
        }
        return response
    }
    api.defaults.adapter = adapter
    return chamadas
}

test('401 renova a sessão e repete a requisição', async () => {
    const chamadas = fakeServer({ '/api/me': [401, 200] })

    const { data } = await api.get('/api/me')

    expect(data).toEqual({ url: '/api/me' })
    expect(chamadas).toEqual(['/api/me', '/api/refresh', '/api/me'])
})

test('duas requisições com 401 ao mesmo tempo fazem um só refresh', async () => {
    const chamadas = fakeServer({ '/api/me': [401, 401, 200, 200] })

    await Promise.all([api.get('/api/me'), api.get('/api/me')])

    expect(chamadas.filter((url) => url === '/api/refresh')).toHaveLength(1)
})

test('se o refresh falha, o erro chega ao chamador sem loop', async () => {
    const chamadas = fakeServer({ '/api/me': [401], '/api/refresh': [401] })

    await expect(api.get('/api/me')).rejects.toMatchObject({ response: { status: 401 } })
    expect(chamadas).toEqual(['/api/me', '/api/refresh'])
})

test('401 no login não tenta renovar', async () => {
    const chamadas = fakeServer({ '/api/login': [401] })

    await expect(api.post('/api/login', {})).rejects.toBeInstanceOf(AxiosError)
    expect(chamadas).toEqual(['/api/login'])
})
