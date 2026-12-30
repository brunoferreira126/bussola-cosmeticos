import { FaGift, FaThLarge } from "react-icons/fa";
import { CAMPANHA } from "../data/campanhaAtual.mjs";
import IntroducaoVirada from "./IntroducaoVirada";
import "./celebracao.css";

// Nome historico mantido para nao quebrar importacoes. Texto HTML independente
// da arte: continua legivel e acessivel em todos os tamanhos de tela.
export default function AberturaCelebracao() {
  return (
    <>
      <IntroducaoVirada />
      <div className="celebracao-hero" aria-labelledby="celebracao-titulo">
        <picture className="celebracao-arte">
          <source media="(max-width: 1000px)" srcSet="/campanhas/rota-da-virada/abertura-mobile.webp" width="960" height="640" />
          <img src="/campanhas/rota-da-virada/abertura.webp" alt="" width="1672" height="941" fetchPriority="high" decoding="async" />
        </picture>
        <div className="celebracao-conteudo">
          <p className="celebracao-assinatura">BÚSSOLA COSMÉTICOS & ACESSÓRIOS</p>
          <h1 id="celebracao-titulo" tabIndex={-1}><span>Rota da</span> <strong>Virada</strong></h1>
          <p className="celebracao-anos" aria-label={`De ${CAMPANHA.anoOrigem} para ${CAMPANHA.anoDestino}`}>
            {CAMPANHA.anoOrigem}<span aria-hidden="true">→</span>{CAMPANHA.anoDestino}
          </p>
          <p className="celebracao-convite">Um novo ano.<br /><strong>A sua melhor direção.</strong></p>
          <p className="celebracao-subtitulo">Estilo, autoestima e confiança para os seus próximos passos.</p>
          <div className="celebracao-acoes">
            <a className="celebracao-cta" href="#presentes-prontos-natal"><FaGift aria-hidden="true" /> Escolher meu presente</a>
            <a className="celebracao-catalogo" href="#catalogo-celebracao"><FaThLarge aria-hidden="true" /> Ver todas as ofertas</a>
          </div>
        </div>
      </div>
      <div className="celebracao-faixa"><span>Novos caminhos. Boas escolhas.</span><strong>Você na direção certa.</strong></div>
    </>
  );
}
