"use client";

import { useEffect, useRef, useState } from "react";

import type { CategoriaLoja } from "@/lib/lojas";

type SeletorCategoriaProps = {
  categorias: CategoriaLoja[];
  // categoria escolhida (null = nenhuma ainda)
  categoriaId: number | null;
  aoEscolher: (categoriaId: number) => void;
  // estilo de pilula do campo, o mesmo do campo de nome
  classeCampo: string;
};

// implementacao do campo "categoria" dos modais de loja: abre uma lista e fecha ao escolher ou clicar fora
export default function SeletorCategoria({
  categorias,
  categoriaId,
  aoEscolher,
  classeCampo,
}: SeletorCategoriaProps) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

  // clique fora da lista fecha
  useEffect(() => {
    function clicarFora(evento: MouseEvent) {
      if (caixa.current && !caixa.current.contains(evento.target as Node)) {
        setAberto(false);
      }
    }
    document.addEventListener("mousedown", clicarFora);
    return () => document.removeEventListener("mousedown", clicarFora);
  }, []);

  const escolhida = categorias.find((categoria) => categoria.id === categoriaId);

  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        onClick={() => setAberto((atual) => !atual)}
        aria-expanded={aberto}
        aria-haspopup="listbox"
        className={`${classeCampo} flex cursor-pointer items-center justify-between text-left ${
          aberto ? "ring-2 ring-[#6a38f3]/40" : ""
        }`}
      >
        <span className={escolhida ? "text-black" : "text-black/51"}>
          {escolhida ? escolhida.nome : "Categoria"}
        </span>

        {/* seta do figma: 33 x 11.5, traco preto de 1px (vira para cima com a lista aberta) */}
        <svg
          width="33"
          height="11.5"
          viewBox="0 0 33 11.5"
          aria-hidden
          className={`shrink-0 transition-transform duration-200 ${aberto ? "rotate-180" : ""}`}
        >
          <path d="M0.5 0.5L16.5 11L32.5 0.5" fill="none" stroke="black" strokeWidth="1" />
        </svg>
      </button>

      {aberto && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-20 overflow-hidden rounded-[28px] bg-white py-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
        >
          {categorias.length === 0 ? (
            <li className="px-6 py-2.5 text-[18px] font-light text-black/50 sm:px-[34px] sm:text-[21px]">
              Nenhuma categoria cadastrada
            </li>
          ) : (
            categorias.map((categoria) => {
              const selecionada = categoria.id === categoriaId;
              return (
                <li key={categoria.id} role="option" aria-selected={selecionada}>
                  <button
                    type="button"
                    onClick={() => {
                      aoEscolher(categoria.id);
                      setAberto(false);
                    }}
                    className={`w-full cursor-pointer px-6 py-2.5 text-left text-[18px] font-light text-[#6a38f3] transition-colors hover:bg-[#6a38f3]/10 sm:px-[34px] sm:text-[23px] ${
                      selecionada ? "bg-[#6a38f3]/10 font-normal" : ""
                    }`}
                  >
                    {categoria.nome}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
