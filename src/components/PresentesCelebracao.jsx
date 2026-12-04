import { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaExpand } from "react-icons/fa";
import produtos from "../data/servirDirecaoCatalogo.json";
import { CAMPANHA } from "../data/campanhaAtual.mjs";
import "./presentes-celebracao.css";

// Mesmas ofertas, agora com suas fotos reais no lugar dos posters antigos.
// O preco vem do catalogo; nao ha outra copia de valores para atualizar.
const selecao = CAMPANHA.selecaoPresentes.map((id) => produtos.find((item) => item.numero === id));

export default function PresentesCelebracao({ onAbrirProduto }) {
  const trilha = useRef(null);
  const [limites, setLimites] = useState({ inicio: true, fim: false });

  function atualizarLimites() {
    const element = trilha.current;
    if (!element) return;
    const inicio = element.scrollLeft <= 2;
    const fim = element.scrollLeft + element.clientWidth >= element.scrollWidth - 2;
    setLimites((atual) => atual.inicio === inicio && atual.fim === fim ? atual : { inicio, fim });
  }

  useEffect(() => {
    const observer = new ResizeObserver(atualizarLimites);
    observer.observe(trilha.current);
    return () => observer.disconnect();
  }, []);

  function mover(direcao) {
    const element = trilha.current;
    const passo = element.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(element).columnGap) || 0);
    element.scrollBy({ left: direcao * passo,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <section className="presentes-celebracao" aria-labelledby="presentes-titulo" aria-roledescription="carrossel">
      <div className="presentes-heading">
        <div><span>ANIVERSÁRIO & NATAL</span><h3 id="presentes-titulo">Presentes que aproximam.</h3></div>
        <span className="presentes-enfeite" aria-hidden="true" />
        <div className="presentes-nav">
          <button type="button" title="Presentes anteriores" aria-label="Presentes anteriores" aria-controls="presentes-trilha"
            disabled={limites.inicio} onClick={() => mover(-1)}><FaChevronLeft aria-hidden="true" /></button>
          <button type="button" title="Próximos presentes" aria-label="Próximos presentes" aria-controls="presentes-trilha"
            disabled={limites.fim} onClick={() => mover(1)}><FaChevronRight aria-hidden="true" /></button>
        </div>
      </div>
      {/* Snap nativo e uma proxima oferta parcialmente visivel convidam a seguir.
          Sem timer: o cliente controla a leitura por toque, teclado ou botoes. */}
      <ul className="presentes-trilha" id="presentes-trilha" aria-label="Seleção de presentes" tabIndex={0} ref={trilha}
        onScroll={atualizarLimites} onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (["ArrowRight", "ArrowLeft"].includes(event.key)) {
            event.preventDefault(); mover(event.key === "ArrowRight" ? 1 : -1);
          }
        }}>
        {selecao.map((produto, index) => (
          <li key={produto.numero} aria-label={`${index + 1} de ${selecao.length}`}>
            <button className="presente-abrir" type="button" aria-label={`Ver presente: ${produto.title}`} onClick={() => onAbrirProduto(produto)}>
              <span className="presente-imagem">
                <img src={produto.thumbnail || produto.image} alt={produto.alt} width={produto.width} height={produto.height} loading="lazy" decoding="async" />
                <span className="presente-ampliar"><FaExpand aria-hidden="true" /></span>
              </span>
              <span className="presente-info">
                <span className="presente-marca">{produto.brand}</span>
                <span className="presente-nome">{produto.title}</span>
                <span className="presente-preco"><strong>{produto.price}</strong><small>{produto.priceNote}</small></span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
