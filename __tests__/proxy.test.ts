/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { proxy } from '@/proxy'

const visit = (path: string, cookie?: string) =>
    proxy(new NextRequest(`http://localhost${path}`, { headers: cookie ? { cookie } : {} }))

test('dashboard sem sessão redireciona para o login', () => {
    const response = visit('/dashboard')

    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost/')
})

test('dashboard com token passa', () => {
    expect(visit('/dashboard', 'token=abc').headers.get('location')).toBeNull()
})

test('dashboard só com refreshToken passa (o interceptor renova)', () => {
    expect(visit('/dashboard', 'refreshToken=r1').headers.get('location')).toBeNull()
})

test('login com token já ativo vai para o dashboard', () => {
    expect(visit('/', 'token=abc').headers.get('location')).toBe('http://localhost/dashboard')
})

test('login sem sessão passa', () => {
    expect(visit('/').headers.get('location')).toBeNull()
})
