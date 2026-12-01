import { BookOpen, Code2, Download, Info } from 'lucide-react'
import { credits } from '../content/credits'
import { lessons } from '../content/lessons'
import { pseudocode } from '../content/pseudocode'
import { references } from '../content/references'
import { examples } from '../graph/examples'
import type { ExampleId } from '../graph/examples'
import { serializeGraph } from '../graph/model'
import { downloadText } from '../utils/download'

const fiveRs = [
  ['Reter', 'Baixar e guardar uma cópia editável.'],
  ['Reutilizar', 'Usar o recurso em uma aula ou estudo independente.'],
  ['Revisar', 'Adaptar exemplos, pesos e enunciados.'],
  ['Remixar', 'Combinar atividades e módulos com outros recursos compatíveis.'],
  ['Redistribuir', 'Compartilhar versões, respeitando os termos das licenças.'],
]
function downloadLessons() {
  const markdown = lessons.map(lesson => {
    const code = lesson.algorithm ? ['~~~text', ...pseudocode[lesson.algorithm].map(line => line.text), '~~~'].join('\n') : ''
    const responses = lesson.answers.map(item => `- ${item.text}${item.correct ? ' (correta)' : ''} — ${item.feedback}`).join('\n')
    return [`## ${lesson.title}`, lesson.objective, lesson.explanation, lesson.activity, lesson.question, responses, code, lesson.deeper].filter(Boolean).join('\n\n')
  }).join('\n\n')
  downloadText('graphlab-aulas.md', `# GraphLab — Aulas\n\n${markdown}\n`, 'text/markdown;charset=utf-8')
}

export function About() {
  return <article className="page about-page">
    <header className="page-heading"><p className="eyebrow"><Info size={17} aria-hidden="true" /> Sobre o projeto</p>
      <h1>GraphLab</h1><p>Aprenda, construa, explore e descubra caminhos.</p></header>
    <div className="about-grid">
      <section className="panel info-block"><h2>O recurso</h2>
        <p>Objeto Digital de Aprendizagem voltado a estudantes do ensino médio técnico e superior, especialmente de Computação. As aulas combinam previsões, diagramas manipuláveis, pseudocódigo e feedback formativo.</p>
        <p>Proposto para o Módulo III da disciplina de Objetos de Aprendizagem. A arquitetura permite uso em aula, prática independente e revisão de como um resultado é produzido.</p>
      </section>
      <section className="panel info-block"><h2>Autoria e licenças</h2>
        <p><strong>Autoria</strong> {credits.authors || 'Créditos a confirmar pelos responsáveis.'}</p>
        {credits.institution && <p><strong>Instituição</strong> {credits.institution}</p>}
        <p>A proposta é MIT para o código e CC BY 4.0 para o conteúdo original, com aplicação condicionada à autorização dos titulares.</p>
        <div className="button-row">
          <a className="button secondary" href="https://opensource.org/license/mit">Licença MIT</a>
          <a className="button secondary" href="https://creativecommons.org/licenses/by/4.0/">Licença CC BY 4.0</a>
          <a className="button subtle" href={`${import.meta.env.BASE_URL}THIRD-PARTY-NOTICES.txt`}>Avisos de terceiros</a>
        </div>
      </section>
    </div>
    <section className="lesson-section"><h2>Material editável</h2>
      <p>Baixe os grafos em JSON, as aulas em Markdown ou o pacote com o código-fonte para adaptar o laboratório.</p>
      <div className="button-row material-downloads">
        <button type="button" className="button primary" onClick={downloadLessons}><BookOpen size={17} aria-hidden="true" /> Baixar aulas</button>
        <a className="button secondary" href={`${import.meta.env.BASE_URL}graphlab-fonte.tar.gz`} download><Code2 size={17} aria-hidden="true" /> Baixar código-fonte</a>
        {credits.repository && <a className="button secondary" href={credits.repository}>Repositório público</a>}
      </div>
      <ul className="download-list">{Object.entries(examples).map(([key, example]) => <li key={key}>
        <button type="button" className="button subtle" onClick={() => downloadText(`graphlab-${key}.json`, serializeGraph(examples[key as ExampleId].create()))}>
          <Download size={16} aria-hidden="true" /> {example.name}</button></li>)}</ul>
    </section>
    <section className="lesson-section"><h2>Os 5 Rs da abertura</h2>
      <dl className="open-principles">{fiveRs.map(([title, description]) => <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}</dl>
    </section>
    <section className="lesson-section"><h2>Referências</h2>
      <ul className="reference-list">{references.map(reference => <li key={reference.title}>
        <p><strong>{reference.author}</strong> · {reference.context}</p><a href={reference.url}>{reference.title}</a>
      </li>)}</ul>
    </section>
  </article>
}
