"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import CartaoProduto from "@/components/cartao-produto";
import ModalEditarProduto from "@/components/modal-editar-produto";
import ProdutoGaleria from "@/components/produto-galeria";
import ProdutoInformacoes from "@/components/produto-informacoes";
import { minhasLojas } from "@/lib/lojas";
import {
  buscarProdutoPorId,
  buscarProdutosDaLoja,
  type ProdutoCard,
  type ProdutoDetalhe,
} from "@/lib/produtos";
import { mensagemDeErro } from "@/lib/erro";

export default function PaginaProduto() {
  const router = useRouter();
  const id = Number(useParams<{ id: string }>().id);

  const [produto, setProduto] = useState<ProdutoDetalhe | null>(null);
  const [outrosProdutos, setOutrosProdutos] = useState<ProdutoCard[] | null>(
    null
  );
  const [ehDono, setEhDono] = useState(false);
  const [editando, setEditando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    if (!Number.isInteger(id) || id <= 0) {
      setProduto(null);
      setErro("Produto não encontrado.");
      setCarregando(false);
      return;
    }

    setCarregando(true);
    setErro("");
    setOutrosProdutos(null);

    try {
      const dados = await buscarProdutoPorId(id);

      if (!dados) {
        setProduto(null);
        setErro("Produto não encontrado.");
        return;
      }

      setProduto(dados);

      if (dados.lojaId === undefined) {
        setOutrosProdutos([]);
        setEhDono(false);
      } else {
        buscarProdutosDaLoja(dados.lojaId, dados.id)
          .then(setOutrosProdutos)
          .catch(() => setOutrosProdutos([]));

        minhasLojas()
          .then((lojas) =>
            setEhDono(lojas.some((loja) => loja.id === dados.lojaId))
          )
          .catch(() => setEhDono(false));
      }
    } catch (e) {
      setProduto(null);
      setErro(mensagemDeErro(e, "Não foi possível carregar o produto."));
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function voltar() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/produtos");
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F2E6] pb-20">
      <div className="mx-auto max-w-[1340px] px-8 pt-8 md:px-20">
        <button
          type="button"
          onClick={voltar}
          aria-label="Voltar"
          className="mb-6 cursor-pointer text-preto transition-colors hover:text-roxo"
        >
          <ChevronLeft className="h-8 w-8" strokeWidth={2} />
        </button>

        {carregando ? (
          <p className="text-lg font-light text-zinc-600">
            Carregando produto...
          </p>
        ) : erro || !produto ? (
          <p className="text-lg text-red-600">
            {erro || "Produto não encontrado."}
          </p>
        ) : (
          <>
            <section className="flex flex-col gap-10 lg:flex-row">
              <ProdutoGaleria
                key={produto.id}
                titulo={produto.titulo}
                imagens={produto.imagens}
                lojaId={produto.lojaId}
                lojaNome={produto.lojaNome}
                lojaLogoUrl={produto.lojaLogoUrl}
              />
              <ProdutoInformacoes
                produto={produto}
                ehDono={ehDono}
                aoEditar={() => setEditando(true)}
              />
            </section>

            {outrosProdutos !== null && (
              <section className="mt-16">
                <h2 className="mb-6 text-2xl font-bold text-preto">
                  Da mesma loja
                </h2>

                {outrosProdutos.length === 0 ? (
                  <p className="text-base font-light text-zinc-500">
                    Esta loja não tem outros produtos no momento.
                  </p>
                ) : (
                  <div className="flex gap-6 overflow-x-auto pb-4">
                    {outrosProdutos.map((outro) => (
                      <CartaoProduto key={outro.id} produto={outro} />
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>

      {ehDono && produto && (
        <ModalEditarProduto
          aberto={editando}
          produto={{ id: produto.id }}
          onClose={() => setEditando(false)}
          onSuccess={carregar}
          onDelete={() =>
            router.push(
              produto.lojaId ? `/loja/${produto.lojaId}` : "/produtos"
            )
          }
        />
      )}
    </main>
  );
}