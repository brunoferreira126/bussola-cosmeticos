import anteriores from "./servirDirecaoCatalogo.json";
import natal from "./natalCatalogo.json";

// As 55 ofertas antigas permanecem no arquivo original, sem alteracoes.
// Novos nomes, legendas, valores e colecoes sao mantidos em natalCatalogo.json.
export const produtos = [...anteriores, ...natal];
export const produtoPorId = new Map(produtos.map((produto) => [produto.numero, produto]));

// Curadoria comercial explicita: preco baixo nao significa desconto inventado.
// Para trocar as oportunidades, altere os IDs, nunca replique os valores aqui.
export const oportunidades = [95, 91, 99, 111, 93, 55, 45, 41, 2]
  .map((id) => produtoPorId.get(id))
  .filter(Boolean);
export const presentes99 = natal.filter((produto) => produto.collection === "preco-99");
export const arabes197 = natal.filter((produto) => produto.collection === "arabes-197");

export const COLECOES = [
  { value: "todas", label: "Todos os produtos" },
  { value: "presentes-natal", label: "Cestas e presentes" },
  { value: "kits-prontos", label: "Kits prontos" },
  { value: "preco-99", label: "Presentes R$ 99,99" },
  { value: "arabes-197", label: "Árabes R$ 197,99" },
];
