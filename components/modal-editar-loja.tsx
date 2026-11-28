"use client";

import { useState } from "react";

import { mensagemDeErro } from "@/lib/erro";
import { editarLoja, excluirLoja, type Loja } from "@/lib/lojas";
import FormularioLoja from "./formulario-loja";
import Modal from "./modal";

type ModalEditarLojaProps = {
  loja: Loja;
  aoFechar: () => void;
  // recebe a loja com os dados novos (ex.: para atualizar a tela da loja)
  aoSalvar?: (loja: Loja) => void;
  // avisa que a loja foi excluida (ex.: para tirar ela da lista)
  aoExcluir?: (lojaId: number) => void;
};

// implementacao do modal "editar loja" do figma: os mesmos campos do adicionar, mais o botao deletar.
// uso: {editando && <ModalEditarLoja loja={loja} aoFechar={...} aoSalvar={...} aoExcluir={...} />}
export default function ModalEditarLoja({ loja, aoFechar, aoSalvar, aoExcluir }: ModalEditarLojaProps) {
  return (
    <Modal titulo="Editar loja" aoFechar={aoFechar} espacoTopo="compacto">
      <FormularioLoja
        valoresIniciais={{ nome: loja.nome, categoriaId: loja.categoria?.id ?? null }}
        textoBotao="Salvar"
        textoEnviando="Salvando..."
        erroPadrao="Não foi possível salvar a loja. Tente novamente."
        aoEnviar={async (dados) => {
          // so as imagens escolhidas agora sao trocadas; as outras continuam
          const atualizada = await editarLoja(loja.id, dados);
          aoSalvar?.(atualizada);
          // como no prototipo do figma: salvou, o modal fecha
          aoFechar();
        }}
      >
        <BotaoDeletar
          aoConfirmar={async () => {
            await excluirLoja(loja.id);
            aoExcluir?.(loja.id);
            aoFechar();
          }}
        />
      </FormularioLoja>
    </Modal>
  );
}

// botao vermelho do figma (826 x 64). excluir nao tem volta, entao pede um segundo clique
function BotaoDeletar({ aoConfirmar }: { aoConfirmar: () => Promise<void> }) {
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState("");

  async function clicar() {
    if (!confirmando) {
      setConfirmando(true);
      return;
    }

    setErro("");
    setExcluindo(true);
    try {
      await aoConfirmar();
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível excluir a loja. Tente novamente."));
      setExcluindo(false);
      setConfirmando(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={clicar}
        disabled={excluindo}
        className="h-[52px] w-full cursor-pointer rounded-full bg-[#ff0000] text-[20px] uppercase text-white transition-colors hover:bg-[#e00000] disabled:cursor-not-allowed disabled:opacity-60 sm:h-[64px] sm:text-[25px]"
      >
        {excluindo ? "Excluindo..." : confirmando ? "Confirmar exclusão" : "Deletar"}
      </button>
      {erro && <p className="mt-3 text-center text-[16px] text-vermelho">{erro}</p>}
    </>
  );
}
