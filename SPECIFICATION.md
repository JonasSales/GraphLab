# GraphLab — Especificação de produto e implementação

> Objeto Digital de Aprendizagem (ODA) para o ensino interativo de Teoria dos Grafos. Documento de referência para implementação pelo Codex.

## 1. Visão e objetivos

Construir uma aplicação web educacional em português brasileiro que permita aprender, construir, modificar e explorar grafos, executar algoritmos reais passo a passo e compreender seus resultados. O projeto deve ser utilizável gratuitamente, sem cadastro, por estudantes de ensino médio técnico e superior, especialmente de Computação.

O objetivo pedagógico não é apenas mostrar a resposta: o estudante deve conseguir prever resultados, experimentar hipóteses, observar estruturas de dados e explicar por que o algoritmo funciona.

O GraphLab é um Recurso Educacional Aberto (REA) proposto para o Módulo III da disciplina de Objetos de Aprendizagem. O tema ensinado é Grafos; direitos autorais, abertura e acessibilidade são propriedades do próprio recurso.

### 1.1 Escopo prioritário (MVP)

- Página inicial, trilha didática, laboratório, desafios e referências.
- Editor de grafos simples, direcionados ou não, ponderados ou não.
- BFS, DFS, Dijkstra, Prim e Kruskal implementados em TypeScript.
- Reprodução automática e manual, retrocesso, tabela de estado e pseudocódigo sincronizado.
- Matriz e lista de adjacência, importação/exportação JSON, exemplos prontos.
- Atividades com feedback, acessibilidade e licenciamento aberto.
- Hospedagem estática, sem backend, contas, banco de dados remoto ou serviços pagos.

### 1.2 Evolução posterior (não bloquear MVP)

Bellman-Ford, Floyd-Warshall, A*, ordenação topológica, PageRank, comparação simultânea, exportação SVG e versões de código em Java, Python e C++. Não publicar controles ou páginas que prometam funcionalidades ainda não implementadas.

## 2. Instruções para o agente de desenvolvimento

1. Inspecione o repositório antes de modificar arquivos; preserve código existente útil e convenções estabelecidas.
2. Se estiver vazio, inicialize React + TypeScript + Vite. Use npm e registre o lockfile. Escolha versões estáveis compatíveis entre si, sem presumir números de versão.
3. Implemente em etapas verticais, com testes. Priorize primeiro um fluxo completo editor → BFS → visualização → feedback; depois amplie.
4. Separe lógica matemática, estado, apresentação e conteúdo didático. Não simule algoritmos com animações fixas nem use respostas hardcoded.
5. Use TypeScript estrito; evite `any`, dependências desnecessárias e chamadas externas em tempo de execução.
6. Execute lint, typecheck, testes e build a cada marco. Corrija falhas antes de declarar conclusão.
7. Registre decisões, limitações e funcionalidades pendentes no README. Não declare conformidade de acessibilidade ou publicação sem verificação efetiva.
8. Não invente autoria, vínculo institucional, resultados de avaliação ou aprovação docente. Use campos editáveis para créditos quando não fornecidos.

## 3. Stack e arquitetura

| Tecnologia | Uso |
|---|---|
| React + TypeScript + Vite | Aplicação SPA |
| Tailwind CSS | Estilos e tokens visuais |
| @xyflow/react (React Flow) | Editor visual |
| Zustand | Estado compartilhado do laboratório |
| React Router | Navegação; HashRouter para hospedagem estática simples |
| Lucide React | Ícones acompanhados de rótulos acessíveis |
| Vitest | Testes unitários dos algoritmos |
| Testing Library | Testes de interação e componentes |
| Playwright + axe-core | Fluxos ponta a ponta e auditoria automatizada de acessibilidade |
| localStorage | Preferências, progresso e último grafo, com versionamento |
| GitHub Pages | Publicação estática proposta |

Monaco Editor é opcional e não necessário no MVP: prefira pseudocódigo semântico com destaque por linha e possibilidade de copiar. Não execute código arbitrário digitado pelo usuário.

