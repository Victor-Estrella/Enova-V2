import { ArrowRight, BellRing, ChartColumn, Droplets, Flame, Leaf, Sun, Wind } from 'lucide-react'
import Lenis from 'lenis'
import { useEffect } from 'react'
import 'lenis/dist/lenis.css'
import { Link } from 'react-router-dom'

import { session } from '../api'
import desafio from '../assets/ilustracao-desafio.svg'
import hero from '../assets/hero.webp'
import painelSolar from '../assets/painel-solar.webp'
import telaPainel from '../assets/tela-painel.png'
import turbina from '../assets/turbina.webp'
import Avaliacoes from '../components/Avaliacoes'
import UmDia from '../components/UmDia'
import { Logo } from '../ui'

const fontes = [
  { nome: 'Energia solar', foto: painelSolar, Icone: Sun, texto: 'Painéis fotovoltaicos transformam a luz do sol em eletricidade.' },
  { nome: 'Energia eólica', foto: turbina, Icone: Wind, texto: 'Turbinas capturam a força do vento e movem geradores.' },
]

const outras = [
  { nome: 'Hidrelétrica', Icone: Droplets, texto: 'A água de rios e represas movimenta turbinas.' },
  { nome: 'Biomassa', Icone: Leaf, texto: 'Matéria orgânica vira calor e eletricidade.' },
  { nome: 'Geotérmica', Icone: Flame, texto: 'O calor interno da Terra gera energia.' },
]

const solucoes = [
  { titulo: 'Painéis solares', foto: painelSolar, Icone: ChartColumn, texto: 'Produção e consumo mês a mês para encontrar perdas e reduzir custos.' },
  { titulo: 'Turbinas eólicas', foto: turbina, Icone: Wind, texto: 'Capacidade, situação e eficiência de cada instalação em um só lugar.' },
  { titulo: 'Manutenção preventiva', foto: hero, Icone: BellRing, texto: 'Histórico completo e alertas quando uma revisão passa do prazo.' },
]

