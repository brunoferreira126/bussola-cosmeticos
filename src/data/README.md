# Manutenção dos catálogos

Os títulos, preços, descrições e caminhos das imagens ficam nesta pasta para
que possam ser alterados sem procurar dentro do componente visual.

## Campanha atual: Rota da Virada (2026 para 2027)

Esta atualizacao troca apenas a identidade. Os **128 produtos, precos, fotos,
condicoes e ordem** continuam nos mesmos arquivos JSON abaixo.

- `campanhaAtual.mjs`: nome, anos, duracao/chave da vinheta e `textoDaCampanha`.
  Essa funcao adapta so as referencias editoriais a Natal/aniversario na tela;
  nao regrava os produtos nem modifica valores ou composicao dos kits.
- `AberturaCelebracao.jsx` e `celebracao.css`: hero responsivo com imagem e
  textos HTML separados, tons claros, marrom e dourado da identidade enviada.
- `IntroducaoVirada.jsx`: fogos silenciosos de CSS e transicao 2026 para 2027.
  Dura 3,4 segundos; pode pular ou usar Escape. Aparece uma vez por sessao,
  nao abre em links diretos ao catalogo e respeita movimento reduzido. Timers,
  listeners, scroll e foco sao restaurados ao fechar/desmontar o componente.
- `campanha.css` e `carrossel-ofertas.css`: paleta dos produtos e controles.
  Classes, IDs antigos e URLs das fotos foram mantidos por compatibilidade.
- `public/campanhas/rota-da-virada/abertura.webp` e `abertura-mobile.webp`: arte
  desktop/mobile, derivada do poster com a ferramenta nativa de imagens.
  Brief: pessoa e sacola a direita, produtos em pedestal dourado, seda clara
  nas bordas, espaco limpo a esquerda, sem textos; marfim/blush/dourado/marrom.
  A conversao WebP usa Sharp, sem modificar os produtos do catalogo.
  O mobile usa composicao propria em 3:2, com pessoa/produtos em destaque e
  sem espaco vazio excessivo. Brief nativo: mesma pessoa/sacola e produtos,
  enquadramento compacto com pessoa a direita, produtos inteiros a esquerda,
  fogos dourados discretos e seda na borda inferior, sem textos. No celular a
  imagem tem largura total e altura natural; nunca usa crop para preencher.
- Verifique com `node scripts/verificar-rota-virada.mjs`,
  `node scripts/verificar-natal.mjs` e `node scripts/verificar-catalogo-servir.mjs`.
  O teste da virada compara hashes dos JSONs para impedir alteracoes comerciais
  acidentais. Se mudar um produto no futuro, revise os hashes conscientemente.

## Historico: Aniversário & Natal

O catálogo continua em **`src/data/servirDirecaoCatalogo.json`**. Os 55 produtos,
preços atuais e anteriores, condições, brindes, IDs, perfis e fotos foram
preservados. Só as referências editoriais à campanha anterior foram trocadas.
Os nomes reais dos produtos Secret Black e Egeo Bomb Black não são campanha.

- `src/data/campanhaAtual.mjs`: nome, seleção do carrossel e data do aniversário.
  A contagem termina em **12/12/2026 às 00h, horário de Brasília** (`-03:00`).
  No dia 12 aparece "É hoje"; a partir do dia 13 a abertura permanece natalina,
  sem contador negativo nem reinício automático para outro ano.
- `src/components/AberturaCelebracao.jsx` e `celebracao.css`: arte, textos e
  contador acessível. Pausa de atualização em abas ocultas e respeito ao modo
  de movimento reduzido são tratados no componente.
- `src/components/PresentesCelebracao.jsx` e `presentes-celebracao.css`:
  carrossel com fotos reais e preços do próprio catálogo. Os pôsteres antigos
  não são mais carregados. Para trocar a seleção, altere `selecaoPresentes`.
