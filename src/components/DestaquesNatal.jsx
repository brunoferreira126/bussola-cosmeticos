import { arabes197, kitsProntos, oportunidades, presentes99 } from "../data/catalogoAtual.mjs";
import CarrosselOfertas from "./CarrosselOfertas";

// Kits em primeiro plano, usando os mesmos dados do catalogo e dos detalhes.
// Os precos unicos pertencem apenas aos itens explicitamente agrupados no Word.
export default function DestaquesNatal({ onAbrirProduto, onVerKits, suspenso }) {
  return (
    <div className="natal-destaques servir-conteudo">
      <CarrosselOfertas id="presentes-prontos-natal" titulo="Kits prontos para presentear." chamada="UM PRESENTE COMPLETO. UM GESTO ESPECIAL."
        produtos={kitsProntos} onAbrirProduto={onAbrirProduto} suspenso={suspenso}
        verTodosLabel={`Ver todos os ${kitsProntos.length} kits`} onVerTodos={onVerKits} />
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
