# Painel de Login com JWT

Painel de autenticação construído com React e Next.js, consumindo uma API fake (DummyJSON) para praticar o fluxo completo de login com JWT — desde o armazenamento seguro do token até a proteção de rotas.

## 🎯 Objetivo

Projeto de estudo com foco em aprender fluxo de autenticação no front-end e gerenciamento de estado/sessão.

## 🚀 Tecnologias

- [React](https://react.dev/) e [Next.js 16](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Axios](https://axios-http.com/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Jest](https://jestjs.io/) e [Testing Library](https://testing-library.com/)
- [DummyJSON](https://dummyjson.com/) — API fake usada para autenticação

## 📚 Conceitos praticados

- Formulários controlados e validação
- Armazenamento seguro do token via cookie `httpOnly`
- API routes do Next.js como camada intermediária (front-end → rota própria → DummyJSON)
- Rotas protegidas com o proxy do Next.js (`src/proxy.ts`, o antigo middleware)
- Gerenciamento de estado de servidor com TanStack Query (cache, loading, erro)
- Interceptador Axios que renova a sessão ao receber 401
- Expiração e refresh de token
- Tratamento de erros de autenticação (401/403)
- Testes automatizados de rotas, proxy, interceptador e componentes

## 🏗️ Arquitetura

O front-end não se comunica diretamente com a DummyJSON. O fluxo é:

```
React (formulário de login)
   ↓
API route própria do Next.js (/api/login)
   ↓
DummyJSON (/auth/login)
   ↓
API route grava os cookies httpOnly `token` e `refreshToken`
   (o JSON devolvido ao navegador tem só os dados do usuário)
   ↓
Proxy do Next.js (src/proxy.ts) libera /dashboard só para quem tem sessão
```

Essa camada intermediária existe porque cookies `httpOnly` só podem ser criados pelo servidor (via header `Set-Cookie`), nunca pelo JavaScript do navegador.

**Renovação da sessão.** O token vale 60 minutos e o refresh token, 7 dias. Quando uma requisição recebe 401, o interceptador do Axios (`src/services/api.ts`) chama `/api/refresh` uma única vez, mesmo que várias requisições falhem juntas, e repete a requisição original. Se o refresh também falhar, o dashboard avisa que a sessão expirou.

| Rota | O que faz |
|---|---|
| `POST /api/login` | Autentica na DummyJSON e grava os cookies |
| `GET /api/me` | Devolve o usuário logado, só com os campos que a tela usa |
| `POST /api/refresh` | Troca o refresh token por tokens novos |
| `POST /api/logout` | Apaga os cookies |

## ⚙️ Como rodar o projeto

```bash
# Clonar o repositório
git clone https://github.com/Fguimaraes12/auth-panel-jwt.git

# Entrar na pasta
cd auth-panel-jwt

# Instalar as dependências
npm install

# Rodar em ambiente de desenvolvimento
npm run dev
```

O projeto estará disponível em `http://localhost:3000`.

## 🧪 Testes

```bash
npm test
```

São 33 testes com Jest e Testing Library. Eles cobrem as rotas de API, o proxy, o interceptador, o formulário de login e o dashboard. A DummyJSON é simulada nos testes, então eles rodam sem internet.

## 🔑 Credenciais de teste (DummyJSON)

A DummyJSON disponibiliza usuários fictícios para teste. Exemplo:

- **Usuário:** `emilys`
- **Senha:** `emilyspass`

Consulte a [documentação da DummyJSON](https://dummyjson.com/docs/auth) para mais usuários disponíveis.