- `public/campanhas/aniversario-natal/`: arte em WebP para desktop e celular.
  Criada com a ferramenta nativa de imagens a partir do emblema de 1 ano das
  artes da loja. Brief: emblema dourado fiel, cenário verde-escuro com presentes
  vinho, laços dourados e ramos de pinheiro; área livre à esquerda para texto.
  `guirlanda.webp` é o adorno transparente com pinheiros, laços vinho e detalhes
  dourados. Ele ocupa espaço reservado na abertura e no carrossel, sem cobrir
  controles. O mesmo arquivo decora o título do catálogo e uma faixa reservada
  no topo de cada card, sem recortar ou sobrepor as fotos dos produtos.
  Brief usado na ferramenta nativa: guirlanda fotográfica horizontal,
  fundo transparente, ramos verdes, três laços vinho, adornos dourados e azevinho.
- `scripts/verificar-contagem-aniversario.mjs`: testes de fuso e viradas de data.
  Execute também `node scripts/verificar-catalogo-servir.mjs` e o build.

Os arquivos da campanha anterior foram preservados para histórico, mas não são
importados pela tela atual. A aprovação desta versão é local, antes de publicar.

## Histórico: Black Friday

**Edite `src/data/servirDirecaoCatalogo.json` para trocar nomes, valores e legendas.**
Esse é o único catálogo que a página carrega atualmente. As campanhas anteriores
estão preservadas, mas não são misturadas às novas ofertas.

Black Friday reaproveita as 54 ofertas de Servir com Direção e acrescenta
Blossom Kids Laranjinha (55 ofertas no total). Nos itens anteriores, nomes,
condições, fotos, IDs e categorias foram preservados. Valores alterados a pedido:
caixinhas compactas R$ 49,90, Paris Elysees feminino e masculino R$ 99,99 cada.
Liz mantém R$ 159,99, agora com a unidade "cada". O nome histórico
do JSON e os caminhos das fotos permanecem para evitar mover os arquivos.
A logo daquela campanha fica em `public/campanhas/black-friday/logo-black-friday.webp`.
Os importadores abaixo são históricos: não os rode para trocar apenas o texto
da campanha, pois as fontes ainda têm a redação anterior.

Revisão de preços da Black: fones Bluetooth (4 modelos) por R$ 49,99 cada
no Pix ou em espécie; Shagaf Al Ward, Leen ou Amnia de R$ 368,90 por
R$ 247,99 cada; perfumes Wepink a partir de R$ 148,99 cada.
A condição de pagamento dos fones fica em `priceNote` e aparece no card,
nos detalhes e na mensagem de WhatsApp. Não aplique essa condição aos demais.

- `title`, `brand`: nome e marca no card.
- `price`: preço exibido; `priceValue`: o mesmo valor em centavos.
- `oldPrice`, `oldPriceValue`: opcionais, somente quando existe preço anterior.
- `priceNote`: `cada` para preço por unidade; preserve `o par`, `o combo` ou
  `com brinde` nas condições especiais. Não deixe esse campo vazio.
- `description`: legenda completa exibida em **Ver detalhes**.
- `genero`: campo histórico preservado; não divide mais a vitrine.
- `category`: filtro da vitrine, com perfumes, body splash, kits e acessórios.
- `profiles`: prioridades do guia: `perfume`, `body-splash`, `presentear`,
  `ate-100`, `condicao-especial` ou `utilidade`.
- `image`: foto maior; `thumbnail`: miniatura leve; `width` e `height`: dimensões.
- `numero`: identificador único, inclusive entre as duas seleções.

A vitrine começa pela categoria **Todas**, com seis oportunidades variadas.
Para trocar a ordem inicial, edite os IDs de `DESTAQUES` em `Campanha.jsx`;
isso não altera nem duplica o cadastro. A busca e a categoria filtram, e o guia
apenas prioriza as ofertas. Novos registros usam IDs únicos e fotos em
`public/campanhas/servir-com-direcao/`.

### Carrossel Black Friday

- `src/data/blackPromocoes.json`: lista de artes e `produtoId` do catálogo.
- `src/components/PromocoesBlack.jsx`: rolagem por toque, teclado e botões;
  clicar na arte abre os detalhes do produto já cadastrado, sem duplicá-lo.
- `src/components/promocoes-black.css`: dimensões responsivas da faixa.
- `public/campanhas/black-friday/`: cópias WebP otimizadas dos pôsteres.
- O carrossel aparece após seis produtos e some durante a busca ou filtragem.
  Não há troca automática que interrompa a leitura.
