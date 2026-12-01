# GraphLab — Laboratório Interativo de Grafos

Aprenda, construa, explore e descubra caminhos.

GraphLab é um Objeto Digital de Aprendizagem em português brasileiro para estudantes do ensino médio técnico e superior, especialmente de Computação. As oito aulas propõem que o estudante formule uma previsão, manipule um exemplo e explique o resultado. Cinco desafios oferecem feedback formativo e registram progresso local.

## Executar localmente

Pré-requisitos: Node.js 24 LTS e npm. Os scripts de desenvolvimento e build usam `tar` para disponibilizar o código-fonte como arquivo editável.

```bash
npm ci
npm run dev
```

Abra o endereço que o Vite imprimir, geralmente `http://localhost:5173`. Para testar o bundle estático, execute `npm run build` e `npm run preview`. Use um servidor HTTP para servir `dist/`.

## O que explorar

- **Aprender**. Fundamentos, tipos, representações, BFS, DFS, Dijkstra, Prim e Kruskal. As aulas têm perguntas de previsão, grafos manipuláveis e objetivos observáveis.
- **Laboratório**. Crie e arraste vértices no canvas ou use o editor textual. Para conectar visualmente, comece a arrastar no ponto central que aparece ao passar o ponteiro sobre um vértice e solte sobre o ponto de outro. Use o formulário para fazer a mesma operação por teclado. Em um arco direcionado, comece pela origem.
- **Execução**. Selecione um algoritmo e seus parâmetros, prepare os passos e navegue manualmente ou reproduza de 0,5× a 4×. Cada etapa sincroniza o canvas, o pseudocódigo, a explicação e o estado das estruturas. A matriz e a lista de adjacência seguem o grafo em edição.
- **Desafios**. Rota de entrega, labirinto, rede de computadores, ruas de mão única e logística. A rede aceita diferentes árvores válidas com o mesmo custo ótimo.
- **Sobre**. Objetivos, referências, exemplos em JSON, aulas em Markdown e pacote da fonte editável.

Para uma atividade comparativa, carregue **Saltos e custos**, selecione A e B e preveja os dois resultados. BFS encontra A → B em um salto. Dijkstra encontra A → C → B com custo 2. Depois altere o peso A–B, gere um novo rastro e discuta por que a resposta pode mudar.

40 gerações de grafos pequenos exercitam a comparação de Dijkstra com Bellman–Ford. Prim e Kruskal são comparados à enumeração de árvores em 32 grafos pequenos determinísticos.

## Capturas do build local

| Página inicial | Laboratório com Dijkstra |
| --- | --- |
| [![Página inicial com o exemplo de rota de entrega](docs/screenshots/inicio.jpg)](docs/screenshots/inicio.jpg) | [![Rota de menor custo destacada no laboratório](docs/screenshots/laboratorio.jpg)](docs/screenshots/laboratorio.jpg) |

## Arquitetura e extensão

- `src/graph` e `src/types` contêm modelo, validação, adjacência, tipos e exemplos. React Flow representa o modelo no canvas.
- `src/algorithms` contém algoritmos puros. O ponto de entrada `runAlgorithm` valida grafo e parâmetros e devolve um rastro determinístico e imutável. Os passos declaram a linha ativa e capturam as estruturas vigentes.
- `src/store` guarda o grafo, as preferências e o progresso. `src/hooks/usePlayback.ts` é responsável pelo relógio da reprodução. Retroceder ou buscar uma etapa apenas altera seu índice. A mudança de posição preserva o rastro.
- `src/components`, `src/features` e `src/pages` contêm a interface. `src/content` contém aulas, desafios, pseudocódigo e créditos.

Para acrescentar um algoritmo, inclua seu ID no tipo, implemente a função pura, registre pré-condições e parâmetros em `src/algorithms/index.ts`, e descreva suas linhas em `src/content/pseudocode.ts`. Cada evento deve apontar para um ID de linha existente. Acrescente testes de contrato, resultado e rastros.

Para acrescentar uma aula, inclua em `src/content/lessons.ts` um ID, um exemplo de `src/graph/examples.ts`, o objetivo, a atividade, as alternativas e o feedback. A rota `#/aprender/<id>` e o registro de progresso usam o ID.

