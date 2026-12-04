// Execute: node scripts/verificar-contagem-aniversario.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CAMPANHA, calcularContagem } from "../src/data/campanhaAtual.mjs";

const inicio = Date.parse(CAMPANHA.inicioAniversario);
const fim = Date.parse(CAMPANHA.fimAniversario);
assert.equal(inicio, Date.parse("2026-12-12T03:00:00Z"), "Aniversario no fuso de Brasilia");
assert.deepEqual(calcularContagem(inicio - 90061000), { fase: "contagem", dias: 1, horas: 1, minutos: 1, segundos: 1 });
assert.deepEqual(calcularContagem(inicio - 1), { fase: "contagem", dias: 0, horas: 0, minutos: 0, segundos: 1 });
assert.equal(calcularContagem(inicio).fase, "aniversario");
assert.equal(calcularContagem(fim - 1).fase, "aniversario");
assert.deepEqual(calcularContagem(fim), { fase: "natal", dias: 0, horas: 0, minutos: 0, segundos: 0 });
assert.deepEqual(calcularContagem(fim + 365 * 86400000), { fase: "natal", dias: 0, horas: 0, minutos: 0, segundos: 0 });

const produtos = JSON.parse(readFileSync(new URL("../src/data/servirDirecaoCatalogo.json", import.meta.url), "utf8"));
assert.equal(new Set(CAMPANHA.selecaoPresentes).size, CAMPANHA.selecaoPresentes.length);
for (const id of CAMPANHA.selecaoPresentes) assert.ok(produtos.some((produto) => produto.numero === id), `Presente ausente: ${id}`);
for (const produto of produtos) assert.doesNotMatch([produto.summary, produto.description, produto.alt].join(" "), /black friday|black bússola|nossa black/iu);
console.log("OK: fuso, dias/horas/minutos/segundos, virada do dia 12, encerramento e selecao de presentes.");
