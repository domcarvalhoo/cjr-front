import { api } from "./api";
import { minhasLojas, type Loja } from "./lojas";

// implementação de produtos da categoria

export type ImagemProduto = {
  id: number;
  url: string;
};

// dados que o card usa
export type ProdutoCard = {
    id: number;
    lojaId?: number;
    titulo: string;
    preco: number;
    disponivel: boolean;
    imagemUrl: string | null;
    lojaNome: string;
    lojaLogoUrl: string | null;
    categoriaSlug: string;
    categoriaNome: string;
    criadoEm: string;
};

export type Ordenacao = "" | "menor-preco" | "maior-preco" | "nome";

export const OPCOES_ORDENACAO: { valor: Ordenacao; nome: string }[] = [
    { valor: "", nome: "ordenar por" },
    { valor: "menor-preco", nome: "menor preço" },
    { valor: "maior-preco", nome: "maior preço" },
    { valor: "nome", nome: "nome (a-z)" },
];

// resposta do back em GET /produto
type ProdutoDaApi = {
    id: number;
    lojaId?: number;
    titulo: string;
    // decimal chega como texto
    preco: string | number;
    estoque: number;
    status: string;
    descricao?: string | null;
    avaliacoes?: { nota: number }[];
    criadoEm: string;
    categoria: { nome: string; slug: string };
    loja: {
        id?: number;
        nome: string;
        logoUrl: string | null;
        fotoUrl?: string | null;
    };
    imagens?: { url: string; ordem: number }[];
};

// convertendo produto da api para o card
function paraCard(produto: ProdutoDaApi): ProdutoCard {
    const primeiraImagem = [...(produto.imagens ?? [])].sort((a, b) => a.ordem - b.ordem)[0];

    return {
        id: produto.id,
        lojaId: produto.lojaId ?? produto.loja?.id,
        titulo: produto.titulo,
        preco: Number(produto.preco),
        disponivel: produto.estoque > 0,
        imagemUrl: primeiraImagem?.url ?? null,
        lojaNome: produto.loja.nome,
        lojaLogoUrl: produto.loja.logoUrl ?? produto.loja.fotoUrl ?? null,
        categoriaSlug: produto.categoria.slug,
        categoriaNome: produto.categoria.nome,
        criadoEm: produto.criadoEm,
    };
}

// única chamada ao back da tela.
// o back ainda não filtra, então filtramos aqui
export async function buscarProdutos() {
    const resposta = await api.get<ProdutoDaApi[]>("/produto");

    return resposta.data
        // só produto ativo aparece
        .filter((produto) => produto.status === "ATIVO")
        .map(paraCard);
}
export type ProdutoDetalhe = {
    id: number;
    lojaId?: number;
    titulo: string;
    descricao: string | null;
    preco: number;
    estoque: number;
    imagens: string[];
    lojaNome: string;
    lojaLogoUrl: string | null;
    categoriaNome: string;
    categoriaSlug: string;
    totalAvaliacoes: number;
    mediaAvaliacoes: number;
};

export async function buscarProdutoPorId(id: number): Promise<ProdutoDetalhe | null> {
    const resposta = await api.get<ProdutoDaApi>(`/produto/${id}`);
    const produto = resposta.data;

    if (produto.status !== "ATIVO") return null;

    const imagens = [...(produto.imagens ?? [])]
        .sort((a, b) => a.ordem - b.ordem)
        .map((imagem) => resolverUrlImagem(imagem.url))
        .filter((url): url is string => url !== null);

    const notas = (produto.avaliacoes ?? []).map((avaliacao) => avaliacao.nota);
    const soma = notas.reduce((total, nota) => total + nota, 0);

    return {
        id: produto.id,
        lojaId: produto.lojaId ?? produto.loja.id,
        titulo: produto.titulo,
        descricao: produto.descricao ?? null,
        preco: Number(produto.preco),
        estoque: produto.estoque,
        imagens,
        lojaNome: produto.loja.nome,
        lojaLogoUrl: resolverUrlImagem(produto.loja.logoUrl ?? produto.loja.fotoUrl ?? null),
        categoriaNome: produto.categoria.nome,
        categoriaSlug: produto.categoria.slug,
        totalAvaliacoes: notas.length,
        mediaAvaliacoes: notas.length > 0 ? soma / notas.length : 0,
    };
}