## Formato JSON

```json
{
  "schemaVersion": 1,
  "directed": false,
  "weighted": true,
  "vertices": [
    { "id": "A", "label": "A", "position": { "x": 60, "y": 60 } },
    { "id": "B", "label": "B", "position": { "x": 180, "y": 60 } }
  ],
  "edges": [
    { "id": "A-B", "source": "A", "target": "B", "weight": 0 }
  ]
}
```

Use IDs e rótulos únicos, coordenadas finitas e pesos inteiros entre −999 e 999. Grafos simples aceitam até 30 vértices e 200 arestas, sem laços nem paralelas. Rótulos têm até 24 caracteres e arquivos importados têm até 256 KiB. Em grafos sem ponderação, o peso efetivo é 1. O peso armazenado continua no JSON para quando a ponderação for reativada. Ao retirar a direção, arcos opostos de pesos distintos exigem escolha explícita de peso.

## Verificações

```bash
npm ci
npm run lint
npm run typecheck
npm run test -- --run
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

Em um ambiente com as dependências de sistema instaladas, use `npx playwright install --only-shell chromium` para baixar apenas o navegador headless. O E2E inicia o servidor automaticamente. `GRAPHLAB_TEST_URL` permite direcioná-lo a um servidor de teste existente. O relatório HTML fica em `playwright-report/`.

## Acessibilidade e privacidade

Use Tab para acessar o link de salto, a navegação, os formulários e os controles de execução. A alternativa textual do canvas permite adicionar, editar e remover todos os elementos estruturais. As tabelas têm cabeçalhos, o passo atual tem indicação textual, e os anúncios da reprodução automática são moderados.

O menu Acessibilidade oferece temas claro, escuro e alto contraste, texto ampliado, movimento reduzido e exportação ou limpeza dos dados locais. No padrão, a apresentação é clara e o laboratório é escuro. A preferência do sistema por movimento reduzido também é considerada.

GraphLab não coleta dados pessoais e não faz chamadas a APIs durante o uso normal. O grafo, o progresso e as preferências ficam em chaves versionadas de `localStorage`. Se o navegador bloquear o armazenamento, as ações continuam disponíveis na sessão.

A meta é WCAG 2.2 AA. Playwright cobre teclado, reflow em 320 CSS px e preferências, e axe verifica as rotas e os estados do laboratório. A auditoria manual com leitor de tela e ampliação do navegador permanece para o ciclo de publicação. Os testes automatizados complementam essa auditoria.

## Hospedagem estática

O build usa `base: './'` para resolver os arquivos tanto na raiz quanto no subdiretório de um repositório. As rotas usam HashRouter. Um link direto para o laboratório termina em `/#/laboratorio` e mantém essa rota ao atualizar. O diretório `dist/` inclui o pacote do código-fonte e os avisos de bibliotecas de execução. Pode ser servido por qualquer hospedagem estática.

No GitHub, use **Settings → Pages → Build and deployment → Source → GitHub Actions**. Após confirmar créditos, titulares e licença, execute manualmente o workflow **Publicar no GitHub Pages**. Ele verifica lint, tipos e testes antes de publicar o build. Abra a URL exibida pelo workflow e confira a rota direta, uma atualização e os arquivos estáticos. A publicação está pendente.

## Licenças e limitações

MIT é a licença proposta para o código e CC BY 4.0 para o conteúdo original. A autorização, os titulares e os créditos devem ser confirmados antes da publicação. Os arquivos [LICENSE](LICENSE), [LICENSE-CONTENT.md](LICENSE-CONTENT.md), [ATTRIBUTIONS.md](ATTRIBUTIONS.md) e [créditos editáveis](src/content/credits.ts) registram essas informações.

Os algoritmos e exemplos seguem os limites didáticos descritos em [SPECIFICATION.md](SPECIFICATION.md). A extensão para outros algoritmos, comparações simultâneas, exportação SVG e uso offline após fechar a aba permanece fora deste MVP. As atividades são formativas. A eficácia pedagógica ainda exige avaliação empírica.
# GraphLab
