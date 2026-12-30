// Regressao da troca de identidade: os JSONs devem continuar identicos aos
// aprovados antes da virada. Atualize estes hashes so ao mudar produtos.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CAMPANHA, deveExibirAbertura, textoDaCampanha } from "../src/data/campanhaAtual.mjs";
import { produtos } from "../src/data/catalogoAtual.mjs";

const root = new URL("../", import.meta.url);
for (const [nome, hash] of [
  ["servirDirecaoCatalogo.json", "f1a63e17624642f3d233c2c8d9583b36e55f0113916e9a7f0d10a70508556c8c"],
  ["natalCatalogo.json", "517547b808a5b8b2bda1ada2dc33558e0a6bc98d8a563a47d5d0ad322e5a1708"],
]) {
  const dados = readFileSync(new URL(`src/data/${nome}`, root));
  assert.equal(createHash("sha256").update(dados).digest("hex"), hash, `${nome}: dados comerciais alterados`);
}
assert.equal(produtos.length, 128);
assert.equal(CAMPANHA.anoOrigem, 2026);
assert.equal(CAMPANHA.anoDestino, 2027);
assert.ok(CAMPANHA.aberturaMs <= 4000);
for (const p of produtos) {
  for (const campo of ["summary", "description", "alt"]) {
    const original = p[campo] || "";
    const exibido = textoDaCampanha(original);
    assert.ok(!/aniversário|\bnatal\b/iu.test(exibido), `Identidade antiga: ${p.numero}/${campo}`);
    // O adaptador editorial nao pode trocar nem remover numeros ou precos.
    assert.deepEqual(exibido.match(/\d[\d.,]*/g), original.match(/\d[\d.,]*/g));
    assert.ok(!/\uFFFD|BÃº|direÃ/iu.test(exibido), `Acentuacao: ${p.numero}`);
  }
}
for (const [cenario, esperado] of [
  [{}, true],
  [{ ancora: "#campanha" }, true],
  [{ ancora: "#catalogo-celebracao" }, false],
  [{ ancora: "#presentes-prontos-natal" }, false],
  [{ movimentoReduzido: true }, false],
  [{ jaExibida: true }, false],
]) assert.equal(deveExibirAbertura(cenario), esperado);
for (const nome of ["abertura.webp", "abertura-mobile.webp"]) {
  const arquivo = new URL(`public/campanhas/rota-da-virada/${nome}`, root);
  assert.ok(existsSync(arquivo));
  assert.ok(statSync(arquivo).size < 160_000, `Arte pesada: ${fileURLToPath(arquivo)}`);
}
console.log("OK: 128 produtos/precos/fotos intactos; textos, anos, abertura e artes leves conferidos.");
