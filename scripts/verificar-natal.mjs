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
assert.equal(natal.length, 73, "Lote completo apos a confirmacao dos oito precos");
const todos = [...antigos, ...natal];
assert.equal(new Set(todos.map((p) => p.numero)).size, 128);
assert.equal(new Set(natal.map((p) => p.importKey)).size, 73);
const confirmados = [[59, 16799], [19, 19999], [51, 19999], [45, 23799], [31, 24999], [41, 26999], [52, 37999], [47, 29999]];
for (const p of natal) {
  assert.ok(Number.isSafeInteger(p.priceValue) && p.priceValue > 0);
  assert.equal(p.price, `R$ ${Math.floor(p.priceValue / 100)},${String(p.priceValue % 100).padStart(2, "0")}`);
  assert.ok(p.title && p.description && p.brand && p.priceNote && p.profiles.length);
  assert.ok(!/c[oó]digo|\b\d{5}\b|\uFFFD|Black Friday/iu.test(p.description));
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
// Os oito boxes recem-confirmados antecedem o primeiro lote de Natal.
const boxes = natal.filter((p) => p.importBatch === "boxes-confirmados");
assert.equal(boxes.length, 8);
assert.deepEqual(produtos.slice(0, 8).map((p) => p.numero), boxes.map((p) => p.numero));
for (const [imagem, valor] of confirmados) {
  const box = boxes.find((p) => p.sourceImage === `image${imagem}.jpg`);
  assert.ok(box, `Box confirmado ausente: image${imagem}`);
  assert.equal(box.priceValue, valor);
  assert.equal(box.priceNote, "o box");
  assert.equal(box.collection, "presentes-natal");
}
const golden = boxes.find((p) => p.sourceImage === "image41.jpg");
assert.ok(golden.description.includes("Body Cream"));
assert.ok(!golden.description.includes("Body Splash"));
assert.deepEqual(kitsProntos.map((p) => p.numero), kits.map((p) => p.numero));
const novosIds = new Set(natal.map((p) => p.numero));
const priorizados = [...antigos, ...natal].sort(compararNovidades);
assert.ok(priorizados.slice(0, 8).every((p) => p.importBatch === "boxes-confirmados"));
assert.ok(priorizados.slice(0, 73).every((p) => novosIds.has(p.numero)));
assert.ok(priorizados.slice(73).every((p) => !novosIds.has(p.numero)));
assert.equal(new Set(priorizados.map((p) => p.numero)).size, 128);
assert.equal(natal.filter((p) => p.sourceImage === "image11.png").length, 1);
assert.equal(natal.find((p) => p.sourceImage === "image67.png").priceValue, 38699);
assert.equal(natal.find((p) => p.sourceImage === "image28.png").priceValue, 6999);
assert.equal(natal.find((p) => p.sourceImage === "image73.png").priceValue, 16999);
console.log("OK: 128 ofertas, oito boxes confirmados primeiro, 36 kits prontos e precos conferidos.");