export default function Inicio() {
  const destino = session.get() ? '/painel' : '/entrar'

  useEffect(() => {
    // entradas suaves: elementos .rv ganham .in ao aparecer
    const entrada = new IntersectionObserver(
      (itens) => itens.forEach((i) => { if (i.isIntersecting) { i.target.classList.add('in'); entrada.unobserve(i.target) } }),
      { threshold: 0.15 }
    )
    document.querySelectorAll('.rv').forEach((el) => entrada.observe(el))

    const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = reduzido ? null : new Lenis({ autoRaf: true, lerp: 0.09, anchors: true })
    return () => {
      entrada.disconnect()
      lenis?.destroy()
    }
  }, [])

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-20 text-white">
        <nav className="mx-3 flex max-w-5xl items-center gap-6 rounded-full border border-white/15 bg-brand-600/85 py-2 pr-2 pl-4 text-sm font-semibold shadow-xl backdrop-blur-md lg:mx-auto">
          <Logo claro />
          <div className="ml-auto hidden gap-6 md:flex">
            <a href="#um-dia" className="hover:text-brand-100">Um dia</a>
            <a href="#fontes" className="hover:text-brand-100">Fontes</a>
            <a href="#desafio" className="hover:text-brand-100">Desafio</a>
            <a href="#solucoes" className="hover:text-brand-100">Soluções</a>
            <a href="#avaliacoes" className="hover:text-brand-100">Avaliações</a>
          </div>
          <Link to={destino} className="btn-ghost ml-auto md:ml-0">{session.get() ? 'Abrir painel' : 'Entrar'}</Link>
        </nav>
      </header>

      <main>
        <section className="relative isolate flex min-h-svh items-center overflow-hidden bg-brand-900 text-white">
          <img src={hero} alt="" className="zoom-lento absolute inset-0 -z-20 size-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-brand-900/95 via-brand-900/70 to-brand-900/10" />
          <div className="wrap py-20">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 text-xs font-bold backdrop-blur">
              <Leaf className="size-3.5 text-brand-300" /> Energia solar e eólica
            </p>
            <h1 className="mt-5 max-w-2xl text-4xl leading-[1.08] font-bold sm:text-6xl">
              Energizando o <span className="text-sun">futuro</span> sustentável
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/85">
              Acompanhe suas instalações de energia renovável: produção, consumo, eficiência e prazos de manutenção.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to={destino} className="btn-sun">Começar agora <ArrowRight className="size-4" /></Link>
              <a href="#solucoes" className="btn-ghost">Ver soluções</a>
            </div>
          </div>
        </section>

        <UmDia />

        <section id="fontes" className="wrap py-24">
          <p className="eyebrow">Fontes renováveis</p>
          <h2 className="titulo">De onde vem a energia limpa</h2>
          <div className="rv mt-8 grid gap-5 md:grid-cols-2">
            {fontes.map(({ nome, foto, Icone, texto }) => (
              <article key={nome} className="group relative isolate flex min-h-72 items-end overflow-hidden rounded-3xl p-6 text-white">
                <img src={foto} alt="" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 to-transparent" />
                <div>
                  <Icone className="size-7 text-sun" />
                  <h3 className="mt-2 text-2xl font-bold">{nome}</h3>
                  <p className="mt-1 max-w-sm text-sm text-white/85">{texto}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="rv mt-5 grid gap-5 sm:grid-cols-3">
            {outras.map(({ nome, Icone, texto }) => (
              <article key={nome} className="card">
                <Icone className="size-6 text-brand-500" />
                <h3 className="mt-3 font-bold">{nome}</h3>
                <p className="mt-1 text-sm text-slate-600">{texto}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="desafio" className="bg-brand-100/60 py-20">
          <div className="wrap rv grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="eyebrow">O desafio</p>
              <h2 className="titulo">Gerar energia limpa é só metade do caminho</h2>
              <p className="mt-5 text-slate-700">
                Quem usa energia solar e eólica tem dificuldade para monitorar a produção, identificar perdas de eficiência e
                planejar manutenções. O resultado é desperdício, falhas inesperadas e custos altos.
              </p>
            </div>
            <img src={desafio} alt="Ilustração de uma pessoa ao lado de um painel solar" loading="lazy" className="mx-auto w-full max-w-md" />
          </div>
        </section>

        <section id="solucoes" className="wrap py-20">
          <p className="eyebrow">Nossas soluções</p>
          <h2 className="titulo">Tudo sob controle em um painel</h2>
          <div className="rv mt-10 overflow-hidden rounded-3xl border border-brand-900/10 bg-white p-2 shadow-2xl">
            <img src={telaPainel} alt="Tela do painel da Enova com indicadores, gráfico e alertas (dados de demonstração)" loading="lazy" className="w-full rounded-2xl" />
          </div>
          <div className="rv mt-6 grid gap-5 md:grid-cols-3">
            {solucoes.map(({ titulo, foto, Icone, texto }) => (
              <Link key={titulo} to={destino} className="card group overflow-hidden p-0 transition hover:-translate-y-1">
                <img src={foto} alt="" loading="lazy" className="h-44 w-full object-cover" />
                <div className="p-6">
                  <Icone className="size-6 text-brand-500" />
                  <h3 className="mt-3 text-lg font-bold">{titulo}</h3>
                  <p className="mt-2 text-sm text-slate-600">{texto}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600">
                    Acessar <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <Avaliacoes />
      </main>

      <footer className="relative isolate overflow-hidden bg-brand-900 pt-4 text-sm text-white/70">
        <div className="wrap">
          <div className="relative isolate grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
            <p className="pointer-events-none absolute inset-0 -z-10 grid place-items-center font-display text-[clamp(5rem,17vw,15rem)] leading-none font-bold text-white/[0.04] select-none" aria-hidden>
              Enova
            </p>
            <div>
              <Logo claro />
              <p className="mt-4 max-w-xs">Monitoramento de sistemas solares e eólicos: produção, consumo, eficiência e manutenção.</p>
            </div>
            <nav aria-label="Seções">
              <p className="mb-3 font-bold text-white">Explore</p>
              <ul className="grid gap-2">
                {[['#um-dia', 'Um dia de energia'], ['#fontes', 'Fontes renováveis'], ['#solucoes', 'Soluções'], ['#avaliacoes', 'Avaliações']].map(([href, nome]) => (
                  <li key={href}><a href={href} className="transition hover:text-brand-300">{nome}</a></li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Plataforma">
              <p className="mb-3 font-bold text-white">Plataforma</p>
              <ul className="grid gap-2">
                <li><Link to={destino} className="transition hover:text-brand-300">{session.get() ? 'Abrir painel' : 'Entrar'}</Link></li>
                <li><Link to="/entrar" className="transition hover:text-brand-300">Criar conta</Link></li>
              </ul>
            </nav>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-6 text-xs">
            <p>© {new Date().getFullYear()} Enova</p>
            <a href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }} className="inline-flex min-h-11 items-center gap-1.5 font-bold transition hover:text-white">
              Voltar ao topo <ArrowRight className="size-3.5 -rotate-90" />
            </a>
          </div>
        </div>

      </footer>
    </>
  )
}
