import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { api, dataBR, numero, type Mes } from './api'
import logo from './assets/logo.svg'

/** Busca com estados de carregando e erro, para nenhuma tela ficar em branco. */
export function useApi<T>(path: string) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState('')
  const reload = useCallback(() => {
    api<T>(path).then((d) => { setData(d); setError('') }, (e: Error) => setError(e.message))
  }, [path])
  useEffect(reload, [reload])
  return { data, error, reload }
}

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-bold ${claro ? 'text-white' : 'text-brand-900'}`}>
      <img src={logo} alt="" className="size-9" />
      Enova
    </span>
  )
}

export function Estado({ error }: { error: string }) {
  return <p role={error ? 'alert' : 'status'} className={error ? 'text-rose-600' : 'text-slate-500'}>{error || 'Carregando…'}</p>
}

export type Campo = {
  name: string; label: string; type?: string; options?: string[]; value?: string | number
  required?: boolean; min?: number; max?: string | number; minLength?: number; step?: string
}

export function Form({ campos, botao, onSubmit, children }: {
  campos: Campo[]; botao: string; children?: ReactNode
  onSubmit: (values: Record<string, string>) => Promise<unknown>
}) {
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setEnviando(true)
    setErro('')
    try {
      await onSubmit(Object.fromEntries(new FormData(form)) as Record<string, string>)
      form.reset()
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="grid gap-3">
      {campos.map(({ label, options, value, required = true, ...campo }) => (
        <label key={campo.name} className="label">
          {label}
          {options ? (
            <select name={campo.name} defaultValue={value} className="input">
              {options.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : (
            <input {...campo} required={required} defaultValue={value} className="input" />
          )}
        </label>
      ))}
      {erro && <p role="alert" className="text-sm font-semibold text-rose-600">{erro}</p>}
      <button className="btn" disabled={enviando}>{enviando ? 'Enviando…' : botao}</button>
      {children}
    </form>
  )
}

/** Barras mensais: produção x consumo, na mesma escala. */
export function Grafico({ meses }: { meses: Mes[] }) {
  if (meses.length === 0) return <p className="text-sm text-slate-500">Ainda não há análises registradas.</p>
  const max = Math.max(...meses.flatMap((m) => [m.producao_kwh, m.consumo_kwh]))
  const rotulo = (mes: string) => dataBR(mes).slice(0, 2) + '/' + mes.slice(2, 4)

  return (
    <figure>
      <figcaption className="mb-3 flex gap-4 text-xs font-semibold text-slate-600">
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-brand-500" />Produção (kWh)</span>
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-sun" />Consumo (kWh)</span>
      </figcaption>
      <div className="flex h-56 items-end gap-1 sm:gap-2">
        {meses.map((m) => (
          <div key={m.mes} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-1">
            <div className="flex flex-1 items-end justify-center gap-0.5"
              title={`${rotulo(m.mes)}: produção ${numero(m.producao_kwh)} kWh, consumo ${numero(m.consumo_kwh)} kWh`}>
              <div className="w-1/2 max-w-6 rounded-t-md bg-brand-500" style={{ height: `${(m.producao_kwh / max) * 100}%` }} />
              <div className="w-1/2 max-w-6 rounded-t-md bg-sun" style={{ height: `${(m.consumo_kwh / max) * 100}%` }} />
            </div>
            <span className="truncate text-center text-[10px] font-semibold text-slate-500">
              {m.mes.slice(5, 7)}<span className="hidden sm:inline">/{m.mes.slice(2, 4)}</span>
            </span>
          </div>
        ))}
      </div>
    </figure>
  )
}
