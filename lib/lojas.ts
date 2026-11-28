import { api } from "./api";

// implementacao das chamadas de loja (rotas em back/docs/lojas.md)

export type Loja = {
    id: number;
    nome: string;
    // endereco da loja, ex.: "casa-do-cafe"
    slug: string;
    descricao: string | null;
    // caminhos das imagens no back, ex.: "/uploads/lojas/<arquivo>.png"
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