- A arte antiga `01.png` tem o preço anterior das caixinhas e não é usada;
  o carrossel utiliza `Oferta Black Friday_ Caixinhas de Som.png` (R$ 49,90).
- Para mudar preços, edite o catálogo e substitua também a arte se ela contiver
  o valor impresso. O texto abaixo da imagem usa o cadastro, sem preço duplicado.

### Blossom Kids Laranjinha

Oferta de número `55`: de R$ 139,99 por R$ 99,99 cada, com nécessaire de brinde.
A loja confirmou a marca **Blossom Kids**, corrigindo a menção a Boticário da
legenda inicial. A foto recebida foi preservada, com cópias WebP maior e de 480 px
em `public/campanhas/black-friday/`. Ela aparece primeiro em `DESTAQUES` e também
nos filtros Perfumes, presentes, até R$ 100 e ofertas com desconto.

### Complementos de 26/10/2026

O arquivo `servir com direção/bussola arquivos que faltam.docx` acrescentou
14 ofertas: som, relógios, mochilas, fones, utilidades e um combo masculino.
Os 40 registros anteriores foram mantidos. As 13 ofertas de acessórios estão
na categoria **Acessórios**; o combo Body Splash + carteira está em **Kits**.

Para importar esse Word, use `scripts/importar-complementos-servir-docx.py`
(Python e Pillow). Ele só acrescenta o lote de chave
`servir-complementos-20261026-`; ao repetir, ignora registros já importados.
Não execute os importadores antigos para esse documento. Para manutenção,
edite títulos, preços e descrições em `src/data/servirDirecaoCatalogo.json`.

A lanterna custa **R$ 89,99**, preço final confirmado pelo proprietário;
não existe desconto anterior informado. As grafias Kapbom e Lehmox foram
conferidas nas embalagens. Originais não são modificados. As fotos novas
têm versões WebP de até 960 px e miniaturas de até 480 px, sem cortes.

### Importação do PDF de 23/10/2026

O PDF da pasta `servir com direção` trouxe 20 ofertas adicionais. Para
reimportar esse lote, execute `scripts/importar-adicionais-servir-pdf.py` com
Python, pypdf e Pillow. O script tem o mapeamento de páginas e valores revisados;
não tenta adivinhar preços. Reexecutá-lo atualiza somente os registros desse
lote, identificados por `importKey`, sem duplicar produtos nem substituir as
20 ofertas originais. Preserve alterações manuais desses novos registros antes
de reimportar. As fotos originais do PDF são extraídas e convertidas em WebP.

Os textos das páginas 71 e 73 terminavam com frases incompletas no arquivo de
origem; apenas esses fragmentos finais foram omitidos, sem inventar informação.
O visual preto e dourado e o carregamento de seis itens por vez permanecem iguais.

O componente fica em `src/components/Campanha.jsx`, e o visual em
`src/components/campanha.css`. Os comentários explicam os filtros, o guia,
a paginação e o modal. Não é necessário editar esses arquivos para trocar legenda.

O importador `scripts/importar-servir-direcao.py` permite reconstruir catálogo e
WebP a partir do Word (Python com Pillow). Ele não modifica a origem; porém,
reexecutá-lo substitui o JSON gerado, então preserve edições manuais antes disso.

Antes de publicar, execute `node scripts/verificar-catalogo-servir.mjs` e
`npm run build -- --configLoader runner`. A marca leve do cabeçalho fica em
`public/marca/logo-bussola.webp`, independente das pastas de campanha.

Conferências desta importação: Ella Única/Radiance por **R$ 149,90**, confirmado
pelo proprietário; legenda Wepink duplicada no Word consolidada em uma oferta.

## Arquivos principais

- `saoJoaoCatalogo.json`: produtos exibidos na aba **São João**.
- `oportunidadesCatalogo.json`: produtos exibidos na aba **Oportunidades**.
- `diaDosPaisCatalogo.json`: produtos exibidos na campanha **Dia dos Pais**.
- `agostoDirecaoCatalogo.json`: arquivo legado da campanha Agosto com Direção.
- `condicoesEspeciaisCatalogo.json`: produtos em condição especial exibidos
  logo no começo da landing page.
