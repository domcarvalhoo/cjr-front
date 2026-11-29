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
  converterPreco,
  criarProduto,
  enviarImagemProduto,
  subcategoriasDaLoja,
  validarCamposProduto,
  type CategoriaProduto,
} from '@/lib/produtos';


interface ModalAdicionarProdutoProps {
  aberto: boolean;
  lojaId: number;
  categoriaLojaId?: number;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ModalAdicionarProduto({
  aberto,
  lojaId,
  categoriaLojaId,
  onClose,
  onSuccess,
}: ModalAdicionarProdutoProps) {
  const [campos, setCampos] = useState<CamposProduto>(CAMPOS_VAZIOS);
  const [slots, setSlots] = useState<SlotImagem[]>(slotsVazios());
  const [categorias, setCategorias] = useState<CategoriaProduto[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [criado, setCriado] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!aberto) return;

    setCampos(CAMPOS_VAZIOS);
    setSlots(slotsVazios());
    setEnviando(false);
    setCriado(false);
    setErro('');

    subcategoriasDaLoja(categoriaLojaId)
      .then(setCategorias)
      .catch((err) =>
        setErro(mensagemDeErro(err, 'Não foi possível carregar as subcategorias.'))
      );
  }, [aberto, categoriaLojaId]);

  if (!aberto) return null;

  async function handleAdicionar(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;

    if (criado) {
      onClose();
      return;
    }

    const mensagem = validarCamposProduto(campos);
    if (mensagem) {
      setErro(mensagem);
      return;
    }

    setEnviando(true);
    setErro('');

    try {
      const novo = await criarProduto({
        lojaId,
        categoriaId: Number(campos.categoriaId),
        titulo: campos.nome.trim(),
        descricao: campos.descricao.trim() || undefined,
        preco: converterPreco(campos.preco),
        estoque: campos.quantidade,
      });
      setCriado(true);

      try {
        for (let i = 0; i < slots.length; i++) {
          const arquivo = slots[i].arquivo;
          if (arquivo) await enviarImagemProduto(novo.id, arquivo, i);
        }
      } catch (err) {
        onSuccess?.();
        setErro(
          mensagemDeErro(
            err,
            'O produto foi criado, mas as fotos não foram enviadas. Abra o produto e use "Editar" para anexá-las.'
          )
        );
        return;
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível adicionar o produto.'));
    } finally {
      setEnviando(false);
    }
  }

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

        <form onSubmit={handleAdicionar} className="flex flex-col">
          <h2 className="mb-6 text-center text-4xl font-medium text-black">
            Adicionar Produto
          </h2>

          <CamposProdutoModal
            campos={campos}
            aoMudarCampos={setCampos}
            slots={slots}
            aoMudarSlots={setSlots}
            categorias={categorias}
            aoErro={setErro}
            desabilitado={enviando || criado}
          />

          {erro && (
            <p className="mt-4 text-center text-sm text-red-600">{erro}</p>
          )}

          <div className="mt-5 flex justify-center">
            <button
              type="submit"
              disabled={enviando}
              className="cursor-pointer rounded-full bg-[#6338F6] px-14 py-2.5 text-base font-medium text-white shadow-md transition-all hover:bg-[#5227e0] disabled:opacity-50"
            >
              {criado ? 'Fechar' : enviando ? 'Adicionando...' : 'Adicionar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}