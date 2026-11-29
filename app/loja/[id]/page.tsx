"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";

import TelaLoja from "@/components/tela-loja";
import { api } from "@/lib/api";
import { mensagemDeErro } from "@/lib/erro";
import { buscarLoja, type LojaDetalhe } from "@/lib/lojas";

export default function PaginaLoja() {
    const id = Number(useParams<{ id: string }>().id);
    const [loja, setLoja] = useState<LojaDetalhe | null>(null);
    const [usuarioLogadoId, setUsuarioLogadoId] = useState<number | null>(null);
    const [erro, setErro] = useState("");

    const carregarLoja = useCallback(() => {
        buscarLoja(id)
            .then(setLoja)
            .catch((e) => setErro(mensagemDeErro(e, "Loja não encontrada.")));
    }, [id]);

    useEffect(() => {
        carregarLoja();

        api.get<{ id?: number }>("/auth/me")
            .then((resposta) => {
                const idUsuario = resposta.data?.id;
                setUsuarioLogadoId(typeof idUsuario === "number" ? idUsuario : null);
            })
            .catch(() => setUsuarioLogadoId(null));
    }, [carregarLoja]);

    if (erro) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-bege px-6">
                <p className="text-2xl text-preto">{erro}</p>
            </div>
        );
    }

    if (!loja) {
        return <div className="min-h-screen bg-black" />;
    }

    const dono = loja.membros[0]?.usuario ?? null;

    return (
        <TelaLoja
            key={loja.id}
            loja={loja}
            ehDono={!!dono && dono.id === usuarioLogadoId}
            usuarioLogadoId={usuarioLogadoId}
            aoAvaliar={carregarLoja}
        />
    );
}