- `mesClienteCatalogo.json`: arquivo legado da campanha **Mês do Cliente**.
- `rotaAlegriaCatalogo.json`: arquivo preservado da campanha **Rota da Alegria**.
- `professoresCatalogo.json`: oito presentes do **Dia dos Professores**,
  exibidos antes dos produtos da Rota da Alegria, sem substituir os kids.

## Como alterar uma legenda

1. Abra o arquivo do catálogo desejado no Visual Studio Code.
2. Procure pelo nome atual do produto com `Ctrl + F`.
3. Altere somente o conteúdo depois de `title`, `price`, `alt` ou
   `summary` ou `description`, mantendo as aspas e a vírgula do JSON.
4. Salve o arquivo e confira a página local.

## Significado de cada campo

- `numero`: ordem do produto no catálogo.
- `title`: nome exibido no card e no modal.
- `price`: preço destacado no card.
- `oldPrice`: preço anterior, usado apenas quando a oferta tem comparação.
- `badge`: selo curto exibido nos produtos em condição especial.
- `category`: filtro ao qual o produto pertence.
- `profiles`: perfis da busca guiada em que o produto aparece primeiro.
- `image`: caminho da imagem dentro da pasta `public/campanhas`.
- `images`: lista de imagens quando uma mesma linha de produto tem mais de
  uma arte.
- `alt`: descrição curta da imagem para acessibilidade.
- `summary`: texto curto exibido no card do produto.
- `description`: legenda completa aberta pelo botão de detalhes.

As imagens de São João ficam em `public/campanhas/sao-joao`, as imagens da
aba Oportunidades ficam em `public/campanhas/oportunidades`, as imagens do Dia
dos Pais ficam em `public/campanhas/dia-dos-pais`, as imagens antigas do Mês
do Cliente ficam em `public/campanhas/mes-cliente` e a campanha atual fica em
`public/campanhas/rota-da-alegria`.

## Perfis do Dia dos Pais

Use estes valores dentro de `profiles` para controlar a busca guiada:

- `classico`
- `vaidoso`
- `pratico`
- `moderno`
- `executivo`
- `simples`
- `aventureiro`
- `experiente`
- `pai-mae`
- `marido-pai`

## Campanha Rota da Alegria

O catálogo ativo da campanha fica em `rotaAlegriaCatalogo.json`.
As imagens ficam em `/public/campanhas/rota-da-alegria/`.
A logo da campanha fica em `/public/campanhas/rota-da-alegria/logo-rota-da-alegria.png`.
Para alterar título, preço, resumo, descrição, categoria ou opções do guia,
edite o JSON e mantenha os campos `profiles` alinhados com as opções de
"O que você procura?" em `Campanha.jsx`.

Perfis usados na busca guiada da Rota da Alegria:

- `professor`
- `crianca`
- `cheirinho`
- `presente-pronto`
- `cuidado`
- `diversao`
- `utilidade`
- `ate-100`

## Destaque Dia dos Professores

Para corrigir nomes, preços e legendas desta ação, edite
`src/data/professoresCatalogo.json`. Os itens antigos continuam intactos em
`rotaAlegriaCatalogo.json`. O componente combina os dois arquivos, priorizando
professores na listagem inicial e permitindo selecionar o filtro **Kids**.

As fotos otimizadas e a logo com transparência ficam em
`public/campanhas/rota-da-alegria/professores/`. O PNG original continua na pasta
`rota da alegria`; a página carrega uma versão WebP mais leve.

- `colecao: "professores"` coloca o produto no filtro **Para professores**.
- `profiles: ["professor", ...]` inclui o produto na busca guiada por professor.
- Os números 50 a 57 são identificadores únicos; não reutilize os números dos
  49 itens anteriores.
- O Word recebido reutiliza a mesma imagem no **Combo elegante e marcante** e
  na **Cestinha Body Splash + Loção Hidratante**. A associação foi preservada;
  para trocar a foto de uma oferta, altere somente o campo `image` desse item.

## Layout simplificado da Rota da Alegria

