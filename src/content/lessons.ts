import type { ExampleId } from '../graph/examples'
import type { AlgorithmId } from '../types/graph'

interface Lesson {
  id: string
  title: string
  subtitle: string
  objective: string
  explanation: string
  example: ExampleId
  algorithm?: AlgorithmId
  source?: string
  target?: string
  activity: string
  question: string
  answers: { text: string; feedback: string; correct?: true }[]
  deeper: string
}
export const lessons: Lesson[] = [
  {
    id: 'fundamentos', title: 'Fundamentos', subtitle: 'Vértices, arestas, graus, caminhos e ciclos',
    objective: 'Identificar os vértices e as arestas de um grafo e calcular o grau de um vértice.',
    explanation: 'Em um mapa de salas, cada sala pode virar um vértice e cada corredor pode virar uma aresta. O grau conta as arestas incidentes. Um caminho percorre ligações sucessivas. Um ciclo retorna ao ponto de partida sem repetir as demais salas.',
    example: 'saltos', activity: 'Modele três salas no laboratório. Remova o corredor A–B e verifique se ainda é possível ir de A até B.',
    question: 'No exemplo inicial, qual é o grau da sala A?',
    answers: [{ text: '1', feedback: 'A tem dois corredores, A–B e A–C.' }, { text: '2', correct: true, feedback: 'A–B e A–C são as duas arestas incidentes em A.' }, { text: '3', feedback: 'Há três arestas no total, mas C–B não toca A.' }],
    deeper: 'Em um grafo simples não direcionado, a soma dos graus é duas vezes o número de arestas, pois cada ligação contribui em seus dois extremos.',
  },
  {
    id: 'tipos', title: 'Tipos de grafos', subtitle: 'Direção, pesos e conectividade',
    objective: 'Distinguir direção e ponderação e prever se um destino continua alcançável.',
    explanation: 'Uma ligação não direcionada pode ser percorrida nos dois sentidos. Em uma ligação direcionada, a seta define o sentido permitido. O peso representa uma medida, por exemplo tempo, custo ou distância.',
    example: 'ruas', activity: 'Compare o exemplo nos dois tipos de direção. No laboratório, inverta B → D e tente alcançar D a partir de A.',
    question: 'No exemplo inicial, partindo de D, é possível voltar até A?',
    answers: [{ text: 'Sim, passando por B.', feedback: 'O arco de B para D autoriza a ida. D não possui arcos de saída.' }, { text: 'Não, D não tem arco de saída.', correct: true, feedback: 'Em um grafo direcionado, chegar a D não cria um caminho de volta.' }],
    deeper: 'Em grafos direcionados, a possibilidade de ir de u até v pode ser diferente da possibilidade de ir de v até u.',
  },
  {
    id: 'representacoes', title: 'Representações', subtitle: 'Lista e matriz de adjacência',
    objective: 'Prever uma célula da matriz e localizar a mesma aresta na lista de adjacência.',
    explanation: 'A lista agrupa vizinhos por vértice. Na matriz, a linha é a origem e a coluna é o destino. Um zero pode ser um peso real em grafos ponderados. Usamos um traço para indicar ausência.',
    example: 'desconexo', activity: 'Altere o peso de C–D e confira a célula C, D. Troque a origem pela coluna e explique quando os dois valores coincidem.',
    question: 'Na matriz ponderada inicial, o que aparece na linha C e coluna D?',
    answers: [{ text: '—', feedback: 'C e D têm uma ligação de peso zero. O traço sinaliza uma ligação ausente.' }, { text: '0', correct: true, feedback: 'A aresta C–D existe e seu peso é zero.' }, { text: '1', feedback: '1 indicaria presença na matriz não ponderada. Aqui registramos o peso.' }],
    deeper: 'A matriz armazena V² posições. A lista usa espaço O(V + E), contando cada ligação em ambos os sentidos quando o grafo não é direcionado.',
  },
  {
    id: 'bfs', title: 'BFS', subtitle: 'Busca em largura e fila FIFO',
    objective: 'Explicar por que o primeiro nível de um destino fornece seu menor número de saltos.',
    explanation: 'A fila processa primeiro quem chegou primeiro. Todos os vértices de um nível são processados antes dos níveis seguintes. O predecessor registra por onde cada vértice foi descoberto.',
    example: 'labirinto', algorithm: 'bfs', source: 'A', target: 'F', activity: 'Preveja os saltos até a saída F, rode BFS e compare a fila nos dois primeiros níveis.',
    question: 'No labirinto inicial, quantas arestas tem o caminho mínimo de A até F?',
    answers: [{ text: '2', correct: true, feedback: 'A → C → F chega no segundo nível.' }, { text: '4', feedback: 'A → B → D → E → F existe, mas F também é atingido por C em dois saltos.' }],
    deeper: 'Marcar ao enfileirar impede que vizinhos em um mesmo nível enfileirem o mesmo vértice várias vezes.',
  },
  {
    id: 'dfs', title: 'DFS', subtitle: 'Profundidade, pilha e retorno',
    objective: 'Prever a primeira descida e reconhecer o retorno ao frame anterior na pilha.',
    explanation: 'A DFS explora um vizinho por vez e mergulha no primeiro ramo disponível. Quando faltam vizinhos novos, desempilha o frame atual e retoma o próximo vizinho do ramo anterior.',
    example: 'labirinto', algorithm: 'dfs', source: 'A', target: 'F', activity: 'Preveja a ordem de visita. Rode DFS e localize o primeiro retorno no pseudocódigo.',
    question: 'Com vizinhos ordenados por ID, para onde DFS desce primeiro a partir de A?',
    answers: [{ text: 'B', correct: true, feedback: 'B vem antes de C em ordem lexical, então seu ramo é explorado primeiro.' }, { text: 'C', feedback: 'A comparação é pelo ID do vizinho. O ramo de C oferece poucos saltos, mas B é examinado primeiro.' }],
    deeper: 'A pilha guarda um índice de vizinho para cada frame. Isso reproduz a versão recursiva, inclusive a ordem de retorno.',
  },
  {
    id: 'dijkstra', title: 'Dijkstra', subtitle: 'Distâncias e relaxamento',
    objective: 'Comparar um custo candidato com o melhor custo conhecido e explicar o relaxamento.',
    explanation: 'Para cada aresta de u a v, o candidato é a distância de u mais o peso da ligação. Se ele melhora a distância conhecida de v, atualizamos a tabela e seu predecessor.',
    example: 'entrega', algorithm: 'dijkstra', source: 'A', target: 'F', activity: 'Altere o peso E–F para 9 e compare a rota de entrega com a rota anterior.',
    question: 'Com distância 3 em E e peso 3 em E–F, qual é o custo candidato para F?',
    answers: [{ text: '3', feedback: '3 é o peso da última ligação. Some a distância já percorrida até E.' }, { text: '6', correct: true, feedback: 'O relaxamento compara 3 + 3 = 6 com a distância conhecida de F.' }],
    deeper: 'Com pesos não negativos, expandir o vértice candidato de menor distância garante que ele já tem a distância final.',
  },
  {
    id: 'prim', title: 'Prim', subtitle: 'Expansão de uma árvore geradora mínima',
    objective: 'Escolher uma aresta de peso mínimo que cruza a fronteira da componente em construção.',
    explanation: 'A árvore começa em um vértice. A cada iteração, Prim aceita a candidata mais leve que parte da árvore e alcança um vértice novo. Componentes desconexas são iniciadas separadamente.',
    example: 'entrega', algorithm: 'prim', source: 'A', activity: 'Conecte os computadores A–F. Compare o resultado ao trocar o peso A–C para 8 e reexecutar.',
    question: 'No grafo inicial, começando por A, qual ligação Prim aceita primeiro?',
    answers: [{ text: 'A–C', correct: true, feedback: 'Entre as arestas que saem de A, A–C pesa 2 e ganha de A–B, que pesa 4.' }, { text: 'C–E', feedback: 'C–E pesa 1, mas seus dois extremos estão fora da componente que contém somente A.' }],
    deeper: 'Uma aresta de menor peso que cruza um corte pode pertencer a alguma árvore geradora mínima. Empates podem permitir mais de uma árvore ótima.',
  },
  {
    id: 'kruskal', title: 'Kruskal', subtitle: 'Ordenação e prevenção de ciclos',
    objective: 'Distinguir uma aresta que une duas componentes de uma que fecharia um ciclo.',
    explanation: 'Kruskal examina as arestas por peso. A estrutura Union-Find identifica rapidamente se os extremos pertencem à mesma componente. Ligações entre componentes diferentes são aceitas.',
    example: 'rede', algorithm: 'kruskal', activity: 'Aumente um peso do ciclo, execute Kruskal e acompanhe quais arestas passam a unir componentes.',
    question: 'Se B e C já estão na mesma componente, o que acontece com a aresta B–C?',
    answers: [{ text: 'É descartada.', correct: true, feedback: 'Os extremos já têm um caminho entre si. Incluir outra ligação fecharia um ciclo.' }, { text: 'É aceita se for a próxima na ordem.', feedback: 'A ordem determina a inspeção. A aceitação depende de os extremos estarem em componentes distintas.' }],
    deeper: 'O Union-Find usa compressão de caminho e união por tamanho. O custo dominante do algoritmo é ordenar as arestas.',
  },
]
