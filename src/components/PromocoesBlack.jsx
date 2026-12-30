import { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaExpand } from "react-icons/fa";
import ofertas from "../data/blackPromocoes.json";
import produtos from "../data/servirDirecaoCatalogo.json";
import "./promocoes-black.css";

// As artes apenas apontam para o cadastro existente. Preco, unidade e detalhes
// vem do mesmo JSON dos cards, evitando duas fontes de manutencao.
const promocoes = ofertas.map((oferta) => ({
  ...oferta,
  produto: produtos.find((produto) => produto.numero === oferta.produtoId),
}));

export default function PromocoesBlack({ onAbrirProduto }) {
  const trilha = useRef(null);
  const [limites, setLimites] = useState({ inicio: true, fim: false });

  function atualizarLimites() {
    const element = trilha.current;
    if (!element) return;
    const inicio = element.scrollLeft <= 2;
    const fim = element.scrollLeft + element.clientWidth >= element.scrollWidth - 2;
    setLimites((atual) => atual.inicio === inicio && atual.fim === fim ? atual : { inicio, fim });
  }

  // ResizeObserver recalcula os limites ao girar o celular ou redimensionar
  // a janela. Nao ha timer: a leitura e o gesto de arrastar nao sao interrompidos.
  useEffect(() => {
    const observer = new ResizeObserver(atualizarLimites);
    observer.observe(trilha.current);
    return () => observer.disconnect();
  }, []);

  function mover(direcao) {
    const element = trilha.current;
    const cartaz = element.firstElementChild;
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({
      left: direcao * (cartaz.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <section className="black-promocoes" aria-labelledby="black-promocoes-titulo" aria-roledescription="carrossel">
      <div className="black-promocoes-heading">
        <div>
          <span className="black-promocoes-eyebrow">SELEÇÃO BLACK</span>
          <h3 id="black-promocoes-titulo">Sua próxima boa escolha.</h3>
        </div>
        <div className="black-promocoes-nav">
          <button type="button" aria-label="Promoções anteriores" title="Promoções anteriores"
            aria-controls="black-promocoes-trilha" disabled={limites.inicio} onClick={() => mover(-1)}>
            <FaChevronLeft aria-hidden="true" />
          </button>
          <button type="button" aria-label="Próximas promoções" title="Próximas promoções"
            aria-controls="black-promocoes-trilha" disabled={limites.fim} onClick={() => mover(1)}>
            <FaChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
      {/* Rolagem nativa com snap: funciona por toque, trackpad, teclado e botoes.
          A proxima arte fica parcialmente visivel no celular para indicar continuidade. */}
      <ul id="black-promocoes-trilha" className="black-promocoes-trilha" ref={trilha}
        aria-label="Ofertas Black Friday" tabIndex={0} onScroll={atualizarLimites}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            mover(event.key === "ArrowRight" ? 1 : -1);
          }
        }}>
        {promocoes.map(({ produto, image, width, height }, index) => (
          <li key={produto.numero} aria-label={`${index + 1} de ${promocoes.length}`}>
            <button type="button" className="black-promocao-abrir"
              aria-label={`Ver promoção de ${produto.title}`} onClick={() => onAbrirProduto(produto)}>
              <img src={image} alt={`Oferta Black Friday: ${produto.title}, ${produto.price} ${produto.priceNote}`}
                width={width} height={height} loading="lazy" decoding="async" />
              <span className="black-promocao-info">
                <span>{produto.title}</span>
                <span className="black-promocao-preco">
                  <strong>{produto.price}</strong><small>{produto.priceNote}</small>
                  <FaExpand aria-hidden="true" />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
