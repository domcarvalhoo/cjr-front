"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Store } from "lucide-react";

type ProdutoGaleriaProps = {
  titulo: string;
  imagens: string[];
  lojaId?: number;
  lojaNome: string;
  lojaLogoUrl: string | null;
};

export default function ProdutoGaleria({
  titulo,
  imagens,
  lojaId,
  lojaNome,
  lojaLogoUrl,
}: ProdutoGaleriaProps) {
  const [selecionada, setSelecionada] = useState(0);
  const imagemAtual = imagens[selecionada] ?? null;

  const logo = (
    <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#FAF6F5] shadow-sm">
      {lojaLogoUrl ? (
        <Image
          src={lojaLogoUrl}
          alt={lojaNome}
          fill
          unoptimized
          sizes="64px"
          className="object-cover"
        />
      ) : (
        <Store className="h-7 w-7 text-roxo/60" />
      )}
    </div>
  );

  return (
    <div className="flex w-full flex-col-reverse gap-4 lg:w-auto lg:shrink-0 lg:flex-row">
      {imagens.length > 0 && (
        <div className="flex gap-3 overflow-x-auto p-1 lg:max-h-[400px] lg:flex-col lg:overflow-x-visible lg:overflow-y-auto">
          {imagens.map((url, indice) => (
            <button
              key={`${url}-${indice}`}
              type="button"
              onClick={() => setSelecionada(indice)}
              aria-label={`Ver imagem ${indice + 1} de ${titulo}`}
              className={`relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-white ${
                indice === selecionada ? "ring-2 ring-roxo" : ""
              }`}
            >
              <Image
                src={url}
                alt={titulo}
                fill
                unoptimized
                sizes="80px"
                className="object-contain"
              />
            </button>
          ))}
        </div>
      )}

      <div className="relative h-[320px] w-full overflow-hidden rounded-3xl bg-white sm:h-[400px] lg:w-[400px]">
        {imagemAtual ? (
          <Image
            src={imagemAtual}
            alt={titulo}
            fill
            unoptimized
            sizes="400px"
            className="object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-400">
            Sem imagem
          </div>
        )}

        {lojaId !== undefined ? (
          <Link
            href={`/loja/${lojaId}`}
            aria-label={`Ver a loja ${lojaNome}`}
            className="absolute right-4 top-4 z-10"
          >
            {logo}
          </Link>
        ) : (
          <div className="absolute right-4 top-4 z-10">{logo}</div>
        )}
      </div>
    </div>
  );
}