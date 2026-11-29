import { api } from "./api";

// implementacao das chamadas de loja (rotas em back/docs/lojas.md)

export type Loja = {
    id: number;
    nome: string;
    slug: string;
    descricao: string | null;
    fotoUrl: string | null;
    logoUrl: string | null;
    bannerUrl: string | null;
    emailContato: string;
    telefone: string | null;
    cnpj: string | null;
    status: string;
    criadoEm: string;
    categoria: CategoriaLoja | null;
};

export type CategoriaLoja = {
    id: number;
    nome: string;
    slug: string;
};

// o que os modais "adicionar loja" e "editar loja" mandam.
// imagem vazia nao vai: na edicao, quem nao escolheu arquivo novo mantem a imagem atual
export type DadosLoja = {
    nome: string;
    categoriaId: number;
    foto: File | null;
    logo: File | null;
    banner: File | null;
};

// todas as lojas ativas do banco (tela /lojas)
export async function buscarLojas() {
    const resposta = await api.get<Loja[]>("/loja");
    return resposta.data;
}

export async function minhasLojas() {
    const resposta = await api.get<Loja[]>("/loja/minhas");
    return resposta.data;
}

// vai como formdata porque leva as imagens junto
function formularioDaLoja(dados: DadosLoja) {
    const formulario = new FormData();
    formulario.append("nome", dados.nome);
    formulario.append("categoriaId", String(dados.categoriaId));

    for (const campo of ["foto", "logo", "banner"] as const) {
        const arquivo = dados[campo];
        if (arquivo) formulario.append(campo, arquivo);
    }

    return formulario;
}

export async function criarLoja(dados: DadosLoja) {
    const resposta = await api.post<Loja>("/loja", formularioDaLoja(dados));
    return resposta.data;
}

export async function editarLoja(id: number, dados: DadosLoja) {
    const resposta = await api.patch<Loja>(`/loja/${id}`, formularioDaLoja(dados));
    return resposta.data;
}

// exclusao logica no back: a loja fecha e os produtos saem do catalogo
export async function excluirLoja(id: number) {
    await api.delete(`/loja/${id}`);
}

// categorias que uma loja pode ter: so as principais e ativas (sem subcategorias)
export async function categoriasDaLoja() {
    const resposta = await api.get<(CategoriaLoja & { paiId: number | null; ativa: boolean })[]>(
        "/categoria",
    );

    return resposta.data
        .filter((categoria) => !categoria.paiId && categoria.ativa)
        .map(({ id, nome, slug }) => ({ id, nome, slug }));
}

// busca sem acento e sem maiuscula
function semAcento(texto: string) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

type FiltrosLoja = {
    busca: string;
    categoriaSlug: string;
};

// aplicando busca por texto e filtro por categoria nas lojas
export function filtrarLojas(lojas: Loja[], filtros: FiltrosLoja) {
    const termo = semAcento(filtros.busca);
    const catAlvo = semAcento(filtros.categoriaSlug);

    return lojas.filter((loja) => {
        if (catAlvo) {
            const slugLoja = semAcento(loja.categoria?.slug ?? "");
            const nomeCatLoja = semAcento(loja.categoria?.nome ?? "");
            if (slugLoja !== catAlvo && nomeCatLoja !== catAlvo) return false;
        }

        if (termo) {
            const nome = semAcento(loja.nome);
            const categoria = semAcento(loja.categoria?.nome ?? "");
            const descricao = semAcento(loja.descricao ?? "");
            if (
                !nome.includes(termo) &&
                !categoria.includes(termo) &&
                !descricao.includes(termo)
            ) {
                return false;
            }
        }

        return true;
    });
}

// ---------- tela da loja (GET /loja/:id) ----------

export type AvaliacaoDaLoja = {
    id: number;
    nota: number;
    comentario: string | null;
    criadoEm: string;
    usuario: { id: number; nome: string; fotoUrl: string | null };
};

export type ProdutoDaLoja = {
    id: number;
    titulo: string;
    slug: string;
    // decimal chega como texto
    preco: string | number;
    estoque: number;
    criadoEm: string;
    imagens: { url: string }[];
    avaliacoes: { nota: number }[];
};

export type LojaDetalhe = Loja & {
    membros: { usuario: { id: number; nome: string } }[];
    produtos: ProdutoDaLoja[];
    avaliacoes: AvaliacaoDaLoja[];
};

export async function buscarLoja(id: number) {
    const resposta = await api.get<LojaDetalhe>(`/loja/${id}`);
    return resposta.data;
}
