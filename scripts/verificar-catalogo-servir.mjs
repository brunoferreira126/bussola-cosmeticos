// Verificacao local sem dependencias: node scripts/verificar-catalogo-servir.mjs
// Detecta imagens ausentes, IDs repetidos e valores incoerentes antes do deploy.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(readFileSync(path.join(root, "src/data/servirDirecaoCatalogo.json"), "utf8"));
const money = (cents) => `R$ ${Math.floor(cents / 100)},${String(cents % 100).padStart(2, "0")}`;

assert.ok(products.length > 0, "Catalogo vazio");
assert.equal(new Set(products.map((item) => item.numero)).size, products.length, "IDs repetidos");
const importKeys = products.map((item) => item.importKey).filter(Boolean);
assert.equal(new Set(importKeys).size, importKeys.length, "Chaves de importacao repetidas");
for (const item of products) {
  assert.ok(item.title && item.description && item.brand, `Texto incompleto: ${item.numero}`);
  assert.ok(["feminino", "masculino", "unissex"].includes(item.genero), `Genero invalido: ${item.title}`);
  assert.ok(Number.isSafeInteger(item.priceValue) && item.priceValue > 0, `Preco invalido: ${item.title}`);
  assert.ok(item.price.includes(money(item.priceValue)), `Preco visivel diferente do numerico: ${item.title}`);
  // Toda oferta explicita a unidade; pares, combos e brindes mantem sua condicao.
  assert.ok(item.priceNote?.trim(), `Unidade ou condicao ausente: ${item.title}`);
  assert.ok(!/[\uFFFD]|\u00c3[\u00a3\u00a7]/u.test(item.description), `Acentos invalidos: ${item.title}`);
  assert.ok(!/servir com dire[cç][aã]o|servidores públicos|aquecimento black|black friday|black bússola|nossa black/iu.test(
    [item.summary, item.description, item.alt].join(" "),
  ), `Texto da campanha anterior: ${item.title}`);
  if (item.oldPriceValue) {
    assert.ok(item.oldPriceValue > item.priceValue, `Desconto invalido: ${item.title}`);
    assert.equal(item.oldPrice, money(item.oldPriceValue));
  }
  for (const image of [item.image, item.thumbnail]) {
    assert.ok(/^\/campanhas\/(servir-com-direcao|black-friday)\//.test(image), `Caminho invalido: ${item.title}`);
    assert.ok(existsSync(path.join(root, "public", image)), `Foto ausente: ${image}`);
  }
}
for (const [numeros, condicao] of [
  [[20, 24, 25, 26, 28, 39], "o par"],
  [[38, 46], "o combo"],
  [[29], "com brinde"],
]) {
  for (const numero of numeros) {
    assert.equal(products.find((item) => item.numero === numero).priceNote, condicao,
      `Condicao especial alterada: ${numero}`);
  }
}
// O Word tinha duplicidade Wepink e dois precos Ella; guarda essas correcoes.
assert.equal(products.filter((item) => item.title === "Body Splash Wepink").length, 1);
assert.equal(products.find((item) => item.title.startsWith("Ella ")).priceValue, 14990);
assert.ok(products.some((item) => item.genero === "masculino"), "Selecao masculina vazia");
const imported = products.filter((item) => item.importKey?.startsWith("servir-adicionais-20261023-"));
assert.equal(imported.length, 20, "Importacao adicional incompleta ou duplicada");
assert.equal(new Set(imported.map((item) => item.importKey)).size, imported.length);
// Lote do Word de 26/10: somente acrescimos, sem perder nenhum dos 40 IDs antigos.
for (let numero = 1; numero <= 40; numero += 1) {
  assert.ok(products.some((item) => item.numero === numero), `Produto anterior ausente: ${numero}`);
}
const additions = products.filter((item) => item.importKey?.startsWith("servir-complementos-20261026-"));
assert.equal(additions.length, 14, "Complementos do Word incompletos ou duplicados");
const lantern = additions.find((item) => item.importKey.endsWith("-image12"));
assert.equal(lantern.priceValue, 8999, "Preco final da lanterna confirmado pelo proprietario");
assert.ok(!lantern.oldPriceValue, "A lanterna nao tem preco anterior informado");
assert.equal(additions.filter((item) => item.genero === "unissex").length, 13);
assert.equal(additions.find((item) => item.category === "kit").genero, "masculino");
const shared = products.filter((item) => item.genero === "unissex");
assert.ok(shared.every((item) => item.profiles.includes("utilidade") || item.profiles.includes("presentear")));
assert.ok(existsSync(path.join(root, "public/marca/logo-bussola.webp")));
assert.ok(existsSync(path.join(root, "public/campanhas/aniversario-natal/celebracao.webp")));
assert.ok(existsSync(path.join(root, "public/campanhas/aniversario-natal/celebracao-mobile.webp")));
assert.ok(existsSync(path.join(root, "public/campanhas/aniversario-natal/guirlanda.webp")));
// Valores ja aprovados: a identidade nova nao modifica precos ou condicoes.
for (const [numero, valor] of [[41, 4990], [21, 9999], [32, 9999], [11, 15999]]) {
  const item = products.find((product) => product.numero === numero);
    assert.equal(item.priceValue, valor, `Preco aprovado incorreto: ${item.title}`);
  assert.equal(item.priceNote, "cada", `Unidade ausente: ${item.title}`);
}
// Revisao de valores: a condicao Pix/especie pertence somente aos fones.
const earphones = products.find((item) => item.numero === 45);
assert.equal(earphones.priceValue, 4999);
assert.equal(earphones.priceNote, "cada no Pix ou em espécie");
assert.ok(earphones.description.includes("R$ 49,99 cada, no Pix ou em espécie"));
assert.ok(!earphones.description.includes("R$ 59,99"));
const arabian = products.find((item) => item.numero === 27);
assert.equal(arabian.priceValue, 24799);
assert.equal(arabian.oldPriceValue, 36890);
assert.equal(arabian.priceNote, "cada");
assert.ok(arabian.description.includes("de R$ 368,90 por R$ 247,99 cada"));
assert.ok(arabian.profiles.includes("condicao-especial"));
assert.ok(!arabian.description.includes("R$ 289,99"));
const wepink = products.find((item) => item.numero === 22);
assert.equal(wepink.priceValue, 14899);
assert.equal(wepink.price, "A partir de R$ 148,99");
assert.equal(wepink.priceNote, "cada");
assert.ok(wepink.description.includes("a partir de R$ 148,99 cada"));
assert.ok(!wepink.description.includes("R$ 139,99"));
// Identificacao confirmada pela loja: esta foto e Blossom Kids, nao Boticario.
const kids = products.find((item) => item.numero === 55);
assert.ok(kids, "Blossom Kids ausente");
assert.equal(kids.brand, "Blossom Kids");
assert.equal(kids.priceValue, 9999);
assert.equal(kids.oldPriceValue, 13999);
assert.equal(kids.priceNote, "cada, com nécessaire de brinde");
assert.ok(kids.title.includes("Laranjinha"));
assert.ok(!/botic[aá]rio/iu.test([kids.title, kids.brand, kids.description, kids.alt].join(" ")));
assert.equal(products.filter((item) => item.importKey === kids.importKey).length, 1);
console.log(`OK: ${products.length} produtos, precos, textos e imagens conferidos.`);