```text
src/
  algorithms/         # funções puras, rastros de execução
    bfs.ts
    dfs.ts
    dijkstra.ts
    prim.ts
    kruskal.ts
    index.ts
  graph/              # modelo, validação, adjacência, exemplos, serialização
  components/
    graph/            # canvas, toolbar, editor acessível, legenda
    execution/        # controles, pseudocódigo, tabelas, explicações
    layout/           # navegação, cabeçalho, rodapé
    accessibility/    # preferências de apresentação
  features/
    lessons/
    challenges/
    laboratory/
  pages/
  store/
  hooks/
  content/            # textos, referências, quizzes, pseudocódigos
  types/
  utils/
  App.tsx
  main.tsx
public/
tests/
  algorithms/
  graph/
  e2e/
.github/workflows/
LICENSE
LICENSE-CONTENT.md
ATTRIBUTIONS.md
README.md
SPECIFICATION.md
```

Fluxo de dados: editor → modelo validado → algoritmo puro → sequência imutável de etapas → controlador de reprodução → canvas, tabela, pseudocódigo e descrição textual. O modelo matemático é a fonte de verdade; React Flow é somente a representação visual.

## 4. Identidade visual e experiência

Nome: **GraphLab — Laboratório Interativo de Grafos**. Slogan: *Aprenda, construa, explore e descubra caminhos.*

Visual de laboratório moderno, didático e limpo. Não reproduzir o site de exemplo do Canva. Utilizar SVG e componentes próprios em vez de imagens decorativas pesadas.

- Fundo escuro do laboratório: `#0F172A`; painéis: `#1E293B`; texto claro: `#F8FAFC`; destaque azul: `#60A5FA`.
- Tema claro: fundo `#F8FAFC`, painéis brancos, texto `#0F172A`, ação principal `#1D4ED8`.
- Estados do grafo: não visitado (cinza), fronteira (roxo), atual (âmbar + contorno tracejado), visitado (azul), solução (verde + linha espessa). Cores são sugestões, validar contraste em ambos os temas.
- Tipografia: fonte de sistema ou fonte local com licença registrada; corpo mínimo de referência 16 px; código monoespaçado.
- Desktop: toolbar e canvas amplo à esquerda, estado e pseudocódigo à direita; controles de execução abaixo. Mobile: painéis empilhados, editor textual sempre acessível; canvas pode ter zoom e deslocamento.
- Evitar animações decorativas, excesso de cartões, texto pequeno e dependência exclusiva de cor.

### 4.1 Rotas

| Rota lógica | Conteúdo |
|---|---|
| `/` | Apresentação, grafo demonstrativo, CTA para iniciar |
| `/aprender` | Trilha de aprendizagem e progresso |
| `/aprender/:slug` | Aula com exemplos, objetivos e exercício |
| `/laboratorio` | Editor e execução de algoritmos |
| `/desafios` | Cenários e avaliação formativa |
| `/sobre` | Objetivos pedagógicos, autoria, referências e licenças |

### 4.2 Página inicial

Hero com título, explicação breve e grafo SVG demonstrativo; ações «Abrir laboratório» e «Começar a aprender». Exibir trilha de aulas, aplicações reais e informações sobre o caráter aberto do recurso. A demonstração inicial deve ter alternativa textual; se animada, oferecer pausa.

## 5. Modelo de dados

```ts
export type VertexId = string;
export interface Vertex {
  id: VertexId;
  label: string;
  position: { x: number; y: number };
}
export interface Edge {
  id: string;
  source: VertexId;
  target: VertexId;
  weight: number;
}
export interface Graph {
  schemaVersion: 1;
  directed: boolean;
  weighted: boolean;
  vertices: Vertex[];
  edges: Edge[];
}
export type AlgorithmId = 'bfs' | 'dfs' | 'dijkstra' | 'prim' | 'kruskal';
export interface ExecutionOptions {
  source?: VertexId;
  target?: VertexId;
}
```

### 5.1 Invariantes

