import Marca from '@/componentes/Marca'
import LoginForm from '@/componentes/form/LoginForm'

const FLUXO = [
    ['POST /api/login', 'Troca usuário e senha por tokens na DummyJSON.'],
    ['Set-Cookie: HttpOnly', 'O token fica onde o JavaScript da página não lê.'],
    ['401 → /api/refresh', 'O interceptador renova a sessão e repete a requisição.'],
    ['proxy.ts', 'Bloqueia o /dashboard antes de a página carregar.'],
]

export default function Home() {
    return (
        <main className="grid min-h-dvh lg:grid-cols-2 lg:grid-rows-[1fr_auto]">
            <section
                aria-labelledby="titulo"
                className="flex flex-col gap-10 px-6 pt-10 pb-10 sm:px-12 lg:border-r lg:border-line lg:px-16 lg:pt-14"
            >
                <Marca />
                <div className="max-w-[34rem] lg:mt-auto">
                    <h1
                        id="titulo"
                        className="enter text-[clamp(2.25rem,3.4vw,3.25rem)] leading-[1.05] font-medium tracking-[-0.035em]"
                    >
                        Login com JWT em cookie httpOnly.{' '}
                        <span className="text-muted">A sessão se renova sozinha.</span>
                    </h1>
                    <p
                        className="enter mt-6 text-lg leading-relaxed text-ink/80"
                        style={{ animationDelay: '120ms' }}
                    >
                        Painel em Next.js que autentica na DummyJSON, guarda o token longe do
                        JavaScript da página e protege as rotas antes de elas carregarem.
                    </p>
                </div>
            </section>

            <section
                aria-labelledby="entrar"
                className="flex items-center justify-center border-y border-line bg-surface px-6 py-14 sm:px-12 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-y-0"
            >
                <LoginForm />
            </section>

            <section
                aria-labelledby="fluxo"
                className="px-6 py-12 sm:px-12 lg:border-r lg:border-line lg:px-16 lg:pt-0 lg:pb-14"
            >
                <h2 id="fluxo" className="text-sm font-medium text-muted">
                    Como a sessão funciona
                </h2>
                <ol className="mt-4 divide-y divide-line border-y border-line">
                    {FLUXO.map(([codigo, texto]) => (
                        <li key={codigo} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-6">
                            <code className="font-mono text-sm text-accent">{codigo}</code>
                            <span className="text-base text-ink/80">{texto}</span>
                        </li>
                    ))}
                </ol>
            </section>
        </main>
    )
}
