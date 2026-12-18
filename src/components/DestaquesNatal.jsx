import { arabes197, oportunidades, presentes99 } from "../data/catalogoAtual.mjs";
import CarrosselOfertas from "./CarrosselOfertas";

// Tres vitrines com a mesma fonte de dados do catalogo e da janela de detalhes.
// Os precos unicos pertencem apenas aos itens explicitamente agrupados no Word.
export default function DestaquesNatal({ onAbrirProduto, suspenso }) {
  return (
    <div className="natal-destaques servir-conteudo">
      <CarrosselOfertas id="oportunidades-natal" titulo="Pequenos preços. Grandes gestos." chamada="OPORTUNIDADES PARA PRESENTEAR"
        produtos={oportunidades} onAbrirProduto={onAbrirProduto} suspenso={suspenso} />
      <div className="natal-precos-unicos">
        <CarrosselOfertas id="presentes-preco-unico" titulo="Presentes de R$ 99,99" chamada="UM VALOR. MUITAS ESCOLHAS."
          condicao="R$ 99,99 o kit, no Pix ou em espécie." produtos={presentes99} tom="vinho" onAbrirProduto={onAbrirProduto} suspenso={suspenso} />
        <CarrosselOfertas id="arabes-preco-unico" titulo="Árabes de R$ 197,99" chamada="PRESENÇA QUE FICA."
          condicao="R$ 197,99 cada fragrância desta seleção." produtos={arabes197} onAbrirProduto={onAbrirProduto} suspenso={suspenso} />
      </div>
    </div>
  );
}