- Grafo simples: sem laços ou arestas paralelas no MVP; arcos opostos são permitidos em grafos direcionados.
- IDs únicos; rótulos não vazios e únicos; arestas referenciam vértices existentes.
- Pesos inteiros finitos entre -999 e 999; peso efetivo 1 quando não ponderado. Dijkstra deve rejeitar qualquer peso efetivo negativo. Prim e Kruskal podem aceitar pesos negativos.
- Limites didáticos iniciais: 30 vértices, 200 arestas, rótulos de até 24 caracteres, arquivo JSON de até 256 KiB. Mostrar mensagens claras ao exceder limites.
- Em grafo não direcionado, a chave canônica de uma aresta independe da ordem dos extremos. Em direcionado, preservar origem e destino.
- Coordenadas finitas; validar dados importados antes de alterar estado.
- Desabilitar edição estrutural durante reprodução; ao editar após pausa, invalidar o rastro existente. Movimentar visualmente vértices não altera resultados matemáticos.
- Ao converter direcionado em não direcionado, detectar arcos opostos e pedir resolução explícita se houver conflito de peso; nunca perder dados silenciosamente.
- Ordenar vizinhos deterministicamente pelo ID (comparação lexical definida, não dependente do idioma do navegador); usar ID como desempate quando necessário.

## 6. Requisitos funcionais e aceitação

| ID | Requisito | Critério de aceitação |
|---|---|---|
| RF01 | Criar vértice por clique ou formulário | Vértice aparece no canvas e na lista textual com ID único |
| RF02 | Criar/remover aresta | Conectar dois vértices por gesto ou selects; duplicatas inválidas são rejeitadas |
| RF03 | Editar peso e rótulo | Alteração válida reflete imediatamente em todas as representações |
| RF04 | Remover vértice | Remover também todas as arestas incidentes; atualizar seleções |
| RF05 | Tipos de grafo | Setas em grafos direcionados, pesos visíveis em ponderados |
| RF06 | Representações | Lista e matriz recalculadas a partir do mesmo modelo |
| RF07 | Exemplos e reset | Carregar exemplos reproduzíveis; confirmar antes de substituir trabalho existente |
| RF08 | Importar/exportar | JSON exportado pode ser reimportado sem perda; arquivo inválido não altera grafo |
| RF09 | Selecionar algoritmo e origem/destino | Apenas parâmetros pertinentes aparecem; incompatibilidades são explicadas |
| RF10 | Execução real | Resultado calculado para o grafo atual; sem animação pré-fabricada |
| RF11 | Controles | Iniciar, pausar, anterior, próximo, início, fim, velocidade e barra de etapas |
| RF12 | Estado sincronizado | Canvas, linha de pseudocódigo, tabela e mensagem correspondem à mesma etapa |
| RF13 | Resultado | Caminho ou floresta, custo/quantidade de arestas e ordem de visitação conforme algoritmo |
| RF14 | Atividades | Resposta avaliada com justificativa e opção de tentar novamente |
| RF15 | Persistência local | Preferências e progresso sobrevivem ao reload; opção de limpar dados |
| RF16 | Acessibilidade | Toda edição e execução possível sem arrastar ou usar mouse |
| RF17 | Código e conteúdo aberto | Licenças, créditos, referências e link real para fonte quando publicado |

## 7. Motor de execução

Cada algoritmo deve retornar um rastro determinístico de eventos/estados, independente de React e de temporizadores. Para o limite do MVP, snapshots completos são aceitáveis; copiar estruturas mutáveis a cada etapa. Não armazenar referências compartilhadas que possam alterar etapas antigas.

```ts
export interface ExecutionFrame {
  index: number;
  kind: 'init' | 'discover' | 'visit' | 'inspect-edge' | 'relax' |
        'reject-edge' | 'accept-edge' | 'finish';
  codeLineId: string;
  message: string;
  activeVertex?: VertexId;
  activeEdge?: string;
  visited: VertexId[];
  frontier: VertexId[];
  distances?: Record<VertexId, number | null>; // null = infinito
  predecessors?: Record<VertexId, VertexId | null>;
  selectedEdges?: string[];
  path?: VertexId[];
  pathEdges?: string[];
  components?: VertexId[][];
  metrics: {
    visitedCount: number;
    inspectedEdges: number;
    relaxations: number;
    acceptedEdges: number;
  };
}
export interface ExecutionResult {
  status: 'completed' | 'unreachable' | 'forest';
  frames: ExecutionFrame[];
  summary: {
    visitOrder: VertexId[];
    path?: VertexId[];
    pathEdges?: string[];
    cost?: number;
    hops?: number;
    selectedEdges?: string[];
    components?: VertexId[][];
  };
}
```

