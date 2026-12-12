'use client'

import Marca from '@/componentes/Marca'
import { useLogout } from '@/hooks/useLogout'
import useUser from '@/hooks/useUser'
import Image from 'next/image'
import Link from 'next/link'

const GENERO: Record<string, string> = { female: 'Feminino', male: 'Masculino' }

const SESSAO = [
    ['Token', 'Cookie httpOnly, SameSite=strict'],
    ['Validade', '60 minutos'],
    ['Renovação', 'Automática ao receber 401'],
    ['Rotas', 'Protegidas pelo proxy.ts'],
]

function Linhas({ itens, mono }: { itens: string[][]; mono?: boolean }) {
    return (
        <dl className="mt-6 divide-y divide-line border-t border-line">
            {itens.map(([termo, valor]) => (
                <div key={termo} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4">
                    <dt className="text-sm font-medium text-muted">{termo}</dt>
                    <dd className={`break-words ${mono ? 'font-mono text-sm' : 'text-base'}`}>{valor}</dd>
                </div>
            ))}
        </dl>
    )
}

export default function Dashboard() {
    const { data: user, isLoading, isError } = useUser()
    const { mutate: sair, isPending: saindo } = useLogout()

    if (isLoading)
        return (
            <main className="grid min-h-dvh place-items-center px-6">
                <p role="status" className="text-base text-muted">
                    Carregando sua sessão…
                </p>
            </main>
        )

    if (isError || !user)
        return (
            <main className="grid min-h-dvh place-items-center px-6">
                <div className="w-full max-w-[400px] rounded-lg border border-line bg-surface p-8">
                    <h1 className="text-2xl font-medium tracking-[-0.02em]">Sua sessão expirou.</h1>
                    <p className="mt-2 text-base text-ink/80">Entre de novo para continuar no painel.</p>
                    <Link href="/" className="btn btn--primary mt-6 w-full">
                        Voltar para o login
                    </Link>
                </div>
            </main>
        )

    return (
        <>
            <header className="border-b border-line">
                <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between gap-4 px-6">
                    <Marca />
                    <button type="button" className="btn btn--secondary" onClick={() => sair()} disabled={saindo}>
                        {saindo ? 'Saindo…' : 'Sair da conta'}
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
                <h1 className="enter text-[clamp(2rem,4vw,3rem)] leading-[1.1] font-medium tracking-[-0.035em]">
                    Olá, {user.firstName}. <span className="text-muted">Sua sessão está ativa.</span>
                </h1>

                <div className="mt-12 grid gap-6 md:grid-cols-2">
                    <section aria-labelledby="perfil" className="rounded-lg border border-line bg-surface p-6">
                        <div className="flex items-center gap-4">
                            <Image
                                src={user.image}
                                alt={`Foto de ${user.firstName}`}
                                width={56}
                                height={56}
                                className="rounded-full bg-bg"
                            />
                            <div className="min-w-0">
                                <h2 id="perfil" className="truncate text-xl font-medium">
                                    {user.firstName} {user.lastName}
                                </h2>
                                <p className="font-mono text-sm text-muted">@{user.username}</p>
                            </div>
                        </div>
                        <Linhas
                            itens={[
                                ['E-mail', user.email],
                                ['Função', user.role ?? '—'],
                                ['Gênero', GENERO[user.gender] ?? user.gender],
                            ]}
                        />
                    </section>

                    <section aria-labelledby="sessao" className="rounded-lg border border-line bg-surface p-6">
                        <h2 id="sessao" className="text-xl font-medium">
                            Como sua sessão está protegida
                        </h2>
                        <Linhas itens={SESSAO} mono />
                    </section>
                </div>
            </main>
        </>
    )
}
