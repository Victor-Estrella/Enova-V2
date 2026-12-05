import { useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, dataBR, numero, type Sistema as Dados } from '../api'
import { Confirmacao } from '../controles'
import { Estado, Form, Grafico, useApi } from '../ui'
import { camposSistema, hoje } from './campos'

export default function Sistema() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, error, reload } = useApi<Dados>(`/sistemas/${id}`)
  const confirmacao = useRef<HTMLDialogElement>(null)
  if (!data) return <Estado error={error} />

  const { analises = [], manutencoes = [] } = data
  const ultima = analises.at(-1)

  async function excluir() {
    await api(`/sistemas/${id}`, 'DELETE')
    navigate('/sistemas')
  }

  const salvar = (path: string, method = 'POST') => async (v: Record<string, string>) => {
    await api(`/sistemas/${id}${path}`, method, v)
    reload()
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div>
        <Link to="/sistemas" className="text-sm font-semibold text-slate-500 hover:text-ink">← Sistemas</Link>
        <h1 className="titulo">{data.localizacao}</h1>
        <p className="text-sm text-slate-500">
          {data.tipo} · {numero(data.capacidade_kw)} kW · {data.status} · instalado em {dataBR(data.instalado_em)}
        </p>
      </div>

      <section className="card">
        <h2 className="mb-4 text-lg font-bold">Produção e consumo</h2>
        <Grafico meses={analises.slice(-12).map((a) => ({ ...a, mes: a.data.slice(0, 7) }))} />
        {ultima && <p className="mt-3 text-sm text-slate-600">Última análise: {numero(ultima.eficiencia)}%. {ultima.resumo}</p>}
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 text-lg font-bold">Registrar análise</h2>
          <Form botao="Salvar análise" onSubmit={salvar('/analises')} campos={[
            { name: 'data', label: 'Data', type: 'date', max: hoje, value: hoje },
            { name: 'producao_kwh', label: 'Produção (kWh)', type: 'number', min: 0.1, step: 'any' },
            { name: 'consumo_kwh', label: 'Consumo (kWh)', type: 'number', min: 0.1, step: 'any' },
          ]} />
        </section>
        <section className="card">
          <h2 className="mb-4 text-lg font-bold">Registrar manutenção</h2>
          <Form botao="Salvar manutenção" onSubmit={salvar('/manutencoes')} campos={[
            { name: 'tipo', label: 'Tipo', options: ['Preventiva', 'Corretiva', 'Emergencial'] },
            { name: 'realizada_em', label: 'Realizada em', type: 'date', max: hoje, value: hoje },
            { name: 'descricao', label: 'Descrição (opcional)', required: false },
          ]} />
        </section>
      </div>

      <section className="card">
        <h2 className="mb-4 text-lg font-bold">Histórico de manutenções</h2>
        {manutencoes.length === 0 && <p className="text-sm text-slate-500">Nenhuma manutenção registrada.</p>}
        <ul className="divide-y divide-slate-100 text-sm">
          {manutencoes.map((m) => (
            <li key={m.id} className="flex justify-between gap-3 py-2">
              <span>{m.tipo}{m.descricao && ` — ${m.descricao}`}</span>
              <span className="text-slate-500">{dataBR(m.realizada_em)}</span>
            </li>
          ))}
        </ul>
      </section>

      <details className="card">
        <summary className="font-bold">Editar ou excluir sistema</summary>
        <div className="mt-4 grid max-w-sm gap-3">
          <Form key={JSON.stringify(camposSistema(data))} botao="Salvar alterações" campos={camposSistema(data)} onSubmit={salvar('', 'PUT')} />
          <button onClick={() => confirmacao.current?.showModal()} className="btn-ghost text-rose-600">Excluir sistema</button>
        </div>
      </details>

      <Confirmacao dialogo={confirmacao} titulo="Excluir sistema?" acao="Excluir" onConfirmar={excluir}
        texto={`"${data.localizacao}" e todo o histórico dele serão apagados. Não dá para desfazer.`} />
    </div>
  )
}