Validar pré-condições antes de executar; erros de entrada são resultados de validação tipados, não estados `unreachable`. Campos inaplicáveis devem ficar ausentes. Contar inspeções como cada exame de uma entrada de adjacência (Kruskal: cada aresta examinada); contar relaxações somente quando uma distância diminui. Explicar a métrica na interface. Usar `null` para representar infinito em snapshots serializáveis.

Controlador: `idle | ready | playing | paused | finished`. Ao carregar rastro, iniciar no frame 0; timer avança somente em `playing`, com limpeza ao pausar/desmontar/trocar grafo. Velocidades sugeridas 0,5×, 1×, 2× e 4×. Retroceder apenas muda índice; não reexecuta algoritmo. Não persistir temporizadores.

## 8. Algoritmos: contratos e implementação

### 8.1 BFS — busca em largura

Pré-condição: origem existente; funciona em grafos direcionados e não direcionados, ignora pesos. Usar fila FIFO com índice de leitura (evitar `shift` repetido), marcar descoberto ao enfileirar e registrar predecessor e nível. Com destino opcional, executar a busca até esgotar vértices alcançáveis e reconstruir caminho mínimo em número de arestas. Sem destino, mostrar árvore de busca e níveis. Complexidade O(V+E), sem contar geração de snapshots e ordenação didática de vizinhos.

```text
marcar origem descoberta; nivel[origem] = 0
fila ← [origem]
enquanto fila não vazia:
    u ← retirar primeiro
    visitar u
    para cada vizinho v de u:
        se v ainda não descoberto:
            predecessor[v] ← u
            nivel[v] ← nivel[u] + 1
            marcar v descoberto; inserir v na fila
```

### 8.2 DFS — busca em profundidade

Origem obrigatória; destino opcional; ignora pesos. Implementar pilha de frames com índice do próximo vizinho para reproduzir fielmente a DFS recursiva em ordem determinística. Marcar ao entrar no vértice, registrar predecessor ao descer; emitir evento de retorno à pilha. Explorar toda a componente alcançável. Caminho reconstruído é um caminho da árvore DFS, não necessariamente mínimo. Complexidade O(V+E), sem instrumentação e ordenação.

### 8.3 Dijkstra

Origem obrigatória; destino opcional; aceita pesos efetivos não negativos, incluindo zero. Usar min-heap com desempate por ID; entradas obsoletas devem ser descartadas. Inicializar distâncias infinitas, origem zero. Para cada vizinho, relaxar somente se candidato for estritamente menor; registrar predecessor e aresta. Executar até heap vazio para obter todas as distâncias alcançáveis. Não relaxar vértices já finalizados. Mostrar comparação `dist[u] + peso(u,v)` com distância atual, inclusive relaxações rejeitadas. Reconstruir caminho por predecessores com proteção contra ciclos. Complexidade O((V+E) log V) para grafos simples com heap e entradas duplicadas, excluídos rastros e ordenação.

```text
dist[*] ← infinito; dist[origem] ← 0
heap ← [(0, origem)]
enquanto heap não vazio:
    (d,u) ← extrair mínimo
    se d != dist[u] ou u finalizado: continuar
    finalizar u
    para cada aresta (u,v,w):
        se v não finalizado e dist[u] + w < dist[v]:
            dist[v] ← dist[u] + w
            predecessor[v] ← u
            inserir (dist[v], v) no heap
```

### 8.4 Prim

Somente não direcionado; origem opcional (padrão: menor ID). Usar heap de arestas candidatas, aceitar somente aresta que cruza da componente construída para vértice ainda não incluído. Para grafo desconexo, iniciar outra componente pelo menor ID não visitado e produzir floresta geradora mínima; deixar explícito que não existe árvore geradora única para todo o grafo. Aceitar pesos negativos. O resultado não é menor caminho entre dois vértices. Complexidade O(E log E + V), excluindo instrumentação.

### 8.5 Kruskal

Somente não direcionado; não solicitar origem ou destino. Ordenar arestas por peso e ID; usar Union-Find (compressão de caminho e união por tamanho/rank). Aceitar quando os extremos pertencem a componentes distintas; rejeitar se formaria ciclo. Exibir componentes e arestas selecionadas a cada etapa. Suportar floresta em grafos desconexos e pesos negativos. Complexidade O(E log E + V), excluindo snapshots.

