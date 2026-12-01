"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Pencil, Plus, Star, Store } from "lucide-react";

import CardProduto from "@/app/componentes/card-produto";
import Paginacao from "@/app/componentes/paginacao";
import type { AvaliacaoDaLoja, LojaDetalhe, ProdutoDaLoja } from "@/lib/lojas";
import type { ProdutoCard } from "@/lib/produtos";
import ModalAdicionarProduto from "./modal-adicionar-produto";
import ModalCriarAvaliacao from "./modal-criar-avaliacao";
import ModalEditarLoja from "./modal-editar-loja";

// implementacao da tela "Loja" do figma: banner, reviews e produtos

const PRODUTOS_POR_PAGINA = 15;
const AMARELO_ESTRELA = "#f9e43d";

// imagem salva no back vem como "/uploads/..."; link externo ja vem completo
function urlDeImagem(caminho: string | null | undefined) {
    if (!caminho) return null;
    return caminho.startsWith("http") ? caminho : `${process.env.NEXT_PUBLIC_API_URL}${caminho}`;
}

function iniciais(nome: string) {
    return nome
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0].toUpperCase())
        .join("");
}

function media(notas: number[]) {
    return notas.length ? notas.reduce((soma, nota) => soma + nota, 0) / notas.length : 0;
}

function paraCard(produto: ProdutoDaLoja, loja: LojaDetalhe): ProdutoCard {
    return {
        id: produto.id,
        titulo: produto.titulo,
        preco: Number(produto.preco),
        disponivel: produto.estoque > 0,
        imagemUrl: urlDeImagem(produto.imagens[0]?.url),
        lojaNome: loja.nome,
        lojaLogoUrl: urlDeImagem(loja.logoUrl ?? loja.fotoUrl),
        categoriaSlug: loja.categoria?.slug ?? "",
        categoriaNome: loja.categoria?.nome ?? "",
        criadoEm: produto.criadoEm,
    };
}

// estrelas com preenchimento parcial (4.75 = 4 cheias e 3/4 da quinta)
function Estrelas({ nota, tamanho, vazia = "fill-white/25" }: { nota: number; tamanho: string; vazia?: string }) {
    return (
        <div className="flex gap-1" role="img" aria-label={`${nota.toFixed(2)} de 5 estrelas`}>
            {[0, 1, 2, 3, 4].map((posicao) => {
                const preenchido = Math.max(0, Math.min(1, nota - posicao));
                return (
                    <span key={posicao} className={`relative inline-block ${tamanho}`}>
                        <Star className={`absolute inset-0 h-full w-full text-transparent ${vazia}`} />
                        <span className="absolute inset-0 overflow-hidden" style={{ width: `${preenchido * 100}%` }}>
                            <Star
                                className={`h-full ${tamanho} max-w-none`}
                                style={{ fill: AMARELO_ESTRELA, color: AMARELO_ESTRELA }}
                            />
                        </span>
                    </span>
                );
            })}
        </div>
    );
}

// setas para rolar um carrossel horizontal
function CarrosselHorizontal({ children, rotulo }: { children: React.ReactNode; rotulo: string }) {
    const trilho = useRef<HTMLDivElement>(null);

    function rolar(direcao: 1 | -1) {
        const elemento = trilho.current;
        if (elemento) elemento.scrollBy({ left: direcao * elemento.clientWidth * 0.8, behavior: "smooth" });
    }

    const estiloSeta =
        "absolute top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white/90 p-2 text-preto shadow transition hover:bg-white md:block";

    return (
        <div className="relative">
            <button type="button" aria-label={`${rotulo}: anterior`} onClick={() => rolar(-1)} className={`${estiloSeta} -left-5`}>
                <ChevronLeft className="h-6 w-6" />
            </button>
            <div ref={trilho} className="flex snap-x gap-8 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none]">
                {children}
            </div>
            <button type="button" aria-label={`${rotulo}: próximo`} onClick={() => rolar(1)} className={`${estiloSeta} -right-5`}>
                <ChevronRight className="h-6 w-6" />
            </button>
        </div>
    );
}

function CardAvaliacao({ avaliacao }: { avaliacao: AvaliacaoDaLoja }) {
    const foto = urlDeImagem(avaliacao.usuario.fotoUrl);

    return (
        <article className="relative flex w-[min(920px,85vw)] shrink-0 snap-start gap-5 rounded-[40px] bg-bege px-6 pb-12 pt-5 sm:gap-8 sm:px-8">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-roxo text-3xl font-bold text-bege sm:h-[150px] sm:w-[150px] sm:text-5xl">
                {foto ? (
                    // foto vem do back, por isso <img>
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={foto} alt={`Foto de ${avaliacao.usuario.nome}`} className="h-full w-full object-cover" />
                ) : (
                    iniciais(avaliacao.usuario.nome)
                )}
            </div>
            <div className="min-w-0 flex-1 pt-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <Link href={`/perfil/${avaliacao.usuario.id}`} className="text-2xl text-preto hover:underline sm:text-[26px]">
                        {avaliacao.usuario.nome}
                    </Link>
                    <Estrelas nota={avaliacao.nota} tamanho="h-6 w-6 sm:h-8 sm:w-8" vazia="fill-cinza/30" />
                </div>
                <p className="mt-2 line-clamp-3 text-lg font-light leading-snug text-preto sm:text-xl">
                    {avaliacao.comentario || "Sem comentário."}
                </p>
            </div>
            <Link
                href={`/comentario/${avaliacao.id}`}
                className="absolute bottom-4 right-8 text-lg font-light text-roxo hover:underline sm:text-xl"
            >
                ver mais
            </Link>
        </article>
    );
}

