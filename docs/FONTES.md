# Fontes e licenças

O código autoral está sob MIT. A fonte DM Sans, incluída em src/assets, está sob SIL Open Font License 1.1, com texto da licença ao lado do arquivo.

Referências gerais de consulta e informação sobre traduções:
- Sociedade Bíblica do Brasil, traduções e estudo: https://www.sbb.org.br/traducoes-da-biblia
- Sociedade Bíblica do Brasil, bases da Nova Almeida Atualizada: https://www.sbb.org.br/a-nova-almeida-atualizada
- Open Yale Courses, Antigo Testamento: https://oyc.yale.edu/religious-studies/rlst-145
- Open Yale Courses, Novo Testamento: https://oyc.yale.edu/religious-studies/rlst-152

As obras de referência são indicadas para consulta. Textos da SBB não foram incluídos no projeto.

## Dados geográficos e distribuição

- O arquivo `src/land.json` (SHA-256 `ad32b79a2d8cb471a620ae2323a5d38f2109393fa2d71c108e7fabe2ea3f1859`) é a adaptação local identificada como **Natural Earth** no primeiro commit do projeto. A versão/escala exata de origem não foi registrada; os [termos oficiais](https://www.naturalearthdata.com/about/terms-of-use/) autorizam uso comercial e modificações de todas as versões raster/vetoriais em domínio público.
- Os 34 pares latitude/longitude foram comparados em 24/12/2026 com o [arquivo histórico merged.txt](https://www.openbible.info/geo/data/merged.txt) de 2007 (SHA-256 da cópia consultada `4c28b9232919ac89c094f8e4d3f978462b1117b5c73ce492b81c41175f967150`): 34/34 coincidiram com os pares do arquivo dentro de 0,00005 grau. A [página oficial](https://www.openbible.info/geo/) liga à licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) e distingue o arquivo histórico dos dados atuais, que também podem incluir OpenStreetMap. Nenhum dado mais recente ou fotografia foi importado nesta versão. A adaptação seleciona e arredonda coordenadas, traduz nomes e acrescenta classificações, resumos e rotas didáticas. As fontes geográficas consultadas não certificam as narrativas.
- MIT original para o código próprio e OFL 1.1 para DM Sans, preservados. O build incorpora React 19.3.1, React DOM 19.3.1 e Scheduler 0.28.0 sob MIT; seus avisos exatos, o aviso de geodados e a licença própria seguem em `public/licenses/`, copiados para `dist/licenses/`. Ferramentas de desenvolvimento não são redistribuídas em binário.
- Não se inclui texto integral de tradução, fotografias, azulejos de mapas, ou conteúdo dos livros citados. Links externos servem à consulta; o atlas funciona localmente sem rede após instalação e build.