### 8.6 Casos comuns e diferenciação didática

- Origem igual ao destino: caminho de um vértice, zero arestas, custo zero.
- Destino inalcançável: mensagem explícita e ausência de caminho; nunca mostrar custo zero ou infinito como uma rota válida.
- Grafo vazio: explicar que é necessário criar vértices; grafo unitário: MST de custo zero.
- BFS/DFS em ponderado: aviso visível de que os pesos são ignorados; apresentar saltos, não chamar o resultado de custo mínimo ponderado.
- Prim/Kruskal em direcionado: bloquear execução e explicar pré-condição.
- Não confundir vértice descoberto, visitado, finalizado e integrante da solução.
- Pseudocódigo é uma abstração fiel da implementação; IDs das linhas são estáveis e referenciados pelos frames.

## 9. Representações do grafo

Lista de adjacência: mostrar vizinhos de saída em direcionados e ambos os sentidos em não direcionados; incluir peso quando ponderado. Matriz: linhas representam origem e colunas destino; grafo não ponderado usa 0/1; grafo ponderado usa `—` para ausência e valor numérico para arestas (zero é peso válido). Diagonal sem laço usa `—` na matriz ponderada e 0 na não ponderada. Não confundir matriz de adjacência com matriz de distâncias.

Mostrar |V|, |E|, grau de cada vértice (entrada/saída quando direcionado), e densidade quando aplicável. As tabelas devem ter cabeçalhos semânticos e alternativa textual ao canvas.

## 10. Conteúdo pedagógico

Cada aula deve conter: objetivo observável, explicação curta, exemplo visual manipulável, pseudocódigo quando pertinente, uma atividade de previsão e feedback explicativo. Evitar textos longos junto a animações; oferecer aprofundamento opcional.

| Aula | Objetivo | Atividade |
|---|---|---|
| Fundamentos | Identificar vértices, arestas, graus, caminhos e ciclos | Construir grafo de conexões entre salas |
| Tipos de grafos | Diferenciar direção, pesos e conectividade | Transformar ruas em vias de mão única |
| Representações | Converter grafo em lista e matriz | Prever uma célula antes de editar a aresta |
| BFS | Compreender níveis e fila FIFO | Encontrar saída com menos passos |
| DFS | Compreender exploração e retorno | Prever ordem de visitação |
| Dijkstra | Entender relaxamento e custo mínimo | Alterar pesos de uma rota de entrega |
| Prim | Entender expansão de árvore mínima | Conectar computadores com custo mínimo |
| Kruskal | Entender ordenação e prevenção de ciclos | Escolher arestas para construir uma rede |

### 10.1 Avaliação e desafios

1. **Rota de entrega:** prever menor custo A→F no grafo padrão; executar Dijkstra e explicar por que uma rota com mais arestas pode custar menos.
2. **Labirinto:** grafo não ponderado; comparar saltos e ordem de visitação de BFS e DFS. Não afirmar que DFS sempre visita mais vértices.
3. **Rede de computadores:** encontrar custo mínimo de conexão por Prim e Kruskal; aceitar árvores distintas com o mesmo custo, quando válidas.
4. **Ruas de mão única:** inverter uma aresta e identificar destino que se torna inalcançável.
5. **Logística:** comparar dois cenários de pesos representando distância ou custo, deixando claro que são modelos simplificados e não um solucionador de roteamento de veículos.

Cada desafio tem enunciado, objetivo, grafo inicial, resposta verificável, dica opcional, feedback e botão de reiniciar. Para respostas numéricas, validar entrada; para caminhos, verificar sequência de arestas e custo; para árvores, verificar conectividade, ausência de ciclo, quantidade de arestas e custo ótimo. Não depender de uma única solução textual.

Progresso local: aula concluída após ação explícita do aluno; desafio concluído após resposta correta. Pontuação opcional, sem ranking remoto ou punição por repetir. Mostrar resultado e justificativa, não apenas certo/errado.

## 11. Grafo padrão e exemplos de teste

