"use client";

import { criarLoja, type Loja } from "@/lib/lojas";
import FormularioLoja from "./formulario-loja";
import Modal from "./modal";

type ModalCriarLojaProps = {
  aoFechar: () => void;
  // recebe a loja criada (ex.: para colocar na lista de lojas do perfil)
  aoCriar?: (loja: Loja) => void;
};

// implementacao do modal "adicionar loja" do figma.
// uso: {aberto && <ModalCriarLoja aoFechar={() => setAberto(false)} aoCriar={...} />}
export default function ModalCriarLoja({ aoFechar, aoCriar }: ModalCriarLojaProps) {
  return (
    <Modal titulo="Adicionar loja" aoFechar={aoFechar}>
      <FormularioLoja
        textoBotao="Adicionar"
        textoEnviando="Adicionando..."
        erroPadrao="Não foi possível adicionar a loja. Tente novamente."
        aoEnviar={async (dados) => {
          const loja = await criarLoja(dados);
          aoCriar?.(loja);
          // como no prototipo do figma: adicionou, o modal fecha
          aoFechar();
        }}
      />
    </Modal>
  );
}
