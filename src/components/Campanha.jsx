import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  FaChevronDown,
  FaCompass,
  FaExpand,
  FaGift,
  FaHeadphones,
  FaSearch,
  FaTimes,
  FaUndo,
  FaSprayCan,
  FaThLarge,
  FaTint,
  FaWhatsapp,
} from "react-icons/fa";
import { COLECOES, compararNovidades, produtos } from "../data/catalogoAtual.mjs";
import AberturaCelebracao from "./AberturaCelebracao";
import DestaquesNatal from "./DestaquesNatal";
import { CAMPANHA, textoDaCampanha } from "../data/campanhaAtual.mjs";
import "./campanha.css";

// CAMPANHA ATIVA: ROTA DA VIRADA. Identidade e textos: campanhaAtual.mjs.
// Catalogo combinado: catalogoAtual.mjs; novos produtos: natalCatalogo.json.
// As 55 ofertas anteriores continuam intactas em servirDirecaoCatalogo.json.
// O nome historico do arquivo e os caminhos das fotos foram preservados.
// A vitrine usa categorias; os dados originais dos produtos nao sao alterados.
const WHATSAPP = "5585984241536";
const ITENS_POR_PAGINA = 6;
const CATEGORIAS = [
  { value: "todas", label: "Todas", icon: <FaThLarge aria-hidden="true" /> },
  { value: "perfume", label: "Perfumes", icon: <FaSprayCan aria-hidden="true" /> },
  { value: "body-splash", label: "Body Splash", icon: <FaTint aria-hidden="true" /> },
  { value: "kit", label: "Kits", icon: <FaGift aria-hidden="true" /> },
  { value: "acessorio", label: "Acessórios", icon: <FaHeadphones aria-hidden="true" /> },
];

// IDs do catalogo, na ordem da primeira vitrine. Nenhuma oferta e duplicada.
const DESTAQUES = new Map([95, 91, 73, 81, 56, 93, 55, 41, 21, 32, 34, 24, 43].map((id, ordem) => [id, ordem]));
const ordemDestaque = (item) => DESTAQUES.get(item.numero) ?? DESTAQUES.size;

const PERFIS = [
  { value: "perfume", label: "Perfumes e fragrâncias" },
  { value: "body-splash", label: "Body Splash" },
  { value: "presentear", label: "Um presente especial" },
  { value: "ate-100", label: "Opções até R$ 100" },
  { value: "condicao-especial", label: "Ofertas com desconto" },
  { value: "utilidade", label: "Acessórios e praticidade" },
];

