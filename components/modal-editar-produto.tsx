'use client';
import { useState, useEffect, SubmitEvent } from 'react';
import { X } from 'lucide-react';
import CamposProdutoModal, {
  CAMPOS_VAZIOS,
  slotsVazios,
  type CamposProduto,
  type SlotImagem,
} from '@/components/formulario-produto';
import { mensagemDeErro } from '@/lib/erro';
import {
  atualizarProduto,
  buscarProdutoParaEdicao,
  converterPreco,
  enviarImagemProduto,
  excluirImagemProduto,
  excluirProduto,
  formatarPreco,
  subcategoriasDaLoja,
  validarCamposProduto,
  type CategoriaProduto,
} from '@/lib/produtos';


interface ModalEditarProdutoProps {
  aberto: boolean;
  produto: { id: number } | null;
  onClose: () => void;
  onSuccess: () => void;
  onDelete?: () => void;
}

export default function ModalEditarProduto({
  aberto,
  produto,
  onClose,
  onSuccess,
  onDelete,
}: ModalEditarProdutoProps) {
  const [campos, setCampos] = useState<CamposProduto>(CAMPOS_VAZIOS);
  const [slots, setSlots] = useState<SlotImagem[]>(slotsVazios());
  const [categorias, setCategorias] = useState<CategoriaProduto[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [deletando, setDeletando] = useState(false);
  const [erro, setErro] = useState('');

  const produtoId = produto?.id;

  useEffect(() => {
    if (!aberto || produtoId === undefined) return;

    let cancelado = false;
    setCarregando(true);
    setErro('');

    buscarProdutoParaEdicao(produtoId)
      .then(async (dados) => {
        const lista = await subcategoriasDaLoja(dados.categoriaLojaId);
        if (cancelado) return;

        const temAtual = lista.some((c) => c.id === dados.categoriaId);
        setCategorias(
          temAtual
            ? lista
            : [...lista, { id: dados.categoriaId, nome: dados.categoriaNome }]
        );

        setCampos({
          nome: dados.titulo,
          categoriaId: String(dados.categoriaId),
          descricao: dados.descricao,
          preco: formatarPreco(dados.preco),
          quantidade: dados.estoque,
        });

        const fotos = slotsVazios();
        dados.imagens.slice(0, 4).forEach((imagem, i) => {
          fotos[i] = { id: imagem.id, url: imagem.url };
        });
        setSlots(fotos);
      })
      .catch((err) => {
        if (!cancelado) {
          setErro(mensagemDeErro(err, 'Não foi possível carregar o produto.'));
        }
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [aberto, produtoId]);

  if (!aberto || !produto) return null;

  async function handleSalvar(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (produtoId === undefined || carregando || salvando || deletando) return;

    const mensagem = validarCamposProduto(campos);
    if (mensagem) {
      setErro(mensagem);
      return;
    }

    setSalvando(true);
    setErro('');

    try {
      await atualizarProduto(produtoId, {
        categoriaId: Number(campos.categoriaId),
        titulo: campos.nome.trim(),
        descricao: campos.descricao.trim(),
        preco: converterPreco(campos.preco),
        estoque: campos.quantidade,
      });

      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];

        if (slot.id && (slot.removida || slot.arquivo)) {
          await excluirImagemProduto(slot.id);
        }
        if (slot.arquivo) {
          await enviarImagemProduto(produtoId, slot.arquivo, i);
        }
      }

      onSuccess();
      onClose();
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível salvar o produto.'));
    } finally {
      setSalvando(false);
    }
  }

  async function handleDeletar() {
    if (produtoId === undefined || carregando || salvando || deletando) return;

    const confirmou = window.confirm(
      'Tem certeza que deseja deletar este produto? Essa ação não pode ser desfeita.'
    );
    if (!confirmou) return;

    setDeletando(true);
    setErro('');

    try {
      await excluirProduto(produtoId);
      onClose();
      onDelete?.();
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível deletar o produto.'));
    } finally {
      setDeletando(false);
    }
  }

  const ocupado = carregando || salvando || deletando;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="relative max-h-[94vh] w-full max-w-[620px] overflow-y-auto rounded-[28px] bg-[#EDEDED] px-8 pb-8 pt-10 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar modal"
          className="absolute right-6 top-6 cursor-pointer text-black transition-opacity hover:opacity-70"
        >
          <X size={30} strokeWidth={1.75} />
        </button>

        <form onSubmit={handleSalvar} className="flex flex-col">
          <h2 className="mb-6 text-center text-4xl font-medium text-black">
            Editar Produto
          </h2>

          {carregando ? (
            <p className="py-16 text-center text-lg font-light text-zinc-600">
              Carregando produto...
            </p>
          ) : (
            <CamposProdutoModal
              campos={campos}
              aoMudarCampos={setCampos}
              slots={slots}
              aoMudarSlots={setSlots}
              categorias={categorias}
              aoErro={setErro}
              desabilitado={ocupado}
              acaoExtra={
                <button
                  type="button"
                  onClick={handleDeletar}
                  disabled={ocupado}
                  className="h-11 w-full cursor-pointer rounded-full bg-red-600 text-base font-medium uppercase text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {deletando ? 'Deletando...' : 'DELETAR'}
                </button>
              }
            />
          )}

          {erro && (
            <p className="mt-4 text-center text-sm text-red-600">{erro}</p>
          )}

          {!carregando && (
            <div className="mt-5 flex justify-center">
              <button
                type="submit"
                disabled={ocupado}
                className="cursor-pointer rounded-full bg-[#6338F6] px-14 py-2.5 text-base font-medium text-white shadow-md transition-all hover:bg-[#5227e0] disabled:opacity-50"
              >
                {salvando ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}