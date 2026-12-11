'use client'

import { useLogin } from '@/hooks/useLogin'
import type { AxiosError } from 'axios'
import { useRef, useState } from 'react'

type Campo = 'username' | 'password'

const CONTA_TESTE = { username: 'emilys', password: 'emilyspass' }

const ERROS: Record<Campo, string> = {
    username: 'Escreva seu nome de usuário.',
    password: 'Escreva sua senha.',
}

export default function LoginForm() {
    const { mutate, isPending, isError, error } = useLogin()
    const [loginForm, setLoginForm] = useState({ username: '', password: '' })
    const [erros, setErros] = useState<Partial<Record<Campo, boolean>>>({})
    const refs = { username: useRef<HTMLInputElement>(null), password: useRef<HTMLInputElement>(null) }

    function alterar(campo: Campo, valor: string) {
        setLoginForm((prev) => ({ ...prev, [campo]: valor }))
        setErros((prev) => ({ ...prev, [campo]: false }))
    }

    // Validação só no envio; o primeiro campo vazio recebe o foco.
    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const vazios = (['username', 'password'] as const).filter((c) => !loginForm[c].trim())
        setErros(Object.fromEntries(vazios.map((c) => [c, true])))
        if (vazios.length) {
            refs[vazios[0]].current?.focus()
            return
        }
        mutate(loginForm)
    }

    const status = (error as AxiosError | null)?.response?.status
    const mensagem = !isError
        ? ''
        : status === 400 || status === 401
          ? 'Usuário ou senha incorretos. Confira e tente de novo.'
          : 'Não foi possível entrar agora. Tente de novo em instantes.'

    function campo(nome: Campo, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) {
        return (
            <div>
                <label htmlFor={nome} className="mb-2 block text-sm font-medium">
                    {label}
                </label>
                <input
                    ref={refs[nome]}
                    id={nome}
                    name={nome}
                    className="field"
                    value={loginForm[nome]}
                    onChange={(e) => alterar(nome, e.target.value)}
                    aria-invalid={erros[nome] || undefined}
                    aria-describedby={erros[nome] ? `${nome}-erro` : undefined}
                    {...props}
                />
                {erros[nome] && (
                    <p id={`${nome}-erro`} className="mt-2 text-sm text-danger">
                        {ERROS[nome]}
                    </p>
                )}
            </div>
        )
    }

    return (
        <div className="w-full max-w-[400px]">
            <h2 id="entrar" className="text-2xl font-medium tracking-[-0.02em]">
                Entrar no painel
            </h2>
            <p className="mt-2 text-base text-ink/80">Use uma conta de teste da DummyJSON.</p>

            <form noValidate onSubmit={handleSubmit} className="mt-8 space-y-5">
                {campo('username', 'Usuário', { type: 'text', autoComplete: 'username' })}
                {campo('password', 'Senha', { type: 'password', autoComplete: 'current-password' })}

                <button type="submit" className="btn btn--primary w-full" disabled={isPending}>
                    {isPending ? 'Entrando…' : 'Entrar no painel'}
                </button>
                <p role="status" className="min-h-5 text-sm text-danger">
                    {mensagem}
                </p>
            </form>

            <div className="mt-6 rounded-lg border border-line p-5">
                <p className="text-sm font-medium">Conta de teste</p>
                <p className="mt-1 font-mono text-sm text-ink/80">
                    {CONTA_TESTE.username} · {CONTA_TESTE.password}
                </p>
                <button
                    type="button"
                    className="btn btn--secondary mt-4 w-full"
                    onClick={() => {
                        setLoginForm(CONTA_TESTE)
                        setErros({})
                    }}
                >
                    Preencher conta de teste
                </button>
            </div>
        </div>
    )
}
