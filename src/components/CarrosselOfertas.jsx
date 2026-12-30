import { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaExpand, FaPause, FaPlay } from "react-icons/fa";
import "./carrossel-ofertas.css";

// O mesmo controle atende kits, oportunidades e as faixas de preco unico.
// O movimento e progressivo (um produto por vez); as fotos nunca sao cortadas.
export default function CarrosselOfertas({ id, titulo, chamada, condicao, produtos, onAbrirProduto, onVerTodos, verTodosLabel = "Ver catálogo completo", suspenso = false, tom = "verde" }) {
  const trilha = useRef(null);
  const secao = useRef(null);
  const [indice, setIndice] = useState(0);
  const [pausaManual, setPausaManual] = useState(false);
  const [hover, setHover] = useState(false);
  const [foco, setFoco] = useState(false);
  const [visivel, setVisivel] = useState(false);
  const [abaVisivel, setAbaVisivel] = useState(() => !document.hidden);
  const [movimentoReduzido, setMovimentoReduzido] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const pausado = pausaManual || hover || foco || suspenso || movimentoReduzido || !visivel || !abaVisivel;

  function medirPasso() {
    const element = trilha.current;
    return element?.firstElementChild
      ? element.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(element).columnGap) || 0)
      : 0;
  }

  function atualizarIndice() {
    const passo = medirPasso();
    if (passo) setIndice(Math.round(trilha.current.scrollLeft / passo));
  }

  function mover(direcao) {
    const element = trilha.current;
    if (!element) return;
    // No fim, volta ao inicio; a posicao vertical da pagina nunca muda.
    const noFim = element.scrollLeft + element.clientWidth >= element.scrollWidth - 4;
    const noInicio = element.scrollLeft <= 4;
    const left = direcao > 0 && noFim ? 0 : direcao < 0 && noInicio
      ? element.scrollWidth - element.clientWidth
      : element.scrollLeft + direcao * medirPasso();
    element.scrollTo({ left, behavior: movimentoReduzido ? "instant" : "smooth" });
  }

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisivel(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(secao.current);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const atualizarPreferencia = () => setMovimentoReduzido(media.matches);
    const atualizarAba = () => setAbaVisivel(!document.hidden);
    media.addEventListener("change", atualizarPreferencia);
    document.addEventListener("visibilitychange", atualizarAba);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", atualizarPreferencia);
      document.removeEventListener("visibilitychange", atualizarAba);
    };
  }, []);

  useEffect(() => {
    if (pausado || produtos.length < 2) return;
    const interval = window.setInterval(() => {
      const element = trilha.current;
      if (!element?.firstElementChild) return;
      const passo = element.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(element).columnGap) || 0);
      const noFim = element.scrollLeft + element.clientWidth >= element.scrollWidth - 4;
      element.scrollTo({ left: noFim ? 0 : element.scrollLeft + passo, behavior: "smooth" });
    }, 5500);
    return () => window.clearInterval(interval);
  }, [pausado, produtos.length]);

  return (
    <section className={`natal-carrossel natal-carrossel--${tom}`} ref={secao} id={id}
      aria-labelledby={`${id}-titulo`} aria-roledescription="carrossel"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setFoco(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFoco(false); }}>
      <div className="natal-carrossel-heading">
        <div className="natal-carrossel-titulos"><span>{chamada}</span><h2 id={`${id}-titulo`}>{titulo}</h2>{condicao && <p>{condicao}</p>}</div>
        <div className="natal-carrossel-nav">
          <button type="button" onClick={() => setPausaManual((atual) => !atual)} aria-pressed={pausaManual}
            disabled={movimentoReduzido} aria-controls={`${id}-trilha`}
            title={movimentoReduzido ? "Movimento reduzido ativado no dispositivo" : pausaManual ? "Retomar apresentação automática" : "Pausar apresentação automática"}
            aria-label={pausaManual ? "Retomar apresentação automática" : "Pausar apresentação automática"}>
            {pausaManual || movimentoReduzido ? <FaPlay aria-hidden="true" /> : <FaPause aria-hidden="true" />}
          </button>
          <button type="button" onClick={() => mover(-1)} title="Produtos anteriores" aria-label="Produtos anteriores" aria-controls={`${id}-trilha`}><FaChevronLeft aria-hidden="true" /></button>
          <button type="button" onClick={() => mover(1)} title="Próximos produtos" aria-label="Próximos produtos" aria-controls={`${id}-trilha`}><FaChevronRight aria-hidden="true" /></button>
        </div>
      </div>
      {/* Toque pausa o automatico; a pessoa pode ler e escolher sem a foto fugir.
          Foco, mouse, modal, aba oculta e movimento reduzido tambem pausam. */}
      <ul className="natal-carrossel-trilha" id={`${id}-trilha`} ref={trilha} onScroll={atualizarIndice}
        onPointerDown={() => setPausaManual(true)} tabIndex={0} aria-label={titulo} aria-live="off"
        onKeyDown={(event) => {
          if (event.target === event.currentTarget && ["ArrowRight", "ArrowLeft"].includes(event.key)) {
            event.preventDefault(); mover(event.key === "ArrowRight" ? 1 : -1);
          }
        }}>
        {produtos.map((produto) => (
          <li key={produto.numero}>
            <button className="natal-oferta" type="button" onClick={() => onAbrirProduto(produto)} aria-label={`Ver detalhes de ${produto.title}, ${produto.price}, ${produto.priceNote}`}>
              <span className={`natal-oferta-foto${produto.illustrative ? " natal-oferta-foto--clara" : ""}`}>
                <img src={produto.thumbnail || produto.image} alt={produto.alt} width={produto.width} height={produto.height} loading="lazy" decoding="async" />
                <span className="natal-oferta-ampliar"><FaExpand aria-hidden="true" /></span>
              </span>
              <span className="natal-oferta-info"><span className="natal-oferta-marca">{produto.brand}</span><span className="natal-oferta-nome">{produto.title}</span>
                <span className="natal-oferta-valor">{produto.oldPrice && <s>{produto.oldPrice}</s>}<strong>{produto.price}</strong><small>{produto.priceNote}</small></span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="natal-carrossel-rodape"><span aria-hidden="true">{String(Math.min(indice + 1, produtos.length)).padStart(2, "0")} / {String(produtos.length).padStart(2, "0")}</span><a href="#catalogo-celebracao" onClick={onVerTodos}>{verTodosLabel}</a></div>
    </section>
  );
}