export async function buscarProdutosDaLoja(lojaId: number, ignorarId: number) {
    const produtos = await buscarProdutos();
    return produtos.filter((produto) => produto.lojaId === lojaId && produto.id !== ignorarId);
}

// busca os produtos pertencentes às lojas do usuário logado (para o perfil)
export async function produtosDasMinhasLojas(lojasJaCarregadas?: Loja[]): Promise<ProdutoCard[]> {
    const lojas = lojasJaCarregadas ?? (await minhasLojas());
    if (lojas.length === 0) return [];

    const idsLojas = new Set(lojas.map((l) => l.id));
    const nomesLojas = new Set(lojas.map((l) => l.nome));
    const mapaLojas = new Map(lojas.map((l) => [l.id, l]));

    const resposta = await api.get<ProdutoDaApi[]>("/produto");

    return resposta.data
        .filter((produto) => {
            const idLojaProduto = produto.lojaId ?? produto.loja?.id;
            if (idLojaProduto !== undefined) {
                return idsLojas.has(idLojaProduto);
            }
            return nomesLojas.has(produto.loja.nome);
        })
        .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
        .map((produto) => {
            const card = paraCard(produto);
            const lojaDoMapa = card.lojaId !== undefined ? mapaLojas.get(card.lojaId) : undefined;

            return {
                ...card,
                lojaLogoUrl: card.lojaLogoUrl ?? lojaDoMapa?.logoUrl ?? lojaDoMapa?.fotoUrl ?? null,
            };
        });
}

// monta a URL completa da imagem vinda do backend ou mantém caminhos locais
export function resolverUrlImagem(caminho?: string | null): string | null {
    if (!caminho) return null;
    if (caminho.startsWith("http") || caminho.startsWith("/imagens-")) {
        return caminho;
    }
    if (caminho.startsWith("/")) {
        return `${process.env.NEXT_PUBLIC_API_URL}${caminho}`;
    }
    return `${process.env.NEXT_PUBLIC_API_URL}/${caminho}`;
}

// busca sem acento e sem maiúscula
function semAcento(texto: string) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

type Filtros = {
    // categoria da tela + subcategorias
    categoriasAceitas: string[];
    subcategoria: string;
    busca: string;
    ordenacao: Ordenacao;
};

// aplicando busca, filtro e ordenação
export function filtrarProdutos(produtos: ProdutoCard[], filtros: Filtros) {
    const busca = semAcento(filtros.busca.trim());

    const resultado = produtos.filter((produto) => {
        if (!filtros.categoriasAceitas.includes(produto.categoriaSlug)) return false;
        if (filtros.subcategoria && produto.categoriaSlug !== filtros.subcategoria) return false;
        if (busca && !semAcento(produto.titulo).includes(busca)) return false;
        return true;
    });

    // padrão: mais novos primeiro
    return resultado.sort((a, b) => {
        if (filtros.ordenacao === "menor-preco") return a.preco - b.preco;
        if (filtros.ordenacao === "maior-preco") return b.preco - a.preco;
        if (filtros.ordenacao === "nome") return a.titulo.localeCompare(b.titulo, "pt-BR");
        return b.criadoEm.localeCompare(a.criadoEm);
    });
}

// formato R$3.899,99, igual ao layout
export function formatarPreco(valor: number) {
    const numero = valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `R$${numero}`;
}

export type CategoriaProduto = {
    id: number;
    nome: string;
};

export type NovoProduto = {
    lojaId: number;
    categoriaId: number;
    titulo: string;
    descricao?: string;
    preco: number;
    estoque: number;
};

