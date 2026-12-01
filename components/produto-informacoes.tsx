import { Pencil, Star } from "lucide-react";

import { formatarPreco, type ProdutoDetalhe } from "@/lib/produtos";

type ProdutoInformacoesProps = {
  produto: ProdutoDetalhe;
  ehDono?: boolean;
  aoEditar?: () => void;
};

export default function ProdutoInformacoes({
  produto,
  ehDono = false,
  aoEditar,
}: ProdutoInformacoesProps) {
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
      <div className="flex items-center gap-4">
        <h1 className="text-3xl font-bold">{produto.titulo}</h1>

        {ehDono && (
          <button
            type="button"
            onClick={aoEditar}
            aria-label="Editar produto"
            title="Editar produto"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-roxo text-white shadow-sm transition hover:-translate-y-0.5 hover:brightness-110"
          >
            <Pencil className="h-4 w-4" />
          </button>
        )}
      </div>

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