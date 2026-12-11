import { fireEvent, render, screen } from '@testing-library/react'
import LoginForm from '@/componentes/form/LoginForm'
import { useLogin } from '@/hooks/useLogin'

jest.mock('@/hooks/useLogin')

function renderForm(state: { isPending?: boolean; isError?: boolean } = {}) {
    const mutate = jest.fn()
    jest.mocked(useLogin).mockReturnValue({
        mutate,
        isPending: false,
        isError: false,
        ...state,
    } as unknown as ReturnType<typeof useLogin>)
    render(<LoginForm />)
    return { mutate, usuario: screen.getByLabelText('Usuário'), senha: screen.getByLabelText('Senha') }
}

test('a senha fica oculta enquanto é digitada', () => {
    const { senha } = renderForm()

    expect(senha).toHaveAttribute('type', 'password')
})

test('envia o usuário e a senha digitados', () => {
    const { mutate, usuario, senha } = renderForm()

    fireEvent.change(usuario, { target: { value: 'emilys' } })
    fireEvent.change(senha, { target: { value: 'emilyspass' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(mutate).toHaveBeenCalledWith({ username: 'emilys', password: 'emilyspass' })
})

test('mostra "Entrando..." enquanto o login está em andamento', () => {
    renderForm({ isPending: true })

    expect(screen.getByRole('button')).toHaveTextContent('Entrando...')
})

test('mostra mensagem quando as credenciais são inválidas', () => {
    renderForm({ isError: true })

    expect(screen.getByText('Usuário ou senha invalidos.')).toBeInTheDocument()
})

test('não mostra erro antes de tentar entrar', () => {
    renderForm()

    expect(screen.queryByText('Usuário ou senha invalidos.')).not.toBeInTheDocument()
})