export type EdicaoProduto = {
    categoriaId: number;
    titulo: string;
    descricao: string;
    preco: number;
    estoque: number;
};

function gerarSlugProduto(titulo: string) {
    const base = titulo
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 50);

    const final = Math.random().toString(36).slice(2, 6);
    return `${base || "produto"}-${final}`;
}

export function converterPreco(texto: string): number {
    let limpo = texto.replace(/[^\d,.]/g, "");
    if (limpo.includes(",")) {
        limpo = limpo.replace(/\./g, "").replace(",", ".");
    }
    const numero = Number(limpo);
    if (limpo === "" || !Number.isFinite(numero)) return NaN;
    return Math.round(numero * 100) / 100;
}

export function validarCamposProduto(campos: {
    nome: string;
    categoriaId: string;
    preco: string;
    quantidade: number;
}) {
    if (!campos.nome.trim()) return "Informe o nome do produto.";
    if (!campos.categoriaId) return "Escolha uma subcategoria.";

    const preco = converterPreco(campos.preco);
    if (Number.isNaN(preco) || preco <= 0) {
        return "Informe um preço válido, por exemplo 4,70.";
    }

    if (!Number.isInteger(campos.quantidade) || campos.quantidade < 0) {
        return "A quantidade não pode ser negativa.";
    }

    return "";
}


export async function subcategoriasDaLoja(categoriaLojaId?: number): Promise<CategoriaProduto[]> {
    const resposta = await api.get<
        { id: number; nome: string; paiId: number | null; ativa: boolean }[]
    >("/categoria");

    const ativas = resposta.data.filter((categoria) => categoria.ativa);

    const subcategorias = ativas.filter(
        (categoria) =>
            categoria.paiId !== null &&
            (categoriaLojaId === undefined || categoria.paiId === categoriaLojaId),
    );

    if (subcategorias.length === 0 && categoriaLojaId !== undefined) {
        return ativas
            .filter((categoria) => categoria.id === categoriaLojaId)
            .map(({ id, nome }) => ({ id, nome }));
    }

    return subcategorias.map(({ id, nome }) => ({ id, nome }));
}

export async function criarProduto(dados: NovoProduto) {
    const resposta = await api.post<{ id: number }>("/produto", {
        ...dados,
        slug: gerarSlugProduto(dados.titulo),
        status: "ATIVO",
    });
    return resposta.data;
}

export async function atualizarProduto(id: number, dados: EdicaoProduto) {
    const resposta = await api.patch(`/produto/${id}`, dados);
    return resposta.data;
}

export async function excluirProduto(id: number) {
    await api.delete(`/produto/${id}`);
}

export async function enviarImagemProduto(produtoId: number, arquivo: File, ordem: number) {
    const formulario = new FormData();
    formulario.append("imagem", arquivo);
    formulario.append("ordem", String(ordem));

    const resposta = await api.post(`/produto/${produtoId}/imagem`, formulario);
    return resposta.data;
}

export async function excluirImagemProduto(imagemId: number) {
    await api.delete(`/produto/imagem/${imagemId}`);
}

type ProdutoBrutoEdicao = {
    id: number;
    titulo: string;
    descricao: string | null;
    preco: string | number;
    estoque: number;
    categoria: { id: number; nome: string };
    loja: { categoriaId: number | null };
    imagens: { id: number; url: string; ordem: number }[];
};

export async function buscarProdutoParaEdicao(id: number) {
    const resposta = await api.get<ProdutoBrutoEdicao>(`/produto/${id}`);
    const produto = resposta.data;

    return {
        id: produto.id,
        titulo: produto.titulo,
        descricao: produto.descricao ?? "",
        preco: Number(produto.preco),
        estoque: produto.estoque,
        categoriaId: produto.categoria.id,
        categoriaNome: produto.categoria.nome,
        categoriaLojaId: produto.loja.categoriaId ?? undefined,
        imagens: [...produto.imagens].sort((a, b) => a.ordem - b.ordem),
    };
}