function normalizarBusca(texto = "") {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function linkWhatsApp(produto) {
  const mensagem = `Olá! Vim pela campanha ${CAMPANHA.nome} e quero saber mais sobre ${produto.title} - ${produto.price}${produto.priceNote ? ` (${produto.priceNote})` : ""}.`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
}

export default function Campanha() {
  const [categoria, setCategoria] = useState("todas");
  const [colecao, setColecao] = useState("todas");
  const [busca, setBusca] = useState("");
  const [perfil, setPerfil] = useState("");
  const [limite, setLimite] = useState(ITENS_POR_PAGINA);
  const [produtoAberto, setProdutoAberto] = useState(null);
  const dialogRef = useRef(null);
  const origemDoFoco = useRef(null);

  // Categoria e busca filtram. O guia muda a prioridade sem ocultar ofertas.
  // Dentro de cada perfil, todas as novidades vem antes dos produtos antigos;
  // so depois a curadoria e a ordem do Word resolvem os empates.
  const resultados = useMemo(() => {
    const termo = normalizarBusca(busca.trim());
    return produtos
      .filter((item) =>
        (colecao === "todas" || item.collection === colecao) &&
        (categoria === "todas" || item.category === categoria) &&
        (!termo || normalizarBusca(
          [item.title, item.brand, textoDaCampanha(item.summary), textoDaCampanha(item.description)].join(" "),
        ).includes(termo)),
      )
      .sort((a, b) => {
        const prioridade = perfil
          ? Number(b.profiles.includes(perfil)) - Number(a.profiles.includes(perfil))
          : 0;
        return prioridade || compararNovidades(a, b) || ordemDestaque(a) - ordemDestaque(b);
      });
  }, [categoria, colecao, busca, perfil]);

  // O dialog nativo contem o foco e aceita Escape. O fundo nao rola enquanto
  // ele esta aberto; ao fechar, o foco e devolvido ao card que o abriu.
  useEffect(() => {
    if (!produtoAberto) return;
    const dialog = dialogRef.current;
    const overflowAnterior = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflowAnterior;
      origemDoFoco.current?.focus({ preventScroll: true });
    };
  }, [produtoAberto]);

  function mudarCategoria(value) {
    setCategoria(value);
    setLimite(ITENS_POR_PAGINA);
  }

  function limparFiltros() {
    setColecao("todas");
    setCategoria("todas");
    setBusca("");
    setPerfil("");
    setLimite(ITENS_POR_PAGINA);
  }

  function abrirProduto(produto) {
    origemDoFoco.current = document.activeElement;
    setProdutoAberto(produto);
  }

  function verKitsProntos() {
    // O atalho leva a colecao inteira, sem herdar busca/categoria incompatível.
    limparFiltros();
    setColecao("kits-prontos");
  }

  const visiveis = resultados.slice(0, limite);
  const tituloResultados = busca.trim()
    ? "Resultados da busca"
    : colecao !== "todas"
      ? COLECOES.find(({ value }) => value === colecao).label
    : categoria !== "todas"
      ? CATEGORIAS.find(({ value }) => value === categoria).label
      : perfil || limite > ITENS_POR_PAGINA
        ? "Todas as ofertas"
        : "Em destaque";

  return (
    <section className="servir-page" id="campanha">
      <AberturaCelebracao />
      <DestaquesNatal onAbrirProduto={abrirProduto} onVerKits={verKitsProntos} suspenso={Boolean(produtoAberto)} />

      <div className="servir-catalogo" id="catalogo-celebracao">
        {/* Links ja compartilhados continuam chegando ao mesmo catalogo. */}
        <span id="catalogo-rota-virada" className="servir-anchor" aria-hidden="true" />
        <span id="catalogo-black" className="servir-anchor" aria-hidden="true" />
        <span id="catalogo-aquecimento-black" className="servir-anchor" aria-hidden="true" />
        <span id="catalogo-servir-direcao" className="servir-anchor" aria-hidden="true" />
        <span
          id="catalogo-rota-alegria"
          className="servir-anchor"
          aria-hidden="true"
        />
        <div className="servir-vitrine-faixa">
          <div className="servir-conteudo servir-catalogo-heading">
            <div>
              <span className="servir-eyebrow">ROTA DA VIRADA</span>
              <h2>Seu próximo começo está aqui.</h2>
            </div>
            <span className="servir-campanha-label">
              <FaCompass aria-hidden="true" /> {produtos.length} ofertas
            </span>
          </div>
        </div>

        <div className="servir-conteudo servir-catalogo-corpo">
          {/* Colecoes do Word; escolher uma limpa a categoria para nao esconder
              os kits atras de um filtro anterior de perfumes ou acessorios. */}
          <div className="servir-colecoes" role="group" aria-label="Coleções de presentes">
            {COLECOES.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={colecao === value}
                onClick={() => { setColecao(value); setCategoria("todas"); setLimite(ITENS_POR_PAGINA); }}>
                {label}
              </button>
            ))}
          </div>
          <div
            className="servir-categorias"
            role="group"
            aria-label="Categorias de produtos"
          >
            {CATEGORIAS.map(({ value, label, icon }) => (
              <button
                type="button"
                key={value}
                aria-pressed={categoria === value}
                onClick={() => mudarCategoria(value)}
              >
                {icon}
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="servir-tools">
            <label className="servir-field">
              <FaSearch aria-hidden="true" />
              <span className="servir-sr-only">Buscar produto</span>
              <input
                type="search"
                placeholder="Buscar por nome ou marca"
                value={busca}
                onChange={(event) => {
                  setBusca(event.target.value);
                  setLimite(ITENS_POR_PAGINA);
                }}
              />
            </label>
            <div className="servir-guide">
              <label className="servir-field">
                <FaCompass aria-hidden="true" />
                <span className="servir-sr-only">O que você procura?</span>
                <select
                  value={perfil}
                  onChange={(event) => {
                    setPerfil(event.target.value);
                    setLimite(ITENS_POR_PAGINA);
                  }}
                >
                  <option value="">O que você procura?</option>
                  {PERFIS.map((opcao) => (
                    <option key={opcao.value} value={opcao.value}>
                      {opcao.label}
                    </option>
                  ))}
                </select>
              </label>
              {perfil && (
                <button
                  className="servir-clear"
                  type="button"
                  title="Limpar escolha"
                  aria-label="Limpar escolha"
                  onClick={() => {
                    setPerfil("");
                    setLimite(ITENS_POR_PAGINA);
                  }}
                >
                  <FaUndo aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="servir-resultados" aria-live="polite">
            <h3>{tituloResultados}</h3>
              {(colecao !== "todas" || categoria !== "todas" || busca.trim()) && (
                <span>
                  {resultados.length}{" "}
                  {resultados.length === 1 ? "opção" : "opções"}
                </span>
              )}
          </div>
          <div className="servir-grid">
            {visiveis.map((produto) => (
              <Fragment key={produto.numero}>
              <article className="servir-product" data-produto-id={produto.numero}>
                <button
                  type="button"
                  className={`servir-product-photo${produto.illustrative ? " servir-product-photo--clara" : ""}`}
                  aria-label={`Ver detalhes de ${produto.title}`}
                  onClick={() => abrirProduto(produto)}
                >
                  {produto.oldPriceValue > produto.priceValue && (
                    <span className="servir-discount">
                      {Math.floor(
                        (1 - produto.priceValue / produto.oldPriceValue) *
                          100,
                      )}
                      % OFF
                    </span>
                  )}
                  <img
                    src={produto.thumbnail || produto.image}
                    alt={produto.alt}
                    width={produto.width}
                    height={produto.height}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="servir-photo-action">
                    <FaExpand aria-hidden="true" />
                  </span>
                </button>
                <div className="servir-product-info">
                  <span className="servir-product-brand">
                    {produto.brand}
                  </span>
                  <h4>{produto.title}</h4>
                  <div className="servir-price-block">
                    <span className="servir-old-price">
                      {produto.oldPrice ? (
                        <>
                          <span className="servir-sr-only">De </span>
                          <s>{produto.oldPrice}</s>
                        </>
                      ) : (
                        "\u00a0"
                      )}
                    </span>
                    <div className="servir-price">
                      <strong>{produto.price}</strong>
                      {produto.priceNote && <span>{produto.priceNote}</span>}
                    </div>
                  </div>
                  <a
                    href={linkWhatsApp(produto)}
                    target="_blank"
                    rel="noreferrer"
                    className="servir-whatsapp"
                  >
                    <FaWhatsapp aria-hidden="true" /> Quero esse
                    <span className="servir-sr-only">: {produto.title}</span>
                  </a>
                  <button
                    type="button"
                    className="servir-details"
                    onClick={() => abrirProduto(produto)}
                  >
                    Ver detalhes
                    <span className="servir-sr-only">
                      {" "}
                      de {produto.title}
                    </span>
                    <FaExpand aria-hidden="true" />
                  </button>
                </div>
              </article>
              </Fragment>
            ))}
          </div>
          {resultados.length === 0 ? (
            <div className="servir-empty">
              <h3>Nenhum produto encontrado.</h3>
              <p>Tente outro nome ou consulte todas as ofertas.</p>
              <button type="button" onClick={limparFiltros}>
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="servir-more">
              <span>
                {visiveis.length} de {resultados.length} opções
              </span>
              {limite < resultados.length && (
                <button
                  type="button"
                  onClick={() =>
                    setLimite((atual) => atual + ITENS_POR_PAGINA)
                  }
                >
                  Ver mais ofertas
                  <FaChevronDown aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          {/* A historia da campanha fica acessivel sem atrasar a escolha. */}
          <details className="servir-manifesto">
            <summary>
              Novos caminhos com a Bússola.
              <FaChevronDown aria-hidden="true" />
            </summary>
            <div>
              <h3>Comece o novo ano na sua melhor direção.</h3>
              <p>
                A Rota da Virada reúne escolhas para começar 2027 com estilo,
                autoestima e confiança. Para renovar seu autocuidado, presentear
                ou levar mais praticidade para os seus próximos passos.
              </p>
              <p>
                Consulte as condições de cada produto e fale com nossa equipe
                pelo WhatsApp para confirmar a disponibilidade.
              </p>
            </div>
          </details>
        </div>
      </div>

      {/* A foto grande so carrega ao abrir. Texto completo com rolagem propria. */}
      {produtoAberto && (
        <dialog
          className="servir-dialog"
          ref={dialogRef}
          aria-labelledby="servir-produto-titulo"
          onCancel={() => setProdutoAberto(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setProdutoAberto(null);
          }}
        >
          <div className="servir-dialog-layout">
            <button
              type="button"
              className="servir-dialog-close"
              aria-label="Fechar detalhes"
              title="Fechar detalhes"
              onClick={() => setProdutoAberto(null)}
            >
              <FaTimes aria-hidden="true" />
            </button>
            <div className="servir-dialog-media">
              <img
                src={produtoAberto.image}
                alt={produtoAberto.alt}
                width={produtoAberto.width}
                height={produtoAberto.height}
              />
              <a
                href={produtoAberto.image}
                target="_blank"
                rel="noreferrer"
                aria-label="Ampliar foto original"
                title="Ampliar foto original"
              >
                <FaExpand aria-hidden="true" />
              </a>
            </div>
            <div className="servir-dialog-info">
              <span className="servir-product-brand">
                {produtoAberto.brand}
              </span>
              <h2 id="servir-produto-titulo">{produtoAberto.title}</h2>
              {produtoAberto.oldPrice && (
                <s className="servir-old-price">{produtoAberto.oldPrice}</s>
              )}
              <div className="servir-price">
                <strong>{produtoAberto.price}</strong>
                <span>{produtoAberto.priceNote}</span>
              </div>
              <p>{textoDaCampanha(produtoAberto.description)}</p>
              {produtoAberto.illustrative && <small className="servir-dialog-aviso">Imagem ilustrativa do kit. Consulte a disponibilidade com nossa equipe.</small>}
              <a
                href={linkWhatsApp(produtoAberto)}
                target="_blank"
                rel="noreferrer"
                className="servir-whatsapp"
              >
                <FaWhatsapp aria-hidden="true" /> Pedir pelo WhatsApp
              </a>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
