import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { api, session } from '../api'
import casa from '../assets/ilustracao-casa.svg'
import { Form, Logo } from '../ui'

export default function Entrar() {
  const [novo, setNovo] = useState(false)
  const navigate = useNavigate()

  return (
    <main className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      <aside className="hidden flex-col justify-between bg-brand-100 p-10 lg:flex">
        <Link to="/"><Logo /></Link>
        <img src={casa} alt="Ilustração de uma casa com painéis solares" className="mx-auto w-full max-w-lg" />
        <p className="max-w-md font-display text-2xl font-bold text-brand-900">Sua energia limpa, acompanhada de perto.</p>
      </aside>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-ink">
            <ArrowLeft className="size-4" /> Voltar
          </Link>
          <h1 className="mt-6 text-3xl font-bold">{novo ? 'Criar conta' : 'Bem-vindo de volta'}</h1>
          <p className="mt-2 mb-6 text-sm text-slate-500">{novo ? 'Leva menos de um minuto.' : 'Entre para abrir o seu painel.'}</p>
          <Form
            key={String(novo)}
            botao={novo ? 'Criar conta' : 'Entrar'}
            campos={[
              ...(novo ? [{ name: 'name', label: 'Nome' }] : []),
              { name: 'email', label: 'E-mail', type: 'email' },
              { name: 'password', label: 'Senha', type: 'password', minLength: novo ? 8 : undefined },
            ]}
            onSubmit={async (v) => {
              const r = await api<{ token: string }>(novo ? '/register' : '/login', 'POST', v)
              session.set(r.token)
              navigate('/painel')
            }}
          >
            <button type="button" className="text-sm font-bold text-brand-600" onClick={() => setNovo(!novo)}>
              {novo ? 'Já tenho conta' : 'Criar uma conta'}
            </button>
          </Form>
        </div>
      </div>
    </main>
  )
}
