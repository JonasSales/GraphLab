import { BookOpen, Braces, Check, Code2, FlaskConical, GitFork, MapPin, Network, Route, Workflow } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GraphDiagram } from '../components/graph/GraphDiagram'
import { examples } from '../graph/examples'

const demo = examples.entrega.create()
const applications = [
  { icon: MapPin, title: 'Rotas e mapas', text: 'Modele ruas e compare trajetos por distância, custo ou número de paradas.' },
  { icon: Network, title: 'Redes de computadores', text: 'Conecte equipamentos com o menor custo e descubra o papel dos ciclos.' },
  { icon: GitFork, title: 'Relações e dependências', text: 'Represente conexões e investigue o que é alcançável a partir de um ponto.' },
]
const modules = [
  { icon: Network, title: 'Fundamentos', text: 'Identifique vértices, arestas, graus e conexões antes de montar o seu primeiro grafo.', to: '/aprender/fundamentos', color: 'blue' },
  { icon: Workflow, title: 'Representações', text: 'Observe como um mesmo grafo se transforma em lista e matriz de adjacência.', to: '/aprender/representacoes', color: 'violet' },
  { icon: Route, title: 'Algoritmos', text: 'Acompanhe buscas, caminhos de menor custo e redes de conexão passo a passo.', to: '/aprender/bfs', color: 'teal' },
]

export function Home() {
  return <>
    <section className="hero">
      <div className="section-inner hero-inner">
        <div className="hero-copy">
          <p className="hero-tag">Teoria dos grafos na prática</p>
          <h1>Aprenda grafos<br className="desktop-break" /> <em>construindo.</em></h1>
          <p className="hero-description">Crie grafos, explore algoritmos reais passo a passo e descubra por que cada caminho, inclusive o mais curto, funciona.</p>
          <div className="button-row hero-actions">
            <Link className="button primary" to="/laboratorio"><FlaskConical size={20} aria-hidden="true" /> Abrir laboratório</Link>
            <Link className="button secondary" to="/aprender"><BookOpen size={19} aria-hidden="true" /> Começar a aprender</Link>
          </div>
          <ul className="hero-facts" aria-label="Características do GraphLab">
            <li><Check size={16} aria-hidden="true" /> Gratuito e sem cadastro</li><li><Check size={16} aria-hidden="true" /> Recurso educacional aberto</li>
          </ul>
        </div>
        <figure className="hero-figure">
          <div className="figure-heading">
            <div><span className="figure-icon"><Route size={21} aria-hidden="true" /></span><div><strong>Rota de entrega</strong><span>Grafo ponderado · 6 vértices</span></div></div>
            <span className="figure-chip">Dijkstra</span>
          </div>
          <div className="figure-graph"><GraphDiagram graph={demo} highlighted={['A-C', 'C-E', 'E-F']}
            description="Grafo não direcionado ponderado com seis vértices. Caminho destacado de A a C, E e F, com pesos 2, 1 e 3. Arestas restantes: A–B de peso 4, B–C de peso 5, B–D de peso 3, D–E de peso 4 e D–F de peso 2." /></div>
          <figcaption className="figure-footer"><span><i aria-hidden="true" /> Caminho de menor custo</span><strong>A → C → E → F <small>Custo 6</small></strong></figcaption>
        </figure>
      </div>
    </section>
    <section className="home-section section-inner" aria-labelledby="trail-heading">
      <div className="section-heading"><div><p className="eyebrow">Do conceito à prática</p><h2 id="trail-heading">Trilha de aprendizagem</h2></div><Link className="button secondary" to="/aprender">Ver todas as aulas</Link></div>
      <div className="module-grid">{modules.map(({ icon: Icon, title, text, to, color }) =>
        <Link to={to} className="module-card" key={title}><span className={`feature-icon ${color}`}><Icon size={23} aria-hidden="true" /></span>
          <h3>{title}</h3><p>{text}</p></Link>)}</div>
    </section>
    <section className="applications" aria-labelledby="application-title">
      <div className="section-inner home-section"><p className="eyebrow">Em situações reais</p><h2 id="application-title">Onde os grafos aparecem?</h2>
        <div className="module-grid">{applications.map(({ icon: Icon, title, text }) =>
          <article className="application" key={title}><Icon size={23} aria-hidden="true" /><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></div>
    </section>
    <section className="section-inner home-section rea-section" aria-labelledby="rea-title">
      <span className="feature-icon blue"><Braces size={26} aria-hidden="true" /></span>
      <div><h2 id="rea-title">Experimente, adapte e compartilhe</h2><p>Use os grafos em aula, baixe os exemplos editáveis e explore a proposta de licenças do GraphLab.</p></div>
      <Link to="/sobre" className="button secondary"><Code2 size={19} aria-hidden="true" /> Conhecer o projeto</Link>
    </section>
  </>
}
