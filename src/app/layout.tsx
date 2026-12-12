import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { QueryProvider } from '@/provider/QueryProvider'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
    title: 'Painel JWT: login com cookie httpOnly em Next.js',
    description:
        'Painel de autenticação em Next.js com o token em cookie httpOnly, renovação automática da sessão e rotas protegidas.',
}

export const viewport: Viewport = {
    themeColor: '#0f0f0f',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html lang="pt-BR" className={`${geist.variable} ${geistMono.variable}`}>
            <body>
                <QueryProvider>{children}</QueryProvider>
            </body>
        </html>
    )
}
