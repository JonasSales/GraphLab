import { Suspense, useEffect, useRef, useState } from 'react'
import { Accessibility, FlaskConical, Menu, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { usePreferences } from '../../store/preferences'
import { PreferencesDialog } from '../accessibility/PreferencesDialog'

const routes = [['/', 'Início'], ['/aprender', 'Aprender'], ['/laboratorio', 'Laboratório'], ['/desafios', 'Desafios'], ['/sobre', 'Sobre']]

export function Shell() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [menu, setMenu] = useState(false)
  const preferences = usePreferences(state => state.preferences)
  const theme = preferences.theme === 'auto' ? (pathname === '/laboratorio' ? 'dark' : 'light') : preferences.theme
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.dataset.largeText = String(preferences.largeText)
    root.dataset.reduceMotion = String(preferences.reducedMotion)
  }, [theme, preferences.largeText, preferences.reducedMotion])
  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
  }, [pathname])
  return <>
    <a href="#conteudo" className="skip-link" onClick={event => {
      event.preventDefault()
      main.current?.focus()
      main.current?.scrollIntoView({ block: 'start' })
    }}>Pular para o conteúdo</a>
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="wordmark" onClick={() => setMenu(false)}><span className="brand-mark"><FlaskConical size={23} strokeWidth={2.3} aria-hidden="true" /></span>Graph<span>Lab</span></Link>
        <button className="icon-button menu-button" type="button" aria-label={menu ? 'Fechar navegação' : 'Abrir navegação'} aria-expanded={menu}
          aria-controls="site-nav" onClick={() => setMenu(value => !value)}>{menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
        <nav id="site-nav" className={menu ? 'site-nav open' : 'site-nav'} aria-label="Principal">
          {routes.map(([path, title]) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setMenu(false)}>{title}</NavLink>)}
        </nav>
        <button className="button accessibility-button subtle" type="button" onClick={() => dialog.current?.showModal()} aria-label="Acessibilidade">
          <Accessibility size={20} aria-hidden="true" /><span>Acessibilidade</span>
        </button>
      </div>
    </header>
    <main id="conteudo" tabIndex={-1} ref={main}><Suspense fallback={<p className="page" role="status">Carregando…</p>}><Outlet /></Suspense></main>
    <footer className="site-footer">
      <div className="section-inner footer-inner">
        <div><Link to="/" className="wordmark"><span className="brand-mark"><FlaskConical size={20} aria-hidden="true" /></span>Graph<span>Lab</span></Link>
          <p>Laboratório Interativo de Grafos</p></div>
        <div className="footer-links"><Link to="/aprender">Trilha de aprendizagem</Link><Link to="/sobre">Referências e licenças</Link></div>
      </div>
    </footer>
    <PreferencesDialog dialog={dialog} />
  </>
}
