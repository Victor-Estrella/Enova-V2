import { Link } from 'react-router-dom'
import eolica from '../assets/turbina.webp'
import solar from '../assets/painel-solar.webp'
import { api, numero, type Sistema } from '../api'
import { Estado, Form, useApi } from '../ui'
import { camposSistema } from './campos'

export default function Sistemas() {
  const { data, error, reload } = useApi<Sistema[]>('/sistemas')

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_20rem]">
      <section>
        <p className="eyebrow">Instalações</p>
        <h1 className="titulo mb-6">Sistemas de energia</h1>
        {!data ? <Estado error={error} /> : data.length === 0 ? (
          <p className="text-slate-500">Cadastre o primeiro sistema ao lado.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {data.map((s) => (
              <li key={s.id}>
                <Link to={`/sistemas/${s.id}`} className="card block h-full overflow-hidden p-0 transition hover:-translate-y-1">
                  <img src={s.tipo === 'Solar' ? solar : eolica} alt="" className="h-32 w-full object-cover" />
                  <div className="p-5">
                    <p className="font-display font-bold">{s.localizacao}</p>
                    <p className="mt-1 text-sm text-slate-500">{s.tipo} · {numero(s.capacidade_kw)} kW</p>
                    <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${s.status === 'Ativo' ? 'bg-brand-100 text-brand-600' : 'bg-amber-100 text-amber-800'}`}>{s.status}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <aside className="card self-start">
        <h2 className="mb-4 text-lg font-bold">Novo sistema</h2>
        <Form botao="Cadastrar" campos={camposSistema()} onSubmit={async (v) => { await api('/sistemas', 'POST', v); reload() }} />
      </aside>
    </div>
  )
}
