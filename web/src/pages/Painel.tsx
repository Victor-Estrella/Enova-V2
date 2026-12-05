import { BellRing, Gauge, PlugZap, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { numero, type Painel as Dados } from '../api'
import { Estado, Grafico, useApi } from '../ui'

export default function Painel() {
  const { data, error } = useApi<Dados>('/painel')
  if (!data) return <Estado error={error} />

  const indicadores = [
    { nome: 'Sistemas ativos', valor: `${data.ativos} de ${data.sistemas}`, Icone: Zap },
    { nome: 'Capacidade instalada', valor: `${numero(data.capacidade_kw)} kW`, Icone: PlugZap },
    { nome: 'Produção / consumo', valor: `${numero(data.eficiencia)}%`, Icone: Gauge },
    { nome: 'Manutenções pendentes', valor: String(data.alertas.length), Icone: BellRing },
  ]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div>
        <p className="eyebrow">Visão geral</p>
        <h1 className="titulo">Painel</h1>
      </div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {indicadores.map(({ nome, valor, Icone }) => (
          <div key={nome} className="card p-5">
            <span className="grid size-10 place-items-center rounded-2xl bg-brand-100 text-brand-600"><Icone className="size-5" /></span>
            <dt className="mt-3 text-xs font-semibold text-slate-500">{nome}</dt>
            <dd className="mt-1 font-display text-2xl font-bold">{valor}</dd>
          </div>
        ))}
      </dl>
      <section className="card">
        <h2 className="mb-4 text-lg font-bold">Últimos 12 meses</h2>
        <Grafico meses={data.meses} />
      </section>
      <section className="card">
        <h2 className="mb-4 text-lg font-bold">Alertas de manutenção</h2>
        {data.alertas.length === 0 && <p className="text-sm text-slate-500">Tudo em dia.</p>}
        <ul className="grid gap-2">
          {data.alertas.map((a) => (
            <li key={a.sistema_id}>
              <Link to={`/sistemas/${a.sistema_id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 p-4 text-sm font-semibold transition hover:border-brand-500">
                <span>{a.localizacao} <span className="text-slate-500">· {a.tipo}</span></span>
                <span className={a.nivel === 'atrasada' ? 'rounded-full bg-rose-100 px-3 py-1 text-xs text-rose-700' : 'rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-800'}>
                  {a.nivel === 'atrasada' ? 'Atrasada' : 'Próxima do limite'} · {a.dias} dias
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
