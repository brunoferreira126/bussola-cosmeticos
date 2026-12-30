import { useCallback, useEffect, useRef, useState } from "react";
import { FaTimes } from "react-icons/fa";
import { CAMPANHA, deveExibirAbertura } from "../data/campanhaAtual.mjs";

const FOGOS = [
  { x: "17%", y: "28%", atraso: "100ms", tamanho: "170px" },
  { x: "81%", y: "22%", atraso: "750ms", tamanho: "210px" },
  { x: "24%", y: "76%", atraso: "1300ms", tamanho: "140px" },
  { x: "76%", y: "72%", atraso: "1900ms", tamanho: "180px" },
];
const RAIOS = Array.from({ length: 18 }, (_, i) => i * 20);

function aberturaInicial() {
  let jaExibida = false;
  // Navegacao privada pode bloquear storage. A pagina deve continuar abrindo.
  try { jaExibida = sessionStorage.getItem(CAMPANHA.chaveAbertura) === "1"; } catch { /* Sem persistencia nesta sessao. */ }
  return deveExibirAbertura({
    jaExibida,
    movimentoReduzido: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    ancora: window.location.hash,
  });
}

export default function IntroducaoVirada() {
  const [aberta, setAberta] = useState(aberturaInicial);
  const dialogRef = useRef(null);
  const concluir = useCallback(() => {
    try { sessionStorage.setItem(CAMPANHA.chaveAbertura, "1"); } catch { /* Storage opcional. */ }
    setAberta(false);
  }, []);

  useEffect(() => {
    if (!aberta) return;
    const dialog = dialogRef.current;
    const focoAnterior = document.activeElement;
    const overflowAnterior = document.body.style.overflow;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    dialog.showModal();
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(concluir, CAMPANHA.aberturaMs);
    const aoOcultar = () => { if (document.hidden) concluir(); };
    const aoReduzirMovimento = () => { if (media.matches) concluir(); };
    document.addEventListener("visibilitychange", aoOcultar);
    media.addEventListener("change", aoReduzirMovimento);
    return () => {
      // Timers, listeners, scroll e foco sao restaurados tambem no StrictMode.
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", aoOcultar);
      media.removeEventListener("change", aoReduzirMovimento);
      dialog.close();
      document.body.style.overflow = overflowAnterior;
      const destino = focoAnterior === document.body
        ? document.getElementById("celebracao-titulo") : focoAnterior;
      destino?.focus({ preventScroll: true });
    };
  }, [aberta, concluir]);

  if (!aberta) return null;
  return (
    <dialog ref={dialogRef} className="virada-intro" aria-labelledby="virada-boas-vindas"
      onCancel={(event) => { event.preventDefault(); concluir(); }}>
      <div className="virada-fogos" aria-hidden="true">
        {FOGOS.map(({ x, y, atraso, tamanho }, i) => (
          <div className="virada-fogo" key={i} style={{ "--x": x, "--y": y, "--atraso": atraso, "--tamanho": tamanho }}>
            {RAIOS.map((angulo) => <i key={angulo} style={{ "--angulo": `${angulo}deg` }} />)}
          </div>
        ))}
      </div>
      <button className="virada-pular" type="button" onClick={concluir} autoFocus>
        Pular abertura <FaTimes aria-hidden="true" />
      </button>
      <div className="virada-intro-conteudo">
        <p>BÚSSOLA APRESENTA</p>
        <h2 id="virada-boas-vindas">Rota da Virada</h2>
        <span className="servir-sr-only">Bem-vindo à virada de 2026 para 2027.</span>
        <div className="virada-intro-ano" aria-hidden="true">
          <span>202</span><span className="virada-digito"><span>6</span><span>7</span></span>
        </div>
        <p className="virada-intro-convite">Novos caminhos. Boas escolhas.</p>
      </div>
    </dialog>
  );
}
