// Select, calendário e confirmação no visual da Enova (no lugar dos nativos do navegador).
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { dataBR } from './api'

/** Abre e fecha um painel flutuante: clique fora, Esc ou saída por Tab fecham. */
function useFlutuante() {
  const [aberto, setAberto] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!aberto) return
    const fora = (e: Event) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false) }
    document.addEventListener('pointerdown', fora)
    document.addEventListener('focusin', fora)
    return () => {
      document.removeEventListener('pointerdown', fora)
      document.removeEventListener('focusin', fora)
    }
  }, [aberto])

  const fechar = () => { setAberto(false); botao.current?.focus() }
  const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && aberto) { e.preventDefault(); fechar() } }
  return { aberto, setAberto, fechar, esc, caixa, botao }
}

const gatilho = 'input flex items-center justify-between gap-2 text-left font-normal'
const painel = 'absolute left-0 z-30 mt-2 rounded-2xl border border-brand-900/10 bg-white p-1.5 text-ink shadow-xl'

export function Selecao({ name, rotulo, options, value }: { name: string; rotulo: string; options: string[]; value?: string }) {
  const [escolha, setEscolha] = useState(value ?? options[0])
  const { aberto, setAberto, fechar, esc, caixa, botao } = useFlutuante()

  useEffect(() => {
    if (aberto) caixa.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
  }, [aberto, caixa])

  function setas(e: KeyboardEvent<HTMLUListElement>) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const itens = [...e.currentTarget.querySelectorAll('button')]
    const i = itens.indexOf(document.activeElement as HTMLButtonElement)
    itens[(i + (e.key === 'ArrowDown' ? 1 : itens.length - 1)) % itens.length].focus()
  }

  return (
    <div ref={caixa} onKeyDown={esc} className="relative">
      <input type="hidden" name={name} value={escolha} />
      <button ref={botao} type="button" className={gatilho} aria-haspopup="listbox" aria-expanded={aberto}
        aria-label={`${rotulo}: ${escolha}`} onClick={() => setAberto(!aberto)}>
        {escolha}
        <ChevronDown className={`size-4 shrink-0 transition ${aberto ? 'rotate-180' : ''}`} />
      </button>
      {aberto && (
        <ul role="listbox" aria-label={rotulo} onKeyDown={setas} className={`${painel} right-0`}>
          {options.map((o) => (
            <li key={o} role="presentation">
              <button type="button" role="option" aria-selected={o === escolha}
                onClick={() => { setEscolha(o); fechar() }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-brand-100 focus:bg-brand-100 aria-selected:text-brand-600">
                {o}
                {o === escolha && <Check className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const iso = (d: Date) => d.toLocaleDateString('sv-SE')
const deIso = (s: string) => new Date(`${s}T00:00:00`)

export function CampoData({ name, rotulo, value = '', max }: { name: string; rotulo: string; value?: string; max?: string }) {
  const [data, setData] = useState(value)
  const [mes, setMes] = useState(() => (value ? deIso(value) : new Date()))
  const { aberto, setAberto, fechar, esc, caixa, botao } = useFlutuante()

  const ano = mes.getFullYear()
  const m = mes.getMonth()
  const vazios = new Date(ano, m, 1).getDay()
  const dias = new Date(ano, m + 1, 0).getDate()
  const andar = (meses: number) => setMes(new Date(ano, m + meses, 1))
  // não deixa navegar para depois do último mês permitido
  const passaDoMax = (meses: number) => !!max && iso(new Date(ano, m + meses, 1)) > max
  const escolher = (d: string) => { setData(d); fechar() }
  const seta = 'grid size-8 place-items-center rounded-full hover:bg-brand-100 disabled:opacity-30'

  return (
    <div ref={caixa} onKeyDown={esc} className="relative">
      <input type="hidden" name={name} value={data} />
      <button ref={botao} type="button" className={gatilho} aria-haspopup="dialog" aria-expanded={aberto}
        aria-label={`${rotulo}: ${data ? dataBR(data) : 'não escolhida'}`}
        onClick={() => { if (!aberto) setMes(data ? deIso(data) : new Date()); setAberto(!aberto) }}>
        <span className={data ? '' : 'text-slate-400'}>{data ? dataBR(data) : 'dd/mm/aaaa'}</span>
        <CalendarDays className="size-4 shrink-0" />
      </button>
      {aberto && (
        <div role="dialog" aria-label={rotulo} className={`${painel} w-72 max-w-[calc(100vw-4rem)] p-3`}>
          <div className="flex items-center">
            <button type="button" className={seta} aria-label="Ano anterior" onClick={() => andar(-12)}><ChevronsLeft className="size-4" /></button>
            <button type="button" className={seta} aria-label="Mês anterior" onClick={() => andar(-1)}><ChevronLeft className="size-4" /></button>
            <p aria-live="polite" className="flex-1 text-center font-display text-sm font-bold whitespace-nowrap first-letter:uppercase">
              {mes.toLocaleDateString('pt-BR', { month: 'long' })} {ano}
            </p>
            <button type="button" className={seta} aria-label="Próximo mês" disabled={passaDoMax(1)} onClick={() => andar(1)}><ChevronRight className="size-4" /></button>
            <button type="button" className={seta} aria-label="Próximo ano" disabled={passaDoMax(12)} onClick={() => andar(12)}><ChevronsRight className="size-4" /></button>
          </div>
          <div className="mt-2 grid grid-cols-7 text-center text-xs">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <span key={i} aria-hidden className="py-1 font-bold text-slate-400">{d}</span>)}
            {Array.from({ length: vazios }, (_, i) => <span key={`v${i}`} />)}
            {Array.from({ length: dias }, (_, i) => {
              const d = iso(new Date(ano, m, i + 1))
              return (
                <button key={d} type="button" disabled={!!max && d > max} aria-label={dataBR(d)} aria-pressed={d === data}
                  onClick={() => escolher(d)}
                  className={`aspect-square rounded-full font-semibold disabled:text-slate-300 ${d === data ? 'bg-brand-500 text-white' : `enabled:hover:bg-brand-100 ${d === iso(new Date()) ? 'ring-1 ring-brand-500 ring-inset' : ''}`}`}>
                  {i + 1}
                </button>
              )
            })}
          </div>
          <div className="mt-2 flex justify-between text-sm font-bold text-brand-600">
            <button type="button" className="rounded-full px-3 py-1.5 hover:bg-brand-100" onClick={() => escolher('')}>Limpar</button>
            <button type="button" className="rounded-full px-3 py-1.5 hover:bg-brand-100" onClick={() => escolher(iso(new Date()))}>Hoje</button>
          </div>
        </div>
      )}
    </div>
  )
}

export function Confirmacao({ dialogo, titulo, texto, acao, onConfirmar }: {
  dialogo: RefObject<HTMLDialogElement | null>; titulo: string; texto: string; acao: string; onConfirmar: () => void
}) {
  return (
    <dialog ref={dialogo} aria-labelledby="confirmacao-titulo"
      className="m-auto w-[min(24rem,calc(100%-2rem))] rounded-4xl p-7 text-center text-ink backdrop:bg-brand-900/70 backdrop:backdrop-blur-sm">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-rose-100 text-rose-600"><TriangleAlert className="size-7" /></span>
      <h2 id="confirmacao-titulo" className="mt-4 text-xl font-bold">{titulo}</h2>
      <p className="mt-2 text-sm text-slate-600">{texto}</p>
      {/* method="dialog" fecha sozinho; Cancelar vem primeiro para receber o foco */}
      <form method="dialog" className="mt-6 grid grid-cols-2 gap-3">
        <button className="btn-ghost text-slate-700">Cancelar</button>
        <button className="btn bg-rose-600 hover:bg-rose-700" onClick={onConfirmar}>{acao}</button>
      </form>
    </dialog>
  )
}
