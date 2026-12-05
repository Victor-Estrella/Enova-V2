import { lazy, Suspense, useEffect, useRef, useState } from 'react'

const DiaDeEnergia = lazy(() => import('../three/DiaDeEnergia'))

const momentos = [
  { titulo: 'O dia começa', texto: 'Os primeiros raios chegam e os painéis se voltam para o leste.' },
  { titulo: 'Sol a pino', texto: 'Pico de geração solar: é aqui que as perdas de eficiência aparecem.' },
  { titulo: 'O vento assume', texto: 'No fim da tarde as turbinas aceleram e mantêm a produção.' },
]

/** Seção presa na tela: o scroll faz o relógio andar das 6h às 18h. */
export default function UmDia() {
  const secao = useRef<HTMLElement>(null)
  const progresso = useRef(0.04)
  const [p, setP] = useState(0.04)
  const [ativo, setAtivo] = useState(false)
  const [parado] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const el = secao.current!
    const medir = () => {
      const { top, height } = el.getBoundingClientRect()
      const valor = Math.min(Math.max(-top / (height - innerHeight), 0), 1)
      progresso.current = 0.04 + valor * 0.92
      setP(progresso.current)
    }
    // o 3D só anima quando a seção está por perto
    const visivel = new IntersectionObserver(([e]) => setAtivo(e.isIntersecting), { rootMargin: '200px' })
    visivel.observe(el)
    addEventListener('scroll', medir, { passive: true })
    medir()
    return () => {
      visivel.disconnect()
      removeEventListener('scroll', medir)
    }
  }, [])

  const minutos = Math.round((6 + p * 12) * 60)
  const hora = `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`
  const solar = Math.round(Math.sin(Math.PI * p) * 100)
  const eolica = Math.round(30 + p * 62)
  const momento = momentos[Math.min(Math.floor(p * 3), 2)]

  return (
    <section ref={secao} id="um-dia" className="relative h-[320vh] bg-brand-900">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0" aria-hidden>
          <Suspense fallback={null}>
            <DiaDeEnergia progresso={progresso} ativo={ativo} parado={parado} />
          </Suspense>
        </div>

        <div className="wrap pointer-events-none relative flex h-full flex-col justify-between pt-24 pb-6">
          <div className="max-w-sm rounded-3xl bg-brand-900/80 p-5 text-white backdrop-blur-md">
            <p className="eyebrow text-brand-300">Um dia de energia</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{momento.titulo}</h2>
            <p className="mt-2 text-sm text-white/80">{momento.texto}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-3xl bg-white/90 p-4 shadow-2xl backdrop-blur-md sm:mx-auto sm:w-[32rem] sm:p-5">
            {[
              ['Horário', hora],
              ['Solar', `${solar}%`],
              ['Eólica', `${eolica}%`],
            ].map(([nome, valor]) => (
              <p key={nome} className="text-center">
                <span className="block text-[11px] font-bold tracking-wider text-slate-500 uppercase">{nome}</span>
                <span className="font-display text-2xl font-bold tabular-nums sm:text-3xl">{valor}</span>
              </p>
            ))}
            <p className="col-span-3 text-center text-[11px] text-slate-500">Simulação ilustrativa</p>
          </div>
        </div>
      </div>
    </section>
  )
}
