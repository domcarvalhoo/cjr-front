"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Check, ChevronDown, Minus, Plus, X } from "lucide-react";

import { resolverUrlImagem, type CategoriaProduto } from "@/lib/produtos";

export type SlotImagem = {
  id?: number;
  url?: string;
  arquivo?: File;
  preview?: string;
  removida?: boolean;
};

export type CamposProduto = {
  nome: string;
  categoriaId: string;
  descricao: string;
  preco: string;
  quantidade: number;
};

export const CAMPOS_VAZIOS: CamposProduto = {
  nome: "",
  categoriaId: "",
  descricao: "",
  preco: "",
  quantidade: 1,
};

export function slotsVazios(): SlotImagem[] {
  return [{}, {}, {}, {}];
}

const TIPOS_ACEITOS = ["image/png", "image/jpeg", "image/webp"];
const TAMANHO_MAXIMO = 5 * 1024 * 1024; // 5MB

const estiloCampo =
  "w-full h-11 rounded-full bg-white px-5 font-sans text-base text-zinc-800 placeholder-zinc-400 outline-none focus:ring-2 focus:ring-[#6338F6]/40";

type SlotFotoProps = {
  slot: SlotImagem;
  grande?: boolean;
  aoEscolher: (arquivo: File) => void;
  aoRemover: () => void;
};

