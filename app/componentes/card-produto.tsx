import Link from "next/link";
import { ShoppingBag, Store } from "lucide-react";

import { formatarPreco, resolverUrlImagem, type ProdutoCard } from "@/lib/produtos";

// implementação do card de produto
export default function CardProduto({ produto }: { produto: ProdutoCard }) {
  const fotoProduto = resolverUrlImagem(produto.imagemUrl);
  const logoLoja = resolverUrlImagem(produto.lojaLogoUrl);

  return (
    <Link
      href={`/produtos/${produto.id}`}
      className="flex flex-col rounded-2xl bg-white p-3 pb-4 shadow-sm transition-transform hover:scale-[1.02] hover:shadow-md"
    >
      {/* foto do produto e logo da loja no canto */}
      <div className="relative flex h-40 items-center justify-center">
        {fotoProduto ? (
          // foto vem do back ou link externo, por isso <img>
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fotoProduto}
            alt={produto.titulo}
            className="h-full w-full object-contain"
          />
        ) : (
          <ShoppingBag className="h-12 w-12 text-cinza/60" strokeWidth={1.5} aria-hidden />
        )}

        <div
          title={produto.lojaNome}
          className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#FAF6F5] shadow-sm"
        >
          {logoLoja ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoLoja}
              alt={`Loja ${produto.lojaNome}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <Store className="h-5 w-5 text-roxo/60" />
          )}
        </div>
      </div>

      {/* nome, preço e disponibilidade */}
      <h2 className="mt-3 truncate text-lg font-semibold text-black" title={produto.titulo}>
        {produto.titulo}
      </h2>
      <p className="text-lg font-semibold text-black">{formatarPreco(produto.preco)}</p>
      <p
        className={`text-xs font-medium uppercase ${
          produto.disponivel ? "text-verde" : "text-vermelho"
        }`}
      >
        {produto.disponivel ? "Disponível" : "Indisponível"}
      </p>
    </Link>
  );
}