Grafo não direcionado ponderado, vértices A–F:

| Aresta | Peso |
|---|---:|
| A–B | 4 |
| A–C | 2 |
| B–C | 5 |
| B–D | 3 |
| C–E | 1 |
| D–E | 4 |
| D–F | 2 |
| E–F | 3 |

Resultados esperados, origem A, destino F:
- Dijkstra: A → C → E → F, custo 6. Distâncias finais A=0, B=4, C=2, D=7, E=3, F=6.
- BFS: A → B → D → F (com vizinhos em ordem alfabética), 3 arestas; A → C → E → F também possui 3 arestas.
- DFS recursiva equivalente, vizinhos em ordem alfabética: A, B, C, E, D, F; caminho da árvore A → B → C → E → D → F.
- Prim e Kruskal: custo 11, cinco arestas (C–E, A–C, D–F, B–D, E–F). Ordem de seleção pode variar.

Outros fixtures obrigatórios: vazio, unitário, desconexo, direcionado com arco sem retorno, ciclo, pesos zero, peso negativo, caminhos empatados, MST com empate, grafo em que BFS e Dijkstra escolhem caminhos diferentes. Exemplo para este último: A–B=9, A–C=1, C–B=1; BFS retorna A–B (1 salto), Dijkstra A–C–B (custo 2).

## 12. Acessibilidade e inclusão

Meta de projeto: WCAG 2.2 nível AA, sem declarar conformidade antes de auditoria manual. A acessibilidade deve ser funcional, não apenas um menu de contraste.

- Oferecer editor textual equivalente: formulários para adicionar/remover vértices e arestas, definir pesos e selecionar origem/destino. Não exigir drag-and-drop.
- HTML semântico, headings ordenados, labels associados, skip link, foco visível, ordem de tabulação lógica e ausência de armadilhas de teclado.
- Botões com nomes acessíveis, mensagens de erro associadas aos campos, status sem depender exclusivamente de cor.
- Descrição textual de cada frame, tabelas de distâncias e lista de arestas selecionadas. Usar região `aria-live` moderada para ações manuais e resultado; evitar anunciar todos os frames em velocidade alta.
- Contraste mínimo de texto normal 4,5:1, texto grande 3:1 e controles/indicadores relevantes 3:1 conforme critérios aplicáveis.
- Zoom de texto e layout responsivo; não bloquear zoom do navegador. Testar reflow a 320 CSS px, permitindo deslocamento somente em visualizações bidimensionais que o exijam.
- Respeitar `prefers-reduced-motion`; oferecer pausa e controle de velocidade. Sem flashes.
- Testar navegação por teclado, leitor de tela (por exemplo NVDA ou Orca), zoom, tema claro/escuro e alto contraste. Auditoria axe é complementar, não substitui avaliação humana.
- Aplicar princípios de Desenho Universal para a Aprendizagem: múltiplos meios de representação, ação/expressão e engajamento.

## 13. Recursos Educacionais Abertos e direitos autorais

- Proposta de licença MIT para código original e CC BY 4.0 para textos, atividades, diagramas e conteúdos originais, condicionada à autorização dos titulares.
- Incluir texto integral da MIT com ano e titular corretos e aviso CC BY 4.0 com link oficial. Não inventar titular; completar créditos antes da publicação.
- Manter `ATTRIBUTIONS.md` com título, autor, fonte, licença e alterações de materiais de terceiros; respeitar licenças de dependências.
- Não copiar conteúdo de livros, sites ou imagens sem autorização/licença adequada. Produzir explicações e diagramas próprios e referenciar as ideias.
- Expor link para fonte editável e downloads dos grafos e materiais; o repositório público deve conter conteúdo em formatos modificáveis, não apenas build minificado.
- Os 5 Rs: reter (baixar fonte), reutilizar (usar em aulas), revisar (editar exemplos), remixar (combinar módulos), redistribuir (compartilhar versões respeitando licenças).
- Disponibilização gratuita, sem cadastro, não é por si só suficiente para caracterizar REA; as permissões explícitas de licença são essenciais.

## 14. Persistência, privacidade e segurança

