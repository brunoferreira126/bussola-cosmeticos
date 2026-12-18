import { useEffect, useState } from "react";
import { FaCalendarAlt, FaGift } from "react-icons/fa";
import { calcularContagem } from "../data/campanhaAtual.mjs";
import "./celebracao.css";

const UNIDADES = [["dias", "dias"], ["horas", "horas"], ["minutos", "min"], ["segundos", "seg"]];

function ContagemAniversario() {
  const [tempo, setTempo] = useState(() => calcularContagem());

  useEffect(() => {
    if (tempo.fase === "natal") return;
    let intervalo;
    function sincronizar() {
      window.clearInterval(intervalo);
      // Pausa em abas ocultas e recalcula pelo relogio real quando voltam.
      // Isso evita deriva de segundos e trabalho desnecessario em celulares.
      if (document.visibilityState === "visible") {
        setTempo(calcularContagem());
        intervalo = window.setInterval(() => setTempo(calcularContagem()), 1000);
      }
    }
    document.addEventListener("visibilitychange", sincronizar);
    sincronizar();
    return () => {
      window.clearInterval(intervalo);
      document.removeEventListener("visibilitychange", sincronizar);
    };
  }, [tempo.fase]);

  if (tempo.fase !== "contagem") {
    return (
      <div className="celebracao-chegou" role="status">
        <strong>{tempo.fase === "aniversario" ? "É hoje. Vamos celebrar!" : "O Natal continua por aqui."}</strong>
        <span>{tempo.fase === "aniversario" ? "12 de dezembro. Um ano de Bússola com você." : "Escolhas especiais para quem faz parte da sua história."}</span>
      </div>
    );
  }

  return (
    <div className="celebracao-contagem">
      <p>Nosso encontro tem dia marcado.</p>
      {/* Sem aria-live por segundo: leitores de tela nao sao interrompidos.
          Numeros tabulares e espacos fixos evitam saltos a cada atualizacao. */}
      <div className="celebracao-relogio" role="timer" aria-live="off"
        aria-label={`Faltam ${tempo.dias} dias, ${tempo.horas} horas, ${tempo.minutos} minutos e ${tempo.segundos} segundos para o aniversário.`}>
        {UNIDADES.map(([campo, label]) => (
          <div className="celebracao-unidade" key={campo}>
            <span className="celebracao-numero" key={tempo[campo]}>{String(tempo[campo]).padStart(2, "0")}</span>
            <span className="celebracao-unidade-label">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AberturaCelebracao() {
  return (
    <div className="celebracao-hero" aria-labelledby="celebracao-titulo">
      {/* Arte em largura livre, sem moldura. Fotos reais permanecem no catalogo. */}
      <picture className="celebracao-arte">
        <source media="(max-width: 640px)" srcSet="/campanhas/aniversario-natal/celebracao-mobile.webp" />
        <img src="/campanhas/aniversario-natal/celebracao.webp" alt="" width="1440" height="960" fetchPriority="high" decoding="async" />
      </picture>
      <div className="celebracao-conteudo">
        <div className="celebracao-cabecalho">
          <span className="celebracao-data"><FaCalendarAlt aria-hidden="true" /> 12 DE DEZEMBRO</span>
          <h1 id="celebracao-titulo">Aniversário <strong>Bússola</strong></h1>
        </div>
        <p className="celebracao-convite">Um ano com você.<br /> Um Natal para presentear.</p>
        <ContagemAniversario />
        <a className="celebracao-cta" href="#presentes-prontos-natal"><FaGift aria-hidden="true" /> Escolher meu presente</a>
      </div>
      {/* Adorno tem espaco proprio, sem cobrir o contador ou o botao. */}
      <div className="celebracao-guirlanda" aria-hidden="true" />
    </div>
  );
}
