import { useState } from 'react'
import { BookOpen, Check, GitBranch, Layers3, ListTree, Network, Route } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Pseudocode } from '../components/execution/ExecutionPanel'
import { lessons } from '../content/lessons'
import { algorithms } from '../content/pseudocode'
import { LessonExperiment } from '../features/lessons/LessonExperiment'
import { examples } from '../graph/examples'
import { usePreferences } from '../store/preferences'

const icons = [Network, GitBranch, Layers3, ListTree, GitBranch, Route, Network, Network]

export function Learn() {
  const progress = usePreferences(state => state.progress.lessons)
  const count = lessons.filter(lesson => progress.includes(lesson.id)).length
  return <div className="page learn-page">
    <header className="page-heading"><p className="eyebrow"><BookOpen size={17} aria-hidden="true" /> Aprender</p>
      <h1>Trilha de aprendizagem</h1><p>Dos tipos de grafos às árvores geradoras mínimas. Faça previsões, teste as ideias e avance no seu ritmo.</p></header>
    <div className="progress-strip"><label htmlFor="lessons-progress">Seu progresso</label><progress id="lessons-progress" max={lessons.length} value={count} />
      <span>{count} de {lessons.length} aulas concluídas</span></div>
    <div className="lesson-grid">{lessons.map((lesson, index) => {
      const Icon = icons[index]
      return <Link className="module-card" to={lesson.id} key={lesson.id}>
        <span className={`feature-icon ${index % 3 === 0 ? 'blue' : index % 3 === 1 ? 'violet' : 'teal'}`}><Icon size={22} aria-hidden="true" /></span>
        <h2>{lesson.title}</h2><p>{lesson.subtitle}</p>
        {progress.includes(lesson.id) && <span className="complete"><Check size={16} aria-hidden="true" /> Concluída</span>}
      </Link>
    })}</div>
  </div>
}

export function LessonPage() {
  const { slug } = useParams()
  const lesson = lessons.find(item => item.id === slug)
  return lesson ? <LessonDetails key={lesson.id} lesson={lesson} /> :
    <div className="page"><h1>Aula não encontrada</h1><Link to="/aprender">Voltar à trilha</Link></div>
}

function LessonDetails({ lesson }: { lesson: typeof lessons[number] }) {
  const [answer, setAnswer] = useState<number>()
  const [checked, setChecked] = useState<number>()
  const done = usePreferences(state => state.progress.lessons.includes(lesson.id))
  const complete = usePreferences(state => state.complete)
  const next = lessons[lessons.indexOf(lesson) + 1]
  const feedback = checked === undefined ? undefined : lesson.answers[checked]
  const example = examples[lesson.example].create()

  return <article className="page lesson-page">
    <Link to="/aprender" className="back-link">Trilha de aprendizagem</Link>
    <header className="page-heading"><p className="eyebrow">{lesson.subtitle}</p>
      <h1>{lesson.title}</h1><p>{lesson.explanation}</p></header>
    <div className="objective"><strong>Objetivo de aprendizagem</strong><p>{lesson.objective}</p></div>
    <section className="lesson-section"><h2>Preveja e experimente</h2><p>{lesson.activity}</p>
      <form className="panel quiz" onSubmit={event => { event.preventDefault(); setChecked(answer) }}>
        <fieldset><legend>{lesson.question}</legend>
          {lesson.answers.map((item, index) => <label key={item.text} className="check-line">
            <input name="lesson-answer" type="radio" value={index} checked={answer === index} onChange={() => setAnswer(index)} required /> {item.text}</label>)}
        </fieldset>
        <div className="button-row"><button type="submit" className="button primary">Verificar previsão</button>
          {feedback && <button type="button" className="button subtle" onClick={() => { setAnswer(undefined); setChecked(undefined) }}>Tentar novamente</button>}</div>
        {feedback && <p className={feedback.correct ? 'feedback correct' : 'feedback'} role="status"><strong>{feedback.correct ? 'Resposta correta. ' : 'Revise a previsão. '}</strong>{feedback.feedback}</p>}
      </form>
      <LessonExperiment initial={example} algorithm={lesson.algorithm} source={lesson.source} target={lesson.target} />
    </section>
    {lesson.algorithm && <section className="lesson-section"><h2>Como funciona</h2>
      <p>Estrutura utilizada: {algorithms[lesson.algorithm].structure}. Complexidade {algorithms[lesson.algorithm].complexity}, excluindo o rastro e a preparação didática.</p>
      <Pseudocode algorithm={lesson.algorithm} /></section>}
    <details className="more-reading"><summary>Aprofundamento</summary><p>{lesson.deeper}</p></details>
    <div className="button-row end-lesson">
      <button type="button" className="button primary" disabled={done} onClick={() => complete('lessons', lesson.id)}><Check size={17} aria-hidden="true" /> {done ? 'Aula concluída' : 'Marcar aula como concluída'}</button>
      {next && <Link to={`/aprender/${next.id}`} className="button secondary">Próxima aula · {next.title}</Link>}
      <span role="status" className="sr-only">{done ? 'Aula registrada como concluída.' : ''}</span>
    </div>
  </article>
}
