import { ChevronLeft, ChevronRight, Quote, Star, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { api, type Avaliacao } from '../api'
import { Estado, useApi } from '../ui'

function Estrelas({ nota, className = 'size-4' }: { nota: number; className?: string }) {
  return (
    <span className="flex gap-1" role="img" aria-label={`Nota ${nota} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`${className} ${n <= nota ? 'fill-sun text-sun' : 'text-slate-300'}`} />)}
    </span>
  )
}

/** Mostradas quando o site está publicado sem a API. */
const EXEMPLOS: Avaliacao[] = [
  { id: -1, nome: 'Marina', mensagem: 'Vi a queda de produção no gráfico antes da conta de luz chegar.', nota: 5 },
  { id: -2, nome: 'Rafael', mensagem: 'O alerta de manutenção atrasada evitou que o galpão parasse.', nota: 5 },
  { id: -3, nome: 'Júlia', mensagem: 'Simples de usar. Cadastrei os três sistemas em poucos minutos.', nota: 4 },
]

export default function Avaliacoes() {
  const { data: recebidas, error, indisponivel, reload } = useApi<Avaliacao[]>('/avaliacoes')
  const data = recebidas ?? (indisponivel ? EXEMPLOS : undefined)
  const dialogo = useRef<HTMLDialogElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  const [nota, setNota] = useState(5)
  const [aviso, setAviso] = useState('')
  const [enviado, setEnviado] = useState(false)

  const media = data?.length ? data.reduce((soma, a) => soma + a.nota, 0) / data.length : 0

  // anda um cartão por vez; o snap alinha o resto
  const rolar = (sentido: number) => {
    const ul = lista.current
    const cartao = ul?.firstElementChild as HTMLElement | null
    if (ul && cartao) ul.scrollBy({ left: sentido * (cartao.offsetWidth + 20), behavior: "smooth" })
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setAviso('')
    try {
      await api('/avaliacoes', 'POST', { ...Object.fromEntries(new FormData(form)), nota })
      form.reset()
      dialogo.current?.close()
      setEnviado(true)
      reload()
    } catch (err) {
      setAviso((err as Error).message)
    }
  }

  return (
    <section id="avaliacoes" className="overflow-hidden py-24">
      <div className="wrap rv flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Avaliações</p>
          <h2 className="titulo">Quem usa, conta</h2>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          {media > 0 && (
            <p className="flex items-center gap-3">
              <span className="font-display text-5xl font-bold">{media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
              <span className="text-xs font-semibold text-slate-500">
                <Estrelas nota={Math.round(media)} />
                <span className="mt-1 block">média das {data!.length} mais recentes</span>
              </span>
            </p>
          )}
          <button className="btn" onClick={() => { setEnviado(false); dialogo.current?.showModal() }}>Avaliar a Enova</button>
        </div>
      </div>

      {indisponivel && <p className="wrap mt-4 text-xs font-semibold text-slate-500">Avaliações de exemplo: a API não está publicada nesta demonstração.</p>}
      {enviado && <p role="status" className="wrap mt-4 text-sm font-bold text-brand-600">Obrigado pela avaliação!</p>}

      {!data ? <div className="wrap mt-8"><Estado error={error} /></div> : (
        <div className="wrap mt-10">
        <ul ref={lista} className="flex snap-x snap-mandatory gap-5 overflow-x-auto pt-3 pb-6 [scrollbar-width:none]" data-lenis-prevent-horizontal>
          {data.map((a, i) => (
            <li key={a.id} className={`group relative flex w-[85%] shrink-0 snap-start flex-col rounded-4xl p-7 transition duration-300 hover:-translate-y-2 hover:shadow-[0_14px_22px_-14px_rgb(7_51_47/0.55)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-96 lg:w-[calc((100%-2.5rem)/3)] ${i % 3 === 0 ? 'bg-brand-900 text-white' : i % 3 === 1 ? 'bg-sun text-brand-900' : 'bg-brand-100'}`}>
              <Quote className="size-9 opacity-30 transition duration-300 group-hover:scale-125 group-hover:opacity-70 motion-reduce:transition-none" />
              <p className="mt-4 mb-8 font-display text-xl leading-snug font-semibold break-words">{a.mensagem}</p>
              <div className="mt-auto flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white font-display font-bold text-brand-900">{a.nome.trim()[0]?.toUpperCase()}</span>
                <div>
                  <p className="text-sm font-bold">{a.nome}</p>
                  <p className="flex gap-0.5" aria-label={`Nota ${a.nota} de 5`}>{'★'.repeat(a.nota)}<span className="opacity-30">{'★'.repeat(5 - a.nota)}</span></p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {data.length > 3 && (
          <div className="mt-3 flex justify-end gap-2">
            {([[-1, "Avaliações anteriores", ChevronLeft], [1, "Próximas avaliações", ChevronRight]] as const).map(([sentido, rotulo, Icone]) => (
              <button key={sentido} type="button" aria-label={rotulo} onClick={() => rolar(sentido)} className="grid size-11 place-items-center rounded-full border border-brand-900/15 bg-white text-brand-900 transition hover:bg-brand-100">
                <Icone className="size-5" />
              </button>
            ))}
          </div>
        )}
        </div>
      )}

      <dialog ref={dialogo} data-lenis-prevent className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-4xl p-0 text-ink backdrop:bg-brand-900/70 backdrop:backdrop-blur-sm">
        <form onSubmit={enviar} className="grid gap-4 p-7">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">Como foi sua experiência?</h3>
            <button type="button" aria-label="Fechar" onClick={() => dialogo.current?.close()} className="grid size-11 place-items-center rounded-full hover:bg-slate-100"><X className="size-5" /></button>
          </div>
          <fieldset className="flex justify-center gap-1">
            <legend className="sr-only">Nota</legend>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setNota(n)} aria-label={`${n} de 5`} aria-pressed={n === nota} className="grid size-11 place-items-center transition hover:scale-110">
                <Star className={`size-8 ${n <= nota ? 'fill-sun text-sun' : 'text-slate-300'}`} />
              </button>
            ))}
          </fieldset>
          <label className="label">Nome<input name="nome" required maxLength={100} className="input text-base" /></label>
          <label className="label">E-mail<input name="email" type="email" required className="input text-base" /></label>
          <label className="label">Mensagem<textarea name="mensagem" required maxLength={500} rows={3} className="input resize-none text-base" /></label>
          {aviso && <p role="alert" className="text-sm font-semibold text-rose-600">{aviso}</p>}
          <button className="btn py-3">Enviar avaliação</button>
        </form>
      </dialog>
    </section>
  )
}
