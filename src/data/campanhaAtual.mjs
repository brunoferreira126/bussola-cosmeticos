// Identidade ativa. Os catalogos e suas condicoes comerciais nao sao regravados.
export const CAMPANHA = Object.freeze({
  nome: "Rota da Virada Bússola",
  anoOrigem: 2026,
  anoDestino: 2027,
  aberturaMs: 3400,
  chaveAbertura: "bussola:rota-da-virada:2027:v1",
  // Datas arquivadas para manter a funcao/testes da campanha anterior.
  inicioAniversario: "2026-12-12T00:00:00-03:00",
  fimAniversario: "2026-12-13T00:00:00-03:00",
  selecaoPresentes: [55, 34, 24, 41, 43, 46, 15, 16, 29, 35, 40],
});

// Apenas a redacao editorial muda na exibicao. Nomes, valores, unidades,
// composicao dos kits e arquivos JSON originais permanecem intactos.
export function textoDaCampanha(texto = "") {
  return texto
    .replace(/Neste aniversário e Natal/g, "Nesta Rota da Virada")
    .replace(/neste aniversário e Natal/g, "nesta Rota da Virada")
    .replace(/O Aniversário & Natal/g, "A Rota da Virada")
    .replace(/o aniversário da Bússola/g, "a Rota da Virada da Bússola")
    .replace(/de aniversário e Natal/g, "Rota da Virada")
    .replace(/ANIVERSÁRIO & NATAL/g, "ROTA DA VIRADA")
    .replace(/Aniversário & Natal/g, "Rota da Virada");
}

// Links diretos ao produto/catalogo nao devem esperar por uma vinheta.
export function deveExibirAbertura({ movimentoReduzido, jaExibida, ancora = "" }) {
  return !movimentoReduzido && !jaExibida && (!ancora || ancora === "#campanha");
}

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
