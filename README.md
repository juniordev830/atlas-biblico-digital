# Atlas bíblico digital

**Navegação** · [Como executar](#como-executar) · [Exemplo de uso](#exemplo-de-uso) · [Limitações](#limitações) · [Código e estudo](docs/ENGENHARIA_REVERSA.md)

Mapa navegável, lugares, filtros por período e personagem, eventos e três itinerários aproximados. Quando a busca encontra uma passagem ou descrição, a ficha mostra só os eventos que atendem aos filtros.

## Como executar

Requisitos: Node.js 24 e npm.

```bash
npm ci
npm run dev
```

Abra o endereço local informado pelo Vite. Para conferir o projeto:

```bash
npm test
npm run build
```

## Exemplo de uso

Pesquise Jerusalém ou selecione a rota Cesareia a Roma e explore as paradas. Para buscar um intervalo de versículos, digite `Atos 2:1-21`: ele encontra a mesma passagem que `Atos 2:1–21`. Veja o [contrato da busca](docs/specs/busca-por-intervalo-de-versiculos.md).

Com um itinerário selecionado, escolha uma parada numerada para centralizar o mapa e abrir sua ficha. As paradas ocultadas pelos filtros continuam no roteiro, mas ficam indisponíveis até limpar ou ajustar os filtros.

Quando os filtros deixam um único lugar, o mapa o centraliza sem alterar o zoom, mesmo após navegar para outra região.

Use **Limpar filtros** para limpar a busca, o período, o personagem e a rota juntos. O foco volta à busca, sem mudar a posição ou o zoom do mapa.

## Distribuição local 1.0.0

Atlas didático de 34 locais e três rotas em Chromium recente. Sem dados pessoais,
conta, servidor de dados ou armazenamento persistente. Recarregar recupera a
visão inicial; a posição pode ser restaurada pelo botão Visão geral. A instalação
requer rede; o build local não consulta serviços externos automaticamente.

```bash
npm ci
npm test
npm run build
npm audit --audit-level=moderate
npx playwright-core install chromium
npm run test:browser
python3 -m unittest discover -s tests -p '*_test.py'
python3 scripts/package.py ../atlas-1.0.0.zip
```

O pacote usa manifesto explícito, rejeita links simbólicos e não substitui arquivos.
Extraia em outra pasta e repita instalação e testes. Sirva com
`npm run preview -- --host 127.0.0.1`. Para rollback, extraia a versão anterior
em pasta separada e repita o build. Sem migração de dados. Avisos MIT, OFL e
geográficos estão em `dist/licenses/`. A suíte Chromium testa quatro larguras
(320/390/768/1440 px), filtros, mapa, zoom, rotas e recuperação; mede a mediana
de cinco recargas, sem prometer desempenho em outros dispositivos.

## Limitações

As linhas ligam paradas citadas no texto e não reconstituem caminhos exatos. Algumas identificações são incertas ou tradicionais.

## Mapa de arquitetura

<!-- mapa-arquitetura: referencia-2026-12-17 -->

A interface filtra o catálogo e passa lugares e itinerários ao mapa. O Canvas desenha o fundo e as rotas; botões HTML representam os marcadores.

```mermaid
flowchart TD
  subgraph APP["Atlas no navegador"]
    I("Entrada React<br/>src/main.tsx")
    UI("Filtros, seleção e itinerários<br/>src/App.tsx")
    MAP("Mapa Canvas e marcadores<br/>src/Map.tsx")
    D("Catálogo, busca e projeção<br/>src/places.ts")
    L("Contornos geográficos<br/>src/land.json")
    I -->|"monta a interface"| UI
    UI -->|"envia lugares, rota e centro do resultado único"| MAP
    UI -->|"filtra eventos e lugares"| D
    MAP -->|"projeta coordenadas"| D
    MAP -->|"desenha contornos"| L
  end
  classDef card fill:#f1f3ff,stroke:#8b80ad,color:#222440;
  class I,UI,MAP,D,L card;
  style APP fill:#e4e8fb,stroke:#9b8cba,color:#232642;
```

Código e dados: [`src/main.tsx`](src/main.tsx) · [`src/App.tsx`](src/App.tsx) · [`src/Map.tsx`](src/Map.tsx) · [`src/places.ts`](src/places.ts) · [`src/land.json`](src/land.json).

## Arquitetura e fontes

A interface usa React e TypeScript, com Vite para desenvolvimento e build. A lógica do domínio fica em módulos de `src/`, separados da interface, e os testes em `tests/`.

As fontes e licenças estão em [docs/FONTES.md](docs/FONTES.md). A licença do código está em [LICENSE](LICENSE). O fluxo em `.github/workflows/ci.yml` executa testes, build, auditoria, Chromium e validação do ZIP extraído em pushes e pull requests.

## Código e roteiro de estudo

Como testar a projeção usando pontos de referência conhecidos e separar precisão cartográfica de visualização didática? O [guia de engenharia reversa](docs/ENGENHARIA_REVERSA.md) reúne o mapa dos módulos e uma pergunta técnica baseada no projeto.

Mantido por [João Junior](https://github.com/juniordev830).
