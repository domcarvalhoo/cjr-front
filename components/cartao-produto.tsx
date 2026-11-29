import Image from "next/image";
import Link from "next/link";
import { Store } from "lucide-react";

import {
  formatarPreco,
  resolverUrlImagem,
  type ProdutoCard,
} from "@/lib/produtos";

export default function CartaoProduto({ produto }: { produto: ProdutoCard }) {
  const fotoProduto = resolverUrlImagem(produto.imagemUrl);
  const logoLoja = resolverUrlImagem(produto.lojaLogoUrl);

  return (
    <Link
      href={`/produtos/${produto.id}`}
      draggable={false}
      className="bg-white min-w-[245px] w-[245px] h-[300px] shrink-0 rounded-[28px] shadow-sm relative overflow-hidden flex flex-col items-center justify-between p-5 cursor-pointer text-left transition-transform hover:scale-[1.02] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#6338F6]"
    >
      <div className="absolute top-4 right-4 w-16 h-16 rounded-full overflow-hidden bg-[#FAF6F5] shadow-sm flex items-center justify-center z-10">
        {logoLoja ? (
          <Image
            src={logoLoja}
            alt={produto.lojaNome}
            fill
            unoptimized
            draggable={false}
            sizes="64px"
            className="object-cover"
          />
        ) : (
          <Store className="h-7 w-7 text-[#6338F6]/60" />
        )}
      </div>

      <div className="relative w-36 h-36 mt-2 rounded-xl overflow-hidden flex items-center justify-center">
        {fotoProduto ? (
          <Image
            src={fotoProduto}
            alt={produto.titulo}
            fill
            unoptimized
            draggable={false}
            sizes="144px"
            className="object-contain"
          />
        ) : (
          <span className="text-zinc-400 text-xs">Sem imagem</span>
        )}
      </div>

      <div className="w-full flex flex-col items-start">
        <h3 className="text-xl font-bold text-black truncate w-full">
          {produto.titulo}
        </h3>
        <p className="text-lg font-bold text-black mt-0.5">
          {formatarPreco(produto.preco)}
        </p>
        <span
          className={`text-xs font-bold uppercase mt-1 ${
            produto.disponivel ? "text-[#c4f000]" : "text-[#A31621]"
          }`}
        >
          {produto.disponivel ? "DISPONÍVEL" : "INDISPONÍVEL"}
        </span>
      </div>
    </Link>
  );
}