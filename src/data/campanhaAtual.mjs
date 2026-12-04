// Ponto unico para trocar data, nome e selecao da campanha, sem mexer no layout.
// O fuso explicito impede que o aniversario mude de horario em outro aparelho.
export const CAMPANHA = Object.freeze({
  nome: "Aniversário & Natal Bússola",
  inicioAniversario: "2026-12-12T00:00:00-03:00",
  fimAniversario: "2026-12-13T00:00:00-03:00",
  selecaoPresentes: [55, 34, 24, 41, 43, 46, 15, 16, 29, 35, 40],
});

// Funcao pura: os testes podem passar qualquer instante sem alterar o relogio.
// Depois do dia 12 o contador sai de cena; nunca ha tempo negativo ou reinicio.
export function calcularContagem(agora = Date.now()) {
  const inicio = Date.parse(CAMPANHA.inicioAniversario);
  const fim = Date.parse(CAMPANHA.fimAniversario);
  const fase = agora < inicio ? "contagem" : agora < fim ? "aniversario" : "natal";
  const total = Math.max(0, Math.ceil((inicio - agora) / 1000));
  return {
    fase,
    dias: Math.floor(total / 86400),
    horas: Math.floor((total % 86400) / 3600),
    minutos: Math.floor((total % 3600) / 60),
    segundos: total % 60,
  };
}
