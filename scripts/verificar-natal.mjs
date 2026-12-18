// Confere o novo lote sem regravar catalogos ou depender do navegador.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compararNovidades, kitsProntos, produtos } from "../src/data/catalogoAtual.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ler = (name) => JSON.parse(readFileSync(path.join(root, "src/data", name), "utf8"));
const antigos = ler("servirDirecaoCatalogo.json");
const natal = ler("natalCatalogo.json");
assert.equal(antigos.length, 55, "Nao remover os produtos anteriores");
assert.equal(natal.length, 65, "Lote esperado: 73 imagens menos 8 ofertas sem preco");
const todos = [...antigos, ...natal];
assert.equal(new Set(todos.map((p) => p.numero)).size, 120);
assert.equal(new Set(natal.map((p) => p.importKey)).size, 65);
const faltantes = [59, 19, 51, 45, 31, 41, 52, 47];
for (const p of natal) {
  assert.ok(Number.isSafeInteger(p.priceValue) && p.priceValue > 0);
  assert.equal(p.price, `R$ ${Math.floor(p.priceValue / 100)},${String(p.priceValue % 100).padStart(2, "0")}`);
  assert.ok(p.title && p.description && p.brand && p.priceNote && p.profiles.length);
  assert.ok(!/c[oó]digo|\b\d{5}\b|\uFFFD|Black Friday/iu.test(p.description));
  assert.ok(!faltantes.some((id) => p.sourceImage === `image${id}.jpg`), `Kit sem preco entrou: ${p.title}`);
  for (const image of [p.image, p.thumbnail]) assert.ok(existsSync(path.join(root, "public", image)), image);
}
for (const [colecao, quantidade, valor] of [["preco-99", 8, 9999], ["arabes-197", 4, 19799]]) {
  const lista = natal.filter((p) => p.collection === colecao);
  assert.equal(lista.length, quantidade);
  assert.ok(lista.every((p) => p.priceValue === valor));
  assert.ok(lista.every((p) => colecao === "preco-99" ? p.priceNote.includes("Pix ou em espécie") : p.priceNote === "cada"));
}
const kits = natal.filter((p) => p.collection === "kits-prontos");
assert.equal(kits.length, 36);
assert.ok(kits.every((p) => p.illustrative && p.priceNote === "o kit"));
// Testa os exports reais da vitrine: todo o lote novo antes do catalogo antigo.
// Mesmo recebendo a ordem inversa, o comparador mantem as 65 novidades primeiro.
assert.deepEqual(produtos.slice(0, 65).map((p) => p.numero), natal.map((p) => p.numero));
assert.deepEqual(kitsProntos.map((p) => p.numero), kits.map((p) => p.numero));
const novosIds = new Set(natal.map((p) => p.numero));
const priorizados = [...antigos, ...natal].sort(compararNovidades);
assert.ok(priorizados.slice(0, 65).every((p) => novosIds.has(p.numero)));
assert.ok(priorizados.slice(65).every((p) => !novosIds.has(p.numero)));
assert.equal(new Set(priorizados.map((p) => p.numero)).size, 120);
assert.equal(natal.filter((p) => p.sourceImage === "image11.png").length, 1);
assert.equal(natal.find((p) => p.sourceImage === "image67.png").priceValue, 38699);
assert.equal(natal.find((p) => p.sourceImage === "image28.png").priceValue, 6999);
assert.equal(natal.find((p) => p.sourceImage === "image73.png").priceValue, 16999);
console.log("OK: 120 ofertas preservadas, 65 novidades primeiro, 36 kits prontos e precos conferidos.");