- `src/components/Campanha.jsx`: tela atual, coleções Professores/Kids/Todos,
  busca pelo nome, seletor de perfil, paginação e janela de descrição completa.
- `src/components/campanha.css`: estilos isolados da tela atual. A logo principal
  fica em `public/campanhas/rota-da-alegria/logo-rota-alegria.webp`.
- Os cards mostram foto, título e preço. Os campos `summary` e `description`
  continuam nos JSONs; `description` aparece na janela de detalhes.
- A escolha de perfil coloca as sugestões compatíveis primeiro no catálogo
  completo. As coleções Professores e Kids mostram somente o público escolhido.
- `CampanhaLegado.jsx` e `campanha-legado.css`: versão anterior e código do Clube
  preservados para consulta. Esses arquivos não são carregados na página atual.
## Novos presentes de Natal

**Para trocar os novos nomes, legendas e precos, edite `natalCatalogo.json`.**
Os 55 registros de `servirDirecaoCatalogo.json` nao foram regravados. O modulo
`catalogoAtual.mjs` combina os dois arquivos: 128 ofertas, sendo 73 de Natal.

- `collection`: `presentes-natal` (25 cestas/boxes), `preco-99` (8 kits),
  `arabes-197` (4 selecoes) ou `kits-prontos` (36 estojos).
- Kits prontos usam o texto da arte e o preco escrito abaixo dela no Word.
  Codigos foram omitidos. Fotos mostram somente a area do produto; originais
  continuam no Word. `illustrative` exibe o aviso na janela de detalhes.
- Os oito precos antes pendentes foram confirmados pela loja e os boxes estao
  incluidos com IDs 121 a 128, sem renumerar os 120 produtos anteriores.
  `natal-pendencias.md` agora registra os valores confirmados. VF Golden leva
  **Body Cream**, confirmado pela loja conforme a foto, nao Body Splash.
  O Kiss Me Cabernet repetido no Word continua cadastrado apenas uma vez.
- `DestaquesNatal.jsx` abre com os 36 kits prontos e depois apresenta as
  oportunidades e duas faixas de preco unico. O atalho "Ver todos os 36 kits"
  seleciona a colecao no catalogo e limpa busca, categoria e perfil anteriores.
  A abertura da campanha leva diretamente a essa primeira secao.
- `catalogoAtual.mjs` mantem os 73 produtos de Natal antes dos 55 antigos,
  com os oito boxes recem-confirmados em primeiro lugar (`importBatch`).
  `compararNovidades` preserva essa prioridade mesmo com uma curadoria antiga.
  O guia de perfil tem prioridade sobre a recencia: entre opcoes do mesmo
  perfil, as novas aparecem primeiro. Nenhum produto e removido ou duplicado.
  A selecao de oportunidades fica em `catalogoAtual.mjs`; precos sempre vem
  do cadastro, sem duplicacao. Pix/especie aplica-se somente aos kits da faixa
  R$ 99,99 e aos fones que ja tinham essa condicao. Arabes sao R$ 197,99 cada.
- `CarrosselOfertas.jsx` avanca um item a cada 5,5 segundos e volta ao inicio.
  Pausa com toque, foco, mouse, modal aberto, aba oculta, fora da tela ou modo
  de movimento reduzido. Ha botoes de pausa/retomada e navegacao manual.
- `carrossel-ofertas.css` isola o layout da regra global de padding de `section`.
  Fotos usam `object-fit: contain`; nao recortar produtos em telas pequenas.
- Imagens WebP maior e miniatura: `public/campanhas/aniversario-natal/produtos/`.
- Importador do lote: `scripts/importar-produtos-natal.py`. Ele reconstroi apenas
  `natalCatalogo.json`; nao execute apos corrigir o JSON sem revisar suas edicoes.
  A opcao `--somente-confirmados` apenas acrescenta os oito boxes; reexecutar
  nao duplica nem substitui os registros existentes. Os valores desses boxes
  foram confirmados na conversa e substituem os campos vazios do Word.

Verificacao: `node scripts/verificar-natal.mjs`,
`node scripts/verificar-catalogo-servir.mjs` e `npm run build -- --configLoader runner`.

