import { LayoutDashboard, LogOut, Zap } from 'lucide-react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom'

import { api, session } from './api'
import Entrar from './pages/Entrar'
import Inicio from './pages/Inicio'
import Painel from './pages/Painel'
import Sistema from './pages/Sistema'
import Sistemas from './pages/Sistemas'
import './styles.css'
import { Logo } from './ui'

function Area() {
  const navigate = useNavigate()
  if (!session.get()) return <Navigate to="/entrar" replace />

  async function sair() {
    await api('/logout', 'POST').catch(() => {})
    session.clear()
    navigate('/')
  }

  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1.5 rounded-full px-2.5 py-2 sm:gap-2 sm:px-3.5 text-sm font-bold transition ${isActive ? 'bg-white text-brand-900' : 'text-white/85 hover:bg-white/10'}`

  return (
    <>
      <header className="bg-brand-500 text-white">
        <nav className="wrap flex flex-wrap items-center gap-1 py-3 sm:gap-2">
          <Link to="/" className="sm:mr-3 max-sm:[&>span]:text-[0px]" aria-label="Início"><Logo claro /></Link>
          <NavLink to="/painel" className={link}><LayoutDashboard className="size-4" />Painel</NavLink>
          <NavLink to="/sistemas" className={link}><Zap className="size-4" />Sistemas</NavLink>
          <button onClick={sair} className="btn-ghost ml-auto px-2.5 sm:px-5" aria-label="Sair"><LogOut className="size-4" /><span className="hidden sm:inline">Sair</span></button>
        </nav>
      </header>
      <main className="wrap py-8"><Outlet /></main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/entrar" element={<Entrar />} />
        <Route element={<Area />}>
          <Route path="/painel" element={<Painel />} />
          <Route path="/sistemas" element={<Sistemas />} />
          <Route path="/sistemas/:id" element={<Sistema />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
)
