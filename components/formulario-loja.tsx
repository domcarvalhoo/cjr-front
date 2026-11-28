"use client";

import { useEffect, useState } from "react";

import { mensagemDeErro } from "@/lib/erro";
import { categoriasDaLoja, type CategoriaLoja, type DadosLoja } from "@/lib/lojas";
import CampoArquivo from "./campo-arquivo";
import SeletorCategoria from "./seletor-categoria";

// as tres areas de anexo do figma, na ordem da tela. anexo novo = uma linha nova aqui
const anexos = [
  {
    campo: "foto",
    texto: "Anexe a foto de perfil de sua loja",
    aceita: "image/jpeg,image/png,image/webp",
    icone: "arquivo",
    erro: "A foto de perfil deve ser JPG, PNG ou WEBP.",
  },
  {
    campo: "logo",
    texto: "Anexe a logo em SVG de sua loja",
    aceita: "image/svg+xml",
    icone: "arquivo",
    erro: "A logo deve ser um arquivo SVG.",
  },
  {
    campo: "banner",
    texto: "Anexe o banner de sua loja",
    aceita: "image/jpeg,image/png,image/webp",
    icone: "imagem",
    erro: "O banner deve ser JPG, PNG ou WEBP.",
  },
] as const;

type Anexo = (typeof anexos)[number];
type Imagens = Record<Anexo["campo"], File | null>;

// mesmo limite do back
const tamanhoMaximo = 5 * 1024 * 1024;

// campos brancos em pilula do figma (826 x 64, texto de 25px light)
const estiloCampo =
  "h-[52px] w-full rounded-full bg-white px-6 text-[18px] font-light text-black outline-none focus:ring-2 focus:ring-[#6a38f3]/40 sm:h-[64px] sm:px-[34px] sm:text-[25px]";

type FormularioLojaProps = {
  // no editar loja os campos ja comecam preenchidos
  valoresIniciais?: { nome: string; categoriaId: number | null };
  textoBotao: string;
  textoEnviando: string;
  // mensagem se o back falhar sem dizer o motivo
  erroPadrao: string;
  // recebe os dados validados; se der erro, o formulario mostra a mensagem
  aoEnviar: (dados: DadosLoja) => Promise<void>;
  // acao extra entre as imagens e o botao (o "deletar" do editar loja)
  children?: React.ReactNode;
};

// implementacao do formulario dos modais de loja: nome, categoria e as tres imagens
export default function FormularioLoja({
  valoresIniciais,
  textoBotao,
  textoEnviando,
  erroPadrao,
  aoEnviar,
  children,
}: FormularioLojaProps) {
  const [nome, setNome] = useState(valoresIniciais?.nome ?? "");
  const [categoriaId, setCategoriaId] = useState(valoresIniciais?.categoriaId ?? null);
  const [imagens, setImagens] = useState<Imagens>({ foto: null, logo: null, banner: null });
  const [categorias, setCategorias] = useState<CategoriaLoja[]>([]);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  // as opcoes do campo categoria vem do banco
  useEffect(() => {
    categoriasDaLoja()
      .then(setCategorias)
      .catch(() => setErro("Não foi possível carregar as categorias."));
  }, []);

  // confere tipo e tamanho antes de aceitar o arquivo
  function anexar(anexo: Anexo, arquivo: File) {
    if (!anexo.aceita.split(",").includes(arquivo.type)) {
      setErro(anexo.erro);
      return;
    }
    if (arquivo.size > tamanhoMaximo) {
      setErro("Cada imagem pode ter no máximo 5 MB.");
      return;
    }
    setErro("");
    setImagens((atuais) => ({ ...atuais, [anexo.campo]: arquivo }));
  }

  async function enviar(evento: React.SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!categoriaId) {
      setErro("Escolha uma categoria.");
      return;
    }

    setErro("");
    setEnviando(true);

    try {
      await aoEnviar({ nome: nome.trim(), categoriaId, ...imagens });
    } catch (err) {
      setErro(mensagemDeErro(err, erroPadrao));
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="flex flex-col">
      <input
        value={nome}
        onChange={(evento) => setNome(evento.target.value)}
        placeholder="Nome da loja"
        aria-label="Nome da loja"
        required
        maxLength={60}
        autoFocus
        className={`${estiloCampo} placeholder:text-black/51`}
      />

      <div className="mt-[23px]">
        <SeletorCategoria
          categorias={categorias}
          categoriaId={categoriaId}
          aoEscolher={(id) => {
            setCategoriaId(id);
            setErro("");
          }}
          classeCampo={estiloCampo}
        />
      </div>

      <div className="mt-[30px] flex flex-col gap-[23px]">
        {anexos.map((anexo) => (
          <CampoArquivo
            key={anexo.campo}
            texto={anexo.texto}
            aceita={anexo.aceita}
            icone={anexo.icone}
            arquivo={imagens[anexo.campo]}
            aoEscolher={(arquivo) => anexar(anexo, arquivo)}
          />
        ))}
      </div>

      {erro && <p className="mt-5 text-center text-[16px] text-vermelho">{erro}</p>}

      {/* no figma, com a acao extra os espacos sao de 51px; sem ela, 30px ate o botao */}
      {children && <div className="mt-[51px]">{children}</div>}

      <button
        type="submit"
        disabled={enviando}
        className={`mx-auto h-[50px] w-full max-w-[373px] cursor-pointer rounded-full bg-[#6a38f3] text-[22px] text-white shadow-[0_4px_4px_rgba(0,0,0,0.25)] transition-colors hover:bg-[#5b2ae6] disabled:cursor-not-allowed disabled:opacity-60 sm:text-[25px] ${
          children ? "mt-[51px]" : "mt-[30px]"
        }`}
      >
        {enviando ? textoEnviando : textoBotao}
      </button>
    </form>
  );
}