type TelaLojaProps = {
    loja: LojaDetalhe;
    ehDono: boolean;
    usuarioLogadoId?: number | null;
    aoAvaliar?: () => void;
};

export default function TelaLoja({ loja, ehDono, usuarioLogadoId = null, aoAvaliar }: TelaLojaProps) {
    const router = useRouter();
    const [pagina, setPagina] = useState(1);
    const [todasAvaliacoes, setTodasAvaliacoes] = useState(false);
    const [modalAvaliacaoAberto, setModalAvaliacaoAberto] = useState(false);
    const [editando, setEditando] = useState(false);
    const [adicionandoProduto, setAdicionandoProduto] = useState(false);
    const secaoTodos = useRef<HTMLElement>(null);

    const estaLogado = typeof usuarioLogadoId === "number";
    const dono = loja.membros[0]?.usuario ?? null;
    const banner = urlDeImagem(loja.bannerUrl ?? loja.fotoUrl);
    const mediaLoja = media(loja.avaliacoes.map((avaliacao) => avaliacao.nota));

    // melhor avaliados: maior media primeiro; sem avaliacao vai para o fim
    const melhores = [...loja.produtos]
        .filter((produto) => produto.avaliacoes.length > 0)
        .sort((a, b) => media(b.avaliacoes.map((x) => x.nota)) - media(a.avaliacoes.map((x) => x.nota)))
        .slice(0, 10)
        .map((produto) => paraCard(produto, loja));

    const todos = loja.produtos.map((produto) => paraCard(produto, loja));
    const totalPaginas = Math.max(1, Math.ceil(todos.length / PRODUTOS_POR_PAGINA));
    const paginaAtual = todos.slice((pagina - 1) * PRODUTOS_POR_PAGINA, pagina * PRODUTOS_POR_PAGINA);

    const estiloBotaoDono =
        "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-roxo text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-110";

    const botaoAdicionarReview = estaLogado && !ehDono && (
        <div className="mt-6 flex justify-center">
            <button
                type="button"
                onClick={() => setModalAvaliacaoAberto(true)}
                className="w-full max-w-[620px] rounded-full bg-roxo py-3 text-xl font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
            >
                Adicionar Review
            </button>
        </div>
    );

    return (
        <div className="min-h-screen bg-black">
            {/* banner */}
            <section className="relative flex h-[clamp(300px,38vw,560px)] items-center justify-center overflow-hidden">
                {banner ? (
                    // banner vem do back, por isso <img>
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={banner} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-roxo/60 to-black">
                        <Store className="h-40 w-40 text-white/10" strokeWidth={1} aria-hidden />
                    </div>
                )}
                {/* escurece em cima e embaixo para o texto aparecer */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/25 to-black/50" />

                <div className="relative px-6 text-bege">
                    <h1 className="text-center text-[clamp(3rem,7.5vw,7rem)] font-light leading-none">{loja.nome}</h1>
                    {loja.categoria && (
                        <p className="mt-1 text-[clamp(1rem,1.8vw,1.75rem)] font-light lowercase">{loja.categoria.nome}</p>
                    )}
                </div>

                {dono && (
                    <p className="absolute bottom-5 right-6 text-[clamp(0.9rem,1.4vw,1.25rem)] font-light text-bege md:right-[4%]">
                        by{" "}
                        <Link href={`/perfil/${dono.id}`} className="underline underline-offset-2 hover:text-verde">
                            {dono.nome}
                        </Link>
                    </p>
                )}

                {ehDono && (
                    <div className="absolute right-6 top-6 flex flex-col gap-3 md:right-[8%]">
                        <button
                            type="button"
                            onClick={() => setEditando(true)}
                            aria-label="Editar loja"
                            title="Editar loja"
                            className={estiloBotaoDono}
                        >
                            <Pencil className="h-5 w-5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setAdicionandoProduto(true)}
                            aria-label="Adicionar produto"
                            title="Adicionar produto"
                            className={estiloBotaoDono}
                        >
                            <Plus className="h-7 w-7" strokeWidth={2.5} />
                        </button>
                    </div>
                )}
            </section>

            {/* reviews */}
            <section className="mx-auto max-w-[1210px] px-6 pb-16 pt-10 text-center">
                <h2 className="text-[clamp(1.75rem,3.2vw,2.9rem)] text-white">Reviews e Comentários</h2>
                {loja.avaliacoes.length === 0 ? (
                    <>
                        <p className="mt-6 text-xl font-light text-cinza">Essa loja ainda não recebeu avaliações.</p>
                        {botaoAdicionarReview}
                    </>
                ) : (
                    <>
                        <p className="mt-2 text-[clamp(2.5rem,4.4vw,4rem)] text-white">
                            {mediaLoja.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        <div className="mt-2 flex justify-center">
                            <Estrelas nota={mediaLoja} tamanho="h-12 w-12" />
                        </div>

                        {botaoAdicionarReview}

                        <div className="mt-4 flex justify-end">
                            {loja.avaliacoes.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => setTodasAvaliacoes(!todasAvaliacoes)}
                                    className="text-lg font-light text-roxo hover:underline"
                                >
                                    {todasAvaliacoes ? "ver menos" : "ver mais"}
                                </button>
                            )}
                        </div>

                        <div className="mt-3 text-left">
                            {todasAvaliacoes ? (
                                <div className="flex flex-col items-center gap-6">
                                    {loja.avaliacoes.map((avaliacao) => (
                                        <CardAvaliacao key={avaliacao.id} avaliacao={avaliacao} />
                                    ))}
                                </div>
                            ) : (
                                <CarrosselHorizontal rotulo="Avaliações">
                                    {loja.avaliacoes.map((avaliacao) => (
                                        <CardAvaliacao key={avaliacao.id} avaliacao={avaliacao} />
                                    ))}
                                </CarrosselHorizontal>
                            )}
                        </div>
                    </>
                )}
            </section>

            {/* produtos */}
            <div className="bg-bege px-6 pb-20 pt-12 md:px-[8%]">
                {melhores.length > 0 && (
                    <section className="mb-14">
                        <div className="mb-6 flex items-end justify-between">
                            <h2 className="text-[clamp(1.6rem,2.5vw,2.25rem)] font-medium text-preto">
                                Produtos <span className="text-sm font-normal">melhor avaliados</span>
                            </h2>
                            <button
                                type="button"
                                onClick={() => secaoTodos.current?.scrollIntoView({ behavior: "smooth" })}
                                className="text-base font-light text-roxo hover:underline"
                            >
                                ver mais
                            </button>
                        </div>
                        <CarrosselHorizontal rotulo="Produtos melhor avaliados">
                            {melhores.map((produto) => (
                                <div key={produto.id} className="w-[228px] shrink-0 snap-start">
                                    <CardProduto produto={produto} />
                                </div>
                            ))}
                        </CarrosselHorizontal>
                    </section>
                )}

                <section ref={secaoTodos} className="scroll-mt-6">
                    <h2 className="mb-6 text-[clamp(1.6rem,2.5vw,2.25rem)] font-medium text-preto">
                        Produtos <span className="text-sm font-normal lowercase">de {loja.nome}</span>
                    </h2>
                    {todos.length === 0 ? (
                        <p className="text-xl font-light text-cinza">
                            {ehDono ? "Sua loja ainda não tem produtos. Use o + no banner para adicionar." : "Essa loja ainda não tem produtos."}
                        </p>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                                {paginaAtual.map((produto) => (
                                    <CardProduto key={produto.id} produto={produto} />
                                ))}
                            </div>
                            <div className="mt-10">
                                <Paginacao
                                    atual={pagina}
                                    total={totalPaginas}
                                    aoMudar={(nova) => {
                                        setPagina(nova);
                                        secaoTodos.current?.scrollIntoView({ behavior: "smooth" });
                                    }}
                                />
                            </div>
                        </>
                    )}
                </section>
            </div>

            {estaLogado && (
                <ModalCriarAvaliacao
                    aberto={modalAvaliacaoAberto}
                    tipo="loja"
                    alvoId={loja.id}
                    nomeAlvo={loja.nome}
                    usuarioId={usuarioLogadoId}
                    onClose={() => setModalAvaliacaoAberto(false)}
                    onSuccess={() => aoAvaliar?.()}
                />
            )}

            {ehDono && editando && (
                <ModalEditarLoja
                    loja={loja}
                    aoFechar={() => setEditando(false)}
                    aoSalvar={() => aoAvaliar?.()}
                    aoExcluir={() => router.push("/perfil")}
                />
            )}

            {ehDono && (
                <ModalAdicionarProduto
                    aberto={adicionandoProduto}
                    lojaId={loja.id}
                    categoriaLojaId={loja.categoria?.id}
                    onClose={() => setAdicionandoProduto(false)}
                    onSuccess={() => aoAvaliar?.()}
                />
            )}
        </div>
    );
}