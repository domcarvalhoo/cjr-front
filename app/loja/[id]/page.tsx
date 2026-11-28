"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import TelaLoja from "@/components/tela-loja";
import { api } from "@/lib/api";
import { mensagemDeErro } from "@/lib/erro";
import { buscarLoja, type LojaDetalhe } from "@/lib/lojas";

// tela da loja: /loja/1
export default function PaginaLoja() {
    // o id da url chega como texto: converte para numero
    const id = Number(useParams<{ id: string }>().id);
    const [loja, setLoja] = useState<LojaDetalhe | null>(null);
    const [usuarioLogadoId, setUsuarioLogadoId] = useState<number | null>(null);
    const [erro, setErro] = useState("");

    useEffect(() => {
        buscarLoja(id)
            .then(setLoja)
            .catch((e) => setErro(mensagemDeErro(e, "Loja não encontrada.")));

        // sem login da erro e segue como visitante
        api.get<{ id: number }>("/auth/me")
            .then((resposta) => setUsuarioLogadoId(resposta.data.id))
            .catch(() => setUsuarioLogadoId(null));
    }, [id]);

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

    return <TelaLoja key={loja.id} loja={loja} ehDono={!!dono && dono.id === usuarioLogadoId} />;
}