Chaves locais versionadas, por exemplo `graphlab:v1:settings`, `graphlab:v1:progress`, `graphlab:v1:graph`. Validar dados lidos e tolerar armazenamento indisponível, quota excedida e versões desconhecidas. Oferecer exportação e limpeza dos dados. Não coletar nomes, e-mails, telemetria ou identificadores de terceiros. Não usar `eval`, HTML não sanitizado ou scripts importados por JSON. Limitar tamanho e estrutura de importação; renderizar rótulos como texto. Não depender de CDN para fontes ou bibliotecas durante uso normal. A aplicação deve funcionar após carregamento sem chamadas a APIs; PWA/offline após fechar a aba é extensão opcional, não promessa do MVP.

## 15. Estratégia de testes

### Unitários (Vitest)

- Validação de grafos e serialização round-trip.
- Adjacência direcionada e não direcionada, pesos zero e negativos.
- BFS: níveis, predecessores, rota mínima em saltos, destino inalcançável.
- DFS: ordem determinística, retorno, árvore de busca e caminho não mínimo.
- Dijkstra: custos, caminhos, pesos zero, empate, rejeição de negativo e entradas obsoletas do heap.
- Prim/Kruskal: custo igual em fixtures conectados, floresta em desconexos, pesos negativos, ausência de ciclos.
- Imutabilidade dos frames; índices e IDs de pseudocódigo válidos; resultado final consistente com caminho/arestas.
- Testes de propriedades em pequenos grafos determinísticos: comparar Dijkstra com referência Bellman-Ford em pesos não negativos; comparar MST com enumeração de árvores em grafos pequenos ou referência independente.

### Integração e E2E

Criar grafo por formulário → executar → avançar → retroceder → finalizar; modificar peso → invalidar execução antiga; importar JSON inválido sem perder dados; exportar e reimportar; executar por teclado; concluir desafio; recarregar e recuperar progresso; pausar timer ao trocar rota; testar viewport móvel e desktop. Usar timers falsos nos testes do controlador. Executar axe nas rotas principais e no editor. Registrar testes manuais pendentes.

### Comandos esperados

```bash
npm ci
npm run lint
npm run typecheck
npm run test -- --run
npm run build
npm run test:e2e
```

Configurar scripts correspondentes; instalar navegadores Playwright conforme instruções do projeto. Não considerar o projeto concluído se build ou testes essenciais falharem.

## 16. Entrega e implantação

GitHub Actions: checkout, Node LTS compatível, instalação com lockfile, lint, typecheck, testes e build. Workflow de Pages separado ou job dependente de checks; configurar `base` do Vite conforme nome real do repositório e usar HashRouter. Validar URL direta, carregamento de assets e atualização da página. Não criar repositório remoto, publicar ou enviar credenciais sem autorização do usuário. Se não houver acesso remoto, entregar build `dist/` e instruções de publicação.

README em PT-BR: objetivo, público, screenshots reais quando disponíveis, instalação, comandos, arquitetura, como adicionar algoritmo/aula, formato JSON, acessibilidade, licenças e limitações. Incluir exemplos de uso educacional e link de implantação somente depois de confirmado.

## 17. Marcos de implementação

| Marco | Entrega verificável |
|---|---|
| M0 | Setup, navegação, tema, CI local e modelo de grafo |
| M1 | Editor visual e textual, exemplos, representações e JSON |
| M2 | BFS/DFS, controlador de frames, tabelas e pseudocódigo |
| M3 | Dijkstra e desafios de menor caminho |
| M4 | Prim/Kruskal e desafios de conexão |
| M5 | Aulas, progresso, referências, licenças e acessibilidade |
| M6 | Testes E2E, auditoria manual, documentação e build final |

Se o prazo acadêmico for curto, entregar M0–M3 com aulas essenciais, um desafio, licenciamento e acessibilidade básica verificada; identificar explicitamente Prim/Kruskal e demais itens faltantes. Não apresentar versão parcial como MVP completo.

## 18. Fundamentação acadêmica

A aprendizagem modular organiza o conteúdo em unidades independentes; a Teoria da Carga Cognitiva orienta segmentação e redução de informações irrelevantes; a Teoria Cognitiva da Aprendizagem Multimídia orienta integração coerente de texto, diagramas e animações. O feedback formativo possibilita revisão de hipóteses. O recurso não pressupõe que a tecnologia ensine sozinha: objetivos, atividades e avaliação orientam sua utilização.

