import { fireEvent, render, screen } from '@testing-library/react'
import Dashboard from '@/componentes/dashboard/Dashboard'
import useUser from '@/hooks/useUser'
import { useLogout } from '@/hooks/useLogout'

jest.mock('@/hooks/useUser')
jest.mock('@/hooks/useLogout')

const emily = {
    id: 1,
    username: 'emilys',
    email: 'emily.johnson@x.dummyjson.com',
    firstName: 'Emily',
    lastName: 'Johnson',
    gender: 'female',
    image: 'https://dummyjson.com/icon/emilys/128',
    role: 'admin',
}

function renderDashboard(user: { isLoading?: boolean; isError?: boolean; data?: unknown }) {
    const sair = jest.fn()
    jest.mocked(useUser).mockReturnValue(user as unknown as ReturnType<typeof useUser>)
    jest.mocked(useLogout).mockReturnValue({ mutate: sair, isPending: false } as unknown as ReturnType<
        typeof useLogout
    >)
    render(<Dashboard />)
    return { sair }
}

test('mostra os dados do usuário em vez do JSON cru', () => {
    renderDashboard({ data: emily })

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Olá, Emily.')
    expect(screen.getByText('emily.johnson@x.dummyjson.com')).toBeInTheDocument()
    expect(screen.getByText('Feminino')).toBeInTheDocument()
    expect(screen.getByAltText('Foto de Emily')).toBeInTheDocument()
    expect(screen.queryByText(/"username"/)).not.toBeInTheDocument()
})

test('o botão sair chama o logout', () => {
    const { sair } = renderDashboard({ data: emily })

    fireEvent.click(screen.getByRole('button', { name: 'Sair da conta' }))

    expect(sair).toHaveBeenCalled()
})

test('mostra o carregamento', () => {
    renderDashboard({ isLoading: true })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando sua sessão…')
})

test('sessão expirada leva de volta ao login', () => {
    renderDashboard({ isError: true })

    expect(screen.getByRole('heading', { name: 'Sua sessão expirou.' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar para o login' })).toHaveAttribute('href', '/')
})
