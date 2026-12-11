import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

export const api = axios.create({
    baseURL: '',
    timeout: 3000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
})

// Rotas em que um 401 é a resposta final, sem tentar renovar o token.
const NO_RETRY = ['/api/login', '/api/refresh', '/api/logout']

let refreshing: Promise<unknown> | null = null

api.interceptors.response.use(undefined, async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined

    if (
        error.response?.status !== 401 ||
        !original ||
        original._retry ||
        NO_RETRY.includes(original.url ?? '')
    ) {
        throw error
    }

    original._retry = true
    // Várias requisições com 401 ao mesmo tempo compartilham uma única renovação.
    refreshing ??= api.post('/api/refresh').finally(() => {
        refreshing = null
    })
    await refreshing

    return api(original)
})
