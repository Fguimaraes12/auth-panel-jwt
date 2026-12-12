import { fireEvent, render, screen } from '@testing-library/react'
import LoginForm from '@/componentes/form/LoginForm'
import { useLogin } from '@/hooks/useLogin'

jest.mock('@/hooks/useLogin')

type Estado = { isPending?: boolean; isError?: boolean; error?: unknown }

function renderForm(state: Estado = {}) {
    const mutate = jest.fn()
    jest.mocked(useLogin).mockReturnValue({
        mutate,
        isPending: false,
        isError: false,
        error: null,
        ...state,
    } as unknown as ReturnType<typeof useLogin>)
    render(<LoginForm />)
    return { mutate, usuario: screen.getByLabelText('Usuário'), senha: screen.getByLabelText('Senha') }
}

const entrar = () => fireEvent.click(screen.getByRole('button', { name: 'Entrar no painel' }))

test('a senha fica oculta enquanto é digitada', () => {
    const { senha } = renderForm()

    expect(senha).toHaveAttribute('type', 'password')
})

test('envia o usuário e a senha digitados', () => {
    const { mutate, usuario, senha } = renderForm()

    fireEvent.change(usuario, { target: { value: 'emilys' } })
    fireEvent.change(senha, { target: { value: 'emilyspass' } })
    entrar()

    expect(mutate).toHaveBeenCalledWith({ username: 'emilys', password: 'emilyspass' })
})

test('campos vazios mostram o erro embaixo de cada um e não enviam', () => {
    const { mutate, usuario, senha } = renderForm()

    entrar()

    expect(mutate).not.toHaveBeenCalled()
    expect(usuario).toHaveAttribute('aria-invalid', 'true')
    expect(usuario).toHaveAccessibleDescription('Escreva seu nome de usuário.')
    expect(senha).toHaveAccessibleDescription('Escreva sua senha.')
    expect(usuario).toHaveFocus()
})

test('o botão de conta de teste preenche os campos', () => {
    const { usuario, senha } = renderForm()

    fireEvent.click(screen.getByRole('button', { name: 'Preencher conta de teste' }))

    expect(usuario).toHaveValue('emilys')
    expect(senha).toHaveValue('emilyspass')
})

test('mostra "Entrando…" e trava o botão enquanto o login está em andamento', () => {
    renderForm({ isPending: true })

    const botao = screen.getByRole('button', { name: 'Entrando…' })
    expect(botao).toBeDisabled()
})

test('credenciais inválidas mostram a mensagem de senha incorreta', () => {
    renderForm({ isError: true, error: { response: { status: 400 } } })

    expect(screen.getByRole('status')).toHaveTextContent('Usuário ou senha incorretos.')
})

test('servidor fora do ar mostra outra mensagem', () => {
    renderForm({ isError: true, error: { response: { status: 502 } } })

    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível entrar agora.')
})

test('não mostra erro antes de tentar entrar', () => {
    renderForm()

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
})