function SlotFoto({ slot, grande, aoEscolher, aoRemover }: SlotFotoProps) {
  const imagem = slot.preview ?? (slot.removida ? null : resolverUrlImagem(slot.url));

  return (
    <div className={`relative ${grande ? "h-[110px]" : "h-[92px]"}`}>
      <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-[20px] border-2 border-dashed border-[#6338F6] transition-colors hover:bg-[#6338F6]/5">
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const arquivo = e.target.files?.[0];
            e.target.value = "";
            if (arquivo) aoEscolher(arquivo);
          }}
        />

        {imagem ? (
          <Image
            src={imagem}
            alt="Foto do produto"
            fill
            unoptimized
            sizes="300px"
            className="object-cover"
          />
        ) : (
          <>
            <Image
              src="/icone-camera.png"
              alt=""
              width={44}
              height={44}
              className="h-11 w-11"
            />
            {grande && (
              <span className="text-sm text-black">
                Anexe as fotos do seu produto
              </span>
            )}
          </>
        )}
      </label>

      {imagem && (
        <button
          type="button"
          onClick={aoRemover}
          aria-label="Remover foto"
          className="absolute right-2 top-2 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

type CamposProdutoModalProps = {
  campos: CamposProduto;
  aoMudarCampos: (campos: CamposProduto) => void;
  slots: SlotImagem[];
  aoMudarSlots: (slots: SlotImagem[]) => void;
  categorias: CategoriaProduto[];
  aoErro: (mensagem: string) => void;
  acaoExtra?: ReactNode;
  desabilitado?: boolean;
};

export default function CamposProdutoModal({
  campos,
  aoMudarCampos,
  slots,
  aoMudarSlots,
  categorias,
  aoErro,
  acaoExtra,
  desabilitado,
}: CamposProdutoModalProps) {
  const [dropdownAberto, setDropdownAberto] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function fecharAoClicarFora(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownAberto(false);
      }
    }

    document.addEventListener("mousedown", fecharAoClicarFora);
    return () => document.removeEventListener("mousedown", fecharAoClicarFora);
  }, []);

  function mudar(parcial: Partial<CamposProduto>) {
    aoMudarCampos({ ...campos, ...parcial });
  }

  function escolherImagem(indice: number, arquivo: File) {
    if (!TIPOS_ACEITOS.includes(arquivo.type)) {
      aoErro("Escolha uma imagem PNG, JPG ou WEBP.");
      return;
    }
    if (arquivo.size > TAMANHO_MAXIMO) {
      aoErro("Cada imagem pode ter no máximo 5 MB.");
      return;
    }

    const novos = [...slots];
    const antigo = novos[indice].preview;
    if (antigo) URL.revokeObjectURL(antigo);

    novos[indice] = {
      id: novos[indice].id,
      url: novos[indice].url,
      arquivo,
      preview: URL.createObjectURL(arquivo),
    };

    aoErro("");
    aoMudarSlots(novos);
  }

  function removerImagem(indice: number) {
    const novos = [...slots];
    const antigo = novos[indice].preview;
    if (antigo) URL.revokeObjectURL(antigo);

    novos[indice] = novos[indice].id
      ? { id: novos[indice].id, removida: true }
      : {};

    aoMudarSlots(novos);
  }

  const categoriaSelecionada = categorias.find(
    (categoria) => String(categoria.id) === campos.categoriaId,
  );

  return (
    <fieldset disabled={desabilitado} className="flex flex-col gap-3 border-0 font-sans">
      <SlotFoto
        grande
        slot={slots[0]}
        aoEscolher={(arquivo) => escolherImagem(0, arquivo)}
        aoRemover={() => removerImagem(0)}
      />

      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((indice) => (
          <SlotFoto
            key={indice}
            slot={slots[indice]}
            aoEscolher={(arquivo) => escolherImagem(indice, arquivo)}
            aoRemover={() => removerImagem(indice)}
          />
        ))}
      </div>

      <input
        type="text"
        value={campos.nome}
        onChange={(e) => mudar({ nome: e.target.value })}
        placeholder="Nome do produto"
        maxLength={120}
        className={estiloCampo}
      />

      <div ref={dropdownRef} className="relative">
        <button
          type="button"
          onClick={() => setDropdownAberto((anterior) => !anterior)}
          aria-expanded={dropdownAberto}
          aria-haspopup="listbox"
          className={`${estiloCampo} flex cursor-pointer items-center justify-between pr-5 text-left ${
            dropdownAberto ? "ring-2 ring-[#6338F6]" : ""
          } ${categoriaSelecionada ? "text-zinc-800" : "text-zinc-400"}`}
        >
          <span className="truncate">
            {categoriaSelecionada ? categoriaSelecionada.nome : "Categoria"}
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-zinc-700 transition-transform ${
              dropdownAberto ? "rotate-180 text-[#6338F6]" : ""
            }`}
          />
        </button>

        {dropdownAberto && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 z-30 mt-2 max-h-56 overflow-y-auto rounded-[22px] border border-zinc-200 bg-white p-1.5 font-sans shadow-xl"
          >
            {categorias.length === 0 ? (
              <li className="px-4 py-2.5 text-sm text-zinc-400">
                Nenhuma categoria disponível
              </li>
            ) : (
              categorias.map((categoria) => {
                const selecionada = String(categoria.id) === campos.categoriaId;
                return (
                  <li key={categoria.id} role="option" aria-selected={selecionada}>
                    <button
                      type="button"
                      onClick={() => {
                        mudar({ categoriaId: String(categoria.id) });
                        setDropdownAberto(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-2.5 text-left text-base transition-colors ${
                        selecionada
                          ? "bg-[#6338F6]/12 font-medium text-[#6338F6]"
                          : "text-zinc-800 hover:bg-[#6338F6]/8 hover:text-[#6338F6]"
                      }`}
                    >
                      <span>{categoria.nome}</span>
                      {selecionada && <Check className="h-4 w-4 text-[#6338F6]" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      <textarea
        value={campos.descricao}
        onChange={(e) => mudar({ descricao: e.target.value })}
        placeholder="Descrição do produto"
        className="h-[80px] w-full resize-none rounded-[20px] bg-white px-5 py-3 font-sans text-base text-zinc-800 placeholder-zinc-400 outline-none focus:ring-2 focus:ring-[#6338F6]/40"
      />

      <input
        type="text"
        inputMode="decimal"
        value={campos.preco}
        onChange={(e) => mudar({ preco: e.target.value })}
        placeholder="Preço do produto"
        className={estiloCampo}
      />

      {acaoExtra}

      <div className="mt-3 flex items-center justify-center gap-10">
        <button
          type="button"
          onClick={() => mudar({ quantidade: Math.max(0, campos.quantidade - 1) })}
          aria-label="Diminuir quantidade"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 border-[#6338F6] text-[#6338F6] transition-colors hover:bg-[#6338F6]/10"
        >
          <Minus size={26} />
        </button>

        <span className="min-w-[64px] text-center text-5xl font-light text-[#6338F6]">
          {campos.quantidade}
        </span>

        <button
          type="button"
          onClick={() => mudar({ quantidade: campos.quantidade + 1 })}
          aria-label="Aumentar quantidade"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 border-[#6338F6] text-[#6338F6] transition-colors hover:bg-[#6338F6]/10"
        >
          <Plus size={26} />
        </button>
      </div>
    </fieldset>
  );
}