Referências de partida (consultar textos originais antes de citar páginas específicas ou reproduzir trechos):

- COSTA, Valéria Machado da. Recursos Educacionais Abertos. In: TAROUCO et al. *Objetos de Aprendizagem: teoria e prática*. Porto Alegre, 2014, capítulo 2, início na p. 29 (leitura indicada no programa).
- AGUIAR, E. V. B.; FLÔRES, M. L. P. Objetos de aprendizagem: conceitos básicos. In: TAROUCO et al., 2014, p. 12–28.
- MAYER, Richard E. *Multimedia Learning*. Cambridge University Press, 2001.
- PAAS, F.; RENKL, A.; SWELLER, J. Cognitive load theory and instructional design: recent developments. *Instructional Science*, 32, 2004, p. 1–8.
- UNESCO. Diretrizes para Recursos Educacionais Abertos no Ensino Superior, 2015. https://unesdoc.unesco.org/ark:/48223/pf0000232852
- BRASIL. Lei 9.610/1998. https://www.planalto.gov.br/ccivil_03/leis/l9610.htm
- Creative Commons, CC BY 4.0. https://creativecommons.org/licenses/by/4.0/
- W3C. WCAG 2.2. https://www.w3.org/TR/WCAG22/
- CORMEN, T. H. et al. *Introduction to Algorithms*. 4. ed. MIT Press, 2022.
- OpenDSA, material de estruturas de dados e algoritmos: https://opendsa-server.cs.vt.edu/ (verificar licença de qualquer recurso reutilizado).

## 19. Definição de pronto

- [ ] Cinco algoritmos reais testados, com pré-condições e resultados corretos.
- [ ] Editor visual e textual permite criar e alterar grafos sem depender do mouse.
- [ ] Reprodução, retrocesso e sincronização de estados funcionam.
- [ ] Conteúdo em português, aulas e desafios com feedback.
- [ ] Representações, importação/exportação e persistência validadas.
- [ ] Temas, contraste, foco, teclado e descrição textual implementados e avaliados.
- [ ] Licenças e autoria confirmadas; fonte e materiais editáveis disponibilizáveis.
- [ ] Lint, typecheck, testes e build executados com sucesso.
- [ ] README e instruções de hospedagem completos; publicação confirmada ou explicitamente pendente.

## 20. Roteiro de apresentação acadêmica

1. Apresentar o problema: dificuldade de compreender algoritmos apenas por código estático.
2. Mostrar a trilha didática e construir um grafo ao vivo.
3. Executar BFS e Dijkstra no exemplo A–B=9, A–C=1, C–B=1, comparando saltos e custo.
4. Alterar um peso e demonstrar que o resultado é recalculado.
5. Mostrar a execução passo a passo, tabela e pseudocódigo.
6. Demonstrar editor por teclado, alternativa textual e preferências de acessibilidade.
7. Explicar os 5 Rs, as duas licenças e como outro professor pode adaptar a ferramenta.
8. Concluir com limitações e melhorias futuras; não alegar resultados de aprendizagem sem avaliação empírica.

## 21. Prompt inicial para Codex

Leia integralmente `SPECIFICATION.md` e inspecione o repositório atual. Implemente o GraphLab conforme as prioridades, requisitos, contratos e critérios de aceitação definidos. Comece pelo modelo de grafo e testes, depois construa o fluxo completo de edição e BFS. Continue pelos demais marcos, mantendo algoritmos independentes da interface e garantindo estados determinísticos. Use código real, sem placeholders de funcionalidades essenciais. Execute as verificações após cada etapa e documente decisões e limitações. Não publique externamente sem autorização. Ao concluir, apresente resumo das funcionalidades, arquivos principais, comandos executados, resultados de testes, pendências e instruções para rodar localmente.

---
**Nota de escopo:** especificação elaborada com base no programa da disciplina e nas funcionalidades propostas nesta conversa. O roteiro específico da avaliação do Módulo III não foi fornecido. As referências são pontos de partida, não uma revisão bibliográfica verificada nesta etapa. Este documento especifica a implementação; não constitui uma aplicação já desenvolvida ou testada.
