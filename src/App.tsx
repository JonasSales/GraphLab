import { lazy } from 'react'
import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { Shell } from './components/layout/Shell'
import { Home } from './pages/Home'

const Laboratory = lazy(() => import('./features/laboratory/Laboratory').then(module => ({ default: module.Laboratory })))
const About = lazy(() => import('./pages/About').then(module => ({ default: module.About })))
const Challenges = lazy(() => import('./pages/Challenges').then(module => ({ default: module.Challenges })))
const Learn = lazy(() => import('./pages/Learn').then(module => ({ default: module.Learn })))
const LessonPage = lazy(() => import('./pages/Learn').then(module => ({ default: module.LessonPage })))

export function App() {
  return <HashRouter><Routes><Route element={<Shell />}>
    <Route index element={<Home />} />
    <Route path="/aprender" element={<Learn />} />
    <Route path="/aprender/:slug" element={<LessonPage />} />
    <Route path="/desafios" element={<Challenges />} />
    <Route path="/sobre" element={<About />} />
    <Route path="*" element={<div className="page"><h1>Página não encontrada</h1><Link to="/">Voltar ao início</Link></div>} />
    <Route path="/laboratorio" element={<Laboratory />} />
  </Route></Routes></HashRouter>
}
