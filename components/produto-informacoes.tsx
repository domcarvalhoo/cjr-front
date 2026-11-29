import { Star } from "lucide-react";

import { formatarPreco, type ProdutoDetalhe } from "@/lib/produtos";

export default function ProdutoInformacoes({
  produto,
}: {
  produto: ProdutoDetalhe;
}) {
  const temAvaliacoes = produto.totalAvaliacoes > 0;

  const media = produto.mediaAvaliacoes.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  const textoEstoque =
    produto.estoque > 0
      ? `${produto.estoque} ${produto.estoque === 1 ? "disponível" : "disponíveis"}`
      : "indisponível";

  const descricao =
    produto.descricao?.trim() || "Este produto ainda não tem descrição.";

  return (
    <div className="flex min-w-0 flex-1 flex-col text-preto">
      <h1 className="text-3xl font-bold">{produto.titulo}</h1>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="flex items-center gap-1 text-base font-normal">
          <Star className="h-4 w-4 fill-current" aria-hidden />
          {temAvaliacoes
            ? `${media} (${produto.totalAvaliacoes})`
            : "Sem avaliações"}
        </span>
        <span className="text-sm text-roxo lowercase">
          {produto.categoriaNome}
        </span>
        <span className="text-sm text-roxo">{textoEstoque}</span>
      </div>

      <p className="mt-3 text-2xl font-bold">{formatarPreco(produto.preco)}</p>

      <h2 className="mt-8 text-xl font-bold">Descrição</h2>
      <p className="mt-2 whitespace-pre-line text-base font-normal">
        {descricao}
      </p>
    </div>
  );
}